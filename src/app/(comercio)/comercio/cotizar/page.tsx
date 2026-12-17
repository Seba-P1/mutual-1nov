import type { Metadata } from 'next';
import Link from 'next/link';

import { requireCapacidad } from '@/lib/auth/guardas';
import { rpcModulosActivos } from '@/lib/rpc/modulos';
import { crearClienteServidor } from '@/lib/supabase/server';
import { CotizarClient } from './CotizarClient';

export const metadata: Metadata = {
  title: 'Cotizar y Solicitar — Comercio',
};

export default async function ComercioCotizarPage() {
  const usuario = await requireCapacidad('comercio.cotizar');
  const comercioIds = Array.from(
    new Set(usuario.roles.map((r) => r.comercio_id).filter((id): id is string => Boolean(id))),
  );

  const supabase = await crearClienteServidor();
  const [{ data: sucursalesData }, modulosRes] = await Promise.all([
    comercioIds.length > 0
      ? supabase
          .from('sucursales')
          .select('id, nombre, comercio_id')
          .in('comercio_id', comercioIds)
          .eq('activa', true)
          .order('nombre')
      : Promise.resolve({ data: [] }),
    rpcModulosActivos(comercioIds[0] ? { p_comercio: comercioIds[0] } : {}),
  ]);

  const sucursales = (sucursalesData ?? []) as Array<{
    id: string;
    nombre: string;
    comercio_id: string;
  }>;

  const financiacionActiva = Boolean(modulosRes.ok && modulosRes.dato.financiacion);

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
            Cotizar compra y enviar a la mutual
          </h1>
          <p className="text-sm text-neutral-600 dark:text-neutral-400">
            Cargá los productos con el afiliado presente y enviá la solicitud de financiación.
          </p>
        </div>

        <CotizarClient sucursales={sucursales} financiacionActiva={financiacionActiva} />
      </div>
    </div>
  );
}
