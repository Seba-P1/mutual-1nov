import 'server-only';

import { z } from 'zod';

import type { Resultado } from '@/types/dominio';
import { callRpc, callRpcVoid } from './base';

// ---------------------------------------------------------------------------
// Role & capability management
// ---------------------------------------------------------------------------

const asignacionSchema = z.object({
  id: z.string().uuid(),
});

export async function rpcAsignarRol(params: {
  p_usuario: string;
  p_rol: string;
  p_comercio?: string;
  p_sucursal?: string;
}): Promise<Resultado<{ id: string }>> {
  return callRpc('rpc_asignar_rol', params, asignacionSchema);
}

export async function rpcQuitarRol(params: { p_id: string }): Promise<Resultado<null>> {
  return callRpcVoid('rpc_quitar_rol', params);
}

export async function rpcSetCapacidadRol(params: {
  p_rol: string;
  p_capacidad: string;
  p_habilitar: boolean;
}): Promise<Resultado<null>> {
  return callRpcVoid('rpc_set_capacidad_rol', params);
}

export async function rpcHabilitarFamiliar(params: {
  p_familiar: string;
  p_puede: boolean;
}): Promise<Resultado<null>> {
  return callRpcVoid('rpc_habilitar_familiar', params);
}
