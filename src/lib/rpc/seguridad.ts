import 'server-only';

import { z } from 'zod';

import { sincronizarRolesAuth } from '@/lib/auth/activacion';
import { crearClienteAdmin } from '@/lib/supabase/admin';
import type { Resultado } from '@/types/dominio';
import { callRpc, callRpcVoid } from './base';

// ---------------------------------------------------------------------------
// Role & capability management
// ---------------------------------------------------------------------------

const asignacionSchema = z.string().uuid();

export async function rpcAsignarRol(params: {
  p_usuario: string;
  p_rol: string;
  p_comercio?: string;
  p_sucursal?: string;
}): Promise<Resultado<string>> {
  const res = await callRpc('rpc_asignar_rol', params, asignacionSchema);
  if (!res.ok) return res;

  try {
    await sincronizarRolesAuth(params.p_usuario);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Error al sincronizar roles en Auth.';
    return { ok: false, codigo: 'MUTUAL_SYNC_ROLES', mensaje: msg };
  }

  return res;
}

export async function rpcQuitarRol(params: { p_id: string }): Promise<Resultado<null>> {
  const admin = crearClienteAdmin();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: rolRow } = await (admin.from('usuario_rol') as any)
    .select('usuario_id')
    .eq('id', params.p_id)
    .maybeSingle();

  const res = await callRpcVoid('rpc_quitar_rol', params);
  if (!res.ok) return res;

  const usuarioId = (rolRow as { usuario_id?: string } | null)?.usuario_id;
  if (usuarioId) {
    try {
      await sincronizarRolesAuth(usuarioId);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Error al sincronizar roles en Auth.';
      return { ok: false, codigo: 'MUTUAL_SYNC_ROLES', mensaje: msg };
    }
  }

  return res;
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
