import type { Metadata } from 'next';
import Link from 'next/link';

import { requireCapacidad } from '@/lib/auth/guardas';
import { rpcPendientesRetiro } from '@/lib/rpc/operaciones';
import { RetirosClient, type PendienteRetiroItem } from './RetirosClient';

export const metadata: Metadata = {
  title: 'Para Retirar y Entregas — Comercio',
};

export default async function ComercioRetirosPage() {
  await requireCapacidad('comercio.retiro');
  const res = await rpcPendientesRetiro({});
  const items = res.ok && Array.isArray(res.dato) ? (res.dato as PendienteRetiroItem[]) : [];

  return (
    <div className="min-h-screen bg-neutral-50 py-8 dark:bg-brand-950">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 space-y-6">
        <div>
          <Link
            href="/comercio"
            className="text-xs font-semibold text-neutral-500 hover:text-brand-700 dark:text-neutral-400"
          >
            ← Volver al Panel del Comercio
          </Link>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-neutral-900 dark:text-white">
            Para retirar y entregas
          </h1>
          <p className="text-sm text-neutral-600 dark:text-neutral-400">
            Validá la identidad con DNI y cargá la factura obligatoria antes de entregar el pedido.
          </p>
        </div>

        <RetirosClient iniciales={items} />
      </div>
    </div>
  );
}
