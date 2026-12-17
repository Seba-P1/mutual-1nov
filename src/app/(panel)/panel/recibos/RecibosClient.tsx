'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';

import { pesos } from '@/lib/formato';

import { rechazarReciboPanelAction, verificarReciboPanelAction } from './actions';

export interface ReciboColaItem {
  id: string;
  afiliado_id: string;
  afiliadoNombre: string;
  afiliadoDni: string;
  empresaNombre: string | null;
  periodo: string;
  estado: string;
  sueldo_neto_centavos: number | null;
  otros_descuentos_centavos: number;
  motivo_rechazo: string | null;
  signedUrl: string | null;
  esPdf: boolean;
  created_at: string;
}

export function RecibosClient({
  recibos,
  puedeVerificar,
}: {
  recibos: ReciboColaItem[];
  puedeVerificar: boolean;
}) {
  const router = useRouter();
  const [seleccionadoId, setSeleccionadoId] = useState<string | null>(recibos[0]?.id ?? null);
  const [motivoRechazo, setMotivoRechazo] = useState('');
  const [isPending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<{ tipo: 'ok' | 'error'; texto: string } | null>(null);

  const actual = recibos.find((r) => r.id === seleccionadoId) ?? recibos[0] ?? null;

  function handleVerificar(formData: FormData) {
    setFeedback(null);
    startTransition(async () => {
      const res = await verificarReciboPanelAction(formData);
      setFeedback({ tipo: res.ok ? 'ok' : 'error', texto: res.mensaje });
      if (res.ok) router.refresh();
    });
  }

  function handleRechazar() {
    if (!actual) return;
    setFeedback(null);
    startTransition(async () => {
      const res = await rechazarReciboPanelAction(actual.id, motivoRechazo);
      setFeedback({ tipo: res.ok ? 'ok' : 'error', texto: res.mensaje });
      if (res.ok) {
        setMotivoRechazo('');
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

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-2xl border border-neutral-200 bg-white p-4 shadow-xs space-y-2 dark:border-white/12 dark:bg-brand-900">
          <h2 className="px-2 text-xs font-bold uppercase tracking-wider text-neutral-500">
            Recibos ({recibos.length})
          </h2>
          {recibos.length === 0 ? (
            <p className="p-4 text-sm text-neutral-500">No hay recibos cargados.</p>
          ) : (
            <div className="space-y-1.5 max-h-[600px] overflow-y-auto">
              {recibos.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setSeleccionadoId(r.id)}
                  className={`w-full rounded-xl border p-3 text-left transition-colors ${
                    actual?.id === r.id
                      ? 'border-brand-600 bg-brand-50 dark:border-brand-400 dark:bg-brand-950/60'
                      : 'border-neutral-200 hover:bg-neutral-50 dark:border-white/10 dark:hover:bg-white/5'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-neutral-900 dark:text-white">
                      {r.afiliadoNombre}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        r.estado === 'pendiente'
                          ? 'bg-amber-100 text-amber-800'
                          : r.estado === 'verificado'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {r.estado}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-neutral-500">
                    DNI {r.afiliadoDni} · Período {r.periodo.slice(0, 7)}
                  </p>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-2">
          {actual ? (
            <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-xs space-y-5 dark:border-white/12 dark:bg-brand-900">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-100 pb-4 dark:border-white/10">
                <div>
                  <h2 className="text-lg font-bold text-neutral-900 dark:text-white">
                    {actual.afiliadoNombre}
                  </h2>
                  <p className="text-xs text-neutral-500">
                    DNI {actual.afiliadoDni} · {actual.empresaNombre ?? 'Sin empresa'} · Período{' '}
                    {actual.periodo.slice(0, 7)}
                  </p>
                </div>
                {actual.signedUrl && (
                  <a
                    href={actual.signedUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-xl border border-brand-300 px-3 py-1.5 text-xs font-bold text-brand-800 hover:bg-brand-50 dark:border-brand-700 dark:text-brand-200"
                  >
                    Abrir documento (60s) ↗
                  </a>
                )}
              </div>

              <div className="overflow-hidden rounded-xl border border-neutral-200 bg-neutral-50 dark:border-white/10 dark:bg-brand-950">
                {actual.signedUrl ? (
                  actual.esPdf ? (
                    <iframe
                      src={actual.signedUrl}
                      title="Recibo PDF"
                      className="h-96 w-full border-0"
                    />
                  ) : (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={actual.signedUrl}
                      alt="Recibo de sueldo"
                      className="max-h-96 w-full object-contain"
                    />
                  )
                ) : (
                  <p className="p-8 text-center text-sm text-neutral-500">
                    No pudimos firmar el enlace de vista previa.
                  </p>
                )}
              </div>

              {actual.estado === 'verificado' && actual.sueldo_neto_centavos !== null && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
                  Verificado · Sueldo neto: <strong>{pesos(actual.sueldo_neto_centavos)}</strong> ·
                  Otros descuentos: {pesos(actual.otros_descuentos_centavos)}
                </div>
              )}

              {actual.estado === 'rechazado' && actual.motivo_rechazo && (
                <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-900">
                  Rechazado: {actual.motivo_rechazo}
                </div>
              )}

              {puedeVerificar && actual.estado === 'pendiente' && (
                <div className="grid gap-4 sm:grid-cols-2 border-t border-neutral-100 pt-4 dark:border-white/10">
                  <form action={handleVerificar} className="space-y-3">
                    <input type="hidden" name="reciboId" value={actual.id} />
                    <div>
                      <label className="block text-xs font-bold">Sueldo neto del recibo ($)</label>
                      <input
                        name="sueldoNeto"
                        required
                        inputMode="decimal"
                        placeholder="Ej: 850000"
                        className="mt-1 h-10 w-full rounded-xl border border-neutral-300 px-3 text-sm dark:border-white/15 dark:bg-brand-950"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold">
                        Otros descuentos previos ($)
                      </label>
                      <input
                        name="otrosDescuentos"
                        defaultValue="0"
                        inputMode="decimal"
                        className="mt-1 h-10 w-full rounded-xl border border-neutral-300 px-3 text-sm dark:border-white/15 dark:bg-brand-950"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={isPending}
                      className="h-10 w-full rounded-xl bg-emerald-700 px-4 text-xs font-bold text-white hover:bg-emerald-800 disabled:opacity-50"
                    >
                      {isPending ? 'Guardando...' : 'Verificar recibo'}
                    </button>
                  </form>

                  <div className="space-y-3">
                    <label className="block text-xs font-bold">Motivo de rechazo</label>
                    <textarea
                      rows={3}
                      value={motivoRechazo}
                      onChange={(e) => setMotivoRechazo(e.target.value)}
                      placeholder="Ej: Imagen borrosa, período no vigente, no se ve el neto..."
                      className="w-full rounded-xl border border-neutral-300 p-3 text-xs dark:border-white/15 dark:bg-brand-950"
                    />
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={handleRechazar}
                      className="h-10 w-full rounded-xl border border-red-300 px-4 text-xs font-bold text-red-700 hover:bg-red-50 disabled:opacity-50 dark:border-red-800/40 dark:text-red-300"
                    >
                      Rechazar recibo
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="rounded-2xl border border-neutral-200 bg-white p-10 text-center text-sm text-neutral-500 dark:border-white/12 dark:bg-brand-900">
              Seleccioná un recibo para revisarlo.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
