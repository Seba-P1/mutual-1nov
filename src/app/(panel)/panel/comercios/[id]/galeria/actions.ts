'use server';

import { randomUUID } from 'node:crypto';
import { revalidatePath } from 'next/cache';

import { requireCapacidad } from '@/lib/auth/guardas';
import { BUCKETS } from '@/lib/config';
import { convertirImagenAWebp, type VarianteImagen } from '@/lib/imagenes/webp';
import { crearClienteAdmin } from '@/lib/supabase/admin';
import { crearClienteServidor } from '@/lib/supabase/server';

const MAX_IMAGEN_BYTES = 10 * 1024 * 1024;
const MIME_PERMITIDOS = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/avif']);

function revalidarComercio(comercioId: string, slug?: string | null) {
  revalidatePath(`/panel/comercios/${comercioId}/galeria`);
  revalidatePath('/panel/comercios');
  revalidatePath('/directorio');
  revalidatePath(`/directorio/${comercioId}`);
  if (slug) {
    revalidatePath(`/directorio/${slug}`);
  }
}

export async function subirImagenComercioAction(formData: FormData): Promise<{
  ok: boolean;
  mensaje: string;
}> {
  const usuario = await requireCapacidad('comercios.editar');
  const comercioId = String(formData.get('comercioId') ?? '').trim();
  const descripcion = String(formData.get('descripcion') ?? '').trim() || null;
  const orden = Number.parseInt(String(formData.get('orden') ?? '0'), 10) || 0;
  const marcarPrincipal =
    formData.get('principal') === 'on' || formData.get('principal') === 'true';
  const archivo = formData.get('archivo');

  if (!comercioId || !(archivo instanceof File) || archivo.size === 0) {
    return { ok: false, mensaje: 'Seleccioná una imagen válida (JPG, PNG, WebP o AVIF).' };
  }
  if (!MIME_PERMITIDOS.has(archivo.type)) {
    return { ok: false, mensaje: 'Formato no permitido. Usá JPG, PNG, WebP o AVIF.' };
  }
  if (archivo.size > MAX_IMAGEN_BYTES) {
    return { ok: false, mensaje: 'La imagen supera el límite de 10 MB.' };
  }

  const variante: VarianteImagen = marcarPrincipal ? 'hero' : 'galeria';
  const rawBuffer = Buffer.from(await archivo.arrayBuffer());

  let webpResult: { buffer: Buffer; bytesOriginales: number; bytesFinales: number };
  try {
    webpResult = await convertirImagenAWebp(rawBuffer, variante);
  } catch {
    return { ok: false, mensaje: 'No se pudo procesar la imagen. Probá con otro archivo.' };
  }

  const storagePath = `comercios/${comercioId}/${randomUUID()}.webp`;
  const admin = crearClienteAdmin();
  const { error: uploadError } = await admin.storage
    .from(BUCKETS.logos_comercios)
    .upload(storagePath, webpResult.buffer, {
      contentType: 'image/webp',
      cacheControl: '31536000',
      upsert: false,
    });

  if (uploadError) {
    return { ok: false, mensaje: `Error al subir imagen: ${uploadError.message}` };
  }

  const supabase = await crearClienteServidor();
  const { data: comRow } = await supabase
    .from('comercios')
    .select('slug')
    .eq('id', comercioId)
    .maybeSingle();
  const slug = (comRow as { slug?: string | null } | null)?.slug ?? null;

  if (marcarPrincipal) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error: updErr } = await (supabase.from('comercios') as any)
      .update({ imagen_principal_path: storagePath })
      .eq('id', comercioId);
    if (updErr) return { ok: false, mensaje: updErr.message };
  } else {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error: insertError } = await (supabase.from('comercio_imagenes') as any).insert({
      comercio_id: comercioId,
      path: storagePath,
      descripcion,
      orden,
    });
    if (insertError) return { ok: false, mensaje: insertError.message };
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  await (supabase.from('auditoria') as any).insert({
    actor_id: usuario.id,
    accion: marcarPrincipal ? 'COMERCIO_HERO_SUBIR' : 'COMERCIO_IMAGEN_SUBIR',
    entidad: marcarPrincipal ? 'comercios' : 'comercio_imagenes',
    entidad_id: comercioId,
    despues: {
      storagePath,
      orden,
      marcarPrincipal,
      formato: 'webp',
      bytesOriginales: webpResult.bytesOriginales,
      bytesFinales: webpResult.bytesFinales,
    },
  });

  revalidarComercio(comercioId, slug);
  const ahorroKb = Math.max(
    0,
    Math.round((webpResult.bytesOriginales - webpResult.bytesFinales) / 1024),
  );
  const finalKb = Math.max(1, Math.round(webpResult.bytesFinales / 1024));
  return {
    ok: true,
    mensaje: marcarPrincipal
      ? `Portada (Hero) guardada en WebP (${finalKb} KB, ahorro ${ahorroKb} KB).`
      : `Imagen agregada a la galería en WebP (${finalKb} KB, ahorro ${ahorroKb} KB).`,
  };
}

