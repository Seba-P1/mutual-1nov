import 'server-only';

import { BUCKETS } from '@/lib/config';
import { crearClienteAdmin } from '@/lib/supabase/admin';

/**
 * Generates a short-lived signed URL (default 60s) for any private object in Supabase Storage.
 */
export async function firmarObjetoPrivado(
  bucket: string,
  objectPath: string | null | undefined,
  ttlSegundos = 60,
): Promise<string | null> {
  if (!objectPath) return null;
  const trimmed = objectPath.trim();
  if (!trimmed) return null;

  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    return trimmed;
  }

  const prefijo = new RegExp(`^${bucket.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}/`);
  const limpio = trimmed.replace(/^\/+/, '').replace(prefijo, '');
  if (!limpio) return null;

  try {
    const admin = crearClienteAdmin();
    const { data, error } = await admin.storage.from(bucket).createSignedUrl(limpio, ttlSegundos);

    if (error || !data?.signedUrl) {
      return null;
    }

    return data.signedUrl;
  } catch {
    return null;
  }
}

/**
 * Generates a short-lived (60s) signed URL for private affiliate photos stored in `fotos-afiliados`.
 */
export async function firmarFotoAfiliado(
  fotoPath: string | null | undefined,
): Promise<string | null> {
  return firmarObjetoPrivado(BUCKETS.fotos_afiliados, fotoPath, 60);
}
