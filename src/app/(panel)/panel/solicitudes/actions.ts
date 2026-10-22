'use server';

import { randomBytes } from 'crypto';
import { revalidatePath } from 'next/cache';

import { requireUsuario, tieneCapacidad } from '@/lib/auth/guardas';
import {
  aprobarSolicitudAfiliacion,
  aprobarSolicitudComercio,
  rechazarSolicitud,
  type ResultadoAprobacionAfiliacion,
  type ResultadoAprobacionComercio,
} from '@/lib/rpc/solicitudes';
import { crearClienteAdmin } from '@/lib/supabase/admin';

function generarClaveTemporal(): string {
  const bytes = randomBytes(4).toString('hex');
  return `Mut1N@${bytes}`;
}

function normalizarTelefonoParaWa(telefono: string): string {
  const digitos = telefono.replace(/\D/g, '');
  if (digitos.startsWith('549')) return digitos;
  if (digitos.startsWith('54')) return `549${digitos.slice(2)}`;
  if (digitos.startsWith('0')) return `549${digitos.slice(1)}`;
  return `549${digitos}`;
}

export interface AccionAprobarAfiliacionRes {
  ok: boolean;
  mensaje: string;
  datos?: ResultadoAprobacionAfiliacion;
}

export async function aprobarAfiliacionAction(
  solicitudId: string,
  empresaId?: string | null,
): Promise<AccionAprobarAfiliacionRes> {
  const usuario = await requireUsuario();
  if (!tieneCapacidad(usuario, 'solicitudes.afiliacion.gestionar')) {
    return { ok: false, mensaje: 'No tenés permisos para gestionar solicitudes de afiliación.' };
  }

  const res = await aprobarSolicitudAfiliacion(solicitudId, empresaId);
  if (!res.ok) {
    return { ok: false, mensaje: res.mensaje };
  }

  revalidatePath('/panel/solicitudes');
  return {
    ok: true,
    mensaje: res.dato.ya_existia
      ? 'Solicitud aprobada y vinculada a un afiliado preexistente.'
      : 'Solicitud aprobada con éxito.',
    datos: res.dato,
  };
}

export interface AccionAprobarComercioRes {
  ok: boolean;
  mensaje: string;
  datos?: ResultadoAprobacionComercio;
}

export async function aprobarComercioAction(
  solicitudId: string,
  rubroId?: string | null,
  publicar = false,
): Promise<AccionAprobarComercioRes> {
  const usuario = await requireUsuario();
  if (!tieneCapacidad(usuario, 'solicitudes.comercio.gestionar')) {
    return { ok: false, mensaje: 'No tenés permisos para gestionar solicitudes de comercios.' };
  }

  const res = await aprobarSolicitudComercio(solicitudId, rubroId, publicar);
  if (!res.ok) {
    return { ok: false, mensaje: res.mensaje };
  }

  revalidatePath('/panel/solicitudes');
  return {
    ok: true,
    mensaje: 'Comercio aprobado correctamente y sucursal principal creada.',
    datos: res.dato,
  };
}

export async function rechazarSolicitudAction(
  tipo: 'afiliacion' | 'comercio',
  solicitudId: string,
  motivo: string,
): Promise<{ ok: boolean; mensaje: string }> {
  const usuario = await requireUsuario();
  const capacidad =
    tipo === 'afiliacion' ? 'solicitudes.afiliacion.gestionar' : 'solicitudes.comercio.gestionar';

  if (!tieneCapacidad(usuario, capacidad)) {
    return { ok: false, mensaje: 'No tenés permisos para rechazar esta solicitud.' };
  }

  if (!motivo || motivo.trim().length === 0) {
    return { ok: false, mensaje: 'El motivo de rechazo es obligatorio.' };
  }

  const res = await rechazarSolicitud(tipo, solicitudId, motivo.trim());
  if (!res.ok) {
    return { ok: false, mensaje: res.mensaje };
  }

  revalidatePath('/panel/solicitudes');
  return { ok: true, mensaje: 'Solicitud rechazada con el motivo especificado.' };
}

export interface AccionActivarAccesoRes {
  ok: boolean;
  mensaje: string;
  whatsappUrl?: string;
  email?: string;
  claveTemporal?: string;
}

