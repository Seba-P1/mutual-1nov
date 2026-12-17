import type { Metadata } from 'next';
import Link from 'next/link';

import { requireCapacidad } from '@/lib/auth/guardas';
import { consultarActividadEscaneos } from '@/lib/queries/panel';
import { TablaActividad } from './TablaActividad';

export const metadata: Metadata = {
  title: 'Actividad de Escaneos — Panel',
};

export default async function ActividadPage() {
  await requireCapacidad('actividad.ver');
  const res = await consultarActividadEscaneos({ pagina: 1 });

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Cabecera */}
      <div className="mb-8">
        <Link
          href="/panel"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white"
        >
          <svg
            className="h-4 w-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
          Volver al Panel
        </Link>

        <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="text-xs font-semibold tracking-wider text-accent-700 uppercase dark:text-accent-400">
              Uso de Credencial
            </span>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-neutral-900 sm:text-3xl dark:text-white">
              Historial de Escaneos y Validaciones
            </h1>
            <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
              Registro inmutable de presentaciones de credencial en mostrador por comercio, sucursal
              y resultado.
            </p>
          </div>
        </div>
      </div>

      <TablaActividad escaneos={res.escaneos} total={res.total} />
    </div>
  );
}
