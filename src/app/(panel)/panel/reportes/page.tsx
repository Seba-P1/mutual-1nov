import type { Metadata } from 'next';
import Link from 'next/link';

import { requireCapacidad } from '@/lib/auth/guardas';
import { pesos } from '@/lib/formato';
import { crearClienteServidor } from '@/lib/supabase/server';

export const metadata: Metadata = {
  title: 'Reportes y Tablero — Panel',
};

export default async function ReportesPanelPage({
  searchParams,
}: {
  searchParams: Promise<{ desde?: string; hasta?: string }>;
}) {
  await requireCapacidad('reportes.ver');
  const sp = await searchParams;
  const hoy = new Date().toISOString().slice(0, 10);
  const desde = sp.desde || `${hoy.slice(0, 8)}01`;
  const hasta = sp.hasta || hoy;

  const supabase = await crearClienteServidor();
  const [opsRes, liqRes, facDifRes, cuoDifRes] = await Promise.all([
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (supabase.from('operaciones') as any)
      .select(
        'estado, tipo, precio_lista_centavos, total_a_pagar_centavos, solicitada_en, aprobada_en',
      )
      .gte('created_at', `${desde}T00:00:00Z`)
      .lte('created_at', `${hasta}T23:59:59Z`),
    supabase
      .from('liquidaciones')
      .select('id, estado, total_esperado_centavos, total_depositado_centavos')
      .gte('mes', `${desde.slice(0, 7)}-01`),
    supabase
      .from('facturas_comercio')
      .select('id', { count: 'exact', head: true })
      .eq('estado', 'con_diferencia'),
    supabase.from('cuotas').select('id', { count: 'exact', head: true }).eq('estado', 'diferencia'),
  ]);

  const ops = (opsRes.data ?? []) as Array<{
    estado: string;
    tipo: string;
    precio_lista_centavos: number;
    total_a_pagar_centavos: number | null;
    solicitada_en: string | null;
    aprobada_en: string | null;
  }>;

  const totalFinanciado = ops.reduce(
    (acc, o) => acc + (o.total_a_pagar_centavos ?? o.precio_lista_centavos),
    0,
  );
  const entregasCount = ops.filter((o) =>
    ['entregada', 'pagada', 'cerrada'].includes(o.estado),
  ).length;

  const tiemposMs: number[] = [];
  for (const o of ops) {
    if (o.solicitada_en && o.aprobada_en) {
      const diff = new Date(o.aprobada_en).getTime() - new Date(o.solicitada_en).getTime();
      if (diff >= 0) tiemposMs.push(diff);
    }
  }
  const promedioHoras =
    tiemposMs.length > 0
      ? (tiemposMs.reduce((a, b) => a + b, 0) / tiemposMs.length / 3600000).toFixed(1)
      : '—';

  const liqs = (liqRes.data ?? []) as Array<{
    total_esperado_centavos: number;
    total_depositado_centavos: number;
  }>;
  const totalEsperadoLiq = liqs.reduce((a, l) => a + l.total_esperado_centavos, 0);
  const totalDepositadoLiq = liqs.reduce((a, l) => a + l.total_depositado_centavos, 0);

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
            Reportes Operativos y Anomalías
          </h1>
          <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
            Resumen por período, tiempos de aprobación, recaudación y alertas pendientes.
          </p>
        </div>

        <div className="flex gap-2">
          <a
            href={`/api/export/reportes?formato=xlsx&desde=${desde}&hasta=${hasta}`}
            className="inline-flex items-center rounded-xl bg-brand-800 px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-brand-900 dark:bg-brand-700 dark:hover:bg-brand-600"
          >
            Exportar Excel (.xlsx) ↓
          </a>
          <a
            href={`/api/export/reportes?formato=csv&desde=${desde}&hasta=${hasta}`}
            className="inline-flex items-center rounded-xl border border-neutral-300 bg-white px-4 py-2 text-xs font-bold text-neutral-800 transition-colors hover:bg-neutral-100 dark:border-white/15 dark:bg-brand-900 dark:text-neutral-200 dark:hover:bg-brand-800"
          >
            Exportar CSV ↓
          </a>
        </div>
      </div>

      <form
        method="get"
        className="flex flex-wrap items-end gap-3 rounded-2xl border border-neutral-200 bg-white p-5 shadow-xs dark:border-white/12 dark:bg-brand-900"
      >
        <div>
          <label className="block text-xs font-bold text-neutral-700 dark:text-neutral-300">
            Desde
          </label>
          <input
            type="date"
            name="desde"
            defaultValue={desde}
            className="mt-1 h-10 rounded-xl border border-neutral-300 bg-white px-3 text-sm text-neutral-900 dark:border-white/15 dark:bg-brand-950 dark:text-neutral-100"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-neutral-700 dark:text-neutral-300">
            Hasta
          </label>
          <input
            type="date"
            name="hasta"
            defaultValue={hasta}
            className="mt-1 h-10 rounded-xl border border-neutral-300 bg-white px-3 text-sm text-neutral-900 dark:border-white/15 dark:bg-brand-950 dark:text-neutral-100"
          />
        </div>
        <button
          type="submit"
          className="h-10 rounded-xl bg-brand-800 px-5 text-xs font-bold text-white transition-colors hover:bg-brand-900 dark:bg-brand-700 dark:hover:bg-brand-600"
        >
          Actualizar período
        </button>
      </form>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-neutral-200 bg-white p-5 dark:border-white/12 dark:bg-brand-900">
          <span className="text-xs font-medium text-neutral-600 dark:text-neutral-400">
            Operaciones en período
          </span>
          <p className="mt-1 text-2xl font-extrabold text-neutral-900 dark:text-white">
            {ops.length}
          </p>
          <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
            {entregasCount} entregadas/cerradas
          </p>
        </div>
        <div className="rounded-2xl border border-neutral-200 bg-white p-5 dark:border-white/12 dark:bg-brand-900">
          <span className="text-xs font-medium text-neutral-600 dark:text-neutral-400">
            Volumen financiado
          </span>
          <p className="mt-1 text-2xl font-extrabold text-neutral-900 dark:text-white">
            {pesos(totalFinanciado)}
          </p>
        </div>
        <div className="rounded-2xl border border-neutral-200 bg-white p-5 dark:border-white/12 dark:bg-brand-900">
          <span className="text-xs font-medium text-neutral-600 dark:text-neutral-400">
            Tiempo medio aprobación
          </span>
          <p className="mt-1 text-2xl font-extrabold text-neutral-900 dark:text-white">
            {promedioHoras} h
          </p>
        </div>
        <div className="rounded-2xl border border-neutral-200 bg-white p-5 dark:border-white/12 dark:bg-brand-900">
          <span className="text-xs font-medium text-neutral-600 dark:text-neutral-400">
            Liquidaciones período
          </span>
          <p className="mt-1 text-lg font-extrabold text-neutral-900 dark:text-white">
            {pesos(totalDepositadoLiq)}
          </p>
          <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
            de {pesos(totalEsperadoLiq)} esperados
          </p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Link
          href="/panel/comercios/facturacion"
          className="rounded-2xl border border-amber-300 bg-amber-50 p-5 text-amber-950 hover:border-amber-500 dark:border-amber-800/40 dark:bg-amber-950/20 dark:text-amber-200"
        >
          <span className="text-xs font-bold uppercase">Anomalía</span>
          <p className="mt-1 text-lg font-bold">
            {facDifRes.count ?? 0} factura(s) con diferencia de importe
          </p>
        </Link>
        <Link
          href="/panel/liquidaciones"
          className="rounded-2xl border border-amber-300 bg-amber-50 p-5 text-amber-950 hover:border-amber-500 dark:border-amber-800/40 dark:bg-amber-950/20 dark:text-amber-200"
        >
          <span className="text-xs font-bold uppercase">Anomalía</span>
          <p className="mt-1 text-lg font-bold">
            {cuoDifRes.count ?? 0} cuota(s) con diferencia pendiente de arrastre
          </p>
        </Link>
      </div>
    </div>
  );
}
