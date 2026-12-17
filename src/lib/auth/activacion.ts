import 'server-only';

import {
  construirEnlaceWhatsappActivacion,
  emailSinteticoPorDni,
  generarClaveTemporal,
  normalizarDni,
} from '@/lib/auth/identidad';
import { crearClienteAdmin } from '@/lib/supabase/admin';

export interface ResultadoActivacionAcceso {
  ok: boolean;
  mensaje: string;
  userId?: string;
  whatsappUrl?: string;
  email?: string;
  claveTemporal?: string;
}

/**
 * Reads active roles from `public.usuario_rol` and mirrors them into
 * Supabase Auth `app_metadata.roles` so the Edge middleware stays in sync.
 */
export async function sincronizarRolesAuth(
  usuarioId: string,
  opciones?: { debeCambiarClave?: boolean },
): Promise<string[]> {
  const admin = crearClienteAdmin();

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: rolesData, error: errorRoles } = await (admin.from('usuario_rol') as any)
    .select('rol')
    .eq('usuario_id', usuarioId)
    .eq('activo', true);

  if (errorRoles) {
    throw new Error(`No se pudieron leer los roles del usuario: ${errorRoles.message}`);
  }

  const roles = [
    ...new Set(((rolesData ?? []) as Array<{ rol: string }>).map((r) => r.rol).filter(Boolean)),
  ];

  const { data: authData, error: errorGetUser } = await admin.auth.admin.getUserById(usuarioId);
  if (errorGetUser || !authData?.user) {
    throw new Error(
      `No se encontró el usuario en Auth para sincronizar roles: ${errorGetUser?.message ?? 'desconocido'}`,
    );
  }

  const appMetadataActual =
    (authData.user.app_metadata as Record<string, unknown> | undefined) ?? {};
  const nuevoAppMetadata: Record<string, unknown> = {
    ...appMetadataActual,
    roles,
  };

  if (opciones?.debeCambiarClave !== undefined) {
    nuevoAppMetadata.debe_cambiar_clave = opciones.debeCambiarClave;
  }

  const { error: errorUpdate } = await admin.auth.admin.updateUserById(usuarioId, {
    app_metadata: nuevoAppMetadata,
  });

  if (errorUpdate) {
    throw new Error(`No se pudo sincronizar app_metadata.roles en Auth: ${errorUpdate.message}`);
  }

  return roles;
}

async function encontrarUsuarioPorEmail(
  admin: ReturnType<typeof crearClienteAdmin>,
  email: string,
): Promise<string | null> {
  let page = 1;
  const perPage = 200;

  while (page <= 20) {
    const { data, error } = await admin.auth.admin.listUsers({ page, perPage });
    if (error || !data?.users?.length) break;

    const match = data.users.find((u) => u.email?.toLowerCase() === email.toLowerCase());
    if (match) return match.id;

    if (data.users.length < perPage) break;
    page++;
  }

  return null;
}

async function asegurarUsuarioPorDni(params: {
  dni: string;
  nombre: string;
  apellido?: string;
  tipoAcceso: 'afiliado' | 'comercio';
  claveTemporal: string;
  perfilExistenteId?: string | null;
}): Promise<{ userId: string; recienCreado: boolean; syntheticEmail: string }> {
  const admin = crearClienteAdmin();
  const dniLimpio = normalizarDni(params.dni);
  const syntheticEmail = emailSinteticoPorDni(dniLimpio);

  // 1. Check if a profile already exists for this ID or DNI
  let existingUserId: string | null = params.perfilExistenteId ?? null;
  if (!existingUserId) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data: perfil } = await (admin.from('perfiles') as any)
      .select('id')
      .eq('dni', dniLimpio)
      .maybeSingle();
    if (perfil?.id) {
      existingUserId = perfil.id as string;
    }
  }

  if (existingUserId) {
    const { error: errorUpdate } = await admin.auth.admin.updateUserById(existingUserId, {
      email: syntheticEmail,
      password: params.claveTemporal,
      email_confirm: true,
    });
    if (errorUpdate) {
      throw new Error(`No se pudo actualizar la cuenta existente: ${errorUpdate.message}`);
    }
    return { userId: existingUserId, recienCreado: false, syntheticEmail };
  }

  // 2. Try creating the Auth user directly
  const { data: created, error: createError } = await admin.auth.admin.createUser({
    email: syntheticEmail,
    password: params.claveTemporal,
    email_confirm: true,
    user_metadata: {
      nombre: params.nombre,
      ...(params.apellido ? { apellido: params.apellido } : {}),
      dni: dniLimpio,
      tipo_acceso: params.tipoAcceso,
    },
  });

  if (!createError && created?.user) {
    return { userId: created.user.id, recienCreado: true, syntheticEmail };
  }

  // 3. Fallback if Auth user existed without a perfil row
  const foundId = await encontrarUsuarioPorEmail(admin, syntheticEmail);
  if (!foundId) {
    throw new Error(
      `No se pudo crear la cuenta de acceso: ${createError?.message ?? 'error desconocido'}`,
    );
  }

  const { error: errorUpdate } = await admin.auth.admin.updateUserById(foundId, {
    password: params.claveTemporal,
    email_confirm: true,
  });
  if (errorUpdate) {
    throw new Error(`No se pudo restablecer la clave de acceso: ${errorUpdate.message}`);
  }

  return { userId: foundId, recienCreado: false, syntheticEmail };
}

