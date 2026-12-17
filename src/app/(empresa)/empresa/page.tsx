import type { Metadata } from 'next';
import Link from 'next/link';

import { requireUsuario } from '@/lib/auth/guardas';
import { pesos } from '@/lib/formato';
import { rpcEmpresaLiquidaciones } from '@/lib/rpc/empresas';

export const metadata: Metadata = {
  title: 'Mis Planillas de Liquidación — Empresa',
};

export default async function EmpresaHomePage() {
  await requireUsuario();
  const res = await rpcEmpresaLiquidaciones();
  const liquidaciones = res.ok ? res.dato : [];

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-neutral-900 dark:text-white">
          Mis planillas de liquidación
        </h1>
        <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
          Liquidaciones mensuales enviadas por la Mutual Unidad 1° de Noviembre para su descarga y
          control.
        </p>
      </div>

      {!res.ok && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800 dark:border-rose-900/40 dark:bg-rose-950/30 dark:text-rose-200">
          {res.mensaje}
        </div>
      )}

      <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-white dark:border-white/12 dark:bg-brand-900">
        {liquidaciones.length === 0 ? (
          <div className="p-10 text-center text-sm text-neutral-600 dark:text-neutral-300">
            Todavía no hay planillas enviadas disponibles para tu empresa.
          </div>
        ) : (
          <div className="divide-y divide-neutral-100 dark:divide-white/10">
            {liquidaciones.map((liq) => (
              <div
                key={liq.liquidacion_id}
                className="flex flex-col justify-between gap-4 px-5 py-4 sm:flex-row sm:items-center"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-base font-bold text-neutral-900 dark:text-white">
                      {liq.empresa}
                    </span>
                    <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-semibold text-brand-700 dark:bg-brand-800 dark:text-brand-200">
                      {liq.estado}
                    </span>
                  </div>
                  <p className="text-xs text-neutral-500 font-tabular dark:text-neutral-400">
                    Período: {liq.mes.slice(0, 7)}{' '}
                    {liq.enviada_en
                      ? `· Enviada el ${new Date(liq.enviada_en).toLocaleDateString('es-AR')}`
                      : ''}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <span className="text-base font-bold text-neutral-900 font-tabular dark:text-white">
                    {pesos(liq.total_esperado_centavos)}
                  </span>
                  <Link
                    href={`/empresa/${liq.liquidacion_id}`}
                    className="inline-flex h-11 items-center justify-center rounded-xl bg-brand-700 px-4 text-xs font-bold text-white hover:bg-brand-800"
                  >
                    Ver detalle y descargas
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
