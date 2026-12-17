'use client';

import { useActionState, useState } from 'react';
import Link from 'next/link';
import { TurnstileWidget } from '@/components/seguridad/TurnstileWidget';
import { registrarSolicitudAfiliacion, type EstadoFormAfiliacion } from './actions';

const estadoInicial: EstadoFormAfiliacion = {};

export function FormularioAfiliacion() {
  const [resetCaptcha, setResetCaptcha] = useState(0);
  const [estado, formAction, isPending] = useActionState(
    async (prev: EstadoFormAfiliacion, fd: FormData) => {
      const res = await registrarSolicitudAfiliacion(prev, fd);
      setResetCaptcha((n) => n + 1);
      return res;
    },
    estadoInicial,
  );

  if (estado.ok) {
    return (
      <div className="rounded-3xl border border-emerald-200 bg-emerald-50/70 p-8 text-center sm:p-10 dark:border-emerald-800/40 dark:bg-emerald-950/30">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300">
          <svg
            className="h-7 w-7"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h3 className="mt-4 text-xl font-bold tracking-tight text-neutral-900 dark:text-white">
          Solicitud Enviada con Éxito
        </h3>
        <p className="mt-3 text-sm leading-relaxed text-neutral-600 dark:text-neutral-300">
          {estado.mensaje}
        </p>
        <div className="mt-6">
          <Link
            href="/directorio"
            className="inline-flex h-11 items-center justify-center rounded-xl bg-brand-700 px-6 text-sm font-semibold text-white shadow-sm transition-all hover:bg-brand-800 active:scale-[0.98] dark:bg-brand-600 dark:hover:bg-brand-700"
          >
            Explorar Comercios Adheridos
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form action={formAction} className="space-y-5">
      {estado.mensaje && !estado.ok && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-xs font-medium text-red-700 dark:border-red-900/40 dark:bg-red-950/40 dark:text-red-300">
          {estado.mensaje}
        </div>
      )}

      {/* Nombre y Apellido */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="nombre"
            className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300"
          >
            Nombre <span className="text-red-500">*</span>
          </label>
          <input
            id="nombre"
            name="nombre"
            type="text"
            required
            placeholder="Ej: Juan Carlos"
            className="input mt-1.5"
          />
          {estado.errores?.nombre && (
            <p className="mt-1 text-xs text-red-600 dark:text-red-400">{estado.errores.nombre}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="apellido"
            className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300"
          >
            Apellido <span className="text-red-500">*</span>
          </label>
          <input
            id="apellido"
            name="apellido"
            type="text"
            required
            placeholder="Ej: González"
            className="input mt-1.5"
          />
          {estado.errores?.apellido && (
            <p className="mt-1 text-xs text-red-600 dark:text-red-400">{estado.errores.apellido}</p>
          )}
        </div>
      </div>

      {/* DNI */}
      <div>
        <label
          htmlFor="dni"
          className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300"
        >
          DNI (Documento Nacional de Identidad) <span className="text-red-500">*</span>
        </label>
        <input
          id="dni"
          name="dni"
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          required
          placeholder="Sin puntos ni espacios (ej: 32456789)"
          className="input mt-1.5 font-tabular"
        />
        {estado.errores?.dni && (
          <p className="mt-1 text-xs text-red-600 dark:text-red-400">{estado.errores.dni}</p>
        )}
      </div>

      {/* Teléfono / WhatsApp */}
      <div>
        <label
          htmlFor="telefono"
          className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300"
        >
          Teléfono celular con WhatsApp <span className="text-red-500">*</span>
        </label>
        <input
          id="telefono"
          name="telefono"
          type="tel"
          required
          placeholder="Con código de área (ej: 291 4234567)"
          className="input mt-1.5"
        />
        <p className="mt-1 text-[11px] text-neutral-400 dark:text-neutral-500">
          Nos comunicaremos a este número para confirmar tu solicitud y enviarte tu acceso.
        </p>
        {estado.errores?.telefono && (
          <p className="mt-1 text-xs text-red-600 dark:text-red-400">{estado.errores.telefono}</p>
        )}
      </div>

      {/* Email opcional */}
      <div>
        <label
          htmlFor="email"
          className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300"
        >
          Correo electrónico <span className="text-neutral-400 font-normal">(opcional)</span>
        </label>
        <input
          id="email"
          name="email"
          type="email"
          placeholder="ejemplo@correo.com"
          className="input mt-1.5"
        />
        {estado.errores?.email && (
          <p className="mt-1 text-xs text-red-600 dark:text-red-400">{estado.errores.email}</p>
        )}
      </div>

      {/* Empresa / Empleador */}
      <div>
        <label
          htmlFor="empresaTexto"
          className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300"
        >
          Empresa u organismo donde trabajás{' '}
          <span className="text-neutral-400 font-normal">(opcional)</span>
        </label>
        <input
          id="empresaTexto"
          name="empresaTexto"
          type="text"
          placeholder="Nombre de la empresa o repartición"
          className="input mt-1.5"
        />
        {estado.errores?.empresaTexto && (
          <p className="mt-1 text-xs text-red-600 dark:text-red-400">
            {estado.errores.empresaTexto}
          </p>
        )}
      </div>

      {/* Consentimiento informado */}
      <div className="pt-2">
        <label className="flex items-start gap-3 cursor-pointer">
          <input
            type="checkbox"
            name="consentimiento"
            required
            className="mt-0.5 h-4 w-4 rounded border-neutral-300 text-brand-700 focus:ring-brand-500"
          />
          <span className="text-xs leading-relaxed text-neutral-600 dark:text-neutral-400">
            Acepto el tratamiento de mis datos personales de acuerdo con la{' '}
            <Link
              href="/privacidad"
              target="_blank"
              className="text-brand-600 underline hover:text-brand-700 dark:text-brand-400"
            >
              Política de Privacidad
            </Link>{' '}
            de la Mutual Unidad 1° de Noviembre (Ley 25.326).
          </span>
        </label>
        {estado.errores?.consentimiento && (
          <p className="mt-1.5 text-xs text-red-600 dark:text-red-400">
            {estado.errores.consentimiento}
          </p>
        )}
      </div>

      {/* Verificación anti-robots */}
      <TurnstileWidget resetKey={resetCaptcha} />

      {/* Botón de envío */}
      <div className="pt-2">
        <button
          type="submit"
          disabled={isPending}
          className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-brand-700 px-6 text-sm font-semibold text-white shadow-sm transition-all hover:bg-brand-800 active:scale-[0.98] disabled:opacity-50 dark:bg-brand-600 dark:hover:bg-brand-700"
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
              <span>Enviando solicitud…</span>
            </>
          ) : (
            <span>Enviar Solicitud de Afiliación</span>
          )}
        </button>
      </div>
    </form>
  );
}