export async function activarAccesoAfiliadoAction(params: {
  afiliadoId: string;
  telefono: string;
  nombre: string;
  dni: string;
}): Promise<AccionActivarAccesoRes> {
  const usuario = await requireUsuario();
  if (!tieneCapacidad(usuario, 'solicitudes.afiliacion.gestionar')) {
    return { ok: false, mensaje: 'No tenés permisos para activar accesos de afiliados.' };
  }

  try {
    const admin = crearClienteAdmin();
    const syntheticEmail = `${params.dni}@afiliados.mutual.local`;
    const tempPassword = generarClaveTemporal();

    // Check if auth user already exists for this email
    let userId: string;
    const { data: userCreated, error: createError } = await admin.auth.admin.createUser({
      email: syntheticEmail,
      password: tempPassword,
      email_confirm: true,
      user_metadata: {
        nombre: params.nombre,
        dni: params.dni,
        tipo_acceso: 'afiliado',
      },
    });

    if (createError) {
      // User might already exist in auth, attempt password reset / update
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { data: listData } = await (admin.auth.admin as any).listUsers();
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const existingUser = listData?.users?.find((u: any) => u.email === syntheticEmail);
      if (!existingUser) {
        return {
          ok: false,
          mensaje: `No se pudo crear la cuenta de acceso: ${createError.message}`,
        };
      }
      userId = existingUser.id;
      await admin.auth.admin.updateUserById(userId, { password: tempPassword });
    } else {
      userId = userCreated.user.id;
    }

    // Call fn_vincular_afiliado via admin client
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error: vincularError } = await (admin.rpc as any)('fn_vincular_afiliado', {
      p_afiliado: params.afiliadoId,
      p_usuario: userId,
    });

    if (vincularError) {
      return {
        ok: false,
        mensaje: `Error al vincular el perfil de afiliado: ${vincularError.message}`,
      };
    }

    const waNum = normalizarTelefonoParaWa(params.telefono);
    const mensajeTexto = `¡Hola ${params.nombre}! Te damos la bienvenida a la Asociación Mutual Unidad 1° de Noviembre.\n\nTu acceso ya se encuentra habilitado para visualizar tu credencial digital y consultar comercios con descuento.\n\nAcceso: https://ascmutualunidad1nov.com.ar/ingresar\nUsuario (DNI): ${params.dni}\nClave temporal: ${tempPassword}\n\nPor seguridad, recordá cambiar tu contraseña luego del primer ingreso.`;
    const whatsappUrl = `https://wa.me/${waNum}?text=${encodeURIComponent(mensajeTexto)}`;

    revalidatePath('/panel/solicitudes');
    return {
      ok: true,
      mensaje: 'Acceso activado correctamente.',
      whatsappUrl,
      email: syntheticEmail,
      claveTemporal: tempPassword,
    };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Error desconocido';
    return { ok: false, mensaje: `Ocurrió un error al activar el acceso: ${msg}` };
  }
}

export async function activarAccesoComercioAction(params: {
  comercioId: string;
  contactoDni: string;
  contactoNombre: string;
  contactoApellido: string;
  contactoTelefono: string;
}): Promise<AccionActivarAccesoRes> {
  const usuario = await requireUsuario();
  if (!tieneCapacidad(usuario, 'solicitudes.comercio.gestionar')) {
    return { ok: false, mensaje: 'No tenés permisos para activar accesos de comercios.' };
  }

  try {
    const admin = crearClienteAdmin();
    const syntheticEmail = `${params.contactoDni}@comercios.mutual.local`;
    const tempPassword = generarClaveTemporal();

    let userId: string;
    const { data: userCreated, error: createError } = await admin.auth.admin.createUser({
      email: syntheticEmail,
      password: tempPassword,
      email_confirm: true,
      user_metadata: {
        nombre: params.contactoNombre,
        apellido: params.contactoApellido,
        dni: params.contactoDni,
        tipo_acceso: 'comercio',
      },
    });

    if (createError) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { data: listData } = await (admin.auth.admin as any).listUsers();
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const existingUser = listData?.users?.find((u: any) => u.email === syntheticEmail);
      if (!existingUser) {
        return {
          ok: false,
          mensaje: `No se pudo crear la cuenta del comercio: ${createError.message}`,
        };
      }
      userId = existingUser.id;
      await admin.auth.admin.updateUserById(userId, { password: tempPassword });
    } else {
      userId = userCreated.user.id;
    }

    // Call fn_vincular_admin_comercio via admin client
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error: vincularError } = await (admin.rpc as any)('fn_vincular_admin_comercio', {
      p_usuario: userId,
      p_comercio: params.comercioId,
      p_nombre: params.contactoNombre,
      p_apellido: params.contactoApellido,
      p_dni: params.contactoDni,
    });

    if (vincularError) {
      return {
        ok: false,
        mensaje: `Error al vincular el administrador de comercio: ${vincularError.message}`,
      };
    }

    const waNum = normalizarTelefonoParaWa(params.contactoTelefono);
    const mensajeTexto = `¡Hola ${params.contactoNombre}! Tu comercio ha sido adherido exitosamente a la red de beneficios de la Asociación Mutual Unidad 1° de Noviembre.\n\nYa podés ingresar a tu panel para gestionar tus sucursales y escanear las credenciales de los afiliados:\n\nAcceso: https://ascmutualunidad1nov.com.ar/ingresar\nUsuario (DNI): ${params.contactoDni}\nClave temporal: ${tempPassword}\n\nPor seguridad, te sugerimos cambiar tu contraseña al ingresar.`;
    const whatsappUrl = `https://wa.me/${waNum}?text=${encodeURIComponent(mensajeTexto)}`;

    revalidatePath('/panel/solicitudes');
    return {
      ok: true,
      mensaje: 'Acceso activado correctamente.',
      whatsappUrl,
      email: syntheticEmail,
      claveTemporal: tempPassword,
    };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Error desconocido';
    return { ok: false, mensaje: `Ocurrió un error al activar el acceso: ${msg}` };
  }
}
