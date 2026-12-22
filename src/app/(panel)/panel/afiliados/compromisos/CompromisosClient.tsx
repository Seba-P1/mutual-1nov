'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';

import { pesos } from '@/lib/formato';
import type { FilaCompromisoInput, ResultadoCompromisos } from '@/lib/rpc/compromisos';

import { analizarArchivoCompromisosAction, confirmarImportarCompromisosAction } from './actions';

export function CompromisosClient() {
  const router = useRouter();
  const [filas, setFilas] = useState<FilaCompromisoInput[]>([]);
  const [resultado, setResultado] = useState<ResultadoCompromisos | null>(null);
  const [isPending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<{ tipo: 'ok' | 'error'; texto: string } | null>(null);

  function handleSubir(formData: FormData) {
    setFeedback(null);
    startTransition(async () => {
      const res = await analizarArchivoCompromisosAction(formData);
      setFeedback({ tipo: res.ok ? 'ok' : 'error', texto: res.mensaje });
      if (res.ok && res.filas && res.resultado) {
        setFilas(res.filas);
        setResultado(res.resultado);
      } else {
        setFilas([]);
        setResultado(null);
      }
    });
  }

  function handleConfirmar() {
    if (filas.length === 0) return;
    setFeedback(null);
    startTransition(async () => {
      const res = await confirmarImportarCompromisosAction(filas);
      setFeedback({ tipo: res.ok ? 'ok' : 'error', texto: res.mensaje });
      if (res.ok && res.resultado) {
        setResultado(res.resultado);
        router.refresh();
      }
    });
  }

  return (
    <div className="space-y-6">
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

      <form
        action={handleSubir}
        className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-xs space-y-4 dark:border-white/12 dark:bg-brand-900"
      >
        <h2 className="text-base font-bold">Subir planilla de cuotas vigentes previas</h2>
        <p className="text-xs text-neutral-500">
          Columnas esperadas: <code>referencia</code>, <code>dni</code>, <code>descripcion</code>,{' '}
          <code>monto</code> (en pesos), <code>cuotas_restantes</code>,{' '}
          <code>mes_proxima_cuota</code> (AAAA-MM-01 o MM/AAAA).
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <input
            type="file"
            name="archivo"
            required
            accept=".xlsx,.csv,.txt"
            className="text-xs file:mr-3 file:rounded-lg file:border-0 file:bg-brand-100 file:px-3 file:py-2 file:font-bold file:text-brand-800"
          />
          <button
            type="submit"
            disabled={isPending}
            className="h-10 rounded-xl bg-brand-800 px-5 text-xs font-bold text-white hover:bg-brand-900 disabled:opacity-50"
          >
            {isPending ? 'Validando en BD...' : 'Validar archivo'}
          </button>
        </div>
      </form>

      {resultado && (
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-5">
            <div className="rounded-2xl border bg-white p-4 dark:border-white/12 dark:bg-brand-900">
              <span className="text-xs text-neutral-500">Total filas</span>
              <p className="mt-1 text-2xl font-extrabold">{resultado.total}</p>
            </div>
            <div className="rounded-2xl border bg-white p-4 dark:border-white/12 dark:bg-brand-900">
              <span className="text-xs text-neutral-500">Válidas</span>
              <p className="mt-1 text-2xl font-extrabold text-emerald-700">{resultado.validas}</p>
            </div>
            <div className="rounded-2xl border bg-white p-4 dark:border-white/12 dark:bg-brand-900">
              <span className="text-xs text-neutral-500">Ya importadas</span>
              <p className="mt-1 text-2xl font-extrabold text-neutral-700 dark:text-neutral-200">
                {resultado.ya_importadas}
              </p>
            </div>
            <div className="rounded-2xl border bg-white p-4 dark:border-white/12 dark:bg-brand-900">
              <span className="text-xs text-neutral-500">Con error</span>
              <p className="mt-1 text-2xl font-extrabold text-red-700">
                {resultado.errores.length}
              </p>
            </div>
            <div className="rounded-2xl border bg-white p-4 dark:border-white/12 dark:bg-brand-900">
              <span className="text-xs text-neutral-500">Aplicadas</span>
              <p className="mt-1 text-2xl font-extrabold text-brand-700">{resultado.aplicadas}</p>
            </div>
          </div>

          {resultado.errores.length > 0 && (
            <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-xs text-red-900 space-y-1">
              <p className="font-bold">Errores detectados (corregí el archivo para confirmar):</p>
              {resultado.errores.map((e, i) => (
                <p key={i}>
                  Fila #{e.fila} ({e.referencia || 'sin ref'}): {e.motivo}
                </p>
              ))}
            </div>
          )}

          {resultado.errores.length === 0 && resultado.aplicadas === 0 && filas.length > 0 && (
            <button
              type="button"
              disabled={isPending}
              onClick={handleConfirmar}
              className="h-11 rounded-xl bg-emerald-700 px-6 text-sm font-bold text-white hover:bg-emerald-800 disabled:opacity-50"
            >
              Confirmar e incorporar compromisos
            </button>
          )}

          <div className="overflow-x-auto rounded-2xl border border-neutral-200 bg-white shadow-xs dark:border-white/12 dark:bg-brand-900">
            <table className="min-w-full divide-y divide-neutral-200 text-xs dark:divide-white/10">
              <thead className="bg-neutral-50 text-left font-bold uppercase text-neutral-500 dark:bg-brand-950">
                <tr>
                  <th className="px-4 py-3">Referencia</th>
                  <th className="px-4 py-3">DNI</th>
                  <th className="px-4 py-3">Descripción</th>
                  <th className="px-4 py-3 text-right">Cuota</th>
                  <th className="px-4 py-3 text-right">Restantes</th>
                  <th className="px-4 py-3">Próxima cuota</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100 dark:divide-white/10">
                {filas.slice(0, 100).map((f, idx) => (
                  <tr key={idx}>
                    <td className="px-4 py-2 font-mono">{f.referencia}</td>
                    <td className="px-4 py-2 font-mono">{f.dni}</td>
                    <td className="px-4 py-2">{f.descripcion}</td>
                    <td className="px-4 py-2 text-right font-semibold">
                      {pesos(f.monto_cuota_centavos)}
                    </td>
                    <td className="px-4 py-2 text-right">{f.cuotas_restantes}</td>
                    <td className="px-4 py-2">{f.mes_proxima_cuota}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
