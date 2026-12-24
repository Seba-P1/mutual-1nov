'use client';

import { useState, useTransition } from 'react';

import type { SolicitudAccesoRow, TipoSolicitudAcceso } from '@/lib/auth/solicitudes-acceso';
import { aprobarSolicitudAccesoAction, rechazarSolicitudAccesoAction } from './actions';

const ETIQUETA_TIPO: Record<TipoSolicitudAcceso, string> = {
  afiliado: 'Afiliado',
  comercio_admin: 'Comercio (Responsable)',
  comercio_vendedor: 'Comercio (Vendedor)',
  empresa: 'Empresa',
};

export function SolicitudesAccesoPanel({ iniciales }: { iniciales: SolicitudAccesoRow[] }) {
  const [lista, setLista] = useState(iniciales);
  const [isPending, startTransition] = useTransition();
  const [mensajeOk, setMensajeOk] = useState<string | null>(null);
  const [mensajeErr, setMensajeErr] = useState<string | null>(null);
  const [rechazandoId, setRechazandoId] = useState<string | null>(null);
  const [motivo, setMotivo] = useState('');

  if (lista.length === 0) {
    return null;
  }

  const aprobar = (id: string) => {
    setMensajeOk(null);
    setMensajeErr(null);
    startTransition(async () => {
      const res = await aprobarSolicitudAccesoAction(id);
      if (!res.ok) {
        setMensajeErr(res.mensaje);
        return;
      }
      setMensajeOk(res.mensaje);
      setLista((prev) => prev.filter((item) => item.id !== id));
    });
  };

  const rechazar = (id: string) => {
    setMensajeOk(null);
    setMensajeErr(null);
    startTransition(async () => {
      const res = await rechazarSolicitudAccesoAction(id, motivo);
      if (!res.ok) {
        setMensajeErr(res.mensaje);
        return;
      }
      setMensajeOk(res.mensaje);
      setRechazandoId(null);
      setMotivo('');
      setLista((prev) => prev.filter((item) => item.id !== id));
    });
  };

  return (
    <section className="mb-8 rounded-2xl border border-accent-200/70 bg-white p-5 shadow-xs space-y-4 dark:border-accent-800/40 dark:bg-brand-900">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="text-[11px] font-bold tracking-wider text-accent-700 uppercase dark:text-accent-400">
            Primer ingreso · Verificación pendiente
          </span>
          <h2 className="text-lg font-bold text-neutral-900 dark:text-white">
            Solicitudes de acceso ({lista.length})
          </h2>
          <p className="text-xs text-neutral-500 dark:text-neutral-400">
            Cada persona ya eligió su propia contraseña. Al aprobar, queda habilitada con su rol
            correspondiente.
          </p>
        </div>
      </div>

      {mensajeOk && (
        <div
          role="status"
          className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-900 dark:border-emerald-900/50 dark:bg-emerald-950/40 dark:text-emerald-200"
        >
          {mensajeOk}
        </div>
      )}
      {mensajeErr && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-800 dark:border-rose-900/50 dark:bg-rose-950/40 dark:text-rose-200"
        >
          {mensajeErr}
        </div>
      )}

      <div className="divide-y divide-neutral-100 dark:divide-white/10">
        {lista.map((sol) => (
          <div key={sol.id} className="py-4 first:pt-1 last:pb-1 space-y-3">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-neutral-100 px-2.5 py-0.5 text-[11px] font-bold text-neutral-800 dark:bg-white/10 dark:text-neutral-200">
                    {ETIQUETA_TIPO[sol.tipo]}
                  </span>
                  <span className="text-sm font-bold text-neutral-900 dark:text-white">
                    {sol.apellido}, {sol.nombre}
                  </span>
                  <span className="font-mono text-xs text-neutral-500 dark:text-neutral-400">
                    DNI {sol.dni}
                  </span>
                </div>
                <p className="text-xs text-neutral-600 dark:text-neutral-300">
                  {sol.telefono ? `Tel: ${sol.telefono}` : ''}
                  {sol.email_contacto ? ` · ${sol.email_contacto}` : ''}
                  {sol.cargo ? ` · Cargo: ${sol.cargo}` : ''}
                </p>
                {sol.empresas && (
                  <p className="text-xs font-medium text-neutral-700 dark:text-neutral-200">
                    Empresa: {sol.empresas.nombre}
                    {sol.empresas.cuit ? ` (${sol.empresas.cuit})` : ''}
                  </p>
                )}
                {sol.comercios && (
                  <p className="text-xs font-medium text-neutral-700 dark:text-neutral-200">
                    Comercio: {sol.comercios.nombre_fantasia}
                    {sol.sucursales
                      ? ` · Sucursal: ${sol.sucursales.nombre}${sol.sucursales.direccion ? ` (${sol.sucursales.direccion})` : ''}`
                      : ''}
                    {sol.direccion_sucursal ? ` · Dirección: ${sol.direccion_sucursal}` : ''}
                  </p>
                )}
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() => aprobar(sol.id)}
                  className="inline-flex h-9 items-center rounded-xl bg-brand-700 px-3.5 text-xs font-bold text-white transition-colors hover:bg-brand-800 disabled:opacity-50 dark:bg-brand-600 dark:hover:bg-brand-700 cursor-pointer"
                >
                  Aprobar acceso
                </button>
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() => {
                    setRechazandoId((prev) => (prev === sol.id ? null : sol.id));
                    setMotivo('');
                  }}
                  className="inline-flex h-9 items-center rounded-xl border border-rose-200 px-3 text-xs font-semibold text-rose-700 transition-colors hover:bg-rose-50 disabled:opacity-50 dark:border-rose-900/50 dark:text-rose-300 dark:hover:bg-rose-950/30 cursor-pointer"
                >
                  Rechazar
                </button>
              </div>
            </div>

            {rechazandoId === sol.id && (
              <div className="flex flex-col gap-2 rounded-xl border border-neutral-200 bg-neutral-50 p-3 sm:flex-row dark:border-white/10 dark:bg-brand-950">
                <input
                  type="text"
                  value={motivo}
                  onChange={(e) => setMotivo(e.target.value)}
                  placeholder="Motivo del rechazo (ej. no pertenece al comercio)"
                  className="h-9 flex-1 rounded-lg border border-neutral-300 bg-white px-3 text-xs text-neutral-900 dark:border-white/15 dark:bg-neutral-800 dark:text-white"
                />
                <button
                  type="button"
                  disabled={isPending || motivo.trim().length < 3}
                  onClick={() => rechazar(sol.id)}
                  className="inline-flex h-9 items-center justify-center rounded-lg bg-rose-600 px-3 text-xs font-bold text-white hover:bg-rose-700 disabled:opacity-50 cursor-pointer"
                >
                  Confirmar rechazo
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
