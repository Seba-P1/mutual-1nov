import 'server-only';

import { z } from 'zod';

import { sincronizarRolesAuth } from '@/lib/auth/activacion';
import type { Resultado } from '@/types/dominio';
import { callRpc } from './base';

const uuidSchema = z.string().uuid();

export async function rpcAsignarRolEmpresa(params: {
  p_usuario: string;
  p_empresa: string;
}): Promise<Resultado<string>> {
  const res = await callRpc('rpc_asignar_rol_empresa', params, uuidSchema);
  if (!res.ok) return res;

  try {
    await sincronizarRolesAuth(params.p_usuario);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Error al sincronizar roles en Auth.';
    return { ok: false, codigo: 'MUTUAL_SYNC_ROLES', mensaje: msg };
  }

  return res;
}
