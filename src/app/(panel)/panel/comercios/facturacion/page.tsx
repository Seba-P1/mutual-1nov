import type { Metadata } from 'next';
import Link from 'next/link';

import { requireCapacidad } from '@/lib/auth/guardas';
import { rpcFacturacionComercios } from '@/lib/rpc/facturacion';

import { FacturacionClient } from './FacturacionClient';

export const metadata: Metadata = {
  title: 'Control de Facturación por Comercio — Panel',
};

export default async function FacturacionComerciosPage({
  searchParams,
}: {
  searchParams: Promise<{ desde?: string; hasta?: string }>;
}) {
  await requireCapacidad('facturacion.ver');
  const sp = await searchParams;
  const hoy = new Date().toISOString().slice(0, 10);
  const desde = sp.desde || `${hoy.slice(0, 8)}01`;
  const hasta = sp.hasta || hoy;

  const res = await rpcFacturacionComercios({ p_desde: desde, p_hasta: hasta });

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8">
        <Link
          href="/panel/comercios"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white"
        >
          ← Volver a Comercios
        </Link>
        <div className="mt-3">
          <span className="text-xs font-semibold tracking-wider text-accent-700 uppercase dark:text-accent-400">
            Control Impositivo y Contable
          </span>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-neutral-900 sm:text-3xl dark:text-white">
            Facturación por Comercio
          </h1>
          <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
            Compará lo financiado contra las facturas cargadas por operación o la facturación global
            del período.
          </p>
        </div>
      </div>

      <FacturacionClient resumen={res.ok ? res.dato : []} desde={desde} hasta={hasta} />
    </div>
  );
}
