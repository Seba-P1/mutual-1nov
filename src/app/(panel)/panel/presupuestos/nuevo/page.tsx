import type { Metadata } from 'next';
import Link from 'next/link';

import { requireCapacidad } from '@/lib/auth/guardas';
import { crearClienteServidor } from '@/lib/supabase/server';

import {
  PresupuestoNuevoClient,
  type AfiliadoOption,
  type SucursalOption,
} from './PresupuestoNuevoClient';

export const metadata: Metadata = {
  title: 'Cargar Presupuesto en Oficina — Panel',
};

export default async function PresupuestoNuevoPage() {
  await requireCapacidad('operaciones.crear');
  const supabase = await crearClienteServidor();

  const [afRes, sucRes] = await Promise.all([
    supabase
      .from('afiliados')
      .select('id, nombre, apellido, dni')
      .eq('estado', 'activo')
      .order('apellido')
      .limit(500),
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (supabase.from('sucursales') as any)
      .select('id, nombre, comercios!inner(nombre_fantasia, estado)')
      .eq('activa', true)
      .eq('comercios.estado', 'activo')
      .order('nombre'),
  ]);

  const sucursales: SucursalOption[] = (
    (sucRes.data ?? []) as Array<{
      id: string;
      nombre: string;
      comercios: { nombre_fantasia: string } | null;
    }>
  ).map((s) => ({
    id: s.id,
    nombre: s.nombre,
    comercioNombre: s.comercios?.nombre_fantasia ?? 'Comercio',
  }));

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8">
        <Link
          href="/panel/aprobaciones"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white"
        >
          ← Volver a Aprobaciones
        </Link>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-neutral-900 sm:text-3xl dark:text-white">
          Cargar Presupuesto en Oficina
        </h1>
        <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
          Registrá un presupuesto traído por el afiliado y seleccionalo un plan sin pasar por el
          vendedor.
        </p>
      </div>

      <PresupuestoNuevoClient
        afiliados={(afRes.data ?? []) as AfiliadoOption[]}
        sucursales={sucursales}
      />
    </div>
  );
}
