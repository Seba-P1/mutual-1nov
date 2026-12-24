import 'server-only';

import sharp from 'sharp';

export type VarianteImagen = 'hero' | 'galeria' | 'logo';

const CONFIG_VARIANTE: Record<
  VarianteImagen,
  { maxWidth: number; maxHeight: number; quality: number }
> = {
  hero: { maxWidth: 1920, maxHeight: 1080, quality: 82 },
  galeria: { maxWidth: 1400, maxHeight: 1000, quality: 82 },
  logo: { maxWidth: 512, maxHeight: 512, quality: 86 },
};

/**
 * Converts an uploaded raster image buffer into an optimized WebP buffer.
 * Auto-rotates by EXIF orientation and strips metadata to minimize Supabase storage size.
 */
export async function convertirImagenAWebp(
  input: Buffer,
  variante: VarianteImagen,
): Promise<{ buffer: Buffer; bytesOriginales: number; bytesFinales: number }> {
  const cfg = CONFIG_VARIANTE[variante];
  const output = await sharp(input)
    .rotate()
    .resize({
      width: cfg.maxWidth,
      height: cfg.maxHeight,
      fit: 'inside',
      withoutEnlargement: true,
    })
    .webp({ quality: cfg.quality, effort: 4 })
    .toBuffer();

  return {
    buffer: output,
    bytesOriginales: input.byteLength,
    bytesFinales: output.byteLength,
  };
}
