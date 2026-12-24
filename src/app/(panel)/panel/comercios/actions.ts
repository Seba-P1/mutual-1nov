'use server';

import { revalidatePath } from 'next/cache';
import { activarCuentaAdminComercio, type ResultadoActivacionAcceso } from '@/lib/auth/activacion';
import { requireCapacidad } from '@/lib/auth/guardas';
import { crearClienteServidor } from '@/lib/supabase/server';
import type { Database, EstadoComercio } from '@/types/db.types';

export interface ActionResult {
  ok: boolean;
  mensaje: string;
}

/**
 * Updates full merchant details and public presentation, preserving or updating
 * financing visibility explicitly from the form instead of wiping it silently.
 */
export async function actualizarPerfilComercioAction(formData: FormData): Promise<ActionResult> {
  const usuario = await requireCapacidad('comercios.editar');

  const id = formData.get('id') as string | null;
  const nombre_fantasia = (formData.get('nombre_fantasia') as string | null)?.trim();
  const razon_social = (formData.get('razon_social') as string | null)?.trim();
  const cuit = (formData.get('cuit') as string | null)?.trim() || null;
  const rubro_id = (formData.get('rubro_id') as string | null)?.trim() || null;
  const subtitulo = (formData.get('subtitulo') as string | null)?.trim() || null;
  const descripcion = (formData.get('descripcion') as string | null)?.trim() || null;
  const descuento_pct_str = formData.get('descuento_pct') as string | null;
  const descuento_credencial_detalle =
    (formData.get('descuento_credencial_detalle') as string | null)?.trim() || null;
  const telefono = (formData.get('telefono') as string | null)?.trim() || null;
  const whatsapp = (formData.get('whatsapp') as string | null)?.trim() || null;
  const email = (formData.get('email') as string | null)?.trim() || null;
  const sitio_web = (formData.get('sitio_web') as string | null)?.trim() || null;
  const facebook = (formData.get('facebook') as string | null)?.trim() || null;
  const instagram = (formData.get('instagram') as string | null)?.trim() || null;
  const es_online = formData.get('es_online') === 'true' || formData.get('es_online') === 'on';
  const acepta_ordenes_consumo =
    formData.get('acepta_ordenes_consumo') === 'true' ||
    formData.get('acepta_ordenes_consumo') === 'on';
  const condiciones_raw = (formData.get('condiciones') as string | null) ?? '';
  const perfil_publico =
    formData.get('perfil_publico') === 'true' || formData.get('perfil_publico') === 'on';
  const mostrar_financiacion =
    formData.get('mostrar_financiacion') === 'true' ||
    formData.get('mostrar_financiacion') === 'on';
  const financiacion_texto = (formData.get('financiacion_texto') as string | null)?.trim() || null;
  const estado = ((formData.get('estado') as string | null) || 'activo') as EstadoComercio;

  if (!id) {
    return { ok: false, mensaje: 'ID de comercio inválido.' };
  }
  if (!nombre_fantasia || !razon_social) {
    return { ok: false, mensaje: 'El nombre de fantasía y la razón social son obligatorios.' };
  }

  // Parse cash discount in basis points (e.g. 15% -> 1500 bps)
  let descuento_credencial_bps: number | null = null;
  if (descuento_pct_str && descuento_pct_str.trim() !== '') {
    const num = Number.parseFloat(descuento_pct_str.replace(',', '.'));
    if (!Number.isNaN(num) && num >= 0 && num <= 100) {
      descuento_credencial_bps = Math.round(num * 100);
    }
  }

  // Parse conditions (line-by-line)
  const condiciones = condiciones_raw
    .split('\n')
    .map((c) => c.trim())
    .filter((c) => c.length > 0);

  const supabase = await crearClienteServidor();

  // 1. Fetch current state for audit trail
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: anteriorRaw } = await (supabase.from('comercios') as any)
    .select('*')
    .eq('id', id)
    .single();

  const anterior = anteriorRaw as Database['public']['Tables']['comercios']['Row'] | null;

  const updateData: Database['public']['Tables']['comercios']['Update'] = {
    nombre_fantasia,
    razon_social,
    cuit,
    rubro_id,
    subtitulo,
    descripcion,
    descuento_credencial_bps,
    descuento_credencial_detalle,
    telefono,
    whatsapp,
    email,
    sitio_web,
    facebook,
    instagram,
    es_online,
    acepta_ordenes_consumo,
    condiciones,
    perfil_publico,
    estado,
    mostrar_financiacion,
    financiacion_texto,
  };

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error: errorUpdate } = await (supabase.from('comercios') as any)
    .update(updateData)
    .eq('id', id);

  if (errorUpdate) {
    console.error('Error actualizando comercio:', errorUpdate.message);
    return { ok: false, mensaje: 'No se pudo guardar la información del comercio.' };
  }

  // 2. Audit log
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  await (supabase.from('auditoria') as any).insert({
    actor_id: usuario.id,
    accion: 'COMERCIO_ACTUALIZAR',
    entidad: 'comercios',
    entidad_id: id,
    antes: anterior,
    despues: updateData,
  });

  revalidatePath('/panel/comercios');
  revalidatePath('/directorio');
  revalidatePath(`/directorio/${id}`);
  if (anterior?.slug) {
    revalidatePath(`/directorio/${anterior.slug}`);
  }

  return { ok: true, mensaje: `Comercio «${nombre_fantasia}» actualizado con éxito.` };
}

