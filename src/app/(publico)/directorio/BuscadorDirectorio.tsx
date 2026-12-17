'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useRef, useState, useTransition } from 'react';

interface Props {
  valorInicial?: string | undefined;
}

export function BuscadorDirectorio({ valorInicial }: Props) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const [valor, setValor] = useState(valorInicial ?? '');
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const ultimoEnviadoRef = useRef((valorInicial ?? '').trim());

  const navegar = useCallback(
    (texto: string) => {
      const limpio = texto.trim();
      ultimoEnviadoRef.current = limpio;

      const params = new URLSearchParams(searchParams.toString());
      if (limpio) {
        params.set('busqueda', limpio);
      } else {
        params.delete('busqueda');
      }
      params.delete('pagina');

      startTransition(() => {
        router.push(`/directorio?${params.toString()}`);
      });
    },
    [searchParams, router],
  );

  /* Auto-search only when the typed text actually differs from the last committed query */
  useEffect(() => {
    if (valor.trim() === ultimoEnviadoRef.current) return;
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      navegar(valor);
    }, 400);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [valor, navegar]);

  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      if (debounceRef.current) clearTimeout(debounceRef.current);
      navegar(valor);
    },
    [valor, navegar],
  );

  const handleLimpiar = () => {
    setValor('');
    if (debounceRef.current) clearTimeout(debounceRef.current);
    navegar('');
  };

  return (
    <form onSubmit={handleSubmit} className="relative flex flex-1 items-center gap-2">
      <div className="relative flex-1">
        {/* Search SVG icon */}
        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-neutral-400 dark:text-neutral-500">
          <svg
            className="h-4 w-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
        </div>

        <input
          type="search"
          name="busqueda"
          value={valor}
          onChange={(e) => setValor(e.target.value)}
          placeholder="Buscar por nombre, rubro o palabra clave…"
          className="h-11 w-full rounded-xl border border-neutral-200 bg-white py-2 pr-9 pl-10 text-sm text-neutral-900 placeholder-neutral-400 shadow-sm transition-colors focus:border-brand-500 focus:ring-1 focus:ring-brand-500/30 focus:outline-none dark:border-neutral-700 dark:bg-neutral-800 dark:text-white dark:placeholder-neutral-500 dark:focus:border-brand-400 dark:focus:ring-brand-400/30"
        />

        {/* Clear button if text entered */}
        {valor && (
          <button
            type="button"
            onClick={handleLimpiar}
            className="absolute inset-y-0 right-0 flex items-center pr-3 text-neutral-400 hover:text-neutral-600 dark:text-neutral-500 dark:hover:text-neutral-200"
            aria-label="Limpiar búsqueda"
          >
            <svg
              className="h-4 w-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        )}
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="flex h-11 items-center justify-center gap-1.5 rounded-xl bg-brand-700 px-5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-brand-800 active:scale-[0.98] disabled:opacity-50 dark:bg-brand-600 dark:hover:bg-brand-700"
      >
        {isPending ? (
          <>
            <svg className="h-4 w-4 animate-spin" fill="none" viewBox="0 0 24 24">
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              />
            </svg>
            <span>Buscando</span>
          </>
        ) : (
          <span>Buscar</span>
        )}
      </button>
    </form>
  );
}
