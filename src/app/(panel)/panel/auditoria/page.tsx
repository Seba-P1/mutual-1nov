import type { Metadata } from 'next';
import Link from 'next/link';

import { requireCapacidad } from '@/lib/auth/guardas';
import { consultarAuditoria } from '@/lib/queries/panel';

export const metadata: Metadata = {
  title: 'Auditoría del Sistema — Panel',
};

interface AuditoriaPageProps {
  searchParams: Promise<{
    entidad?: string;
    pagina?: string;
  }>;
}

export default async function AuditoriaPage({ searchParams }: AuditoriaPageProps) {
  await requireCapacidad('auditoria.ver');

  const params = await searchParams;
  const pagina = Math.max(1, Number.parseInt(params.pagina ?? '1', 10) || 1);
  const entidad = params.entidad?.trim() || undefined;

  const { registros, total } = await consultarAuditoria({
    pagina,
    ...(entidad ? { entidad } : {}),
  });

  const totalPaginas = Math.max(1, Math.ceil(total / 25));

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8">
        <Link
          href="/panel"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white"
        >
          ← Volver al Panel
        </Link>

        <div className="mt-3">
          <span className="text-xs font-semibold tracking-wider text-accent-700 uppercase dark:text-accent-400">
            Registro Inmutable
          </span>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-neutral-900 sm:text-3xl dark:text-white">
            Auditoría del Sistema
          </h1>
          <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
            Historial de solo inserción con trazabilidad de cambios y acciones críticas ({total}{' '}
            registros).
          </p>
        </div>
      </div>

      <form method="get" className="mb-6 flex flex-wrap items-center gap-3">
        <input
          type="text"
          name="entidad"
          defaultValue={entidad ?? ''}
          placeholder="Filtrar por entidad (ej: afiliados, comercios, usuario_rol)..."
          className="h-10 w-full max-w-sm rounded-xl border border-neutral-200 bg-white px-3 text-xs text-neutral-900 outline-none focus:border-brand-500 dark:border-white/10 dark:bg-neutral-900 dark:text-white"
        />
        <button
          type="submit"
          className="inline-flex h-10 items-center justify-center rounded-xl bg-brand-700 px-4 text-xs font-bold text-white hover:bg-brand-800"
        >
          Filtrar
        </button>
        {entidad && (
          <Link
            href="/panel/auditoria"
            className="text-xs font-semibold text-neutral-500 hover:text-neutral-900 dark:text-neutral-400"
          >
            Limpiar
          </Link>
        )}
      </form>

      <div className="overflow-hidden rounded-2xl border border-neutral-200/80 bg-white shadow-sm dark:border-white/10 dark:bg-neutral-900">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-neutral-600 dark:text-neutral-300">
            <thead className="border-b border-neutral-200/80 bg-neutral-50 text-[11px] font-bold uppercase tracking-wider text-neutral-500 dark:border-white/10 dark:bg-neutral-800">
              <tr>
                <th scope="col" className="px-4 py-3">
                  Fecha y Hora
                </th>
                <th scope="col" className="px-4 py-3">
                  Acción
                </th>
                <th scope="col" className="px-4 py-3">
                  Entidad
                </th>
                <th scope="col" className="px-4 py-3">
                  ID Entidad
                </th>
                <th scope="col" className="px-4 py-3">
                  Origen
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200/60 dark:divide-white/5">
              {registros.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-neutral-500">
                    No se encontraron registros de auditoría.
                  </td>
                </tr>
              ) : (
                registros.map((r) => (
                  <tr key={r.id} className="hover:bg-neutral-50/60 dark:hover:bg-neutral-800/40">
                    <td className="px-4 py-3 font-mono text-[11px] font-tabular">
                      {new Date(r.ts).toLocaleString('es-AR')}
                    </td>
                    <td className="px-4 py-3 font-semibold text-neutral-900 dark:text-white">
                      {r.accion}
                    </td>
                    <td className="px-4 py-3">{r.entidad}</td>
                    <td className="px-4 py-3 font-mono text-[11px] text-neutral-500">
                      {r.entidad_id ?? '—'}
                    </td>
                    <td className="px-4 py-3">{r.origen ?? 'app'}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {totalPaginas > 1 && (
          <div className="flex items-center justify-between border-t border-neutral-200/80 px-4 py-3 text-xs dark:border-white/10">
            <span>
              Página {pagina} de {totalPaginas}
            </span>
            <div className="flex items-center gap-2">
              {pagina > 1 && (
                <Link
                  href={`/panel/auditoria?pagina=${pagina - 1}${entidad ? `&entidad=${encodeURIComponent(entidad)}` : ''}`}
                  className="rounded-lg border border-neutral-200 px-3 py-1.5 font-semibold hover:bg-neutral-50 dark:border-white/10"
                >
                  Anterior
                </Link>
              )}
              {pagina < totalPaginas && (
                <Link
                  href={`/panel/auditoria?pagina=${pagina + 1}${entidad ? `&entidad=${encodeURIComponent(entidad)}` : ''}`}
                  className="rounded-lg border border-neutral-200 px-3 py-1.5 font-semibold hover:bg-neutral-50 dark:border-white/10"
                >
                  Siguiente
                </Link>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