/**
 * Toggles public visibility of a merchant in the public directory with audit logging.
 */
export async function cambiarPublicacionComercioAction(
  comercioId: string,
  perfilPublico: boolean,
): Promise<ActionResult> {
  const usuario = await requireCapacidad('comercios.editar');

  if (!comercioId) {
    return { ok: false, mensaje: 'ID de comercio inválido.' };
  }

  const supabase = await crearClienteServidor();

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: anteriorRaw } = await (supabase.from('comercios') as any)
    .select('id, nombre_fantasia, perfil_publico, slug')
    .eq('id', comercioId)
    .single();

  const anterior = anteriorRaw as {
    id: string;
    nombre_fantasia: string;
    perfil_publico: boolean;
    slug: string | null;
  } | null;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (supabase.from('comercios') as any)
    .update({ perfil_publico: perfilPublico })
    .eq('id', comercioId);

  if (error) {
    console.error('Error modificando visibilidad de comercio:', error.message);
    return { ok: false, mensaje: 'No se pudo actualizar el estado de publicación.' };
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  await (supabase.from('auditoria') as any).insert({
    actor_id: usuario.id,
    accion: perfilPublico ? 'COMERCIO_PUBLICAR' : 'COMERCIO_DESPUBLICAR',
    entidad: 'comercios',
    entidad_id: comercioId,
    antes: { perfil_publico: anterior?.perfil_publico },
    despues: { perfil_publico: perfilPublico },
  });

  revalidatePath('/panel/comercios');
  revalidatePath('/directorio');
  revalidatePath(`/directorio/${comercioId}`);
  if (anterior?.slug) {
    revalidatePath(`/directorio/${anterior.slug}`);
  }

  const estadoTexto = perfilPublico ? 'publicado en el directorio' : 'oculto del directorio';
  return {
    ok: true,
    mensaje: `«${anterior?.nombre_fantasia ?? 'Comercio'}» ahora está ${estadoTexto}.`,
  };
}

/**
 * Changes merchant lifecycle status (activo, suspendido, baja).
 */
export async function cambiarEstadoComercioAction(
  comercioId: string,
  estado: EstadoComercio,
): Promise<ActionResult> {
  const usuario = await requireCapacidad('comercios.editar');

  if (!comercioId) {
    return { ok: false, mensaje: 'ID de comercio inválido.' };
  }

  const supabase = await crearClienteServidor();

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: anteriorRaw } = await (supabase.from('comercios') as any)
    .select('id, nombre_fantasia, estado, slug')
    .eq('id', comercioId)
    .single();

  const anterior = anteriorRaw as {
    id: string;
    nombre_fantasia: string;
    estado: EstadoComercio;
    slug: string | null;
  } | null;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (supabase.from('comercios') as any)
    .update({ estado })
    .eq('id', comercioId);

  if (error) {
    console.error('Error modificando estado de comercio:', error.message);
    return { ok: false, mensaje: 'No se pudo cambiar el estado del comercio.' };
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  await (supabase.from('auditoria') as any).insert({
    actor_id: usuario.id,
    accion: 'COMERCIO_CAMBIAR_ESTADO',
    entidad: 'comercios',
    entidad_id: comercioId,
    antes: { estado: anterior?.estado },
    despues: { estado },
  });

  revalidatePath('/panel/comercios');
  revalidatePath('/directorio');
  revalidatePath(`/directorio/${comercioId}`);
  if (anterior?.slug) {
    revalidatePath(`/directorio/${anterior.slug}`);
  }

  return {
    ok: true,
    mensaje: `Estado de «${anterior?.nombre_fantasia ?? 'Comercio'}» cambiado a ${estado}.`,
  };
}

/**
 * Creates or updates a physical branch (sucursal) for a merchant.
 */
