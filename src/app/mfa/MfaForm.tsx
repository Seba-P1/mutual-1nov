'use client';

import Link from 'next/link';
import { useActionState, useState } from 'react';

import { RUTAS_ZONA } from '@/lib/config';
import { usarCodigoRecuperacionAction, verificarTotpAction, type EstadoMfa } from './actions';

interface MfaFormProps {
  factorId: string;
  esEnrolamiento: boolean;
  qrCode?: string | undefined;
  secret?: string | undefined;
  destinoPostMfa?: string | undefined;
}

const estadoInicial: EstadoMfa = {};

export function MfaForm({
  factorId,
  esEnrolamiento,
  qrCode,
  secret,
  destinoPostMfa = RUTAS_ZONA.panel,
}: MfaFormProps) {
  const [modoRecuperacion, setModoRecuperacion] = useState(false);
  const [copiado, setCopiado] = useState(false);

  const [estadoTotp, accionTotp, pendienteTotp] = useActionState(
    verificarTotpAction,
    estadoInicial,
  );
  const [estadoRecovery, accionRecovery, pendienteRecovery] = useActionState(
    usarCodigoRecuperacionAction,
    estadoInicial,
  );

  if (estadoTotp.codigosRecuperacion && estadoTotp.codigosRecuperacion.length > 0) {
    const textoCodigos = estadoTotp.codigosRecuperacion.join('\n');

    return (
      <div className="space-y-5">
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900 dark:border-emerald-900/50 dark:bg-emerald-950/40 dark:text-emerald-200">
          <p className="font-bold">Autenticador vinculado correctamente.</p>
          <p className="mt-1 text-xs leading-relaxed">
            Guardá estos 8 códigos de recuperación de un solo uso en un lugar seguro. No volverán a
            mostrarse y te permiten recuperar el acceso si perdés tu teléfono.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2 rounded-2xl border border-neutral-200 bg-neutral-50 p-4 font-mono text-sm font-bold tracking-wider text-neutral-900 dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-100">
          {estadoTotp.codigosRecuperacion.map((codigo) => (
            <div
              key={codigo}
              className="rounded-lg bg-white px-3 py-2 text-center shadow-xs dark:bg-neutral-900"
            >
              {codigo}
            </div>
          ))}
        </div>

        <div className="flex flex-col gap-2 sm:flex-row">
          <button
            type="button"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(textoCodigos);
                setCopiado(true);
              } catch {
                // Ignore clipboard errors on restricted contexts
              }
            }}
            className="inline-flex h-11 flex-1 items-center justify-center rounded-full border border-neutral-300 bg-white px-4 text-xs font-bold text-neutral-800 transition hover:bg-neutral-100 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-100 dark:hover:bg-neutral-700 cursor-pointer"
          >
            {copiado ? 'Códigos copiados' : 'Copiar códigos'}
          </button>
          <Link
            href={destinoPostMfa}
            className="inline-flex h-11 flex-1 items-center justify-center rounded-full bg-brand-700 px-4 text-xs font-bold text-white shadow-md transition hover:bg-brand-800 dark:bg-brand-600 dark:hover:bg-brand-700"
          >
            Ya los guardé — Continuar
          </Link>
        </div>
      </div>
    );
  }

  const errorActual = modoRecuperacion ? estadoRecovery.error : estadoTotp.error;

  return (
    <div className="space-y-5">
      {errorActual && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800 dark:border-rose-900/50 dark:bg-rose-950/40 dark:text-rose-300"
        >
          {errorActual}
        </div>
      )}

      {!modoRecuperacion ? (
        <form action={accionTotp} className="space-y-5">
          <input type="hidden" name="factorId" value={factorId} />
          <input type="hidden" name="esEnrolamiento" value={esEnrolamiento ? '1' : '0'} />

          {esEnrolamiento && qrCode && (
            <div className="space-y-3 rounded-2xl border border-neutral-200 bg-neutral-50 p-4 text-center dark:border-neutral-800 dark:bg-neutral-950">
              <p className="text-xs leading-relaxed text-neutral-700 dark:text-neutral-300">
                Escaneá este código QR con tu aplicación autenticadora (Google Authenticator, Authy,
                1Password o Microsoft Authenticator).
              </p>
              <div className="mx-auto inline-block rounded-2xl bg-white p-3 shadow-xs">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={qrCode}
                  alt="Código QR para configurar verificación en dos pasos"
                  width={180}
                  height={180}
                  className="h-44 w-44"
                />
              </div>
              {secret && (
                <div className="text-left">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-neutral-500 dark:text-neutral-400">
                    Clave manual (si no podés escanear)
                  </p>
                  <p className="mt-1 break-all rounded-lg bg-white px-3 py-2 font-mono text-xs font-semibold text-neutral-800 dark:bg-neutral-900 dark:text-neutral-200">
                    {secret}
                  </p>
                </div>
              )}
            </div>
          )}

          <div>
            <label
              htmlFor="mfa-code"
              className="mb-2 block text-xs font-semibold text-neutral-700 sm:text-sm dark:text-neutral-300"
            >
              Código de 6 dígitos
            </label>
            <input
              id="mfa-code"
              name="code"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              required
              pattern="[0-9]{6}"
              maxLength={6}
              placeholder="000000"
              className="h-12 w-full rounded-full border border-neutral-300 bg-white px-5 text-center font-mono text-lg font-bold tracking-[0.3em] text-neutral-900 placeholder:text-neutral-400 transition-all focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 focus:outline-none dark:border-neutral-700 dark:bg-neutral-800 dark:text-white"
            />
          </div>

          <button
            type="submit"
            disabled={pendienteTotp}
            className="inline-flex h-12 w-full items-center justify-center rounded-full bg-brand-700 text-sm font-bold text-white shadow-md transition-all hover:bg-brand-800 active:scale-[0.98] disabled:opacity-50 dark:bg-brand-600 dark:hover:bg-brand-700 cursor-pointer"
          >
            {pendienteTotp
              ? 'Verificando…'
              : esEnrolamiento
                ? 'Activar verificación en dos pasos'
                : 'Verificar e ingresar al panel'}
          </button>

          {!esEnrolamiento && (
            <div className="text-center">
              <button
                type="button"
                onClick={() => setModoRecuperacion(true)}
                className="text-xs font-semibold text-brand-700 underline underline-offset-4 hover:text-brand-800 dark:text-brand-400 cursor-pointer"
              >
                ¿Perdiste tu dispositivo? Usar código de recuperación
              </button>
            </div>
          )}
        </form>
      ) : (
        <form action={accionRecovery} className="space-y-5">
          <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-relaxed text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/40 dark:text-amber-200">
            Ingresá uno de tus códigos de recuperación de un solo uso. Se reiniciará tu dispositivo
            TOTP anterior y deberás vincular uno nuevo al volver a ingresar.
          </div>

          <div>
            <label
              htmlFor="codigo-recuperacion"
              className="mb-2 block text-xs font-semibold text-neutral-700 sm:text-sm dark:text-neutral-300"
            >
              Código de recuperación
            </label>
            <input
              id="codigo-recuperacion"
              name="codigoRecuperacion"
              type="text"
              required
              autoComplete="off"
              placeholder="XXXX-XXXX"
              className="h-12 w-full rounded-full border border-neutral-300 bg-white px-5 text-center font-mono text-base font-bold uppercase tracking-widest text-neutral-900 placeholder:text-neutral-400 transition-all focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 focus:outline-none dark:border-neutral-700 dark:bg-neutral-800 dark:text-white"
            />
          </div>

          <button
            type="submit"
            disabled={pendienteRecovery}
            className="inline-flex h-12 w-full items-center justify-center rounded-full bg-brand-700 text-sm font-bold text-white shadow-md transition-all hover:bg-brand-800 active:scale-[0.98] disabled:opacity-50 dark:bg-brand-600 dark:hover:bg-brand-700 cursor-pointer"
          >
            {pendienteRecovery ? 'Validando…' : 'Usar código de recuperación'}
          </button>

          <div className="text-center">
            <button
              type="button"
              onClick={() => setModoRecuperacion(false)}
              className="text-xs font-semibold text-neutral-600 underline underline-offset-4 hover:text-neutral-900 dark:text-neutral-400 cursor-pointer"
            >
              Volver al código de 6 dígitos
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
