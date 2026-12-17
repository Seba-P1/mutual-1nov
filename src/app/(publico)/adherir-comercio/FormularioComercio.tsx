'use client';

import { useActionState, useState } from 'react';
import Link from 'next/link';
import { TurnstileWidget } from '@/components/seguridad/TurnstileWidget';
import { registrarSolicitudComercioAction, type EstadoFormComercio } from './actions';

interface RubroOption {
  id: string;
  nombre: string;
  slug: string;
}

interface Props {
  rubros: RubroOption[];
}

const estadoInicial: EstadoFormComercio = {};

export function FormularioComercio({ rubros }: Props) {
  const [resetCaptcha, setResetCaptcha] = useState(0);
  const [estado, formAction, isPending] = useActionState(
    async (prev: EstadoFormComercio, fd: FormData) => {
      const res = await registrarSolicitudComercioAction(prev, fd);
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
          Solicitud de Comercio Enviada
        </h3>
        <p className="mt-3 text-sm leading-relaxed text-neutral-600 dark:text-neutral-300">
          {estado.mensaje}
        </p>
        <div className="mt-6">
          <Link
            href="/directorio"
            className="inline-flex h-11 items-center justify-center rounded-xl bg-brand-700 px-6 text-sm font-semibold text-white shadow-sm transition-all hover:bg-brand-800 active:scale-[0.98] dark:bg-brand-600 dark:hover:bg-brand-700"
          >
            Ver Directorio Actual
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form action={formAction} className="space-y-8">
      {estado.mensaje && !estado.ok && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-xs font-medium text-red-700 dark:border-red-900/40 dark:bg-red-950/40 dark:text-red-300">
          {estado.mensaje}
        </div>
      )}

      {/* Sección 1: Datos del Comercio */}
      <div className="space-y-4">
        <div className="border-b border-neutral-100 pb-2 dark:border-white/5">
          <h3 className="text-sm font-bold text-neutral-900 uppercase tracking-wider dark:text-white">
            1. Datos del Comercio
          </h3>
          <p className="text-xs text-neutral-500 dark:text-neutral-400">
            Información comercial y rubro de actividad.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="nombreFantasia"
              className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300"
            >
              Nombre de fantasía o marca <span className="text-red-500">*</span>
            </label>
            <input
              id="nombreFantasia"
              name="nombreFantasia"
              type="text"
              required
              placeholder="Ej: Calzados Bahía"
              className="input mt-1.5"
            />
            {estado.errores?.nombreFantasia && (
              <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                {estado.errores.nombreFantasia}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="razonSocial"
              className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300"
            >
              Razón social <span className="text-red-500">*</span>
            </label>
            <input
              id="razonSocial"
              name="razonSocial"
              type="text"
              required
              placeholder="Ej: Calzados del Sur S.R.L."
              className="input mt-1.5"
            />
            {estado.errores?.razonSocial && (
              <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                {estado.errores.razonSocial}
              </p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="cuit"
              className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300"
            >
              CUIT <span className="text-neutral-400 font-normal">(opcional)</span>
            </label>
            <input
              id="cuit"
              name="cuit"
              type="text"
              inputMode="numeric"
              placeholder="11 dígitos sin guiones"
              className="input mt-1.5 font-tabular"
            />
            {estado.errores?.cuit && (
              <p className="mt-1 text-xs text-red-600 dark:text-red-400">{estado.errores.cuit}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="rubroId"
              className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300"
            >
              Rubro principal <span className="text-red-500">*</span>
            </label>
            <select id="rubroId" name="rubroId" required className="input mt-1.5">
              <option value="">Seleccionar rubro…</option>
              {rubros.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.nombre}
                </option>
              ))}
            </select>
            {estado.errores?.rubroId && (
              <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                {estado.errores.rubroId}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Sección 2: Sucursal principal y contacto */}
      <div className="space-y-4">
        <div className="border-b border-neutral-100 pb-2 dark:border-white/5">
          <h3 className="text-sm font-bold text-neutral-900 uppercase tracking-wider dark:text-white">
            2. Ubicación y Contacto
          </h3>
          <p className="text-xs text-neutral-500 dark:text-neutral-400">
            Dónde encontrarte los afiliados de la Mutual.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="direccion"
              className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300"
            >
              Dirección de la sucursal principal
            </label>
            <input
              id="direccion"
              name="direccion"
              type="text"
              placeholder="Ej: Alsina 145"
              className="input mt-1.5"
            />
          </div>

          <div>
            <label
              htmlFor="localidad"
              className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300"
            >
              Ciudad / Localidad
            </label>
            <input
              id="localidad"
              name="localidad"
              type="text"
              defaultValue="Bahía Blanca"
              className="input mt-1.5"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="telefono"
              className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300"
            >
              Teléfono comercial
            </label>
            <input
              id="telefono"
              name="telefono"
              type="tel"
              placeholder="Ej: 0291 4520000"
              className="input mt-1.5"
            />
          </div>

          <div>
            <label
              htmlFor="whatsapp"
              className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300"
            >
              WhatsApp de atención
            </label>
            <input
              id="whatsapp"
              name="whatsapp"
              type="tel"
              placeholder="Ej: 291 4234567"
              className="input mt-1.5"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="email"
              className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300"
            >
              Email comercial
            </label>
            <input
              id="email"
              name="email"
              type="email"
              placeholder="contacto@comercio.com"
              className="input mt-1.5"
            />
          </div>

          <div>
            <label
              htmlFor="web"
              className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300"
            >
              Sitio Web <span className="text-neutral-400 font-normal">(con https://)</span>
            </label>
            <input
              id="web"
              name="web"
              type="url"
              placeholder="https://www.comercio.com.ar"
              className="input mt-1.5"
            />
          </div>
        </div>
      </div>

      {/* Sección 3: Responsable / Administrador del Comercio */}
      <div className="space-y-4">
        <div className="border-b border-neutral-100 pb-2 dark:border-white/5">
          <h3 className="text-sm font-bold text-neutral-900 uppercase tracking-wider dark:text-white">
            3. Titular o Persona de Contacto
          </h3>
          <p className="text-xs text-neutral-500 dark:text-neutral-400">
            Con quién coordinaremos la aprobación y el acceso al portal del comercio.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="contactoNombre"
              className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300"
            >
              Nombre <span className="text-red-500">*</span>
            </label>
            <input
              id="contactoNombre"
              name="contactoNombre"
              type="text"
              required
              placeholder="Nombre del responsable"
              className="input mt-1.5"
            />
            {estado.errores?.contactoNombre && (
              <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                {estado.errores.contactoNombre}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="contactoApellido"
              className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300"
            >
              Apellido <span className="text-red-500">*</span>
            </label>
            <input
              id="contactoApellido"
              name="contactoApellido"
              type="text"
              required
              placeholder="Apellido del responsable"
              className="input mt-1.5"
            />
            {estado.errores?.contactoApellido && (
              <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                {estado.errores.contactoApellido}
              </p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="contactoDni"
              className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300"
            >
              DNI del responsable <span className="text-red-500">*</span>
            </label>
            <input
              id="contactoDni"
              name="contactoDni"
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              required
              placeholder="Sin puntos (ej: 30123456)"
              className="input mt-1.5 font-tabular"
            />
            {estado.errores?.contactoDni && (
              <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                {estado.errores.contactoDni}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="contactoTelefono"
              className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300"
            >
              Celular del responsable <span className="text-red-500">*</span>
            </label>
            <input
              id="contactoTelefono"
              name="contactoTelefono"
              type="tel"
              required
              placeholder="Ej: 291 4234567"
              className="input mt-1.5"
            />
            {estado.errores?.contactoTelefono && (
              <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                {estado.errores.contactoTelefono}
              </p>
            )}
          </div>
        </div>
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
            Acepto los términos y condiciones de la red de beneficios comerciales y la{' '}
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
      <div className="pt-4">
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
              <span>Enviando adhesión…</span>
            </>
          ) : (
            <span>Solicitar Adhesión de Comercio</span>
          )}
        </button>
      </div>
    </form>
  );
}
