import 'server-only';

import type { Resultado } from '@/types/dominio';
import { callRpc, callRpcVoid, jsonSchema } from './base';

// ---------------------------------------------------------------------------
// Configuration: parameters with double-control approval
// ---------------------------------------------------------------------------

export async function rpcProponerParametro(params: {
  p_parametro: string;
  p_valor: unknown;
  p_vigente_desde: string;
}): Promise<Resultado<unknown>> {
  return callRpc('rpc_proponer_parametro', params, jsonSchema);
}

export async function rpcAprobarCambio(params: {
  p_tabla: string;
  p_id: string;
  p_vigente_desde?: string;
}): Promise<Resultado<unknown>> {
  return callRpc('rpc_aprobar_cambio', params, jsonSchema);
}

export async function rpcRechazarCambio(params: {
  p_tabla: string;
  p_id: string;
  p_motivo: string;
}): Promise<Resultado<null>> {
  return callRpcVoid('rpc_rechazar_cambio', params);
}