/**
 * Creates or resets an affiliate's portal account, links it via `fn_vincular_afiliado`,
 * syncs `app_metadata.roles`, marks first-login password change, and builds WhatsApp URL.
 */
export async function activarCuentaAfiliado(params: {
  afiliadoId: string;
  dni: string;
  nombre: string;
  telefono: string;
  perfilId?: string | null;
  urlIngreso?: string;
}): Promise<ResultadoActivacionAcceso> {
  const admin = crearClienteAdmin();
  const claveTemporal = generarClaveTemporal();
  const dniLimpio = normalizarDni(params.dni);

  let userId: string | null = null;
  let recienCreado = false;

  try {
    const resUser = await asegurarUsuarioPorDni({
      dni: dniLimpio,
      nombre: params.nombre,
      tipoAcceso: 'afiliado',
      claveTemporal,
      perfilExistenteId: params.perfilId ?? null,
    });
    userId = resUser.userId;
    recienCreado = resUser.recienCreado;

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error: vincularError } = await (admin.rpc as any)('fn_vincular_afiliado', {
      p_afiliado: params.afiliadoId,
      p_usuario: userId,
    });

    if (vincularError) {
      throw new Error(`Error al vincular el perfil de afiliado: ${vincularError.message}`);
    }

    await sincronizarRolesAuth(userId, { debeCambiarClave: true });

    const { whatsappUrl } = construirEnlaceWhatsappActivacion({
      tipo: 'afiliado',
      nombre: params.nombre,
      dni: dniLimpio,
      telefono: params.telefono,
      claveTemporal,
      ...(params.urlIngreso ? { urlIngreso: params.urlIngreso } : {}),
    });

    return {
      ok: true,
      mensaje: 'Acceso activado correctamente.',
      whatsappUrl,
      email: resUser.syntheticEmail,
      claveTemporal,
    };
  } catch (err: unknown) {
    if (recienCreado && userId) {
      await admin.auth.admin.deleteUser(userId).catch(() => {});
    }
    const msg = err instanceof Error ? err.message : 'Error desconocido';
    return { ok: false, mensaje: msg };
  }
}

/**
 * Creates or resets a merchant admin account, links it via `fn_vincular_admin_comercio`,
 * syncs `app_metadata.roles`, marks first-login password change, and builds WhatsApp URL.
 */
