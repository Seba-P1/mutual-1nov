import 'server-only';

import { z } from 'zod';

import type { Modulos, Resultado } from '@/types/dominio';
import { callRpc, callRpcVoid } from './base';

// ---------------------------------------------------------------------------
// Module management
// ---------------------------------------------------------------------------

const modulosSchema: z.ZodType<Modulos> = z.record(z.string(), z.boolean()).transform((val) => ({
  financiacion: val['financiacion'] ?? false,
  compras_contado: val['compras_contado'] ?? false,
  credencial_qr: val['credencial_qr'] ?? false,
  solicitudes: val['solicitudes'] ?? false,
  liquidaciones: val['liquidaciones'] ?? false,
  pagos: val['pagos'] ?? false,
  ...val,
}));

export async function rpcModulosActivos(
  params: {
    p_comercio?: string;
  } = {},
): Promise<Resultado<Modulos>> {
  return callRpc('rpc_modulos_activos', params, modulosSchema);
}

export async function rpcSetModuloComercio(params: {
  p_comercio: string;
  p_modulo: string;
  p_habilitado: boolean;
  p_motivo?: string;
}): Promise<Resultado<null>> {
  return callRpcVoid('rpc_set_modulo_comercio', params);
}

// ---------------------------------------------------------------------------
// Applications / registration requests
// ---------------------------------------------------------------------------

export async function rpcAprobarSolicitudAfiliacion(params: {
  p_id: string;
  p_empresa?: string;
}): Promise<Resultado<unknown>> {
  return callRpc('rpc_aprobar_solicitud_afiliacion', params, z.unknown());
}

export async function rpcAprobarSolicitudComercio(params: {
  p_id: string;
  p_rubro: string;
  p_sucursal_nombre?: string;
  p_sucursal_direccion?: string;
}): Promise<Resultado<unknown>> {
  return callRpc('rpc_aprobar_solicitud_comercio', params, z.unknown());
}

export async function rpcRechazarSolicitud(params: {
  p_tipo: string;
  p_id: string;
  p_motivo: string;
}): Promise<Resultado<null>> {
  return callRpcVoid('rpc_rechazar_solicitud', params);
}
