'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';

import { parsearPesosACentavos, pesos } from '@/lib/formato';

import {
  conciliarLiquidacionAction,
  enviarLiquidacionAction,
  generarLiquidacionAction,
  registrarDepositoAction,
} from './actions';

export interface LiquidacionPanelItem {
  id: string;
  empresa_id: string;
  empresaNombre: string;
  mes: string;
  estado: string;
  total_esperado_centavos: number;
  total_depositado_centavos: number;
  enviada_en: string | null;
}

export interface LineaLiquidacionItem {
  afiliado_id: string;
  apellido: string;
  nombre: string;
  dni: string;
  cuil: string | null;
  cuotaInaesCentavos: number;
  prestacionesCentavos: number;
  ordenesCentavos: number;
  arrastreCentavos: number;
  esperado_centavos: number;
  depositado_centavos: number;
  diferencia_centavos: number;
  motivo: string | null;
}

export function LiquidacionesClient({
  liquidaciones,
  empresas,
  seleccionada,
  lineas,
  puedeGenerar,
  puedeConciliar,
}: {
  liquidaciones: LiquidacionPanelItem[];
  empresas: Array<{ id: string; nombre: string }>;
  seleccionada: LiquidacionPanelItem | null;
  lineas: LineaLiquidacionItem[];
  puedeGenerar: boolean;
  puedeConciliar: boolean;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<{ tipo: 'ok' | 'error'; texto: string } | null>(null);
  const [depositadoInputs, setDepositadoInputs] = useState<Record<string, string>>(() => {
    const map: Record<string, string> = {};
    for (const l of lineas) {
      map[l.afiliado_id] = String((l.depositado_centavos || l.esperado_centavos) / 100);
    }
    return map;
  });
  const [motivosInputs, setMotivosInputs] = useState<Record<string, string>>(() => {
    const map: Record<string, string> = {};
    for (const l of lineas) {
      map[l.afiliado_id] = l.motivo ?? '';
    }
    return map;
  });

  const sumaInformada = lineas.reduce(
    (acc, l) => acc + parsearPesosACentavos(depositadoInputs[l.afiliado_id] ?? '0'),
    0,
  );
  const coincideDeposito =
    seleccionada !== null && sumaInformada === seleccionada.total_depositado_centavos;

  function exec(fn: () => Promise<{ ok: boolean; mensaje: string; liquidacionId?: string }>) {
    setFeedback(null);
    startTransition(async () => {
      const res = await fn();
      setFeedback({ tipo: res.ok ? 'ok' : 'error', texto: res.mensaje });
      if (res.ok) {
        if (res.liquidacionId) {
          router.push(`/panel/liquidaciones?id=${res.liquidacionId}`);
        } else {
          router.refresh();
        }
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

      {puedeGenerar && (
        <form
          action={(fd) => exec(() => generarLiquidacionAction(fd))}
          className="flex flex-wrap items-end gap-3 rounded-2xl border border-neutral-200 bg-white p-5 shadow-xs dark:border-white/12 dark:bg-brand-900"
        >
          <div className="flex-1 min-w-[220px]">
            <label className="block text-xs font-bold">Empresa empleadora</label>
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
            <label className="block text-xs font-bold">Mes a liquidar</label>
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
            Generar / Recalcular borrador
          </button>
        </form>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-2xl border border-neutral-200 bg-white p-4 shadow-xs space-y-2 dark:border-white/12 dark:bg-brand-900">
          <h2 className="px-2 text-xs font-bold uppercase text-neutral-500">
            Planillas ({liquidaciones.length})
          </h2>
          <div className="space-y-1.5 max-h-[600px] overflow-y-auto">
            {liquidaciones.map((l) => (
              <button
                key={l.id}
                type="button"
                onClick={() => router.push(`/panel/liquidaciones?id=${l.id}`)}
                className={`w-full rounded-xl border p-3 text-left transition-colors ${
                  seleccionada?.id === l.id
                    ? 'border-brand-600 bg-brand-50 dark:border-brand-400 dark:bg-brand-950/60'
                    : 'border-neutral-200 hover:bg-neutral-50 dark:border-white/10'
                }`}
              >
                <div className="flex justify-between">
                  <span className="text-sm font-bold text-neutral-900 dark:text-white">
                    {l.empresaNombre}
                  </span>
                  <span className="rounded-full bg-neutral-100 px-2 py-0.5 text-[10px] font-bold dark:bg-white/10">
                    {l.estado}
                  </span>
                </div>
                <p className="mt-1 text-xs text-neutral-500">
                  {l.mes.slice(0, 7)} · Esperado {pesos(l.total_esperado_centavos)}
                </p>
              </button>
            ))}
          </div>
        </div>

        <div className="lg:col-span-2">
          {seleccionada ? (
            <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-xs space-y-5 dark:border-white/12 dark:bg-brand-900">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-4 dark:border-white/10">
                <div>
                  <h2 className="text-lg font-bold">
                    {seleccionada.empresaNombre} · {seleccionada.mes.slice(0, 7)}
                  </h2>
                  <p className="text-xs text-neutral-500">
                    Estado: <strong>{seleccionada.estado}</strong> · Esperado:{' '}
                    <strong>{pesos(seleccionada.total_esperado_centavos)}</strong> · Depositado:{' '}
                    <strong>{pesos(seleccionada.total_depositado_centavos)}</strong>
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <a
                    href={`/api/export/liquidaciones/${seleccionada.id}?formato=xlsx`}
                    className="rounded-lg border border-brand-300 px-3 py-1.5 text-xs font-bold text-brand-800"
                  >
                    Excel ↓
                  </a>
                  <a
                    href={`/api/export/liquidaciones/${seleccionada.id}?formato=csv`}
                    className="rounded-lg border border-neutral-300 px-3 py-1.5 text-xs font-bold"
                  >
                    CSV ↓
                  </a>
                  <a
                    href={`/api/export/liquidaciones/${seleccionada.id}?formato=pdf`}
                    className="rounded-lg border border-neutral-300 px-3 py-1.5 text-xs font-bold"
                  >
                    PDF ↓
                  </a>
                  {puedeGenerar && seleccionada.estado === 'borrador' && (
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() => exec(() => enviarLiquidacionAction(seleccionada.id))}
                      className="rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-bold text-white"
                    >
                      Enviar a empresa
                    </button>
                  )}
                </div>
              </div>

              {puedeConciliar &&
                (seleccionada.estado === 'enviada' || seleccionada.estado === 'depositada') && (
                  <form
                    action={(fd) => exec(() => registrarDepositoAction(fd))}
                    className="grid gap-3 rounded-xl bg-neutral-50 p-4 sm:grid-cols-4 dark:bg-brand-950"
                  >
                    <input type="hidden" name="liquidacionId" value={seleccionada.id} />
                    <input
                      type="date"
                      name="fecha"
                      required
                      defaultValue={new Date().toISOString().slice(0, 10)}
                      className="h-9 rounded-lg border border-neutral-300 px-2.5 text-xs dark:border-white/15 dark:bg-brand-900"
                    />
                    <input
                      name="monto"
                      required
                      inputMode="decimal"
                      defaultValue={String(seleccionada.total_esperado_centavos / 100)}
                      placeholder="Importe depositado ($)"
                      className="h-9 rounded-lg border border-neutral-300 px-2.5 text-xs dark:border-white/15 dark:bg-brand-900"
                    />
                    <input
                      type="file"
                      name="archivo"
                      accept="image/jpeg,image/png,image/webp,application/pdf"
                      className="text-[11px]"
                    />
                    <button
                      type="submit"
                      disabled={isPending}
                      className="h-9 rounded-lg bg-brand-800 px-3 text-xs font-bold text-white"
                    >
                      Registrar depósito
                    </button>
                  </form>
                )}

              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-neutral-200 text-xs dark:divide-white/10">
                  <thead className="bg-neutral-50 text-left font-bold uppercase text-neutral-500 dark:bg-brand-950">
                    <tr>
                      <th className="px-3 py-2">Afiliado</th>
                      <th className="px-3 py-2 text-right">Cuota</th>
                      <th className="px-3 py-2 text-right">Prestac.</th>
                      <th className="px-3 py-2 text-right">Órdenes</th>
                      <th className="px-3 py-2 text-right">Arrastre</th>
                      <th className="px-3 py-2 text-right">Esperado</th>
                      <th className="px-3 py-2">Depositado ($)</th>
                      <th className="px-3 py-2">Motivo</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-100 dark:divide-white/10">
                    {lineas.map((l) => (
                      <tr key={l.afiliado_id}>
                        <td className="px-3 py-2">
                          <span className="block font-bold">
                            {l.apellido}, {l.nombre}
                          </span>
                          <span className="font-mono text-[10px] text-neutral-500">
                            DNI {l.dni}
                          </span>
                        </td>
                        <td className="px-3 py-2 text-right">{pesos(l.cuotaInaesCentavos)}</td>
                        <td className="px-3 py-2 text-right">{pesos(l.prestacionesCentavos)}</td>
                        <td className="px-3 py-2 text-right">{pesos(l.ordenesCentavos)}</td>
                        <td className="px-3 py-2 text-right">{pesos(l.arrastreCentavos)}</td>
                        <td className="px-3 py-2 text-right font-semibold">
                          {pesos(l.esperado_centavos)}
                        </td>
                        <td className="px-3 py-2">
                          <input
                            value={depositadoInputs[l.afiliado_id] ?? '0'}
                            onChange={(e) =>
                              setDepositadoInputs((prev) => ({
                                ...prev,
                                [l.afiliado_id]: e.target.value,
                              }))
                            }
                            disabled={seleccionada.estado !== 'depositada' || !puedeConciliar}
                            className="h-8 w-24 rounded border border-neutral-300 px-2 text-xs dark:border-white/15 dark:bg-brand-950"
                          />
                        </td>
                        <td className="px-3 py-2">
                          <input
                            value={motivosInputs[l.afiliado_id] ?? ''}
                            onChange={(e) =>
                              setMotivosInputs((prev) => ({
                                ...prev,
                                [l.afiliado_id]: e.target.value,
                              }))
                            }
                            placeholder="Ej: licencia"
                            disabled={seleccionada.estado !== 'depositada' || !puedeConciliar}
                            className="h-8 w-28 rounded border border-neutral-300 px-2 text-xs dark:border-white/15 dark:bg-brand-950"
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {puedeConciliar && seleccionada.estado === 'depositada' && (
                <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-4 dark:border-white/10">
                  <p className="text-xs">
                    Suma informada: <strong>{pesos(sumaInformada)}</strong> / Depositado:{' '}
                    <strong>{pesos(seleccionada.total_depositado_centavos)}</strong>
                  </p>
                  <button
                    type="button"
                    disabled={isPending || !coincideDeposito || lineas.length === 0}
                    onClick={() =>
                      exec(() =>
                        conciliarLiquidacionAction(
                          seleccionada.id,
                          lineas.map((l) => ({
                            afiliado_id: l.afiliado_id,
                            depositado_centavos: parsearPesosACentavos(
                              depositadoInputs[l.afiliado_id] ?? '0',
                            ),
                            motivo: motivosInputs[l.afiliado_id] ?? '',
                          })),
                        ),
                      )
                    }
                    className="h-10 rounded-xl bg-emerald-700 px-5 text-xs font-bold text-white hover:bg-emerald-800 disabled:opacity-40"
                  >
                    Conciliar liquidación
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="rounded-2xl border border-neutral-200 bg-white p-10 text-center text-sm text-neutral-500 dark:border-white/12 dark:bg-brand-900">
              Seleccioná una liquidación o generá un borrador nuevo.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
