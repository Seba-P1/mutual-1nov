import 'server-only';

import { sincronizarRolesAuth } from '@/lib/auth/activacion';
import { normalizarDni } from '@/lib/auth/identidad';
import { crearClienteAdmin } from '@/lib/supabase/admin';

export type TipoSolicitudAcceso = 'afiliado' | 'comercio_admin' | 'comercio_vendedor' | 'empresa';
export type EstadoSolicitudAcceso = 'pendiente' | 'aprobada' | 'rechazada';

export interface SolicitudAccesoRow {
  id: string;
  usuario_id: string;
  tipo: TipoSolicitudAcceso;
  estado: EstadoSolicitudAcceso;
  dni: string;
  nombre: string;
  apellido: string;
  telefono: string | null;
  email_contacto: string | null;
  cargo: string | null;
  empresa_id: string | null;
  comercio_id: string | null;
  sucursal_id: string | null;
  direccion_sucursal: string | null;
  motivo_rechazo: string | null;
  revisado_por: string | null;
  revisado_at: string | null;
  created_at: string;
  empresas: { nombre: string; cuit: string | null } | null;
  comercios: { nombre_fantasia: string } | null;
  sucursales: { nombre: string; direccion: string | null } | null;
}

export interface ResultadoOperacionAcceso {
  ok: boolean;
  mensaje: string;
}

export async function listarSolicitudesAcceso(filtros?: {
  estado?: EstadoSolicitudAcceso | 'todos';
  comercioIds?: string[];
  tipos?: TipoSolicitudAcceso[];
}): Promise<SolicitudAccesoRow[]> {
  const admin = crearClienteAdmin();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let query = (admin.from('solicitudes_acceso') as any)
    .select(
      'id, usuario_id, tipo, estado, dni, nombre, apellido, telefono, email_contacto, cargo, empresa_id, comercio_id, sucursal_id, direccion_sucursal, motivo_rechazo, revisado_por, revisado_at, created_at, empresas(nombre, cuit), comercios(nombre_fantasia), sucursales(nombre, direccion)',
    )
    .order('created_at', { ascending: false })
    .limit(100);

  if (filtros?.estado && filtros.estado !== 'todos') {
    query = query.eq('estado', filtros.estado);
  }
  if (filtros?.comercioIds && filtros.comercioIds.length > 0) {
    query = query.in('comercio_id', filtros.comercioIds);
  }
  if (filtros?.tipos && filtros.tipos.length > 0) {
    query = query.in('tipo', filtros.tipos);
  }

  const { data, error } = await query;
  if (error) {
    console.error('Error listando solicitudes_acceso:', error.message);
    return [];
  }
  return (data ?? []) as SolicitudAccesoRow[];
}

export async function obtenerSolicitudAccesoPorId(
  solicitudId: string,
): Promise<SolicitudAccesoRow | null> {
  const admin = crearClienteAdmin();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data, error } = await (admin.from('solicitudes_acceso') as any)
    .select(
      'id, usuario_id, tipo, estado, dni, nombre, apellido, telefono, email_contacto, cargo, empresa_id, comercio_id, sucursal_id, direccion_sucursal, motivo_rechazo, revisado_por, revisado_at, created_at, empresas(nombre, cuit), comercios(nombre_fantasia), sucursales(nombre, direccion)',
    )
    .eq('id', solicitudId)
    .maybeSingle();

  if (error || !data) return null;
  return data as SolicitudAccesoRow;
}

async function actualizarEstadoAccesoMetadata(usuarioId: string, estado: 'aprobado' | 'rechazado') {
  const admin = crearClienteAdmin();
  const { data: userRes } = await admin.auth.admin.getUserById(usuarioId);
  const actual = (userRes?.user?.app_metadata as Record<string, unknown> | undefined) ?? {};
  await admin.auth.admin.updateUserById(usuarioId, {
    app_metadata: {
      ...actual,
      estado_acceso: estado,
    },
  });
}

/**
 * Approves a pending self-service access request: links the existing Auth user
 * (keeping the password they chose) to the right role/entity and syncs JWT metadata.
 */