export async function guardarSucursalAction(formData: FormData): Promise<ActionResult> {
  const usuario = await requireCapacidad('comercios.editar');

  const id = formData.get('id') as string | null;
  const comercio_id = formData.get('comercio_id') as string | null;
  const nombre = (formData.get('nombre') as string | null)?.trim() || 'Sucursal Principal';
  const direccion = (formData.get('direccion') as string | null)?.trim() || null;
  const ciudad = (formData.get('ciudad') as string | null)?.trim() || 'Bahía Blanca';
  const telefono = (formData.get('telefono') as string | null)?.trim() || null;
  const whatsapp = (formData.get('whatsapp') as string | null)?.trim() || null;
  const horario = (formData.get('horario') as string | null)?.trim() || null;
  const activa = formData.get('activa') === 'true' || formData.get('activa') === 'on';

  if (!comercio_id) {
    return { ok: false, mensaje: 'ID de comercio requerido para la sucursal.' };
  }

  const supabase = await crearClienteServidor();

  if (id) {
    // Update existing branch
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data: anterior } = await (supabase.from('sucursales') as any)
      .select('*')
      .eq('id', id)
      .single();

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error: errorUpdate } = await (supabase.from('sucursales') as any)
      .update({
        nombre,
        direccion,
        ciudad,
        telefono,
        whatsapp,
        horario,
        activa,
      })
      .eq('id', id);

    if (errorUpdate) {
      console.error('Error actualizando sucursal:', errorUpdate.message);
      return { ok: false, mensaje: 'No se pudo guardar la sucursal.' };
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (supabase.from('auditoria') as any).insert({
      actor_id: usuario.id,
      accion: 'SUCURSAL_ACTUALIZAR',
      entidad: 'sucursales',
      entidad_id: id,
      antes: anterior,
      despues: { nombre, direccion, ciudad, telefono, whatsapp, horario, activa },
    });

    revalidatePath('/panel/comercios');
    revalidatePath('/directorio');
    return { ok: true, mensaje: 'Sucursal actualizada correctamente.' };
  } else {
    // Insert new branch
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data: nuevaRaw, error: errorInsert } = await (supabase.from('sucursales') as any)
      .insert({
        comercio_id,
        nombre,
        direccion,
        ciudad,
        telefono,
        whatsapp,
        horario,
        activa,
      })
      .select('id')
      .single();

    const nueva = nuevaRaw as { id: string } | null;

    if (errorInsert || !nueva) {
      console.error('Error insertando sucursal:', errorInsert?.message);
      return { ok: false, mensaje: 'No se pudo crear la sucursal.' };
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (supabase.from('auditoria') as any).insert({
      actor_id: usuario.id,
      accion: 'SUCURSAL_CREAR',
      entidad: 'sucursales',
      entidad_id: nueva.id,
      despues: { comercio_id, nombre, direccion, ciudad, telefono, whatsapp, horario, activa },
    });

    revalidatePath('/panel/comercios');
    revalidatePath('/directorio');
    return { ok: true, mensaje: 'Nueva sucursal añadida correctamente.' };
  }
}

/**
 * Deletes a branch from a merchant with audit logging.
 */
export async function eliminarSucursalAction(
  sucursalId: string,
  comercioId: string,
): Promise<ActionResult> {
  const usuario = await requireCapacidad('comercios.editar');

  if (!sucursalId) {
    return { ok: false, mensaje: 'ID de sucursal inválido.' };
  }

  const supabase = await crearClienteServidor();

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: anterior } = await (supabase.from('sucursales') as any)
    .select('*')
    .eq('id', sucursalId)
    .single();

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (supabase.from('sucursales') as any).delete().eq('id', sucursalId);

  if (error) {
    console.error('Error eliminando sucursal:', error.message);
    return { ok: false, mensaje: 'No se pudo eliminar la sucursal.' };
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  await (supabase.from('auditoria') as any).insert({
    actor_id: usuario.id,
    accion: 'SUCURSAL_ELIMINAR',
    entidad: 'sucursales',
    entidad_id: sucursalId,
    antes: anterior,
    despues: { comercio_id: comercioId, eliminado: true },
  });

  revalidatePath('/panel/comercios');
  revalidatePath('/directorio');
  return { ok: true, mensaje: 'Sucursal eliminada correctamente.' };
}

/**
 * Activates or resets portal access for a merchant administrator directly from /panel/comercios.
 */
export async function activarAccesoComercioPanelAction(params: {
  comercioId: string;
  contactoDni: string;
  contactoNombre: string;
  contactoApellido: string;
  contactoTelefono: string;
}): Promise<ResultadoActivacionAcceso> {
  await requireCapacidad('comercios.editar');

  if (!/^\d{6,9}$/.test(params.contactoDni.replace(/\D/g, ''))) {
    return { ok: false, mensaje: 'Ingresá un DNI válido de 6 a 9 dígitos.' };
  }
  if (!params.contactoNombre.trim() || !params.contactoApellido.trim()) {
    return { ok: false, mensaje: 'Nombre y apellido del responsable son obligatorios.' };
  }
  if (!params.contactoTelefono || params.contactoTelefono.replace(/\D/g, '').length < 8) {
    return { ok: false, mensaje: 'Ingresá un teléfono/WhatsApp válido para enviar el acceso.' };
  }

  const resultado = await activarCuentaAdminComercio(params);
  if (resultado.ok) {
    revalidatePath('/panel/comercios');
  }
  return resultado;
}
