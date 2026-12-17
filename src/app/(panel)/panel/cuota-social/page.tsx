import type { Metadata } from 'next';
import Link from 'next/link';

import { requireCapacidad } from '@/lib/auth/guardas';
import { rpcDistribucionCuotaSocial } from '@/lib/rpc/cuotaSocial';
import { crearClienteServidor } from '@/lib/supabase/server';

import { CuotaSocialClient } from './CuotaSocialClient';

export const metadata: Metadata = {
  title: 'Cuota Social y Reparto INAES — Panel',
};

export default async function CuotaSocialPage() {
  const usuario = await requireCapacidad('cuota_social.ver');
  const supabase = await crearClienteServidor();
  const anio = new Date().getFullYear();

  const [paramRes, empRes, distRes] = await Promise.all([
    supabase
      .from('parametros_valor')
      .select('clave, valor')
      .in('clave', [
        'cuota_social.activa',
        'cuota_social.valor_centavos',
        'cuota_social.inaes_base_centavos',
        'cuota_social.inaes_bps',
        'cuota_social.desde_mes',
      ])
      .eq('estado', 'aprobado')
      .is('vigente_hasta', null),
    supabase.from('empresas').select('id, nombre').eq('activa', true).order('nombre'),
    rpcDistribucionCuotaSocial({ p_desde: `${anio}-01-01`, p_hasta: `${anio}-12-31` }),
  ]);

  const map = new Map<string, unknown>();
  for (const row of (paramRes.data ?? []) as Array<{ clave: string; valor: unknown }>) {
    map.set(row.clave, row.valor);
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8">
        <Link
          href="/panel"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white"
        >
          ← Volver al Panel
        </Link>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-neutral-900 sm:text-3xl dark:text-white">
          Cuota Social y Reparto INAES
        </h1>
        <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
          Generación mensual y desglose devengado/cobrado entre Mutual e INAES.
        </p>
      </div>

      <CuotaSocialClient
        activa={Boolean(map.get('cuota_social.activa'))}
        valorCentavos={Number(map.get('cuota_social.valor_centavos') ?? 600000)}
        inaesBaseCentavos={Number(map.get('cuota_social.inaes_base_centavos') ?? 300000)}
        inaesBps={Number(map.get('cuota_social.inaes_bps') ?? 100)}
        desdeMes={String(map.get('cuota_social.desde_mes') ?? '')}
        distribucion={distRes.ok ? distRes.dato : []}
        empresas={(empRes.data ?? []) as Array<{ id: string; nombre: string }>}
        puedeGestionar={usuario.capacidades.includes('cuota_social.gestionar')}
      />
    </div>
  );
}