export async function aprobarSolicitudAcceso(params: {
  solicitudId: string;
  revisorId: string | null;
}): Promise<ResultadoOperacionAcceso> {
  const admin = crearClienteAdmin();
  const sol = await obtenerSolicitudAccesoPorId(params.solicitudId);

  if (!sol) {
    return { ok: false, mensaje: 'No se encontró la solicitud de acceso.' };
  }
  if (sol.estado !== 'pendiente') {
    return { ok: false, mensaje: `La solicitud ya está ${sol.estado}.` };
  }

  const dniLimpio = normalizarDni(sol.dni);

  try {
    if (sol.tipo === 'afiliado') {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { data: afiliado } = await (admin.from('afiliados') as any)
        .select('id, perfil_id')
        .eq('dni', dniLimpio)
        .maybeSingle();

      if (!afiliado?.id) {
        return {
          ok: false,
          mensaje: `El DNI ${dniLimpio} todavía no figura en el padrón de afiliados. Cargalo o aprobá su afiliación primero.`,
        };
      }

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { error: vincularErr } = await (admin.rpc as any)('fn_vincular_afiliado', {
        p_afiliado: afiliado.id,
        p_usuario: sol.usuario_id,
      });
      if (vincularErr) {
        return { ok: false, mensaje: `No se pudo vincular al afiliado: ${vincularErr.message}` };
      }
    } else if (sol.tipo === 'comercio_admin') {
      if (!sol.comercio_id) {
        return { ok: false, mensaje: 'La solicitud no tiene un comercio asignado.' };
      }

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { error: vincularErr } = await (admin.rpc as any)('fn_vincular_admin_comercio', {
        p_usuario: sol.usuario_id,
        p_comercio: sol.comercio_id,
        p_nombre: sol.nombre.trim(),
        p_apellido: sol.apellido.trim(),
        p_dni: dniLimpio,
      });
      if (vincularErr) {
        return {
          ok: false,
          mensaje: `No se pudo vincular el responsable de comercio: ${vincularErr.message}`,
        };
      }

      // Add branch address if user provided a new one and didn't select an existing branch
      if (!sol.sucursal_id && sol.direccion_sucursal?.trim()) {
        const dir = sol.direccion_sucursal.trim();
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const { data: existeSuc } = await (admin.from('sucursales') as any)
          .select('id')
          .eq('comercio_id', sol.comercio_id)
          .ilike('direccion', dir)
          .maybeSingle();

        if (!existeSuc?.id) {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          await (admin.from('sucursales') as any).insert({
            comercio_id: sol.comercio_id,
            nombre: dir.slice(0, 60),
            direccion: dir,
            ciudad: 'Bahía Blanca',
            telefono: sol.telefono,
            activa: true,
          });
        }
      }
    } else if (sol.tipo === 'comercio_vendedor') {
      if (!sol.comercio_id) {
        return { ok: false, mensaje: 'La solicitud no tiene un comercio asignado.' };
      }

      let sucursalId = sol.sucursal_id;
      if (!sucursalId && sol.direccion_sucursal?.trim()) {
        const dir = sol.direccion_sucursal.trim();
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const { data: sucExistente } = await (admin.from('sucursales') as any)
          .select('id')
          .eq('comercio_id', sol.comercio_id)
          .ilike('direccion', dir)
          .maybeSingle();

        if (sucExistente?.id) {
          sucursalId = sucExistente.id as string;
        } else {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const { data: nuevaSuc } = await (admin.from('sucursales') as any)
            .insert({
              comercio_id: sol.comercio_id,
              nombre: dir.slice(0, 60),
              direccion: dir,
              ciudad: 'Bahía Blanca',
              telefono: sol.telefono,
              activa: true,
            })
            .select('id')
            .maybeSingle();
          if (nuevaSuc?.id) sucursalId = nuevaSuc.id as string;
        }
      }

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { error: perfilErr } = await (admin.from('perfiles') as any).upsert(
        {
          id: sol.usuario_id,
          nombre: sol.nombre.trim(),
          apellido: sol.apellido.trim(),
          dni: dniLimpio,
          telefono: sol.telefono,
          activo: true,
        },
        { onConflict: 'id' },
      );
      if (perfilErr) {
        return { ok: false, mensaje: `No se pudo crear el perfil: ${perfilErr.message}` };
      }

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { data: rolExistente } = await (admin.from('usuario_rol') as any)
        .select('id')
        .eq('usuario_id', sol.usuario_id)
        .eq('rol', 'vendedor')
        .eq('comercio_id', sol.comercio_id)
        .eq('activo', true)
        .maybeSingle();

      if (!rolExistente?.id) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const { error: rolErr } = await (admin.from('usuario_rol') as any).insert({
          usuario_id: sol.usuario_id,
          rol: 'vendedor',
          comercio_id: sol.comercio_id,
          sucursal_id: sucursalId ?? null,
          activo: true,
        });
        if (rolErr) {
          return {
            ok: false,
            mensaje: `No se pudo asignar el rol de vendedor: ${rolErr.message}`,
          };
        }
      }
    } else if (sol.tipo === 'empresa') {
      if (!sol.empresa_id) {
        return { ok: false, mensaje: 'La solicitud no tiene una empresa asignada.' };
      }

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { error: vincularErr } = await (admin.rpc as any)('fn_vincular_usuario_empresa', {
        p_usuario: sol.usuario_id,
        p_empresa: sol.empresa_id,
        p_nombre: sol.nombre.trim(),
        p_apellido: sol.apellido.trim(),
        p_dni: dniLimpio,
      });
      if (vincularErr) {
        return {
          ok: false,
          mensaje: `No se pudo vincular el contacto de empresa: ${vincularErr.message}`,
        };
      }

      // Fill empty company contact fields without overwriting existing ones
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { data: emp } = await (admin.from('empresas') as any)
        .select('contacto_nombre, contacto_email, contacto_telefono')
        .eq('id', sol.empresa_id)
        .maybeSingle();

      if (emp) {
        const patch: Record<string, string> = {};
        if (!emp.contacto_nombre) {
          patch.contacto_nombre = `${sol.nombre.trim()} ${sol.apellido.trim()}${
            sol.cargo ? ` (${sol.cargo.trim()})` : ''
          }`;
        }
        if (!emp.contacto_email && sol.email_contacto) {
          patch.contacto_email = sol.email_contacto.trim();
        }
        if (!emp.contacto_telefono && sol.telefono) {
          patch.contacto_telefono = sol.telefono.trim();
        }
        if (Object.keys(patch).length > 0) {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          await (admin.from('empresas') as any).update(patch).eq('id', sol.empresa_id);
        }
      }
    }

    await sincronizarRolesAuth(sol.usuario_id, { debeCambiarClave: false });
    await actualizarEstadoAccesoMetadata(sol.usuario_id, 'aprobado');

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error: updErr } = await (admin.from('solicitudes_acceso') as any)
      .update({
        estado: 'aprobada',
        revisado_por: params.revisorId,
        revisado_at: new Date().toISOString(),
        motivo_rechazo: null,
      })
      .eq('id', sol.id);

    if (updErr) {
      return {
        ok: false,
        mensaje: `Rol asignado, pero no se actualizó la solicitud: ${updErr.message}`,
      };
    }

    return {
      ok: true,
      mensaje: `Acceso aprobado para ${sol.nombre} ${sol.apellido}. Ya puede ingresar con su DNI y su contraseña.`,
    };
  } catch (err: unknown) {
    return {
      ok: false,
      mensaje: err instanceof Error ? err.message : 'Error inesperado al aprobar la solicitud.',
    };
  }
}

