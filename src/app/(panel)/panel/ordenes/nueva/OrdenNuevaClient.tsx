'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';

import { pesos } from '@/lib/formato';
import type { ResultadoSimulacion } from '@/types/dominio';

import {
  crearOrdenConsumoAction,
  simularOrdenConsumoAction,
  solicitarOrdenConsumoAction,
} from './actions';

export function OrdenNuevaClient({
  afiliados,
  sucursales,
}: {
  afiliados: Array<{ id: string; nombre: string; apellido: string; dni: string }>;
  sucursales: Array<{ id: string; nombre: string; comercioNombre: string }>;
}) {
  const router = useRouter();
  const [operacionId, setOperacionId] = useState<string | null>(null);
  const [planes, setPlanes] = useState<Array<{ plan_id: string; codigo: string; nombre: string }>>(
    [],
  );
  const [planId, setPlanId] = useState('');
  const [cuotas, setCuotas] = useState(3);
  const [simulacion, setSimulacion] = useState<ResultadoSimulacion | null>(null);
  const [isPending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<{ tipo: 'ok' | 'error'; texto: string } | null>(null);

  function handleCrear(formData: FormData) {
    setFeedback(null);
    startTransition(async () => {
      const res = await crearOrdenConsumoAction(formData);
      setFeedback({ tipo: res.ok ? 'ok' : 'error', texto: res.mensaje });
      if (res.ok && res.operacionId) {
        setOperacionId(res.operacionId);
        setPlanes(res.planes ?? []);
        if (res.planes?.[0]) setPlanId(res.planes[0].plan_id);
      }
    });
  }

  return (
    <div className="space-y-6 max-w-3xl">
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

      {!operacionId ? (
        <form
          action={handleCrear}
          className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-xs space-y-4 dark:border-white/12 dark:bg-brand-900"
        >
          {sucursales.length === 0 && (
            <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-xs font-semibold text-amber-950">
              No hay comercios habilitados con «Acepta órdenes de compra por monto». Activalo
              primero en la ficha del comercio.
            </div>
          )}

          <div>
            <label className="block text-xs font-bold">Afiliado *</label>
            <select
              name="afiliadoId"
              required
              className="mt-1 h-10 w-full rounded-xl border border-neutral-300 px-3 text-sm dark:border-white/15 dark:bg-brand-950"
            >
              <option value="">Seleccioná afiliado...</option>
              {afiliados.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.apellido}, {a.nombre} · DNI {a.dni}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold">Comercio adherido a órdenes *</label>
            <select
              name="sucursalId"
              required
              className="mt-1 h-10 w-full rounded-xl border border-neutral-300 px-3 text-sm dark:border-white/15 dark:bg-brand-950"
            >
              <option value="">Seleccioná sucursal...</option>
              {sucursales.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.comercioNombre} — {s.nombre}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold">Tope de la orden ($) *</label>
            <input
              name="monto"
              required
              inputMode="decimal"
              placeholder="Ej: 150000"
              className="mt-1 h-10 w-full rounded-xl border border-neutral-300 px-3 text-sm dark:border-white/15 dark:bg-brand-950"
            />
          </div>

          <button
            type="submit"
            disabled={isPending || sucursales.length === 0}
            className="h-11 rounded-xl bg-brand-800 px-5 text-xs font-bold text-white hover:bg-brand-900 disabled:opacity-50"
          >
            {isPending ? 'Creando...' : 'Generar orden y elegir plan →'}
          </button>
        </form>
      ) : (
        <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-xs space-y-4 dark:border-white/12 dark:bg-brand-900">
          <h2 className="text-base font-bold">Plan y cuotas para la orden</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <select
              value={planId}
              onChange={(e) => setPlanId(e.target.value)}
              className="h-10 rounded-xl border border-neutral-300 px-3 text-sm dark:border-white/15 dark:bg-brand-950"
            >
              {planes.map((p) => (
                <option key={p.plan_id} value={p.plan_id}>
                  {p.nombre} ({p.codigo})
                </option>
              ))}
            </select>
            <input
              type="number"
              min={1}
              max={24}
              value={cuotas}
              onChange={(e) => setCuotas(Number.parseInt(e.target.value, 10) || 1)}
              className="h-10 rounded-xl border border-neutral-300 px-3 text-sm dark:border-white/15 dark:bg-brand-950"
            />
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              disabled={isPending || !planId}
              onClick={() => {
                startTransition(async () => {
                  const res = await simularOrdenConsumoAction(operacionId, planId, cuotas);
                  if (!res.ok) {
                    setFeedback({ tipo: 'error', texto: res.mensaje });
                    return;
                  }
                  setSimulacion(res.dato);
                });
              }}
              className="h-10 rounded-xl border border-brand-300 px-4 text-xs font-bold text-brand-800 dark:border-brand-700 dark:text-brand-200"
            >
              Simular
            </button>
            <button
              type="button"
              disabled={isPending || !planId}
              onClick={() => {
                startTransition(async () => {
                  const res = await solicitarOrdenConsumoAction(operacionId, planId, cuotas);
                  setFeedback({ tipo: res.ok ? 'ok' : 'error', texto: res.mensaje });
                  if (res.ok) router.push(`/panel/operaciones/${operacionId}`);
                });
              }}
              className="h-10 rounded-xl bg-emerald-700 px-5 text-xs font-bold text-white"
            >
              Enviar a aprobación
            </button>
          </div>

          {simulacion && (
            <div className="rounded-xl bg-brand-50 p-4 text-sm dark:bg-brand-950/60">
              Total: <strong>{pesos(simulacion.total_a_pagar_centavos)}</strong> ·{' '}
              {simulacion.cuotas_n} cuotas de{' '}
              <strong>{pesos(simulacion.cuota_estandar_centavos)}</strong>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
