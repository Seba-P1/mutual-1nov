'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useRef, useState, useTransition } from 'react';

import type { Database } from '@/types/db.types';

type Rubro = Database['public']['Tables']['rubros']['Row'];

interface Props {
  rubros: Rubro[];
  seleccionado?: string | undefined;
}

export function FiltroRubros({ rubros, seleccionado }: Props) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const [abierto, setAbierto] = useState(false);
  const contenedorRef = useRef<HTMLDivElement>(null);

  const rubroActual = rubros.find((r) => r.slug === seleccionado);
  const etiqueta = rubroActual ? rubroActual.nombre : 'Todos los rubros';

  const seleccionar = useCallback(
    (slug: string | null) => {
      const params = new URLSearchParams(searchParams.toString());
      if (slug) {
        params.set('rubro', slug);
      } else {
        params.delete('rubro');
      }
      params.delete('pagina');
      startTransition(() => {
        router.push(`/directorio?${params.toString()}`);
      });
      setAbierto(false);
    },
    [searchParams, router],
  );

  /* Close on outside click */
  useEffect(() => {
    function handleClickFuera(e: MouseEvent) {
      if (contenedorRef.current && !contenedorRef.current.contains(e.target as Node)) {
        setAbierto(false);
      }
    }
    if (abierto) {
      document.addEventListener('mousedown', handleClickFuera);
    }
    return () => document.removeEventListener('mousedown', handleClickFuera);
  }, [abierto]);

  /* Close on Escape */
  useEffect(() => {
    function handleEsc(e: KeyboardEvent) {
      if (e.key === 'Escape') setAbierto(false);
    }
    if (abierto) {
      document.addEventListener('keydown', handleEsc);
    }
    return () => document.removeEventListener('keydown', handleEsc);
  }, [abierto]);

  return (
    <div ref={contenedorRef} className="relative min-w-[200px]">
      {/* Trigger button */}
      <button
        type="button"
        onClick={() => setAbierto((prev) => !prev)}
        disabled={isPending}
        aria-haspopup="listbox"
        aria-expanded={abierto}
        aria-label="Filtrar por rubro comercial"
        className="flex h-11 w-full items-center justify-between gap-2 rounded-xl border border-neutral-200 bg-white px-4 text-sm font-medium text-neutral-900 shadow-sm transition-colors hover:border-neutral-300 focus:border-brand-500 focus:ring-1 focus:ring-brand-500/30 focus:outline-none disabled:opacity-50 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-100 dark:hover:border-neutral-600 dark:focus:border-brand-400 dark:focus:ring-brand-400/30"
      >
        <span className="truncate">{etiqueta}</span>
        <svg
          className={`h-4 w-4 shrink-0 text-neutral-400 transition-transform duration-200 dark:text-neutral-500 ${abierto ? 'rotate-180' : ''}`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
          aria-hidden="true"
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {/* Dropdown panel */}
      {abierto && (
        <div
          role="listbox"
          aria-label="Rubros comerciales"
          className="absolute right-0 z-50 mt-2 max-h-72 w-full min-w-[240px] overflow-y-auto rounded-xl border border-neutral-200 bg-white p-1 shadow-xl dark:border-neutral-700 dark:bg-neutral-800"
        >
          {/* "Todos" option */}
          <button
            type="button"
            role="option"
            aria-selected={!seleccionado}
            onClick={() => seleccionar(null)}
            className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-sm transition-colors ${
              !seleccionado
                ? 'bg-brand-50 font-semibold text-brand-700 dark:bg-brand-950/50 dark:text-brand-300'
                : 'text-neutral-700 hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-700/60'
            }`}
          >
            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-neutral-100 text-[10px] dark:bg-neutral-700">
              ✦
            </span>
            <span>Todos los rubros</span>
            {!seleccionado && (
              <svg
                className="ml-auto h-4 w-4 text-brand-600 dark:text-brand-400"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2.5}
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
            )}
          </button>

          <div className="my-1 h-px bg-neutral-100 dark:bg-neutral-700" />

          {/* Rubro options */}
          {rubros.map((rubro) => {
            const activo = seleccionado === rubro.slug;
            return (
              <button
                key={rubro.id}
                type="button"
                role="option"
                aria-selected={activo}
                onClick={() => seleccionar(rubro.slug)}
                className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-sm transition-colors ${
                  activo
                    ? 'bg-brand-50 font-semibold text-brand-700 dark:bg-brand-950/50 dark:text-brand-300'
                    : 'text-neutral-700 hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-700/60'
                }`}
              >
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-neutral-100 text-[10px] font-bold text-neutral-500 dark:bg-neutral-700 dark:text-neutral-400">
                  {rubro.nombre.slice(0, 2).toUpperCase()}
                </span>
                <span>{rubro.nombre}</span>
                {activo && (
                  <svg
                    className="ml-auto h-4 w-4 text-brand-600 dark:text-brand-400"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2.5}
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