/**
 * Rejects a pending self-service access request and keeps ZERO active roles.
 */
export async function rechazarSolicitudAcceso(params: {
  solicitudId: string;
  revisorId: string;
  motivo: string;
}): Promise<ResultadoOperacionAcceso> {
  const admin = crearClienteAdmin();
  const sol = await obtenerSolicitudAccesoPorId(params.solicitudId);

  if (!sol) {
    return { ok: false, mensaje: 'No se encontró la solicitud de acceso.' };
  }
  if (sol.estado !== 'pendiente') {
    return { ok: false, mensaje: `La solicitud ya está ${sol.estado}.` };
  }

  const motivoLimpio = params.motivo.trim();
  if (motivoLimpio.length < 3) {
    return { ok: false, mensaje: 'Indicá brevemente el motivo del rechazo.' };
  }

  await actualizarEstadoAccesoMetadata(sol.usuario_id, 'rechazado');

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (admin.from('solicitudes_acceso') as any)
    .update({
      estado: 'rechazada',
      motivo_rechazo: motivoLimpio,
      revisado_por: params.revisorId,
      revisado_at: new Date().toISOString(),
    })
    .eq('id', sol.id);

  if (error) {
    return { ok: false, mensaje: `No se pudo rechazar la solicitud: ${error.message}` };
  }

  return { ok: true, mensaje: 'Solicitud rechazada correctamente.' };
}
