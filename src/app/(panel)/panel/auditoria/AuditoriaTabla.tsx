'use client';

import { useMemo, useState } from 'react';

export interface RegistroAuditoriaLegible {
  id: number;
  ts: string;
  actorNombre: string;
  accionLegible: string;
  accionRaw: string;
  entidadLegible: string;
  entidadRaw: string;
  origenLegible: string;
  resumenCambio: string;
  detalleJson: string | null;
}

export function AuditoriaTabla({
  registros,
  entidadesOpciones,
}: {
  registros: RegistroAuditoriaLegible[];
  entidadesOpciones: string[];
}) {
  const [busqueda, setBusqueda] = useState('');
  const [filtroEntidad, setFiltroEntidad] = useState('');

  const filtrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    return registros.filter((r) => {
      if (filtroEntidad && r.entidadLegible !== filtroEntidad) return false;
      if (!q) return true;
      return (
        r.actorNombre.toLowerCase().includes(q) ||
        r.accionLegible.toLowerCase().includes(q) ||
        r.entidadLegible.toLowerCase().includes(q) ||
        r.resumenCambio.toLowerCase().includes(q) ||
        r.origenLegible.toLowerCase().includes(q)
      );
    });
  }, [registros, busqueda, filtroEntidad]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <input
          type="search"
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          placeholder="Buscar por persona, acción, sección o detalle..."
          className="h-10 w-full max-w-md rounded-xl border border-neutral-300 bg-white px-3.5 text-xs text-neutral-900 outline-none focus:border-brand-500 dark:border-white/15 dark:bg-brand-900 dark:text-white"
        />
        <select
          value={filtroEntidad}
          onChange={(e) => setFiltroEntidad(e.target.value)}
          className="h-10 rounded-xl border border-neutral-300 bg-white px-3 text-xs text-neutral-900 dark:border-white/15 dark:bg-brand-900 dark:text-white"
        >
          <option value="">Todas las secciones</option>
          {entidadesOpciones.map((e) => (
            <option key={e} value={e}>
              {e}
            </option>
          ))}
        </select>
        {(busqueda || filtroEntidad) && (
          <button
            type="button"
            onClick={() => {
              setBusqueda('');
              setFiltroEntidad('');
            }}
            className="text-xs font-semibold text-neutral-600 underline hover:text-neutral-900 dark:text-neutral-300 dark:hover:text-white cursor-pointer"
          >
            Limpiar
          </button>
        )}
        <span className="ml-auto text-xs text-neutral-500 dark:text-neutral-400">
          Mostrando {filtrados.length} de {registros.length} movimientos recientes
        </span>
      </div>

      <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-xs dark:border-white/10 dark:bg-brand-900">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-neutral-700 dark:text-neutral-200">
            <thead className="border-b border-neutral-200 bg-neutral-50 text-[11px] font-bold uppercase tracking-wider text-neutral-600 dark:border-white/10 dark:bg-brand-950 dark:text-neutral-300">
              <tr>
                <th className="px-4 py-3">Fecha y hora</th>
                <th className="px-4 py-3">Quién</th>
                <th className="px-4 py-3">Qué hizo</th>
                <th className="px-4 py-3">Sección</th>
                <th className="px-4 py-3">Detalle</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 dark:divide-white/10">
              {filtrados.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center text-neutral-500">
                    No se encontraron movimientos con ese filtro.
                  </td>
                </tr>
              ) : (
                filtrados.map((r) => (
                  <tr
                    key={r.id}
                    className="align-top hover:bg-neutral-50 dark:hover:bg-brand-800/40"
                  >
                    <td className="whitespace-nowrap px-4 py-3 text-[11px] text-neutral-600 font-tabular dark:text-neutral-300">
                      {new Date(r.ts).toLocaleString('es-AR')}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 font-semibold text-neutral-900 dark:text-white">
                      {r.actorNombre}
                      <span className="block text-[10px] font-normal text-neutral-500 dark:text-neutral-400">
                        {r.origenLegible}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-flex rounded-full bg-neutral-100 px-2.5 py-0.5 text-[11px] font-bold text-neutral-800 dark:bg-brand-800 dark:text-neutral-100">
                        {r.accionLegible}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 font-medium">{r.entidadLegible}</td>
                    <td className="max-w-md px-4 py-3 text-[11px] text-neutral-600 dark:text-neutral-300">
                      <p>{r.resumenCambio}</p>
                      {r.detalleJson && (
                        <details className="mt-1">
                          <summary className="cursor-pointer font-semibold text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white">
                            Ver datos técnicos
                          </summary>
                          <pre className="mt-1.5 max-h-40 overflow-auto rounded-lg bg-neutral-100 p-2 font-mono text-[10px] dark:bg-brand-950">
                            {r.detalleJson}
                          </pre>
                        </details>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
