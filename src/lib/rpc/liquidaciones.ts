import 'server-only';

import { z } from 'zod';

import type { Resultado } from '@/types/dominio';
import { callRpc, callRpcVoid, jsonSchema } from './base';

const uuidSchema = z.string().uuid();

// ---------------------------------------------------------------------------
// Payroll receipts
// ---------------------------------------------------------------------------

export async function rpcVerificarRecibo(params: {
  p_recibo: string;
  p_sueldo_neto_centavos: number;
  p_otros_descuentos_centavos?: number;
}): Promise<Resultado<null>> {
  return callRpcVoid('rpc_verificar_recibo', params);
}

export async function rpcRechazarRecibo(params: {
  p_recibo: string;
  p_motivo: string;
}): Promise<Resultado<null>> {
  return callRpcVoid('rpc_rechazar_recibo', params);
}

// ---------------------------------------------------------------------------
// Settlements
// ---------------------------------------------------------------------------

export async function rpcGenerarLiquidacion(params: {
  p_empresa: string;
  p_mes: string;
}): Promise<Resultado<string>> {
  return callRpc('rpc_generar_liquidacion', params, uuidSchema);
}

export async function rpcEnviarLiquidacion(params: {
  p_liquidacion: string;
}): Promise<Resultado<null>> {
  return callRpcVoid('rpc_enviar_liquidacion', params);
}

export async function rpcRegistrarDeposito(params: {
  p_liquidacion: string;
  p_fecha: string;
  p_monto_centavos: number;
  p_comprobante_path?: string | null;
}): Promise<Resultado<null>> {
  return callRpcVoid('rpc_registrar_deposito', params);
}

export async function rpcConciliarLiquidacion(params: {
  p_liquidacion: string;
  p_lineas: unknown;
}): Promise<Resultado<unknown>> {
  return callRpc('rpc_conciliar_liquidacion', params, jsonSchema);
}
