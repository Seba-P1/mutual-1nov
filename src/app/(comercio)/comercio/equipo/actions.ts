'use server';

import { revalidatePath } from 'next/cache';

import { requireCapacidad } from '@/lib/auth/guardas';
import { activarCuentaVendedorComercio } from '@/lib/auth/activacion';
import {
  aprobarSolicitudAcceso,
  obtenerSolicitudAccesoPorId,
  rechazarSolicitudAcceso,
} from '@/lib/auth/solicitudes-acceso';
import { rpcQuitarRol } from '@/lib/rpc/seguridad';
import { crearClienteAdmin } from '@/lib/supabase/admin';

export async function agregarVendedorComercioAction(formData: FormData): Promise<{
  ok: boolean;
  mensaje: string;
  claveTemporal?: string;
}> {
  const usuario = await requireCapacidad('comercio.gestionar_vendedores');
  const comercioIds = usuario.roles
    .map((r) => r.comercio_id)
    .filter((id): id is string => Boolean(id));

  const comercioId = String(formData.get('comercioId') ?? '').trim();
  const sucursalId = String(formData.get('sucursalId') ?? '').trim();
  const dni = String(formData.get('dni') ?? '').trim();
  const nombre = String(formData.get('nombre') ?? '').trim();
  const apellido = String(formData.get('apellido') ?? '').trim();
  const telefono = String(formData.get('telefono') ?? '').trim();

  if (!comercioIds.includes(comercioId) && !usuario.capacidades.includes('usuarios.gestionar')) {
    return { ok: false, mensaje: 'No tenés permiso sobre ese comercio.' };
  }

  try {
    const activacion = await activarCuentaVendedorComercio({
      comercioId,
      ...(sucursalId ? { sucursalId } : {}),
      dni,
      nombre,
      apellido,
      telefono,
    });

    if (!activacion.ok) {
      return { ok: false, mensaje: activacion.mensaje };
    }

    revalidatePath('/comercio/equipo');
    return {
      ok: true,
      mensaje: `Vendedor ${nombre} ${apellido} habilitado correctamente.`,
      ...(activacion.claveTemporal ? { claveTemporal: activacion.claveTemporal } : {}),
    };
  } catch (err: unknown) {
    return {
      ok: false,
      mensaje: err instanceof Error ? err.message : 'No se pudo habilitar al vendedor.',
    };
  }
}

export async function quitarRolEquipoComercioAction(
  usuarioRolId: string,
): Promise<{ ok: boolean; mensaje: string }> {
  const usuario = await requireCapacidad('comercio.gestionar_vendedores');
  const comercioIds = usuario.roles
    .map((r) => r.comercio_id)
    .filter((id): id is string => Boolean(id));

  const admin = crearClienteAdmin();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: rolRow } = await (admin.from('usuario_rol') as any)
    .select('comercio_id')
    .eq('id', usuarioRolId)
    .maybeSingle();

  const rowComercioId = (rolRow as { comercio_id?: string | null } | null)?.comercio_id;
  if (
    !rowComercioId ||
    (!comercioIds.includes(rowComercioId) && !usuario.capacidades.includes('usuarios.gestionar'))
  ) {
    return { ok: false, mensaje: 'No tenés permiso para quitar ese acceso.' };
  }

  const res = await rpcQuitarRol({ p_id: usuarioRolId });
  if (!res.ok) return { ok: false, mensaje: res.mensaje };

  revalidatePath('/comercio/equipo');
  return { ok: true, mensaje: 'Acceso revocado correctamente.' };
}

export async function aprobarVendedorSolicitudAction(
  solicitudId: string,
): Promise<{ ok: boolean; mensaje: string }> {
  const usuario = await requireCapacidad('comercio.gestionar_vendedores');
  const comercioIds = usuario.roles
    .map((r) => r.comercio_id)
    .filter((id): id is string => Boolean(id));

  const sol = await obtenerSolicitudAccesoPorId(solicitudId);
  if (!sol || sol.tipo !== 'comercio_vendedor' || !sol.comercio_id) {
    return { ok: false, mensaje: 'Solicitud de vendedor no encontrada.' };
  }
  if (
    !comercioIds.includes(sol.comercio_id) &&
    !usuario.capacidades.includes('usuarios.gestionar')
  ) {
    return { ok: false, mensaje: 'No tenés permiso sobre esa solicitud.' };
  }

  const res = await aprobarSolicitudAcceso({ solicitudId, revisorId: usuario.id });
  if (res.ok) {
    revalidatePath('/comercio/equipo');
    revalidatePath('/panel/solicitudes');
  }
  return res;
}

export async function rechazarVendedorSolicitudAction(
  solicitudId: string,
  motivo: string,
): Promise<{ ok: boolean; mensaje: string }> {
  const usuario = await requireCapacidad('comercio.gestionar_vendedores');
  const comercioIds = usuario.roles
    .map((r) => r.comercio_id)
    .filter((id): id is string => Boolean(id));

  const sol = await obtenerSolicitudAccesoPorId(solicitudId);
  if (!sol || sol.tipo !== 'comercio_vendedor' || !sol.comercio_id) {
    return { ok: false, mensaje: 'Solicitud de vendedor no encontrada.' };
  }
  if (
    !comercioIds.includes(sol.comercio_id) &&
    !usuario.capacidades.includes('usuarios.gestionar')
  ) {
    return { ok: false, mensaje: 'No tenés permiso sobre esa solicitud.' };
  }

  const res = await rechazarSolicitudAcceso({ solicitudId, revisorId: usuario.id, motivo });
  if (res.ok) {
    revalidatePath('/comercio/equipo');
    revalidatePath('/panel/solicitudes');
  }
  return res;
}
