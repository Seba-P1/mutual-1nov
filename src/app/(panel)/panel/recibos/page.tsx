import type { Metadata } from 'next';
import Link from 'next/link';

import { requireCapacidad } from '@/lib/auth/guardas';
import { BUCKETS } from '@/lib/config';
import { firmarObjetoPrivado } from '@/lib/storage/firmas';
import { crearClienteServidor } from '@/lib/supabase/server';

import { RecibosClient, type ReciboColaItem } from './RecibosClient';

export const metadata: Metadata = {
  title: 'Verificación de Recibos de Sueldo — Panel',
};

export default async function RecibosPanelPage() {
  const usuario = await requireCapacidad('recibos.ver');
  const supabase = await crearClienteServidor();

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data } = await (supabase.from('recibos_sueldo') as any)
    .select(
      'id, afiliado_id, periodo, sueldo_neto_centavos, otros_descuentos_centavos, archivo_path, estado, motivo_rechazo, created_at, afiliados(nombre, apellido, dni, empresas(nombre))',
    )
    .order('created_at', { ascending: true })
    .limit(100);

  const rawRows = (data ?? []) as Array<{
    id: string;
    afiliado_id: string;
    periodo: string;
    sueldo_neto_centavos: number | null;
    otros_descuentos_centavos: number;
    archivo_path: string;
    estado: string;
    motivo_rechazo: string | null;
    created_at: string;
    afiliados: {
      nombre: string;
      apellido: string;
      dni: string;
      empresas: { nombre: string } | null;
    } | null;
  }>;

  // Put pendientes first, oldest first
  rawRows.sort((a, b) => {
    if (a.estado === 'pendiente' && b.estado !== 'pendiente') return -1;
    if (a.estado !== 'pendiente' && b.estado === 'pendiente') return 1;
    return a.created_at.localeCompare(b.created_at);
  });

  const recibos: ReciboColaItem[] = await Promise.all(
    rawRows.map(async (r) => ({
      id: r.id,
      afiliado_id: r.afiliado_id,
      afiliadoNombre: r.afiliados
        ? `${r.afiliados.apellido}, ${r.afiliados.nombre}`
        : r.afiliado_id,
      afiliadoDni: r.afiliados?.dni ?? '—',
      empresaNombre: r.afiliados?.empresas?.nombre ?? null,
      periodo: r.periodo,
      estado: r.estado,
      sueldo_neto_centavos: r.sueldo_neto_centavos,
      otros_descuentos_centavos: r.otros_descuentos_centavos,
      motivo_rechazo: r.motivo_rechazo,
      signedUrl: await firmarObjetoPrivado(BUCKETS.recibos, r.archivo_path, 60),
      esPdf: r.archivo_path.toLowerCase().endsWith('.pdf'),
      created_at: r.created_at,
    })),
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8">
        <Link
          href="/panel"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white"
        >
          ← Volver al Panel
        </Link>
        <div className="mt-3">
          <span className="text-xs font-semibold tracking-wider text-accent-700 uppercase dark:text-accent-400">
            Capacidad Mensual
          </span>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-neutral-900 sm:text-3xl dark:text-white">
            Verificación de Recibos de Sueldo
          </h1>
          <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
            Revisá la documentación subida por los afiliados, cargá el sueldo neto o rechazá si no
            es legible.
          </p>
        </div>
      </div>

      <RecibosClient
        recibos={recibos}
        puedeVerificar={usuario.capacidades.includes('recibos.verificar')}
      />
    </div>
  );
}
