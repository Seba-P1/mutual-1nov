'use client';

import { useState } from 'react';
import type { EscaneoDetalle } from '@/lib/queries/panel';

interface Props {
  escaneos: EscaneoDetalle[];
  total: number;
}

export function TablaActividad({ escaneos, total }: Props) {
  const [filtroResultado, setFiltroResultado] = useState<string>('todos');

  const filtrados = escaneos.filter((e) =>
    filtroResultado === 'todos' ? true : e.resultado === filtroResultado,
  );

  const exportarCsv = () => {
    const cabeceras = [
      'ID',
      'Fecha y Hora',
      'Comercio',
      'Sucursal',
      'Vía de Validación',
      'Resultado',
    ];
    const filas = filtrados.map((e) => [
      e.id,
      new Date(e.ts).toLocaleString('es-AR'),
      `"${e.comercio_nombre.replace(/"/g, '""')}"`,
      `"${e.sucursal_nombre.replace(/"/g, '""')}"`,
      e.via === 'qr' ? 'QR Dinámico' : 'DNI Manual',
      e.resultado,
    ]);

    const contenido = [cabeceras.join(','), ...filas.map((f) => f.join(','))].join('\n');
    const blob = new Blob([contenido], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute(
      'download',
      `actividad_escaneos_${new Date().toISOString().slice(0, 10)}.csv`,
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const badgeColor = (res: EscaneoDetalle['resultado']) => {
    switch (res) {
      case 'valida':
        return 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300 border-emerald-300';
      case 'inactiva':
        return 'bg-amber-100 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300 border-amber-300';
      case 'vencida':
        return 'bg-neutral-200 text-neutral-800 dark:bg-neutral-800 dark:text-neutral-300 border-neutral-300';
      default:
        return 'bg-rose-100 text-rose-800 dark:bg-rose-950/40 dark:text-rose-300 border-rose-300';
    }
  };

  return (
    <div className="space-y-4">
      {/* Barra de filtros y exportación */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-1.5 rounded-xl bg-neutral-100 p-1 dark:bg-neutral-800">
          {(['todos', 'valida', 'inactiva', 'vencida', 'no_encontrada'] as const).map((r) => (
            <button
              key={r}
              onClick={() => setFiltroResultado(r)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize transition-all ${
                filtroResultado === r
                  ? 'bg-white text-neutral-900 shadow-sm dark:bg-neutral-700 dark:text-white'
                  : 'text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white'
              }`}
            >
              {r === 'todos' ? 'Todos' : r === 'no_encontrada' ? 'No Encontrada' : r}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={exportarCsv}
          disabled={filtrados.length === 0}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-neutral-200 bg-white px-4 text-xs font-semibold text-neutral-700 shadow-sm transition-all hover:bg-neutral-50 active:scale-[0.98] disabled:opacity-50 dark:border-white/10 dark:bg-neutral-800 dark:text-neutral-200 dark:hover:bg-neutral-700"
        >
          <svg
            className="h-4 w-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
            />
          </svg>
          Exportar a CSV ({filtrados.length})
        </button>
      </div>

      {/* Tabla con liquid glass */}
      <div className="overflow-hidden rounded-2xl border border-neutral-200/80 bg-white/70 shadow-sm backdrop-blur-xl dark:border-white/10 dark:bg-neutral-900/70">
        {filtrados.length === 0 ? (
          <div className="p-12 text-center text-sm text-neutral-500">
            No hay registros de validación para el filtro seleccionado.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-neutral-200/60 bg-neutral-50/50 text-neutral-500 uppercase tracking-wider dark:border-white/10 dark:bg-white/5">
                <tr>
                  <th className="py-3 px-4 font-semibold">Fecha y Hora</th>
                  <th className="py-3 px-4 font-semibold">Comercio</th>
                  <th className="py-3 px-4 font-semibold">Sucursal</th>
                  <th className="py-3 px-4 font-semibold">Método</th>
                  <th className="py-3 px-4 font-semibold">Resultado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100 dark:divide-white/5">
                {filtrados.map((e) => (
                  <tr
                    key={e.id}
                    className="transition-colors hover:bg-neutral-50/50 dark:hover:bg-white/5"
                  >
                    <td className="py-3 px-4 text-neutral-600 dark:text-neutral-300 font-tabular">
                      {new Date(e.ts).toLocaleString('es-AR', {
                        day: '2-digit',
                        month: '2-digit',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </td>
                    <td className="py-3 px-4 font-semibold text-neutral-900 dark:text-white">
                      {e.comercio_nombre}
                    </td>
                    <td className="py-3 px-4 text-neutral-500">{e.sucursal_nombre}</td>
                    <td className="py-3 px-4">
                      <span className="inline-flex items-center gap-1 rounded-md bg-neutral-100 px-2 py-0.5 text-[11px] font-medium text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300">
                        {e.via === 'qr' ? 'QR Dinámico' : 'DNI Manual'}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold capitalize ${badgeColor(e.resultado)}`}
                      >
                        {e.resultado.replace('_', ' ')}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between text-xs text-neutral-500">
        <span>
          Mostrando {filtrados.length} de {total} escaneos registrados.
        </span>
      </div>
    </div>
  );
}