export async function activarCuentaAdminComercio(params: {
  comercioId: string;
  contactoDni: string;
  contactoNombre: string;
  contactoApellido: string;
  contactoTelefono: string;
  urlIngreso?: string;
}): Promise<ResultadoActivacionAcceso> {
  const admin = crearClienteAdmin();
  const claveTemporal = generarClaveTemporal();
  const dniLimpio = normalizarDni(params.contactoDni);

  let userId: string | null = null;
  let recienCreado = false;

  try {
    const resUser = await asegurarUsuarioPorDni({
      dni: dniLimpio,
      nombre: params.contactoNombre,
      apellido: params.contactoApellido,
      tipoAcceso: 'comercio',
      claveTemporal,
    });
    userId = resUser.userId;
    recienCreado = resUser.recienCreado;

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error: vincularError } = await (admin.rpc as any)('fn_vincular_admin_comercio', {
      p_usuario: userId,
      p_comercio: params.comercioId,
      p_nombre: params.contactoNombre.trim(),
      p_apellido: params.contactoApellido.trim(),
      p_dni: dniLimpio,
    });

    if (vincularError) {
      throw new Error(`Error al vincular el administrador de comercio: ${vincularError.message}`);
    }

    await sincronizarRolesAuth(userId, { debeCambiarClave: true });

    const { whatsappUrl } = construirEnlaceWhatsappActivacion({
      tipo: 'comercio',
      nombre: params.contactoNombre,
      dni: dniLimpio,
      telefono: params.contactoTelefono,
      claveTemporal,
      ...(params.urlIngreso ? { urlIngreso: params.urlIngreso } : {}),
    });

    return {
      ok: true,
      mensaje: 'Acceso de comercio activado correctamente.',
      userId,
      whatsappUrl,
      email: resUser.syntheticEmail,
      claveTemporal,
    };
  } catch (err: unknown) {
    if (recienCreado && userId) {
      await admin.auth.admin.deleteUser(userId).catch(() => {});
    }
    const msg = err instanceof Error ? err.message : 'Error desconocido';
    return { ok: false, mensaje: msg };
  }
}

/**
 * Creates or resets a seller account for a merchant (`rol = 'vendedor'`),
 * syncs `app_metadata.roles`, and marks mandatory password change on first login.
 */
export async function activarCuentaVendedorComercio(params: {
  comercioId: string;
  sucursalId?: string | null;
  dni: string;
  nombre: string;
  apellido: string;
  telefono: string;
  urlIngreso?: string;
}): Promise<ResultadoActivacionAcceso> {
  const admin = crearClienteAdmin();
  const claveTemporal = generarClaveTemporal();
  const dniLimpio = normalizarDni(params.dni);

  let userId: string | null = null;
  let recienCreado = false;

  try {
    const resUser = await asegurarUsuarioPorDni({
      dni: dniLimpio,
      nombre: params.nombre.trim(),
      apellido: params.apellido.trim(),
      tipoAcceso: 'comercio',
      claveTemporal,
    });
    userId = resUser.userId;
    recienCreado = resUser.recienCreado;

    // Ensure perfil row exists
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (admin.from('perfiles') as any).upsert(
      {
        id: userId,
        nombre: params.nombre.trim(),
        apellido: params.apellido.trim(),
        dni: dniLimpio,
        ...(params.telefono ? { telefono_whatsapp: params.telefono.replace(/\D/g, '') } : {}),
      },
      { onConflict: 'id' },
    );

    // Ensure active seller role row
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data: rolExistente } = await (admin.from('usuario_rol') as any)
      .select('id, activo')
      .eq('usuario_id', userId)
      .eq('rol', 'vendedor')
      .eq('comercio_id', params.comercioId)
      .maybeSingle();

    if (rolExistente?.id) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      await (admin.from('usuario_rol') as any)
        .update({ activo: true, sucursal_id: params.sucursalId || null })
        .eq('id', rolExistente.id);
    } else {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { error: rolError } = await (admin.from('usuario_rol') as any).insert({
        usuario_id: userId,
        rol: 'vendedor',
        comercio_id: params.comercioId,
        sucursal_id: params.sucursalId || null,
        activo: true,
      });
      if (rolError) {
        throw new Error(`No se pudo asignar el rol de vendedor: ${rolError.message}`);
      }
    }

    await sincronizarRolesAuth(userId, { debeCambiarClave: true });

    const { whatsappUrl } = construirEnlaceWhatsappActivacion({
      tipo: 'comercio',
      nombre: params.nombre,
      dni: dniLimpio,
      telefono: params.telefono,
      claveTemporal,
      ...(params.urlIngreso ? { urlIngreso: params.urlIngreso } : {}),
    });

    return {
      ok: true,
      mensaje: 'Acceso de vendedor habilitado correctamente.',
      userId,
      whatsappUrl,
      email: resUser.syntheticEmail,
      claveTemporal,
    };
  } catch (err: unknown) {
    if (recienCreado && userId) {
      await admin.auth.admin.deleteUser(userId).catch(() => {});
    }
    const msg = err instanceof Error ? err.message : 'Error desconocido';
    return { ok: false, mensaje: msg };
  }
}

