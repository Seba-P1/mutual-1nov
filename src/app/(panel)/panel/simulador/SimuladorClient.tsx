'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

import {
  actualizarTramoPlanAction,
  clonarPlanPendienteAction,
  simularPlanConfigAction,
} from '@/app/(panel)/panel/configuracion/actions';
import type { PlanConfigItem } from '@/app/(panel)/panel/configuracion/ConfiguracionClient';
import { pesos } from '@/lib/formato';
import type { ResultadoSimulacion } from '@/types/dominio';

export function SimuladorClient({
  planes,
  puedeEditarPlanes,
}: {
  planes: PlanConfigItem[];
  puedeEditarPlanes: boolean;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<{ tipo: 'ok' | 'error'; texto: string } | null>(null);
  const [simulacion, setSimulacion] = useState<ResultadoSimulacion | null>(null);

  const planesVisibles = planes.filter((p) => p.codigo !== 'MIGRACION');

  function exec(fn: () => Promise<{ ok: boolean; mensaje: string }>) {
    setFeedback(null);
    startTransition(async () => {
      const res = await fn();
      setFeedback({ tipo: res.ok ? 'ok' : 'error', texto: res.mensaje });
      if (res.ok) router.refresh();
    });
  }

  return (
    <div className="space-y-6">
      {feedback && (
        <div
          role="status"
          className={`rounded-xl border p-4 text-sm font-semibold ${
            feedback.tipo === 'ok'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-800/40 dark:bg-emerald-950/30 dark:text-emerald-200'
              : 'border-red-200 bg-red-50 text-red-900 dark:border-red-800/40 dark:bg-red-950/30 dark:text-red-200'
          }`}
        >
          {feedback.texto}
        </div>
      )}

      {/* Calculadora rápida */}
      <form
        action={(fd) => {
          setFeedback(null);
          startTransition(async () => {
            const res = await simularPlanConfigAction(fd);
            if (!res.ok) {
              setSimulacion(null);
              setFeedback({ tipo: 'error', texto: res.mensaje ?? 'Error al simular.' });
              return;
            }
            setSimulacion(res.resultado ?? null);
          });
        }}
        className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-xs space-y-5 dark:border-white/10 dark:bg-brand-900"
      >
        <div>
          <h2 className="text-lg font-bold text-neutral-900 dark:text-white">
            Calculadora rápida de cuotas
          </h2>
          <p className="mt-1 text-xs text-neutral-600 dark:text-neutral-300">
            Ingresá el precio y las cuotas para mostrarle al afiliado el valor exacto al instante.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-4">
          <div>
            <label className="mb-1 block text-xs font-bold text-neutral-700 dark:text-neutral-300">
              Plan
            </label>
            <select
              name="plan"
              className="h-11 w-full rounded-xl border border-neutral-300 bg-white px-3 text-sm text-neutral-900 dark:border-white/15 dark:bg-brand-950 dark:text-neutral-100"
            >
              {planesVisibles.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.codigo === 'GENERAL'
                    ? `Plan General (${p.estado === 'aprobado' ? 'vigente' : 'pendiente'})`
                    : `${p.codigo} (v${p.version})`}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-neutral-700 dark:text-neutral-300">
              Precio del producto ($)
            </label>
            <input
              name="precio"
              defaultValue="100000"
              inputMode="decimal"
              className="h-11 w-full rounded-xl border border-neutral-300 bg-white px-3 text-sm text-neutral-900 dark:border-white/15 dark:bg-brand-950 dark:text-neutral-100 font-tabular"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-neutral-700 dark:text-neutral-300">
              Cantidad de cuotas
            </label>
            <input
              name="cuotas"
              type="number"
              defaultValue={6}
              min={1}
              max={12}
              className="h-11 w-full rounded-xl border border-neutral-300 bg-white px-3 text-sm text-neutral-900 dark:border-white/15 dark:bg-brand-950 dark:text-neutral-100 font-tabular"
            />
          </div>
          <div className="flex items-end">
            <button
              type="submit"
              disabled={isPending}
              className="h-11 w-full rounded-xl bg-brand-800 px-5 text-xs font-bold text-white transition-colors hover:bg-brand-900 disabled:opacity-50 dark:bg-brand-700 dark:hover:bg-brand-600 cursor-pointer"
            >
              {isPending ? 'Calculando…' : 'Calcular cuotas'}
            </button>
          </div>
        </div>

        {simulacion && (
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 space-y-3 dark:border-emerald-800/40 dark:bg-emerald-950/30">
            <div className="grid gap-4 sm:grid-cols-4">
              <div>
                <span className="block text-[11px] font-semibold text-neutral-600 dark:text-neutral-400">
                  Precio de lista
                </span>
                <strong className="text-lg font-extrabold text-neutral-900 dark:text-white font-tabular">
                  {pesos(simulacion.precio_lista_centavos)}
                </strong>
              </div>
              <div>
                <span className="block text-[11px] font-semibold text-neutral-600 dark:text-neutral-400">
                  Total a pagar ({simulacion.cuotas_n} cuotas)
                </span>
                <strong className="text-lg font-extrabold text-neutral-900 dark:text-white font-tabular">
                  {pesos(simulacion.total_a_pagar_centavos)}
                </strong>
              </div>
              <div>
                <span className="block text-[11px] font-semibold text-neutral-600 dark:text-neutral-400">
                  Cuota mensual
                </span>
                <strong className="text-2xl font-extrabold text-emerald-800 dark:text-emerald-300 font-tabular">
                  {pesos(simulacion.cuota_estandar_centavos)}
                </strong>
              </div>
              <div>
                <span className="block text-[11px] font-semibold text-neutral-600 dark:text-neutral-400">
                  Tasa mensual / CFT
                </span>
                <strong className="text-base font-bold text-neutral-900 dark:text-white font-tabular">
                  {(simulacion.tasa_bps / 100).toFixed(2)}% /{' '}
                  {(simulacion.cft_tea * 100).toFixed(1)}%
                </strong>
              </div>
            </div>
            {simulacion.cuotas_centavos.length > 0 && (
              <p className="border-t border-emerald-200 pt-3 text-xs text-neutral-700 dark:border-emerald-800/40 dark:text-neutral-300 font-tabular">
                {simulacion.cuotas_centavos.map((c, i) => `C${i + 1}: ${pesos(c)}`).join(' · ')}
              </p>
            )}
          </div>
        )}
      </form>

      {/* Planes vigentes y edición */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold text-neutral-900 dark:text-white">
            Planes de financiación
          </h2>
          {puedeEditarPlanes && (
            <Link
              href="/panel/configuracion"
              className="text-xs font-semibold text-neutral-600 underline hover:text-neutral-900 dark:text-neutral-300 dark:hover:text-white"
            >
              Aprobar versiones pendientes en Configuración →
            </Link>
          )}
        </div>

        {planesVisibles.map((pl) => (
          <div
            key={pl.id}
            className="flex flex-wrap items-start justify-between gap-4 rounded-2xl border border-neutral-200 bg-white p-5 shadow-xs dark:border-white/10 dark:bg-brand-900"
          >
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-base font-bold text-neutral-900 dark:text-white">
                  {pl.codigo === 'GENERAL' ? 'Plan General de Financiación' : `Plan ${pl.codigo}`}
                </p>
                <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                  {pl.estado === 'aprobado' ? 'Vigente' : 'Pendiente de aprobación'}
                </span>
                <span className="text-[11px] text-neutral-500 dark:text-neutral-400">
                  Versión {pl.version}
                </span>
              </div>
              <p className="text-xs text-neutral-600 dark:text-neutral-300">
                De {pl.cuotas_min} a {pl.cuotas_max} cuotas.
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                {pl.tramos
                  .sort((a, b) => a.cuotas_desde - b.cuotas_desde)
                  .map((t) =>
                    pl.estado === 'pendiente' && puedeEditarPlanes ? (
                      <form
                        key={`${t.cuotas_desde}-${t.cuotas_hasta}`}
                        action={(fd) => exec(() => actualizarTramoPlanAction(fd))}
                        className="flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-2.5 py-1.5 text-xs dark:border-amber-700/50 dark:bg-amber-950/30"
                      >
                        <input type="hidden" name="planId" value={pl.id} />
                        <input type="hidden" name="cuotasDesde" value={t.cuotas_desde} />
                        <input type="hidden" name="cuotasHasta" value={t.cuotas_hasta} />
                        <span className="font-semibold">
                          {t.cuotas_desde}–{t.cuotas_hasta}:
                        </span>
                        <input
                          name="tasaPct"
                          defaultValue={(t.tasa_bps / 100).toString()}
                          inputMode="decimal"
                          className="h-7 w-16 rounded-lg border border-neutral-300 bg-white px-2 text-xs font-bold dark:border-white/15 dark:bg-brand-950 font-tabular"
                        />
                        <span>%</span>
                        <button
                          type="submit"
                          disabled={isPending}
                          className="h-7 rounded-lg bg-brand-800 px-2 text-[11px] font-bold text-white cursor-pointer"
                        >
                          Guardar
                        </button>
                      </form>
                    ) : (
                      <span
                        key={`${t.cuotas_desde}-${t.cuotas_hasta}`}
                        className="rounded-lg border border-neutral-200 bg-neutral-50 px-2.5 py-1 text-[11px] font-semibold text-neutral-700 dark:border-white/10 dark:bg-brand-950 dark:text-neutral-200"
                      >
                        {t.cuotas_desde} a {t.cuotas_hasta} cuotas:{' '}
                        {t.tasa_bps === 0
                          ? 'Sin interés'
                          : `${(t.tasa_bps / 100).toFixed(0)}% mensual`}
                      </span>
                    ),
                  )}
              </div>
            </div>
            {puedeEditarPlanes && pl.estado === 'aprobado' && (
              <button
                type="button"
                disabled={isPending}
                onClick={() => exec(() => clonarPlanPendienteAction(pl.id))}
                className="rounded-xl border border-neutral-300 px-3.5 py-2 text-xs font-bold text-neutral-800 hover:bg-neutral-100 dark:border-white/15 dark:text-neutral-200 dark:hover:bg-brand-800 cursor-pointer"
              >
                Crear nueva versión para editar
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
