import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import { requireCapacidad } from '@/lib/auth/guardas';
import { crearClienteServidor } from '@/lib/supabase/server';

import { GaleriaComercioClient, type ImagenGaleriaItem } from './GaleriaComercioClient';

export const metadata: Metadata = {
  title: 'Galería de Comercio — Panel',
};

export default async function GaleriaComercioPage({ params }: { params: Promise<{ id: string }> }) {
  await requireCapacidad('comercios.editar');
  const { id } = await params;

  const supabase = await crearClienteServidor();
  const [comRes, imgRes] = await Promise.all([
    supabase
      .from('comercios')
      .select('id, nombre_fantasia, logo_path, imagen_principal_path, slug')
      .eq('id', id)
      .maybeSingle(),
    supabase
      .from('comercio_imagenes')
      .select('id, path, descripcion, orden')
      .eq('comercio_id', id)
      .order('orden'),
  ]);

  const comercio = comRes.data as {
    id: string;
    nombre_fantasia: string;
    logo_path: string | null;
    imagen_principal_path: string | null;
    slug: string | null;
  } | null;

  if (!comercio) notFound();

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            href={`/panel/comercios?id=${comercio.id}`}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white"
          >
            ← Volver a {comercio.nombre_fantasia}
          </Link>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-neutral-900 dark:text-white">
            Galería de imágenes · {comercio.nombre_fantasia}
          </h1>
        </div>
        {comercio.slug && (
          <Link
            href={`/directorio/${comercio.slug}`}
            className="rounded-xl border border-neutral-300 px-3.5 py-2 text-xs font-bold hover:bg-neutral-50 dark:border-white/15"
          >
            Ver perfil público ↗
          </Link>
        )}
      </div>

      <GaleriaComercioClient
        comercioId={comercio.id}
        nombreComercio={comercio.nombre_fantasia}
        logoPath={comercio.logo_path}
        imagenPrincipalPath={comercio.imagen_principal_path}
        imagenes={(imgRes.data ?? []) as ImagenGaleriaItem[]}
      />
    </div>
  );
}
