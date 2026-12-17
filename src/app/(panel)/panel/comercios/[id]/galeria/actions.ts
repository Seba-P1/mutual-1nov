'use server';

import { randomUUID } from 'node:crypto';
import { revalidatePath } from 'next/cache';

import { requireCapacidad } from '@/lib/auth/guardas';
import { BUCKETS } from '@/lib/config';
import { crearClienteAdmin } from '@/lib/supabase/admin';
import { crearClienteServidor } from '@/lib/supabase/server';

const MAX_IMAGEN_BYTES = 5 * 1024 * 1024;
const MIME_PERMITIDOS = new Set(['image/jpeg', 'image/png', 'image/webp']);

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
    return { ok: false, mensaje: 'Seleccioná una imagen válida (JPG, PNG o WebP).' };
  }
  if (!MIME_PERMITIDOS.has(archivo.type)) {
    return { ok: false, mensaje: 'Formato no permitido. Usá JPG, PNG o WebP.' };
  }
  if (archivo.size > MAX_IMAGEN_BYTES) {
    return { ok: false, mensaje: 'La imagen supera el límite de 5 MB.' };
  }

  const ext = archivo.type === 'image/webp' ? 'webp' : archivo.type === 'image/png' ? 'png' : 'jpg';
  const storagePath = `comercios/${comercioId}/${randomUUID()}.${ext}`;

  const admin = crearClienteAdmin();
  const buffer = Buffer.from(await archivo.arrayBuffer());
  const { error: uploadError } = await admin.storage
    .from(BUCKETS.logos_comercios)
    .upload(storagePath, buffer, {
      contentType: archivo.type,
      upsert: false,
    });

  if (uploadError) {
    return { ok: false, mensaje: `Error al subir imagen: ${uploadError.message}` };
  }

  const supabase = await crearClienteServidor();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error: insertError } = await (supabase.from('comercio_imagenes') as any).insert({
    comercio_id: comercioId,
    path: storagePath,
    descripcion,
    orden,
  });

  if (insertError) {
    return { ok: false, mensaje: insertError.message };
  }

  if (marcarPrincipal) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (supabase.from('comercios') as any)
      .update({ imagen_principal_path: storagePath })
      .eq('id', comercioId);
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  await (supabase.from('auditoria') as any).insert({
    actor_id: usuario.id,
    accion: 'COMERCIO_IMAGEN_SUBIR',
    entidad: 'comercio_imagenes',
    entidad_id: comercioId,
    despues: { storagePath, orden, marcarPrincipal },
  });

  revalidatePath(`/panel/comercios/${comercioId}/galeria`);
  revalidatePath('/panel/comercios');
  revalidatePath('/directorio');
  return { ok: true, mensaje: 'Imagen subida a la galería correctamente.' };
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

  revalidatePath(`/panel/comercios/${comercioId}/galeria`);
  revalidatePath('/panel/comercios');
  revalidatePath('/directorio');
  return { ok: true, mensaje: 'Imagen principal actualizada.' };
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

  revalidatePath(`/panel/comercios/${comercioId}/galeria`);
  revalidatePath('/directorio');
  return { ok: true, mensaje: 'Imagen eliminada de la galería.' };
}
