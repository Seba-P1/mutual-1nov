'use server';

import { revalidatePath } from 'next/cache';

import {
  activarCuentaEmpresa,
  crearAccesoPorDni,
  sincronizarRolesAuth,
} from '@/lib/auth/activacion';
import { requireCapacidad } from '@/lib/auth/guardas';
import { esSuperAdminActivo, restablecerMfaDeUsuario } from '@/lib/auth/mfa';
import { rpcAsignarRol, rpcQuitarRol, rpcSetCapacidadRol } from '@/lib/rpc/seguridad';
import { rpcAsignarRolEmpresa } from '@/lib/rpc/usuarios';
import { crearClienteAdmin } from '@/lib/supabase/admin';

export async function asignarRolPanelAction(formData: FormData): Promise<{
  ok: boolean;
  mensaje: string;
}> {
  await requireCapacidad('usuarios.gestionar');

  const usuarioId = String(formData.get('usuarioId') ?? '').trim();
  const rol = String(formData.get('rol') ?? '').trim();
  const comercioId = String(formData.get('comercioId') ?? '').trim();
  const sucursalId = String(formData.get('sucursalId') ?? '').trim();
  const empresaId = String(formData.get('empresaId') ?? '').trim();

  if (!usuarioId || !rol) {
    return { ok: false, mensaje: 'Seleccioná un usuario y un rol.' };
  }

  if (rol === 'empresa') {
    if (!empresaId) {
      return { ok: false, mensaje: 'Para el rol empresa debés seleccionar la empresa.' };
    }
    const res = await rpcAsignarRolEmpresa({ p_usuario: usuarioId, p_empresa: empresaId });
    if (!res.ok) return { ok: false, mensaje: res.mensaje };
  } else {
    const res = await rpcAsignarRol({
      p_usuario: usuarioId,
      p_rol: rol,
      ...(comercioId ? { p_comercio: comercioId } : {}),
      ...(sucursalId ? { p_sucursal: sucursalId } : {}),
    });
    if (!res.ok) return { ok: false, mensaje: res.mensaje };
  }

  await sincronizarRolesAuth(usuarioId);
  revalidatePath('/panel/usuarios');
  return { ok: true, mensaje: 'Rol asignado y permisos sincronizados.' };
}

export async function quitarRolPanelAction(usuarioRolId: string): Promise<{
  ok: boolean;
  mensaje: string;
}> {
  await requireCapacidad('usuarios.gestionar');
  if (!usuarioRolId) return { ok: false, mensaje: 'Identificador de rol inválido.' };

  const admin = crearClienteAdmin();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: rolRow } = await (admin.from('usuario_rol') as any)
    .select('usuario_id')
    .eq('id', usuarioRolId)
    .maybeSingle();

  const res = await rpcQuitarRol({ p_id: usuarioRolId });
  if (!res.ok) return { ok: false, mensaje: res.mensaje };

  const usuarioId = (rolRow as { usuario_id?: string } | null)?.usuario_id;
  if (usuarioId) {
    await sincronizarRolesAuth(usuarioId);
  }

  revalidatePath('/panel/usuarios');
  return { ok: true, mensaje: 'Rol revocado correctamente.' };
}

export async function setCapacidadRolPanelAction(
  rol: string,
  capacidad: string,
  habilitar: boolean,
): Promise<{ ok: boolean; mensaje: string }> {
  await requireCapacidad('config.roles.editar');
  const res = await rpcSetCapacidadRol({
    p_rol: rol,
    p_capacidad: capacidad,
    p_habilitar: habilitar,
  });
  if (!res.ok) return { ok: false, mensaje: res.mensaje };
  revalidatePath('/panel/usuarios');
  return {
    ok: true,
    mensaje: habilitar
      ? `Capacidad "${capacidad}" habilitada para ${rol}.`
      : `Capacidad "${capacidad}" quitada de ${rol}.`,
  };
}

export async function crearUsuarioConAccesoAction(formData: FormData): Promise<{
  ok: boolean;
  mensaje: string;
  claveTemporal?: string;
  whatsappUrl?: string;
}> {
  await requireCapacidad('usuarios.gestionar');

  const dni = String(formData.get('dni') ?? '').trim();
  const nombre = String(formData.get('nombre') ?? '').trim();
  const apellido = String(formData.get('apellido') ?? '').trim();
  const telefono = String(formData.get('telefono') ?? '').trim();
  const rol = String(formData.get('rol') ?? '').trim();
  const empresaId = String(formData.get('empresaId') ?? '').trim();
  const comercioId = String(formData.get('comercioId') ?? '').trim();

  if (!/^\d{6,9}$/.test(dni) || nombre.length < 2 || apellido.length < 2 || !rol) {
    return {
      ok: false,
      mensaje: 'Completá DNI (6 a 9 dígitos), nombre, apellido y rol.',
    };
  }

  if (rol === 'empresa') {
    if (!empresaId) {
      return { ok: false, mensaje: 'Seleccioná la empresa para el usuario.' };
    }
    const resEmp = await activarCuentaEmpresa({
      empresaId,
      dni,
      nombre,
      apellido,
      telefono,
    });
    if (!resEmp.ok) return { ok: false, mensaje: resEmp.mensaje };
    revalidatePath('/panel/usuarios');
    return {
      ok: true,
      mensaje: `Acceso de empresa creado para ${nombre} ${apellido}.`,
      ...(resEmp.claveTemporal ? { claveTemporal: resEmp.claveTemporal } : {}),
      ...(resEmp.whatsappUrl ? { whatsappUrl: resEmp.whatsappUrl } : {}),
    };
  }

  const cuenta = await crearAccesoPorDni({ dni, nombre, apellido, telefono });
  if (!cuenta.ok || !cuenta.userId) {
    return { ok: false, mensaje: cuenta.mensaje };
  }

  const resRol = await rpcAsignarRol({
    p_usuario: cuenta.userId,
    p_rol: rol,
    ...(comercioId ? { p_comercio: comercioId } : {}),
  });

  if (!resRol.ok) {
    return {
      ok: false,
      mensaje: `Se creó el perfil pero falló la asignación de rol: ${resRol.mensaje}`,
    };
  }

  await sincronizarRolesAuth(cuenta.userId, { debeCambiarClave: true });
  revalidatePath('/panel/usuarios');

  return {
    ok: true,
    mensaje: `Usuario ${nombre} ${apellido} creado con rol "${rol}" y cambio de clave obligatorio.`,
    ...(cuenta.claveTemporal ? { claveTemporal: cuenta.claveTemporal } : {}),
  };
}

/**
 * Resets MFA factors and recovery codes for a user. Strictly restricted to `super_admin`.
 */
export async function restablecerMfaUsuarioAction(targetUserId: string): Promise<{
  ok: boolean;
  mensaje: string;
}> {
  const usuario = await requireCapacidad('usuarios.gestionar');

  if (!esSuperAdminActivo(usuario.roles)) {
    return {
      ok: false,
      mensaje: 'Solo un Super Admin puede restablecer el segundo factor.',
    };
  }

  const limpio = targetUserId.trim();
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(limpio)) {
    return { ok: false, mensaje: 'Identificador de usuario inválido.' };
  }

  const res = await restablecerMfaDeUsuario({
    targetUserId: limpio,
    actorId: usuario.id,
  });

  if (res.ok) {
    revalidatePath('/panel/usuarios');
    revalidatePath('/panel/auditoria');
  }

  return { ok: res.ok, mensaje: res.mensaje };
}