/**
 * Creates or resets a company HR/payroll contact account (`rol = 'empresa'`),
 * links it via `fn_vincular_usuario_empresa`, and marks mandatory first-login password change.
 */
export async function activarCuentaEmpresa(params: {
  empresaId: string;
  dni: string;
  nombre: string;
  apellido: string;
  telefono: string;
  urlIngreso?: string;
}): Promise<ResultadoActivacionAcceso> {
  const admin = crearClienteAdmin();
  const claveTemporal = generarClaveTemporal();
  const dniLimpio = normalizarDni(params.dni);

  let userId: string | null = null;
  let recienCreado = false;

  try {
    const resUser = await asegurarUsuarioPorDni({
      dni: dniLimpio,
      nombre: params.nombre.trim(),
      apellido: params.apellido.trim(),
      tipoAcceso: 'comercio',
      claveTemporal,
    });
    userId = resUser.userId;
    recienCreado = resUser.recienCreado;

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error: vincularError } = await (admin.rpc as any)('fn_vincular_usuario_empresa', {
      p_usuario: userId,
      p_empresa: params.empresaId,
      p_nombre: params.nombre.trim(),
      p_apellido: params.apellido.trim(),
      p_dni: dniLimpio,
    });

    if (vincularError) {
      throw new Error(`Error al vincular el usuario de empresa: ${vincularError.message}`);
    }

    await sincronizarRolesAuth(userId, { debeCambiarClave: true });

    const { whatsappUrl } = construirEnlaceWhatsappActivacion({
      tipo: 'comercio',
      nombre: params.nombre,
      dni: dniLimpio,
      telefono: params.telefono,
      claveTemporal,
      ...(params.urlIngreso ? { urlIngreso: params.urlIngreso } : {}),
    });

    return {
      ok: true,
      mensaje: 'Acceso de empresa activado correctamente.',
      userId,
      whatsappUrl,
      email: resUser.syntheticEmail,
      claveTemporal,
    };
  } catch (err: unknown) {
    if (recienCreado && userId) {
      await admin.auth.admin.deleteUser(userId).catch(() => {});
    }
    const msg = err instanceof Error ? err.message : 'Error desconocido';
    return { ok: false, mensaje: msg };
  }
}

/**
 * Creates or resets a staff or external user Auth account and ensures a `perfiles` row,
 * ready to be linked to any role via `rpc_asignar_rol` or `rpc_asignar_rol_empresa`.
 */
export async function crearAccesoPorDni(params: {
  dni: string;
  nombre: string;
  apellido: string;
  telefono?: string;
}): Promise<ResultadoActivacionAcceso> {
  const admin = crearClienteAdmin();
  const claveTemporal = generarClaveTemporal();
  const dniLimpio = normalizarDni(params.dni);

  let userId: string | null = null;
  let recienCreado = false;

  try {
    const resUser = await asegurarUsuarioPorDni({
      dni: dniLimpio,
      nombre: params.nombre.trim(),
      apellido: params.apellido.trim(),
      tipoAcceso: 'comercio',
      claveTemporal,
    });
    userId = resUser.userId;
    recienCreado = resUser.recienCreado;

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (admin.from('perfiles') as any).upsert(
      {
        id: userId,
        nombre: params.nombre.trim(),
        apellido: params.apellido.trim(),
        dni: dniLimpio,
        ...(params.telefono ? { telefono: params.telefono.replace(/\D/g, '') } : {}),
      },
      { onConflict: 'id' },
    );

    await sincronizarRolesAuth(userId, { debeCambiarClave: true });

    return {
      ok: true,
      mensaje: 'Cuenta de usuario creada correctamente.',
      userId,
      email: resUser.syntheticEmail,
      claveTemporal,
    };
  } catch (err: unknown) {
    if (recienCreado && userId) {
      await admin.auth.admin.deleteUser(userId).catch(() => {});
    }
    const msg = err instanceof Error ? err.message : 'Error desconocido';
    return { ok: false, mensaje: msg };
  }
}
