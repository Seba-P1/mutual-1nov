import 'server-only';

import { z } from 'zod';

import type { Resultado, ResultadoSimulacion } from '@/types/dominio';
import { callRpc, callRpcVoid, jsonSchema } from './base';

const simulacionPlanRawSchema = z
  .object({
    metodo: z.string(),
    tasa_mensual_bps: z.number(),
    cuotas_n: z.number(),
    precio_lista: z.number(),
    anticipo: z.number(),
    monto_financiado: z.number(),
    cargos: z.number(),
    total_a_pagar: z.number(),
    cuota: z.number(),
    cuotas: z.array(z.number()),
    cft_tea: z.number(),
  })
  .transform((raw): ResultadoSimulacion => ({
    metodo: raw.metodo,
    tasa_bps: raw.tasa_mensual_bps,
    cuotas_n: raw.cuotas_n,
    precio_lista_centavos: raw.precio_lista,
    anticipo_centavos: raw.anticipo,
    monto_financiado_centavos: raw.monto_financiado,
    cargos_centavos: raw.cargos,
    total_a_pagar_centavos: raw.total_a_pagar,
    cuota_estandar_centavos: raw.cuota,
    cuotas_centavos: raw.cuotas,
    cft_tea: raw.cft_tea,
  }));

const simulacionPlanSchema: z.ZodType<ResultadoSimulacion> = simulacionPlanRawSchema;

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
