'use server';

import { revalidatePath } from 'next/cache';

import {
  activarCuentaAdminComercio,
  activarCuentaAfiliado,
  type ResultadoActivacionAcceso,
} from '@/lib/auth/activacion';
import {
  aprobarSolicitudAcceso,
  obtenerSolicitudAccesoPorId,
  rechazarSolicitudAcceso,
  type TipoSolicitudAcceso,
} from '@/lib/auth/solicitudes-acceso';
import { requireUsuario, tieneCapacidad } from '@/lib/auth/guardas';
import {
  aprobarSolicitudAfiliacion,
  aprobarSolicitudComercio,
  rechazarSolicitud,
  type ResultadoAprobacionAfiliacion,
  type ResultadoAprobacionComercio,
} from '@/lib/rpc/solicitudes';

export type AccionActivarAccesoRes = ResultadoActivacionAcceso;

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

  const resultado = await activarCuentaAfiliado(params);
  if (resultado.ok) {
    revalidatePath('/panel/solicitudes');
    revalidatePath('/panel/afiliados');
  }
  return resultado;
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

  const resultado = await activarCuentaAdminComercio(params);
  if (resultado.ok) {
    revalidatePath('/panel/solicitudes');
    revalidatePath('/panel/comercios');
  }
  return resultado;
}

function puedeGestionarTipoAcceso(
  usuario: Parameters<typeof tieneCapacidad>[0],
  tipo: TipoSolicitudAcceso,
): boolean {
  if (tipo === 'afiliado') {
    const soloAdminPlat = usuario.roles.every((r) => r.rol === 'admin_plataforma');
    return !soloAdminPlat && tieneCapacidad(usuario, 'solicitudes.afiliacion.gestionar');
  }
  if (tipo === 'comercio_admin' || tipo === 'comercio_vendedor') {
    return (
      tieneCapacidad(usuario, 'solicitudes.comercio.gestionar') ||
      tieneCapacidad(usuario, 'usuarios.gestionar')
    );
  }
  return (
    tieneCapacidad(usuario, 'usuarios.gestionar') ||
    tieneCapacidad(usuario, 'config.calendario.editar')
  );
}

export async function aprobarSolicitudAccesoAction(
  solicitudId: string,
): Promise<{ ok: boolean; mensaje: string }> {
  const usuario = await requireUsuario();
  const sol = await obtenerSolicitudAccesoPorId(solicitudId);
  if (!sol) {
    return { ok: false, mensaje: 'No se encontró la solicitud de acceso.' };
  }
  if (!puedeGestionarTipoAcceso(usuario, sol.tipo)) {
    return { ok: false, mensaje: 'No tenés permisos para aprobar este tipo de acceso.' };
  }

  const res = await aprobarSolicitudAcceso({ solicitudId, revisorId: usuario.id });
  if (res.ok) {
    revalidatePath('/panel/solicitudes');
    revalidatePath('/panel/usuarios');
    revalidatePath('/panel/afiliados');
    revalidatePath('/panel/comercios');
    revalidatePath('/panel/empresas');
    revalidatePath('/comercio/equipo');
  }
  return res;
}

export async function rechazarSolicitudAccesoAction(
  solicitudId: string,
  motivo: string,
): Promise<{ ok: boolean; mensaje: string }> {
  const usuario = await requireUsuario();
  const sol = await obtenerSolicitudAccesoPorId(solicitudId);
  if (!sol) {
    return { ok: false, mensaje: 'No se encontró la solicitud de acceso.' };
  }
  if (!puedeGestionarTipoAcceso(usuario, sol.tipo)) {
    return { ok: false, mensaje: 'No tenés permisos para rechazar este tipo de acceso.' };
  }

  const res = await rechazarSolicitudAcceso({ solicitudId, revisorId: usuario.id, motivo });
  if (res.ok) {
    revalidatePath('/panel/solicitudes');
    revalidatePath('/comercio/equipo');
  }
  return res;
}
