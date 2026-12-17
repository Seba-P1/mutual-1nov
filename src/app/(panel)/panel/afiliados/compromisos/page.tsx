import type { Metadata } from 'next';
import Link from 'next/link';

import { requireCapacidad } from '@/lib/auth/guardas';

import { CompromisosClient } from './CompromisosClient';

export const metadata: Metadata = {
  title: 'Compromisos Previos — Panel',
};

export default async function CompromisosPage() {
  await requireCapacidad('compromisos.importar');

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8">
        <Link
          href="/panel/afiliados"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white"
        >
          ← Volver al Padrón
        </Link>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-neutral-900 sm:text-3xl dark:text-white">
          Importar Compromisos Previos
        </h1>
        <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
          Cargá cuotas vigentes anteriores a la plataforma para que descuenten del margen del 20% y
          entren en las planillas mensuales.
        </p>
      </div>

      <CompromisosClient />
    </div>
  );
}
