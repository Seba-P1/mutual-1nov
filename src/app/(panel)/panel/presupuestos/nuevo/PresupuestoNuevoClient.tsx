'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';

import { pesos } from '@/lib/formato';
import type { ResultadoSimulacion } from '@/types/dominio';

import {
  crearPresupuestoOficinaAction,
  simularPresupuestoOficinaAction,
  solicitarPresupuestoOficinaAction,
} from './actions';

export interface AfiliadoOption {
  id: string;
  nombre: string;
  apellido: string;
  dni: string;
}

export interface SucursalOption {
  id: string;
  nombre: string;
  comercioNombre: string;
}

export function PresupuestoNuevoClient({
  afiliados,
  sucursales,
}: {
  afiliados: AfiliadoOption[];
  sucursales: SucursalOption[];
}) {
  const router = useRouter();
  const [busqAf, setBusqAf] = useState('');
  const [operacionId, setOperacionId] = useState<string | null>(null);
  const [planes, setPlanes] = useState<
    Array<{
      plan_id: string;
      codigo: string;
      nombre: string;
      cuotas_min: number;
      cuotas_max: number;
    }>
  >([]);
  const [planId, setPlanId] = useState('');
  const [cuotas, setCuotas] = useState(3);
  const [anticipo, setAnticipo] = useState('0');
  const [simulacion, setSimulacion] = useState<ResultadoSimulacion | null>(null);
  const [isPending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<{ tipo: 'ok' | 'error'; texto: string } | null>(null);

  const afFiltrados = afiliados.filter((a) => {
    if (!busqAf.trim()) return true;
    const q = busqAf.trim().toLowerCase();
    return (
      a.dni.includes(q) ||
      a.apellido.toLowerCase().includes(q) ||
      a.nombre.toLowerCase().includes(q)
    );
  });

  function handleCrear(formData: FormData) {
    setFeedback(null);
    startTransition(async () => {
      const res = await crearPresupuestoOficinaAction(formData);
      setFeedback({ tipo: res.ok ? 'ok' : 'error', texto: res.mensaje });
      if (res.ok && res.operacionId) {
        setOperacionId(res.operacionId);
        setPlanes(res.planes ?? []);
        if (res.planes && res.planes[0]) {
          setPlanId(res.planes[0].plan_id);
        }
      }
    });
  }

  function handleSimular() {
    if (!operacionId || !planId) return;
    setFeedback(null);
    startTransition(async () => {
      const res = await simularPresupuestoOficinaAction(operacionId, planId, cuotas, anticipo);
      if (!res.ok) {
        setFeedback({ tipo: 'error', texto: res.mensaje });
        return;
      }
      setSimulacion(res.dato);
    });
  }

  function handleSolicitar() {
    if (!operacionId || !planId) return;
    setFeedback(null);
    startTransition(async () => {
      const res = await solicitarPresupuestoOficinaAction(operacionId, planId, cuotas, anticipo);
      setFeedback({ tipo: res.ok ? 'ok' : 'error', texto: res.mensaje });
      if (res.ok) {
        router.push(`/panel/operaciones/${operacionId}`);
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
          <div>
            <label className="block text-xs font-bold">Buscar afiliado (DNI o apellido)</label>
            <input
              type="search"
              value={busqAf}
              onChange={(e) => setBusqAf(e.target.value)}
              placeholder="Filtrar padrón..."
              className="mt-1 h-9 w-full rounded-xl border border-neutral-300 px-3 text-xs dark:border-white/15 dark:bg-brand-950"
            />
            <select
              name="afiliadoId"
              required
              className="mt-2 h-10 w-full rounded-xl border border-neutral-300 px-3 text-sm dark:border-white/15 dark:bg-brand-950"
            >
              <option value="">Seleccioná afiliado...</option>
              {afFiltrados.slice(0, 100).map((a) => (
                <option key={a.id} value={a.id}>
                  {a.apellido}, {a.nombre} · DNI {a.dni}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold">Comercio y Sucursal *</label>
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

          <div className="grid gap-3 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold">Descripción del presupuesto *</label>
              <input
                name="descripcion"
                required
                placeholder="Ej: Cocina Escorial 4 hornallas"
                className="mt-1 h-10 w-full rounded-xl border border-neutral-300 px-3 text-sm dark:border-white/15 dark:bg-brand-950"
              />
            </div>
            <div>
              <label className="block text-xs font-bold">Cantidad</label>
              <input
                name="cantidad"
                type="number"
                min={1}
                defaultValue={1}
                className="mt-1 h-10 w-full rounded-xl border border-neutral-300 px-3 text-sm dark:border-white/15 dark:bg-brand-950"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-bold">Precio unitario ($) *</label>
              <input
                name="precio"
                required
                inputMode="decimal"
                placeholder="Ej: 450000"
                className="mt-1 h-10 w-full rounded-xl border border-neutral-300 px-3 text-sm dark:border-white/15 dark:bg-brand-950"
              />
            </div>
            <div>
              <label className="block text-xs font-bold">
                Foto o PDF del presupuesto (opcional)
              </label>
              <input
                type="file"
                name="archivo"
                accept="image/jpeg,image/png,image/webp,application/pdf"
                className="mt-1 block w-full text-xs file:mr-2 file:rounded-lg file:border-0 file:bg-neutral-100 file:px-3 file:py-2 file:font-bold"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isPending}
            className="h-11 rounded-xl bg-brand-800 px-5 text-xs font-bold text-white hover:bg-brand-900 disabled:opacity-50"
          >
            {isPending ? 'Creando borrador...' : 'Continuar y elegir plan →'}
          </button>
        </form>
      ) : (
        <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-xs space-y-4 dark:border-white/12 dark:bg-brand-900">
          <h2 className="text-base font-bold">Elegir plan en oficina</h2>
          <div className="grid gap-3 sm:grid-cols-3">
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
            <input
              value={anticipo}
              onChange={(e) => setAnticipo(e.target.value)}
              placeholder="Anticipo ($)"
              className="h-10 rounded-xl border border-neutral-300 px-3 text-sm dark:border-white/15 dark:bg-brand-950"
            />
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              disabled={isPending || !planId}
              onClick={handleSimular}
              className="h-10 rounded-xl border border-brand-300 px-4 text-xs font-bold text-brand-800 dark:border-brand-700 dark:text-brand-200"
            >
              Simular cuotas
            </button>
            <button
              type="button"
              disabled={isPending || !planId}
              onClick={handleSolicitar}
              className="h-10 rounded-xl bg-emerald-700 px-5 text-xs font-bold text-white hover:bg-emerald-800 disabled:opacity-50"
            >
              Confirmar y enviar a aprobación
            </button>
          </div>

          {simulacion && (
            <div className="rounded-xl bg-brand-50 p-4 text-sm dark:bg-brand-950/60">
              Total a pagar: <strong>{pesos(simulacion.total_a_pagar_centavos)}</strong> ·{' '}
              {simulacion.cuotas_n} cuotas de{' '}
              <strong>{pesos(simulacion.cuota_estandar_centavos)}</strong>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
