'use client';

import { useCallback, useEffect, useRef, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

import { pesos } from '@/lib/formato';

import {
  aprobarOperacionPanelAction,
  contraofertarOperacionPanelAction,
  preevaluarOperacionAction,
  rechazarOperacionPanelAction,
} from './actions';

export interface OperacionColaItem {
  id: string;
  numero: number;
  tipo: string;
  origen: string;
  afiliadoNombre: string;
  afiliadoDni: string;
  empresaNombre: string | null;
  comercioNombre: string;
  sucursalNombre: string;
  precio_lista_centavos: number;
  cuotas_n: number | null;
  cuota_estandar_centavos: number | null;
  total_a_pagar_centavos: number | null;
  items: Array<{ descripcion: string; cantidad: number; precio_unitario_centavos: number }>;
  created_at: string;
}

export function AprobacionesClient({
  cola,
  planesDisponibles,
  modoAprobacion,
  puedeAprobar,
  puedeContraofertar,
}: {
  cola: OperacionColaItem[];
  planesDisponibles: string[];
  modoAprobacion: string;
  puedeAprobar: boolean;
  puedeContraofertar: boolean;
}) {
  const router = useRouter();
  const rechazoRef = useRef<HTMLInputElement>(null);
  const [indice, setIndice] = useState(0);
  const [evaluacion, setEvaluacion] = useState<Record<string, unknown> | null>(null);
  const [sugerencia, setSugerencia] = useState<unknown>(null);
  const [contraofertaAbierta, setContraofertaAbierta] = useState(false);
  const [motivoRechazo, setMotivoRechazo] = useState('');
  const [isPending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<{ tipo: 'ok' | 'error'; texto: string } | null>(null);

  const actual = cola[indice] ?? null;

  const ejecutarAprobar = useCallback(() => {
    if (!actual || !puedeAprobar) return;
    setFeedback(null);
    startTransition(async () => {
      const res = await aprobarOperacionPanelAction(actual.id);
      setFeedback({ tipo: res.ok ? 'ok' : 'error', texto: res.mensaje });
      if (res.ok) router.refresh();
    });
  }, [actual, puedeAprobar, router]);

  useEffect(() => {
    if (!actual) return;
    let cancelado = false;
    preevaluarOperacionAction(actual.id).then((res) => {
      if (cancelado || !res.ok) return;
      setEvaluacion(res.evaluacion ?? null);
      setSugerencia(res.sugerencia ?? null);
    });
    return () => {
      cancelado = true;
    };
  }, [actual]);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'ArrowDown' && indice < cola.length - 1) {
        e.preventDefault();
        setIndice((i) => i + 1);
      } else if (e.key === 'ArrowUp' && indice > 0) {
        e.preventDefault();
        setIndice((i) => i - 1);
      } else if ((e.key === 'a' || e.key === 'A') && puedeAprobar) {
        e.preventDefault();
        ejecutarAprobar();
      } else if ((e.key === 'c' || e.key === 'C') && puedeContraofertar) {
        e.preventDefault();
        setContraofertaAbierta((v) => !v);
      } else if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        rechazoRef.current?.focus();
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [cola.length, ejecutarAprobar, indice, puedeAprobar, puedeContraofertar]);

  function ejecutarRechazar() {
    if (!actual || !puedeAprobar) return;
    setFeedback(null);
    startTransition(async () => {
      const res = await rechazarOperacionPanelAction(actual.id, motivoRechazo);
      setFeedback({ tipo: res.ok ? 'ok' : 'error', texto: res.mensaje });
      if (res.ok) {
        setMotivoRechazo('');
        router.refresh();
      }
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-neutral-500">
        <span>
          Modo actual: <strong>{modoAprobacion}</strong> · Atajos: <kbd>↑</kbd>/<kbd>↓</kbd>{' '}
          navegar, <kbd>A</kbd> aprobar, <kbd>C</kbd> contraofertar, <kbd>R</kbd> rechazar
        </span>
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

      {cola.length === 0 ? (
        <div className="rounded-2xl border border-neutral-200 bg-white p-12 text-center text-sm text-neutral-500 dark:border-white/12 dark:bg-brand-900">
          No hay solicitudes pendientes en la cola.
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="rounded-2xl border border-neutral-200 bg-white p-4 shadow-xs space-y-2 dark:border-white/12 dark:bg-brand-900">
            <h2 className="px-2 text-xs font-bold uppercase text-neutral-500">
              Cola por orden de llegada ({cola.length})
            </h2>
            <div className="space-y-1.5 max-h-[620px] overflow-y-auto">
              {cola.map((op, i) => (
                <button
                  key={op.id}
                  type="button"
                  onClick={() => setIndice(i)}
                  className={`w-full rounded-xl border p-3 text-left transition-colors ${
                    indice === i
                      ? 'border-brand-600 bg-brand-50 dark:border-brand-400 dark:bg-brand-950/60'
                      : 'border-neutral-200 hover:bg-neutral-50 dark:border-white/10'
                  }`}
                >
                  <div className="flex justify-between">
                    <span className="font-mono text-xs font-bold">#{op.numero}</span>
                    <span className="text-xs font-bold text-brand-700 dark:text-brand-300">
                      {pesos(op.precio_lista_centavos)}
                    </span>
                  </div>
                  <p className="mt-1 text-sm font-bold text-neutral-900 dark:text-white">
                    {op.afiliadoNombre}
                  </p>
                  <p className="text-xs text-neutral-500">
                    {op.comercioNombre} · {op.cuotas_n ?? '-'} cuotas
                  </p>
                </button>
              ))}
            </div>
          </div>

          {actual && (
            <div className="lg:col-span-2 rounded-2xl border border-neutral-200 bg-white p-6 shadow-xs space-y-5 dark:border-white/12 dark:bg-brand-900">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-neutral-100 pb-4 dark:border-white/10">
                <div>
                  <span className="text-xs font-bold uppercase text-brand-700 dark:text-brand-300">
                    Operación #{actual.numero} · {actual.tipo} ({actual.origen})
                  </span>
                  <h2 className="mt-1 text-xl font-bold text-neutral-900 dark:text-white">
                    {actual.afiliadoNombre}
                  </h2>
                  <p className="text-xs text-neutral-500">
                    DNI {actual.afiliadoDni} · {actual.empresaNombre ?? 'Sin empresa'} · Comercio:{' '}
                    {actual.comercioNombre} ({actual.sucursalNombre})
                  </p>
                </div>
                <Link
                  href={`/panel/operaciones/${actual.id}`}
                  className="text-xs font-bold text-brand-700 hover:underline dark:text-brand-300"
                >
                  Abrir ficha completa ↗
                </Link>
              </div>

              <div className="grid gap-4 sm:grid-cols-3 text-sm">
                <div className="rounded-xl bg-neutral-50 p-3.5 dark:bg-brand-950">
                  <span className="text-xs text-neutral-500">Importe solicitado</span>
                  <p className="mt-1 text-lg font-extrabold">
                    {pesos(actual.precio_lista_centavos)}
                  </p>
                </div>
                <div className="rounded-xl bg-neutral-50 p-3.5 dark:bg-brand-950">
                  <span className="text-xs text-neutral-500">Plan</span>
                  <p className="mt-1 text-lg font-extrabold">
                    {actual.cuotas_n ?? '-'} cuotas de{' '}
                    {actual.cuota_estandar_centavos !== null
                      ? pesos(actual.cuota_estandar_centavos)
                      : '—'}
                  </p>
                </div>
                <div className="rounded-xl bg-neutral-50 p-3.5 dark:bg-brand-950">
                  <span className="text-xs text-neutral-500">Total a devolver</span>
                  <p className="mt-1 text-lg font-extrabold">
                    {actual.total_a_pagar_centavos !== null
                      ? pesos(actual.total_a_pagar_centavos)
                      : '—'}
                  </p>
                </div>
              </div>

              {actual.items.length > 0 && (
                <div>
                  <h3 className="text-xs font-bold uppercase text-neutral-500">Detalle</h3>
                  <ul className="mt-1 list-disc pl-5 text-xs space-y-1">
                    {actual.items.map((it, idx) => (
                      <li key={idx}>
                        {it.cantidad} x {it.descripcion} ({pesos(it.precio_unitario_centavos)})
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-4 text-xs dark:border-white/10 dark:bg-brand-950">
                <p className="font-bold text-neutral-900 dark:text-white">
                  Preevaluación automática (`rpc_preevaluar`)
                </p>
                {evaluacion ? (
                  <pre className="mt-2 max-h-40 overflow-auto whitespace-pre-wrap text-[11px] text-neutral-700 dark:text-neutral-300">
                    {JSON.stringify(evaluacion, null, 2)}
                  </pre>
                ) : (
                  <p className="mt-1 text-neutral-500">Evaluando controles...</p>
                )}
                {Boolean(sugerencia) && (
                  <p className="mt-2 text-[11px] text-amber-800 dark:text-amber-300">
                    Sugerencia: {JSON.stringify(sugerencia)}
                  </p>
                )}
              </div>

              {puedeAprobar && (
                <div className="flex flex-wrap items-center gap-3 border-t border-neutral-100 pt-4 dark:border-white/10">
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={ejecutarAprobar}
                    className={`h-11 rounded-xl px-5 text-xs font-bold text-white disabled:opacity-50 ${
                      modoAprobacion === 'semiautomatico'
                        ? 'bg-emerald-700 ring-2 ring-emerald-400 hover:bg-emerald-800'
                        : 'bg-brand-800 hover:bg-brand-900'
                    }`}
                  >
                    Aprobar operación (A)
                  </button>

                  {puedeContraofertar && (
                    <button
                      type="button"
                      onClick={() => setContraofertaAbierta((v) => !v)}
                      className="h-11 rounded-xl border border-amber-400 px-4 text-xs font-bold text-amber-900 hover:bg-amber-50 dark:text-amber-200"
                    >
                      Proponer contraoferta (C)
                    </button>
                  )}

                  <div className="flex flex-1 gap-2 min-w-[240px]">
                    <input
                      ref={rechazoRef}
                      value={motivoRechazo}
                      onChange={(e) => setMotivoRechazo(e.target.value)}
                      placeholder="Motivo de rechazo (R)"
                      className="h-11 flex-1 rounded-xl border border-neutral-300 px-3 text-xs dark:border-white/15 dark:bg-brand-950"
                    />
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={ejecutarRechazar}
                      className="h-11 rounded-xl border border-red-300 px-4 text-xs font-bold text-red-700 hover:bg-red-50 dark:border-red-800/40 dark:text-red-300"
                    >
                      Rechazar
                    </button>
                  </div>
                </div>
              )}

              {contraofertaAbierta && puedeContraofertar && (
                <form
                  action={(fd) => {
                    startTransition(async () => {
                      const res = await contraofertarOperacionPanelAction(fd);
                      setFeedback({ tipo: res.ok ? 'ok' : 'error', texto: res.mensaje });
                      if (res.ok) {
                        setContraofertaAbierta(false);
                        router.refresh();
                      }
                    });
                  }}
                  className="rounded-xl border border-amber-300 bg-amber-50 p-4 space-y-3 dark:border-amber-700/40 dark:bg-amber-950/20"
                >
                  <input type="hidden" name="operacionId" value={actual.id} />
                  <h4 className="text-xs font-bold uppercase text-amber-900 dark:text-amber-200">
                    Nueva contraoferta
                  </h4>
                  <div className="grid gap-3 sm:grid-cols-4">
                    <select
                      name="plan"
                      className="h-9 rounded-lg border border-neutral-300 bg-white px-2 text-xs dark:border-white/15 dark:bg-brand-950"
                    >
                      {planesDisponibles.map((p) => (
                        <option key={p} value={p}>
                          {p}
                        </option>
                      ))}
                    </select>
                    <input
                      name="cuotas"
                      type="number"
                      min={1}
                      defaultValue={actual.cuotas_n ?? 6}
                      placeholder="Cuotas"
                      className="h-9 rounded-lg border border-neutral-300 px-2 text-xs dark:border-white/15 dark:bg-brand-950"
                    />
                    <input
                      name="anticipo"
                      defaultValue="0"
                      placeholder="Anticipo ($)"
                      className="h-9 rounded-lg border border-neutral-300 px-2 text-xs dark:border-white/15 dark:bg-brand-950"
                    />
                    <input
                      name="motivo"
                      placeholder="Motivo (ej: ajuste por tope)"
                      className="h-9 rounded-lg border border-neutral-300 px-2 text-xs dark:border-white/15 dark:bg-brand-950"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={isPending}
                    className="h-9 rounded-lg bg-amber-700 px-4 text-xs font-bold text-white"
                  >
                    Enviar contraoferta
                  </button>
                </form>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
