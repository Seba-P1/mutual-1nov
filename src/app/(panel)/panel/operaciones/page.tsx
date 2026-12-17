import type { Metadata } from 'next';
import Link from 'next/link';

import { requireCapacidad } from '@/lib/auth/guardas';
import { pesos } from '@/lib/formato';
import { crearClienteServidor } from '@/lib/supabase/server';

export const metadata: Metadata = {
  title: 'Operaciones — Panel',
};

export default async function OperacionesPanelPage({
  searchParams,
}: {
  searchParams: Promise<{ estado?: string; incluir?: string }>;
}) {
  await requireCapacidad('operaciones.ver_todas');
  const sp = await searchParams;
  const incluirInternas = sp.incluir === 'todas';

  const supabase = await crearClienteServidor();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let query = (supabase.from('operaciones') as any)
    .select(
      'id, numero, estado, tipo, origen, precio_lista_centavos, cuotas_n, total_a_pagar_centavos, created_at, afiliados(nombre, apellido, dni), comercios(nombre_fantasia)',
    )
    .order('created_at', { ascending: false })
    .limit(100);

  if (sp.estado) {
    query = query.eq('estado', sp.estado);
  }
  if (!incluirInternas) {
    // E3-D: exclude cuota_social and migracion by default
    query = query.neq('tipo', 'cuota_social').neq('origen', 'migracion');
  }

  const { data } = await query;
  const operaciones = (data ?? []) as Array<{
    id: string;
    numero: number;
    estado: string;
    tipo: string;
    origen: string;
    precio_lista_centavos: number;
    cuotas_n: number | null;
    total_a_pagar_centavos: number | null;
    created_at: string;
    afiliados: { nombre: string; apellido: string; dni: string } | null;
    comercios: { nombre_fantasia: string } | null;
  }>;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            href="/panel"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white"
          >
            ← Volver al Panel
          </Link>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-neutral-900 sm:text-3xl dark:text-white">
            Operaciones
          </h1>
          <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
            Seguimiento de solicitudes, autorizaciones, entregas y documentos legales.
          </p>
        </div>

        <form method="get" className="flex flex-wrap items-center gap-2">
          <select
            name="estado"
            defaultValue={sp.estado ?? ''}
            className="h-9 rounded-xl border border-neutral-300 bg-white px-3 text-xs dark:border-white/15 dark:bg-brand-950"
          >
            <option value="">Todos los estados</option>
            {[
              'solicitada',
              'contraoferta',
              'aprobada',
              'autorizada',
              'entregada',
              'pagada',
              'cerrada',
              'rechazada',
              'vencida',
              'anulada',
            ].map((e) => (
              <option key={e} value={e}>
                {e}
              </option>
            ))}
          </select>
          <select
            name="incluir"
            defaultValue={sp.incluir ?? ''}
            className="h-9 rounded-xl border border-neutral-300 bg-white px-3 text-xs dark:border-white/15 dark:bg-brand-950"
          >
            <option value="">Solo compras y órdenes</option>
            <option value="todas">Incluir cuotas sociales y migradas</option>
          </select>
          <button
            type="submit"
            className="h-9 rounded-xl bg-brand-800 px-4 text-xs font-bold text-white"
          >
            Filtrar
          </button>
        </form>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-neutral-200 bg-white shadow-xs dark:border-white/12 dark:bg-brand-900">
        <table className="min-w-full divide-y divide-neutral-200 text-sm dark:divide-white/10">
          <thead className="bg-neutral-50 text-left text-xs font-bold uppercase text-neutral-500 dark:bg-brand-950/60 dark:text-neutral-400">
            <tr>
              <th className="px-4 py-3">#</th>
              <th className="px-4 py-3">Afiliado</th>
              <th className="px-4 py-3">Comercio</th>
              <th className="px-4 py-3">Tipo / Origen</th>
              <th className="px-4 py-3 text-right">Importe</th>
              <th className="px-4 py-3">Estado</th>
              <th className="px-4 py-3 text-right">Ficha</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100 dark:divide-white/10">
            {operaciones.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-10 text-center text-neutral-500">
                  No hay operaciones para el filtro seleccionado.
                </td>
              </tr>
            ) : (
              operaciones.map((o) => (
                <tr key={o.id}>
                  <td className="px-4 py-3 font-mono text-xs font-bold">#{o.numero}</td>
                  <td className="px-4 py-3">
                    {o.afiliados ? `${o.afiliados.apellido}, ${o.afiliados.nombre}` : '—'}
                  </td>
                  <td className="px-4 py-3">{o.comercios?.nombre_fantasia ?? '—'}</td>
                  <td className="px-4 py-3 text-xs text-neutral-500">
                    {o.tipo} · {o.origen}
                  </td>
                  <td className="px-4 py-3 text-right font-semibold">
                    {pesos(o.total_a_pagar_centavos ?? o.precio_lista_centavos)}
                  </td>
                  <td className="px-4 py-3">
                    <span className="rounded-full bg-brand-100 px-2.5 py-0.5 text-xs font-bold text-brand-800 dark:bg-brand-800 dark:text-brand-100">
                      {o.estado}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link
                      href={`/panel/operaciones/${o.id}`}
                      className="font-bold text-brand-700 hover:underline dark:text-brand-300"
                    >
                      Abrir →
                    </Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
