import type { Metadata } from 'next';
import Link from 'next/link';

import { requireCapacidad } from '@/lib/auth/guardas';
import { crearClienteServidor } from '@/lib/supabase/server';

import { GestionRubrosClient, type RubroAdminItem } from './GestionRubrosClient';

export const metadata: Metadata = {
  title: 'Rubros y Contenido — Panel',
};

export default async function RubrosPanelPage() {
  await requireCapacidad('contenido.editar');
  const supabase = await crearClienteServidor();

  const [rubrosRes, comerciosRes] = await Promise.all([
    supabase
      .from('rubros')
      .select('id, nombre, slug, orden, activo')
      .order('orden')
      .order('nombre'),
    supabase.from('comercios').select('id, rubro_id'),
  ]);

  const conteoPorRubro = new Map<string, number>();
  for (const c of (comerciosRes.data ?? []) as Array<{ id: string; rubro_id: string | null }>) {
    if (c.rubro_id) {
      conteoPorRubro.set(c.rubro_id, (conteoPorRubro.get(c.rubro_id) ?? 0) + 1);
    }
  }

  const rubros: RubroAdminItem[] = (
    (rubrosRes.data ?? []) as Array<{
      id: string;
      nombre: string;
      slug: string;
      orden: number;
      activo: boolean;
    }>
  ).map((r) => ({
    ...r,
    cantidadComercios: conteoPorRubro.get(r.id) ?? 0,
  }));

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8">
        <Link
          href="/panel"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white"
        >
          ← Volver al Panel
        </Link>
        <div className="mt-3">
          <span className="text-xs font-semibold tracking-wider text-accent-700 uppercase dark:text-accent-400">
            Directorio Público
          </span>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-neutral-900 sm:text-3xl dark:text-white">
            Rubros y Categorías
          </h1>
          <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
            Administrá las categorías visibles en la portada y el buscador público de comercios.
          </p>
        </div>
      </div>

      <GestionRubrosClient rubros={rubros} />
    </div>
  );
}
