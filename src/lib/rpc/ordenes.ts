import 'server-only';

import { z } from 'zod';

import type { Resultado } from '@/types/dominio';
import { callRpc } from './base';

const uuidSchema = z.string().uuid();

const usoOrdenResultadoSchema = z.object({
  operacion_id: z.string().uuid(),
  monto_autorizado_centavos: z.number(),
  monto_utilizado_centavos: z.number(),
  cuotas_recalculadas: z.boolean(),
  cuotas_actualizadas: z.number(),
  factura_estado: z.string().nullable().optional(),
  diferencia_centavos: z.number().nullable().optional(),
  pago_id: z.string().uuid().nullable().optional(),
});

export type ResultadoUsoOrden = z.infer<typeof usoOrdenResultadoSchema>;

export async function rpcCrearOrdenConsumo(params: {
  p_afiliado: string;
  p_sucursal: string;
  p_monto_centavos: number;
}): Promise<Resultado<string>> {
  return callRpc('rpc_crear_orden_consumo', params, uuidSchema);
}

export async function rpcRegistrarUsoOrden(params: {
  p_operacion: string;
  p_monto_final_centavos: number;
  p_ticket_numero?: string | null;
  p_ticket_path?: string | null;
  p_factura_numero?: string | null;
  p_factura_fecha?: string | null;
  p_factura_importe?: number | null;
  p_archivo_path?: string | null;
}): Promise<Resultado<ResultadoUsoOrden>> {
  return callRpc('rpc_registrar_uso_orden', params, usoOrdenResultadoSchema);
}
