'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';

interface Props {
  paginaActual: number;
  totalPaginas: number;
}

export function Paginacion({ paginaActual, totalPaginas }: Props) {
  const searchParams = useSearchParams();

  const crearUrlPagina = (pagina: number) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set('pagina', pagina.toString());
    return `/directorio?${params.toString()}`;
  };

  const paginasVisibles = () => {
    const paginas: (number | '...')[] = [];
    if (totalPaginas <= 7) {
      for (let i = 1; i <= totalPaginas; i++) paginas.push(i);
    } else {
      paginas.push(1);
      if (paginaActual > 3) paginas.push('...');

      const inicio = Math.max(2, paginaActual - 1);
      const fin = Math.min(totalPaginas - 1, paginaActual + 1);

      for (let i = inicio; i <= fin; i++) paginas.push(i);

      if (paginaActual < totalPaginas - 2) paginas.push('...');
      paginas.push(totalPaginas);
    }
    return paginas;
  };

  if (totalPaginas <= 1) return null;

  return (
    <nav
      aria-label="Paginación del directorio"
      className="mt-12 flex items-center justify-center gap-1 sm:gap-2"
    >
      {/* Botón Anterior */}
      {paginaActual > 1 ? (
        <Link
          href={crearUrlPagina(paginaActual - 1)}
          className="flex h-11 items-center gap-1 rounded-xl border border-neutral-200 bg-white/70 px-3.5 text-sm font-medium text-neutral-700 backdrop-blur-md transition-all hover:bg-neutral-100 active:scale-[0.98] dark:border-white/10 dark:bg-white/5 dark:text-neutral-300 dark:hover:bg-white/10"
          aria-label="Página anterior"
        >
          <svg
            className="h-4 w-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
          <span className="hidden sm:inline">Anterior</span>
        </Link>
      ) : (
        <span
          className="flex h-11 cursor-not-allowed items-center gap-1 rounded-xl border border-neutral-200/50 bg-neutral-100/50 px-3.5 text-sm font-medium text-neutral-400 opacity-60 dark:border-white/5 dark:bg-white/5 dark:text-neutral-600"
          aria-disabled="true"
        >
          <svg
            className="h-4 w-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
          <span className="hidden sm:inline">Anterior</span>
        </span>
      )}

      {/* Números de página */}
      <div className="flex items-center gap-1">
        {paginasVisibles().map((pagina, idx) => {
          if (pagina === '...') {
            return (
              <span
                key={`ellipsis-${idx}`}
                className="flex h-11 w-9 items-center justify-center text-sm text-neutral-400"
              >
                …
              </span>
            );
          }

          const esActiva = pagina === paginaActual;

          return esActiva ? (
            <span
              key={pagina}
              aria-current="page"
              className="flex h-11 min-w-[2.75rem] items-center justify-center rounded-xl bg-brand-700 px-3 text-sm font-semibold text-white shadow-sm ring-1 ring-brand-800 font-tabular"
            >
              {pagina}
            </span>
          ) : (
            <Link
              key={pagina}
              href={crearUrlPagina(pagina)}
              className="flex h-11 min-w-[2.75rem] items-center justify-center rounded-xl border border-neutral-200 bg-white/70 px-3 text-sm font-medium text-neutral-700 backdrop-blur-md transition-all hover:bg-neutral-100 active:scale-[0.98] dark:border-white/10 dark:bg-white/5 dark:text-neutral-300 dark:hover:bg-white/10 font-tabular"
            >
              {pagina}
            </Link>
          );
        })}
      </div>

      {/* Botón Siguiente */}
      {paginaActual < totalPaginas ? (
        <Link
          href={crearUrlPagina(paginaActual + 1)}
          className="flex h-11 items-center gap-1 rounded-xl border border-neutral-200 bg-white/70 px-3.5 text-sm font-medium text-neutral-700 backdrop-blur-md transition-all hover:bg-neutral-100 active:scale-[0.98] dark:border-white/10 dark:bg-white/5 dark:text-neutral-300 dark:hover:bg-white/10"
          aria-label="Página siguiente"
        >
          <span className="hidden sm:inline">Siguiente</span>
          <svg
            className="h-4 w-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
          </svg>
        </Link>
      ) : (
        <span
          className="flex h-11 cursor-not-allowed items-center gap-1 rounded-xl border border-neutral-200/50 bg-neutral-100/50 px-3.5 text-sm font-medium text-neutral-400 opacity-60 dark:border-white/5 dark:bg-white/5 dark:text-neutral-600"
          aria-disabled="true"
        >
          <span className="hidden sm:inline">Siguiente</span>
          <svg
            className="h-4 w-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
          </svg>
        </span>
      )}
    </nav>
  );
}
