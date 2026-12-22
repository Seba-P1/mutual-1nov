'use client';

import { useEffect, useSyncExternalStore } from 'react';

type PreferenciaTema = 'system' | 'light' | 'dark';

const STORAGE_KEY = 'tema-mutual';
const TEMA_EVENT = 'mutual-tema-change';

function leerPreferenciaCliente(): PreferenciaTema {
  if (typeof window === 'undefined') return 'system';
  try {
    const guardado = window.localStorage.getItem(STORAGE_KEY);
    if (guardado === 'light' || guardado === 'dark' || guardado === 'system') {
      return guardado;
    }
  } catch {
    // Ignore storage failures
  }
  return 'system';
}

function suscribirPreferencia(onChange: () => void) {
  if (typeof window === 'undefined') return () => {};
  const handler = () => onChange();
  window.addEventListener('storage', handler);
  window.addEventListener(TEMA_EVENT, handler);
  return () => {
    window.removeEventListener('storage', handler);
    window.removeEventListener(TEMA_EVENT, handler);
  };
}

function aplicarTemaAlDom(pref: PreferenciaTema) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;

  if (pref === 'light') {
    root.classList.remove('dark');
    root.classList.add('light');
    return;
  }

  if (pref === 'dark') {
    root.classList.remove('light');
    root.classList.add('dark');
    return;
  }

  root.classList.remove('light');
  const sistemaOscuro =
    typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches;
  root.classList.toggle('dark', sistemaOscuro);
}

export function SelectorTema({ compacto = false }: { compacto?: boolean | undefined }) {
  const preferencia = useSyncExternalStore<PreferenciaTema>(
    suscribirPreferencia,
    leerPreferenciaCliente,
    () => 'system',
  );

  useEffect(() => {
    aplicarTemaAlDom(preferencia);

    if (preferencia !== 'system' || typeof window === 'undefined') {
      return;
    }

    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = () => aplicarTemaAlDom('system');
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, [preferencia]);

  const seleccionar = (nuevo: PreferenciaTema) => {
    try {
      window.localStorage.setItem(STORAGE_KEY, nuevo);
    } catch {
      // Ignore storage failures
    }
    aplicarTemaAlDom(nuevo);
    window.dispatchEvent(new Event(TEMA_EVENT));
  };

  if (compacto) {
    const siguiente: PreferenciaTema =
      preferencia === 'system' ? 'light' : preferencia === 'light' ? 'dark' : 'system';
    const etiqueta =
      preferencia === 'system'
        ? 'Tema: Sistema'
        : preferencia === 'light'
          ? 'Tema: Claro'
          : 'Tema: Oscuro';

    return (
      <button
        type="button"
        onClick={() => seleccionar(siguiente)}
        aria-label={etiqueta}
        title={etiqueta}
        className="inline-flex h-11 items-center gap-1.5 rounded-xl border border-neutral-200 bg-white px-3 text-xs font-medium text-neutral-700 transition-colors duration-150 hover:border-neutral-400 dark:border-white/15 dark:bg-brand-900 dark:text-neutral-200 cursor-pointer"
      >
        <span aria-hidden="true">
          {preferencia === 'dark' ? 'Oscuro' : preferencia === 'light' ? 'Claro' : 'Auto'}
        </span>
      </button>
    );
  }

  const opciones: Array<{ id: PreferenciaTema; texto: string }> = [
    { id: 'light', texto: 'Claro' },
    { id: 'dark', texto: 'Oscuro' },
    { id: 'system', texto: 'Sistema' },
  ];

  return (
    <div
      role="group"
      aria-label="Selector de tema"
      className="inline-flex h-10 items-center rounded-xl border border-neutral-200 bg-neutral-100 p-1 dark:border-white/10 dark:bg-brand-900"
    >
      {opciones.map((op) => {
        const activo = preferencia === op.id;
        return (
          <button
            key={op.id}
            type="button"
            onClick={() => seleccionar(op.id)}
            aria-pressed={activo}
            className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors duration-150 cursor-pointer ${
              activo
                ? 'bg-white text-neutral-900 shadow-2xs dark:bg-brand-700 dark:text-white'
                : 'text-neutral-600 hover:text-neutral-900 dark:text-neutral-300 dark:hover:text-white'
            }`}
          >
            {op.texto}
          </button>
        );
      })}
    </div>
  );
}
