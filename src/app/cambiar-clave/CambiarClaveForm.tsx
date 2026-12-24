'use client';

import { useActionState, useState } from 'react';

import { cambiarClaveAction, type EstadoCambioClave } from './actions';

const estadoInicial: EstadoCambioClave = {};

export function CambiarClaveForm() {
  const [estado, accion, pendiente] = useActionState(cambiarClaveAction, estadoInicial);
  const [mostrar, setMostrar] = useState(false);

  return (
    <form action={accion} className="space-y-5">
      {estado.error && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800 dark:border-rose-900/50 dark:bg-rose-950/40 dark:text-rose-300"
        >
          {estado.error}
        </div>
      )}

      <div>
        <div className="mb-2 flex items-center justify-between">
          <label
            htmlFor="clave-nueva"
            className="block text-xs sm:text-sm font-semibold text-neutral-700 dark:text-neutral-300"
          >
            Nueva contraseña
          </label>
          <button
            type="button"
            onClick={() => setMostrar((v) => !v)}
            className="text-xs font-semibold text-neutral-600 underline underline-offset-2 hover:text-neutral-900 dark:text-neutral-300 dark:hover:text-white cursor-pointer"
          >
            {mostrar ? 'Ocultar' : 'Mostrar'}
          </button>
        </div>
        <input
          id="clave-nueva"
          name="password"
          type={mostrar ? 'text' : 'password'}
          autoComplete="new-password"
          required
          minLength={8}
          placeholder="Mínimo 8 caracteres, con letras y números"
          className="h-12 w-full rounded-full border border-neutral-300 bg-white px-5 text-sm text-neutral-900 placeholder:text-neutral-400 transition-all focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 focus:outline-none dark:border-neutral-700 dark:bg-neutral-800 dark:text-white"
        />
      </div>

      <div>
        <label
          htmlFor="clave-confirmar"
          className="mb-2 block text-xs sm:text-sm font-semibold text-neutral-700 dark:text-neutral-300"
        >
          Confirmar nueva contraseña
        </label>
        <input
          id="clave-confirmar"
          name="confirmarPassword"
          type={mostrar ? 'text' : 'password'}
          autoComplete="new-password"
          required
          minLength={8}
          placeholder="Repetí la contraseña"
          className="h-12 w-full rounded-full border border-neutral-300 bg-white px-5 text-sm text-neutral-900 placeholder:text-neutral-400 transition-all focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 focus:outline-none dark:border-neutral-700 dark:bg-neutral-800 dark:text-white"
        />
      </div>

      <button
        type="submit"
        disabled={pendiente}
        className="inline-flex h-12 w-full items-center justify-center rounded-full bg-brand-700 text-sm font-bold text-white shadow-md transition-all hover:bg-brand-800 active:scale-[0.98] disabled:opacity-50 dark:bg-brand-600 dark:hover:bg-brand-700 cursor-pointer"
      >
        {pendiente ? 'Guardando…' : 'Guardar contraseña y continuar'}
      </button>
    </form>
  );
}
