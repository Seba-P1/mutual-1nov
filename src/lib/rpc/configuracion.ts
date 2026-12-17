import 'server-only';

import { z } from 'zod';

import type { Resultado, ResultadoSimulacion } from '@/types/dominio';
import { callRpc, callRpcVoid, jsonSchema } from './base';

const simulacionPlanSchema: z.ZodType<ResultadoSimulacion> = z.object({
  metodo: z.string(),
  tasa_bps: z.number(),
  cuotas_n: z.number(),
  precio_lista_centavos: z.number(),
  anticipo_centavos: z.number(),
  monto_financiado_centavos: z.number(),
  cargos_centavos: z.number(),
  total_a_pagar_centavos: z.number(),
  cuota_estandar_centavos: z.number(),
  cuotas_centavos: z.array(z.number()),
  cft_tea: z.number(),
});

// ---------------------------------------------------------------------------
// Configuration: parameters, plans simulator and double-control approval
// ---------------------------------------------------------------------------

export async function rpcProponerParametro(params: {
  p_clave: string;
  p_valor: unknown;
  p_vigente_desde?: string;
  p_motivo?: string;
}): Promise<Resultado<unknown>> {
  return callRpc('rpc_proponer_parametro', params, jsonSchema);
}

export async function rpcAprobarCambio(params: {
  p_tabla: string;
  p_id: string;
  p_vigente_desde?: string;
}): Promise<Resultado<null>> {
  return callRpcVoid('rpc_aprobar_cambio', params);
}

export async function rpcRechazarCambio(params: {
  p_tabla: string;
  p_id: string;
  p_motivo: string;
}): Promise<Resultado<null>> {
  return callRpcVoid('rpc_rechazar_cambio', params);
}

export async function rpcSimularPlan(params: {
  p_plan: string;
  p_precio_centavos: number;
  p_cuotas: number;
  p_anticipo?: number;
}): Promise<Resultado<ResultadoSimulacion>> {
  return callRpc('rpc_simular_plan', params, simulacionPlanSchema);
}
