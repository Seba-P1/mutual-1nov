'use client';

import { useTransition } from 'react';
import { cerrarSesion } from '@/app/(publico)/ingresar/actions';

interface BotonCerrarSesionProps {
  className?: string;
  mostrarTexto?: boolean;
}

export function BotonCerrarSesion({ className = '', mostrarTexto = true }: BotonCerrarSesionProps) {
  const [isPending, startTransition] = useTransition();

  return (
    <form
      action={() => {
        startTransition(async () => {
          // Task 2.7: Limpieza de almacenamiento local y caché del service worker
          try {
            if (typeof window !== 'undefined') {
              localStorage.clear();
              sessionStorage.clear();
              if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
                navigator.serviceWorker.controller.postMessage({ type: 'CLEAR_CACHE' });
              }
            }
          } catch (e) {
            console.warn('[Logout] Error limpiando almacenamiento cliente:', e);
          }

          await cerrarSesion();
        });
      }}
    >
      <button
        type="submit"
        disabled={isPending}
        title="Cerrar sesión"
        className={`inline-flex items-center gap-2 rounded-xl text-xs font-semibold text-neutral-500 transition-all hover:text-rose-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500/40 disabled:opacity-50 dark:text-neutral-400 dark:hover:text-rose-400 ${className}`}
      >
        <svg
          className="h-4 w-4 shrink-0"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
          />
        </svg>
        {mostrarTexto && <span>{isPending ? 'Saliendo...' : 'Cerrar sesión'}</span>}
      </button>
    </form>
  );
}
