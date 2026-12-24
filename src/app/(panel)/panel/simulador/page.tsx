import type { Metadata } from 'next';
import Link from 'next/link';

import type { PlanConfigItem } from '@/app/(panel)/panel/configuracion/ConfiguracionClient';
import { requireCapacidad } from '@/lib/auth/guardas';
import { crearClienteServidor } from '@/lib/supabase/server';

import { SimuladorClient } from './SimuladorClient';

export const metadata: Metadata = {
  title: 'Planes y Simulador — Panel',
};

export default async function SimuladorPage() {
  const usuario = await requireCapacidad('config.ver');
  const supabase = await crearClienteServidor();

  const [planesRes, tramosRes] = await Promise.all([
    supabase
      .from('planes')
      .select('id, codigo, version, metodo, cuotas_min, cuotas_max, estado')
      .order('codigo')
      .order('version', { ascending: false }),
    supabase.from('plan_tramos').select('plan_id, cuotas_desde, cuotas_hasta, tasa_bps'),
  ]);

  const tramosPorPlan = new Map<
    string,
    Array<{ cuotas_desde: number; cuotas_hasta: number; tasa_bps: number }>
  >();
  for (const t of (tramosRes.data ?? []) as Array<{
    plan_id: string;
    cuotas_desde: number;
    cuotas_hasta: number;
    tasa_bps: number;
  }>) {
    const arr = tramosPorPlan.get(t.plan_id) ?? [];
    arr.push(t);
    tramosPorPlan.set(t.plan_id, arr);
  }

  const planes: PlanConfigItem[] = (
    (planesRes.data ?? []) as Array<{
      id: string;
      codigo: string;
      version: number;
      metodo: string;
      cuotas_min: number;
      cuotas_max: number;
      estado: string;
    }>
  ).map((p) => ({
    ...p,
    tramos: tramosPorPlan.get(p.id) ?? [],
  }));

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      <div>
        <Link
          href="/panel"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white"
        >
          ← Volver al Panel
        </Link>
        <div className="mt-3">
          <span className="text-xs font-semibold tracking-wider text-accent-700 uppercase dark:text-accent-400">
            Financiación y Cobros
          </span>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-neutral-900 sm:text-3xl dark:text-white">
            Planes y Simulador
          </h1>
          <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
            Herramienta rápida para calcular cuotas y mostrar presupuestos a los afiliados.
          </p>
        </div>
      </div>

      <SimuladorClient
        planes={planes}
        puedeEditarPlanes={usuario.capacidades.includes('config.planes.editar')}
      />
    </div>
  );
}