export async function subirLogoComercioAction(formData: FormData): Promise<{
  ok: boolean;
  mensaje: string;
}> {
  const usuario = await requireCapacidad('comercios.editar');
  const comercioId = String(formData.get('comercioId') ?? '').trim();
  const archivo = formData.get('archivo');

  if (!comercioId || !(archivo instanceof File) || archivo.size === 0) {
    return { ok: false, mensaje: 'Seleccioná un logo válido (JPG, PNG, WebP o AVIF).' };
  }
  if (!MIME_PERMITIDOS.has(archivo.type)) {
    return { ok: false, mensaje: 'Formato no permitido. Usá JPG, PNG, WebP o AVIF.' };
  }
  if (archivo.size > MAX_IMAGEN_BYTES) {
    return { ok: false, mensaje: 'El logo supera el límite de 10 MB.' };
  }

  const rawBuffer = Buffer.from(await archivo.arrayBuffer());
  let webpResult: { buffer: Buffer; bytesOriginales: number; bytesFinales: number };
  try {
    webpResult = await convertirImagenAWebp(rawBuffer, 'logo');
  } catch {
    return { ok: false, mensaje: 'No se pudo procesar el logo.' };
  }

  const storagePath = `comercios/${comercioId}/logo-${randomUUID()}.webp`;
  const admin = crearClienteAdmin();
  const { error: uploadError } = await admin.storage
    .from(BUCKETS.logos_comercios)
    .upload(storagePath, webpResult.buffer, {
      contentType: 'image/webp',
      cacheControl: '31536000',
      upsert: false,
    });

  if (uploadError) {
    return { ok: false, mensaje: `Error al subir logo: ${uploadError.message}` };
  }

  const supabase = await crearClienteServidor();
  const { data: comRow } = await supabase
    .from('comercios')
    .select('slug')
    .eq('id', comercioId)
    .maybeSingle();
  const slug = (comRow as { slug?: string | null } | null)?.slug ?? null;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error: updErr } = await (supabase.from('comercios') as any)
    .update({ logo_path: storagePath })
    .eq('id', comercioId);
  if (updErr) return { ok: false, mensaje: updErr.message };

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  await (supabase.from('auditoria') as any).insert({
    actor_id: usuario.id,
    accion: 'COMERCIO_LOGO_SUBIR',
    entidad: 'comercios',
    entidad_id: comercioId,
    despues: {
      storagePath,
      formato: 'webp',
      bytesOriginales: webpResult.bytesOriginales,
      bytesFinales: webpResult.bytesFinales,
    },
  });

  revalidarComercio(comercioId, slug);
  const finalKb = Math.max(1, Math.round(webpResult.bytesFinales / 1024));
  return { ok: true, mensaje: `Logo actualizado en WebP (${finalKb} KB).` };
}

export async function actualizarDescripcionImagenAction(
  imagenId: string,
  comercioId: string,
  descripcion: string,
  orden: number,
): Promise<{ ok: boolean; mensaje: string }> {
  const usuario = await requireCapacidad('comercios.editar');
  const supabase = await crearClienteServidor();

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (supabase.from('comercio_imagenes') as any)
    .update({ descripcion: descripcion.trim() || null, orden })
    .eq('id', imagenId);

  if (error) return { ok: false, mensaje: error.message };

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  await (supabase.from('auditoria') as any).insert({
    actor_id: usuario.id,
    accion: 'COMERCIO_IMAGEN_EDITAR',
    entidad: 'comercio_imagenes',
    entidad_id: imagenId,
    despues: { comercioId, descripcion: descripcion.trim() || null, orden },
  });

  revalidarComercio(comercioId);
  return { ok: true, mensaje: 'Texto y orden actualizados.' };
}

export async function fijarImagenPrincipalAction(
  comercioId: string,
  path: string,
): Promise<{ ok: boolean; mensaje: string }> {
  const usuario = await requireCapacidad('comercios.editar');
  const supabase = await crearClienteServidor();

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (supabase.from('comercios') as any)
    .update({ imagen_principal_path: path })
    .eq('id', comercioId);

  if (error) return { ok: false, mensaje: error.message };

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  await (supabase.from('auditoria') as any).insert({
    actor_id: usuario.id,
    accion: 'COMERCIO_IMAGEN_PRINCIPAL',
    entidad: 'comercios',
    entidad_id: comercioId,
    despues: { imagen_principal_path: path },
  });

  revalidarComercio(comercioId);
  return { ok: true, mensaje: 'Portada (Hero) actualizada.' };
}

export async function eliminarImagenGaleriaAction(
  imagenId: string,
  comercioId: string,
  path: string,
): Promise<{ ok: boolean; mensaje: string }> {
  const usuario = await requireCapacidad('comercios.editar');
  const supabase = await crearClienteServidor();

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (supabase.from('comercio_imagenes') as any).delete().eq('id', imagenId);

  if (error) return { ok: false, mensaje: error.message };

  const admin = crearClienteAdmin();
  await admin.storage
    .from(BUCKETS.logos_comercios)
    .remove([path])
    .catch(() => {});

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  await (supabase.from('auditoria') as any).insert({
    actor_id: usuario.id,
    accion: 'COMERCIO_IMAGEN_ELIMINAR',
    entidad: 'comercio_imagenes',
    entidad_id: imagenId,
    antes: { comercioId, path },
  });

  revalidarComercio(comercioId);
  return { ok: true, mensaje: 'Imagen eliminada de la galería.' };
}
