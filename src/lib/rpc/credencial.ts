import 'server-only';

import { z } from 'zod';
import type { Resultado } from '@/types/dominio';
import { callRpc } from './base';

// ---------------------------------------------------------------------------
// Schemas for rpc_identificar_afiliado
// ---------------------------------------------------------------------------

const identificacionEncontradaSchema = z.object({
  encontrado: z.literal(true),
  afiliado_id: z.string().uuid().optional(),
  nombre: z.string().optional(),
  apellido: z.string().optional(),
  foto_path: z.string().nullable().optional(),
  estado: z.string(),
  habilitado_desde: z.string().optional(),
  descuento_contado_bps: z.number().int().optional(),
  descuento_contado_detalle: z.string().nullable().optional(),
});

const identificacionNoEncontradaSchema = z.object({
  encontrado: z.literal(false),
});

const resultadoIdentificacionSchema = z.discriminatedUnion('encontrado', [
  identificacionEncontradaSchema,
  identificacionNoEncontradaSchema,
]);

export type ResultadoIdentificacion = z.infer<typeof resultadoIdentificacionSchema>;

const miHabilitacionSchema = z.object({
  estado: z.enum(['activo', 'en_espera', 'suspendido', 'baja']),
  habilitado_desde: z.string(),
  fecha_alta: z.string(),
});

export type ResultadoHabilitacion = z.infer<typeof miHabilitacionSchema>;

/**
 * Returns the authenticated affiliate's effective enablement status,
 * including the 3-month waiting period (`en_espera`) from `fecha_alta`.
 */
export async function miHabilitacion(): Promise<Resultado<ResultadoHabilitacion>> {
  return callRpc('rpc_mi_habilitacion', {}, miHabilitacionSchema);
}

/**
 * Identifies an affiliate at a merchant location either by QR affiliate ID or DNI.
 * Records the scan in `uso_credencial` and `auditoria`.
 * Required capacity: 'comercio.cotizar'.
 */
export async function identificarAfiliado(params: {
  afiliadoId?: string | undefined;
  dni?: string | undefined;
  sucursalId?: string | undefined;
}): Promise<Resultado<ResultadoIdentificacion>> {
  return callRpc(
    'rpc_identificar_afiliado',
    {
      p_afiliado: params.afiliadoId ?? null,
      p_dni: params.dni ?? null,
      p_sucursal: params.sucursalId ?? null,
    },
    resultadoIdentificacionSchema,
  );
}
