'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

import { pesos } from '@/lib/formato';
import type { DistribucionCuotaSocialMes } from '@/lib/rpc/cuotaSocial';

import { generarCuotasSocialesMesAction } from './actions';

export function CuotaSocialClient({
  activa,
  valorCentavos,
  inaesBaseCentavos,
  inaesBps,
  desdeMes,
  distribucion,
  empresas,
  puedeGestionar,
}: {
  activa: boolean;
  valorCentavos: number;
  inaesBaseCentavos: number;
  inaesBps: number;
  desdeMes: string;
  distribucion: DistribucionCuotaSocialMes[];
  empresas: Array<{ id: string; nombre: string }>;
  puedeGestionar: boolean;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<{ tipo: 'ok' | 'error'; texto: string } | null>(null);

  return (
    <div className="space-y-6">
      <div
        className={`rounded-2xl border p-5 ${
          activa
            ? 'border-emerald-300 bg-emerald-50 text-emerald-950 dark:border-emerald-800/40 dark:bg-emerald-950/20 dark:text-emerald-200'
            : 'border-amber-300 bg-amber-50 text-amber-950 dark:border-amber-800/40 dark:bg-amber-950/20 dark:text-amber-200'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-bold">
              Estado de Cuota Social automática: {activa ? 'ACTIVA' : 'APAGADA (en preparación)'}
            </p>
            <p className="mt-1 text-xs">
              Valor vigente: <strong>{pesos(valorCentavos)}</strong> · Base INAES:{' '}
              <strong>{pesos(inaesBaseCentavos)}</strong> ({(inaesBps / 100).toFixed(2)}%) · Desde:{' '}
              <strong>{desdeMes || 'Sin fecha definida'}</strong>
            </p>
          </div>
          <Link
            href="/panel/configuracion"
            className="rounded-xl border border-current px-3.5 py-2 text-xs font-bold"
          >
            Cambiar parámetros en Configuración →
          </Link>
        </div>
      </div>

      {feedback && (
        <div
          className={`rounded-xl border p-4 text-sm font-semibold ${
            feedback.tipo === 'ok'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-800/40 dark:bg-emerald-950/30 dark:text-emerald-200'
              : 'border-red-200 bg-red-50 text-red-900 dark:border-red-800/40 dark:bg-red-950/30 dark:text-red-200'
          }`}
        >
          {feedback.texto}
        </div>
      )}

      {puedeGestionar && (
        <form
          action={(fd) => {
            setFeedback(null);
            startTransition(async () => {
              const res = await generarCuotasSocialesMesAction(fd);
              setFeedback({ tipo: res.ok ? 'ok' : 'error', texto: res.mensaje });
              if (res.ok) router.refresh();
            });
          }}
          className="flex flex-wrap items-end gap-3 rounded-2xl border border-neutral-200 bg-white p-5 shadow-xs dark:border-white/12 dark:bg-brand-900"
        >
          <div className="flex-1 min-w-[220px]">
            <label className="block text-xs font-bold">Empresa</label>
            <select
              name="empresaId"
              required
              className="mt-1 h-10 w-full rounded-xl border border-neutral-300 px-3 text-sm dark:border-white/15 dark:bg-brand-950"
            >
              <option value="">Seleccioná empresa...</option>
              {empresas.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.nombre}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold">Mes</label>
            <input
              type="month"
              name="mes"
              required
              defaultValue={new Date().toISOString().slice(0, 7)}
              className="mt-1 h-10 rounded-xl border border-neutral-300 px-3 text-sm dark:border-white/15 dark:bg-brand-950"
            />
          </div>
          <button
            type="submit"
            disabled={isPending}
            className="h-10 rounded-xl bg-brand-800 px-5 text-xs font-bold text-white hover:bg-brand-900 disabled:opacity-50"
          >
            {isPending ? 'Generando...' : 'Generar cuotas del mes'}
          </button>
        </form>
      )}

      <div className="overflow-x-auto rounded-2xl border border-neutral-200 bg-white shadow-xs dark:border-white/12 dark:bg-brand-900">
        <table className="min-w-full divide-y divide-neutral-200 text-sm dark:divide-white/10">
          <thead className="bg-neutral-50 text-left text-xs font-bold uppercase text-neutral-500 dark:bg-brand-950/60 dark:text-neutral-400">
            <tr>
              <th className="px-4 py-3">Mes</th>
              <th className="px-4 py-3 text-right">Cuotas</th>
              <th className="px-4 py-3 text-right">Devengado</th>
              <th className="px-4 py-3 text-right">INAES (dev.)</th>
              <th className="px-4 py-3 text-right">Mutual (dev.)</th>
              <th className="px-4 py-3 text-right">Cobrado</th>
              <th className="px-4 py-3 text-right">INAES (cob.)</th>
              <th className="px-4 py-3 text-right">Mutual (cob.)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100 dark:divide-white/10">
            {distribucion.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-4 py-10 text-center text-neutral-500">
                  Aún no hay cuotas sociales generadas en el período consultado.
                </td>
              </tr>
            ) : (
              distribucion.map((d) => (
                <tr key={d.mes}>
                  <td className="px-4 py-3 font-bold">{d.mes.slice(0, 7)}</td>
                  <td className="px-4 py-3 text-right">{d.cuotas}</td>
                  <td className="px-4 py-3 text-right">{pesos(d.devengado_centavos)}</td>
                  <td className="px-4 py-3 text-right">{pesos(d.inaes_devengado_centavos)}</td>
                  <td className="px-4 py-3 text-right">{pesos(d.mutual_devengado_centavos)}</td>
                  <td className="px-4 py-3 text-right font-semibold">
                    {pesos(d.cobrado_centavos)}
                  </td>
                  <td className="px-4 py-3 text-right">{pesos(d.inaes_cobrado_centavos)}</td>
                  <td className="px-4 py-3 text-right">{pesos(d.mutual_cobrado_centavos)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
