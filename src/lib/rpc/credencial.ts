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
