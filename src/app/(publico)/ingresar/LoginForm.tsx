'use client';

import { useActionState, useState } from 'react';

import { TurnstileWidget } from '@/components/seguridad/TurnstileWidget';
import { loginConDni, loginConEmail, type EstadoLogin } from './actions';

type ModoLogin = 'dni' | 'empresa' | 'email';

const estadoInicial: EstadoLogin = {};

interface LoginFormProps {
  captchaInicialDni?: boolean;
  captchaInicialEmail?: boolean;
}

export function LoginForm({
  captchaInicialDni = false,
  captchaInicialEmail = false,
}: LoginFormProps) {
  const [modo, setModo] = useState<ModoLogin>('dni');
  const [resetDni, setResetDni] = useState(0);
  const [resetEmail, setResetEmail] = useState(0);

  const [estadoDni, accionDni, pendienteDni] = useActionState(
    async (prev: EstadoLogin, fd: FormData) => {
      const res = await loginConDni(prev, fd);
      setResetDni((n) => n + 1);
      return res;
    },
    { ...estadoInicial, requiereCaptcha: captchaInicialDni },
  );

  const [estadoEmail, accionEmail, pendienteEmail] = useActionState(
    async (prev: EstadoLogin, fd: FormData) => {
      const res = await loginConEmail(prev, fd);
      setResetEmail((n) => n + 1);
      return res;
    },
    { ...estadoInicial, requiereCaptcha: captchaInicialEmail },
  );

  const pendiente = pendienteDni || pendienteEmail;
  const error = modo === 'email' ? estadoEmail.error : estadoDni.error;
  const mostrarCaptchaDni = estadoDni.requiereCaptcha ?? captchaInicialDni;
  const mostrarCaptchaEmail = estadoEmail.requiereCaptcha ?? captchaInicialEmail;

  return (
    <div className="rounded-3xl border border-neutral-200/80 bg-white/95 p-6 sm:p-8 shadow-xl dark:border-white/10 dark:bg-neutral-900/95">
      {/* Mode tabs */}
      <div
        role="tablist"
        aria-label="Tipo de cuenta"
        className="mb-8 grid grid-cols-3 gap-1 rounded-2xl border border-neutral-200/60 bg-neutral-100 p-1.5 dark:border-white/5 dark:bg-neutral-800/80"
      >
        <button
          type="button"
          role="tab"
          aria-selected={modo === 'dni'}
          onClick={() => setModo('dni')}
          className={`rounded-xl px-2 py-2.5 text-[11px] sm:px-3 sm:text-xs leading-tight transition-all cursor-pointer ${
            modo === 'dni'
              ? 'bg-white font-bold text-neutral-900 shadow-sm dark:bg-neutral-700 dark:text-white'
              : 'font-medium text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white'
          }`}
        >
          Afiliado / Comercio
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={modo === 'empresa'}
          onClick={() => setModo('empresa')}
          className={`rounded-xl px-2 py-2.5 text-[11px] sm:px-3 sm:text-xs leading-tight transition-all cursor-pointer ${
            modo === 'empresa'
              ? 'bg-white font-bold text-neutral-900 shadow-sm dark:bg-neutral-700 dark:text-white'
              : 'font-medium text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white'
          }`}
        >
          Empresa
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={modo === 'email'}
          onClick={() => setModo('email')}
          className={`rounded-xl px-2 py-2.5 text-[11px] sm:px-3 sm:text-xs leading-tight transition-all cursor-pointer ${
            modo === 'email'
              ? 'bg-white font-bold text-neutral-900 shadow-sm dark:bg-neutral-700 dark:text-white'
              : 'font-medium text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white'
          }`}
        >
          Personal Mutual
        </button>
      </div>

      {/* Error message */}
      {error && (
        <div
          role="alert"
          className="mb-6 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800 dark:border-rose-900/50 dark:bg-rose-950/40 dark:text-rose-300"
        >
          {error}
        </div>
      )}

      {/* DNI login form (affiliates, merchants, and company HR contacts) */}
      {(modo === 'dni' || modo === 'empresa') && (
        <form action={accionDni} className="space-y-5">
          {modo === 'empresa' && (
            <p className="rounded-xl border border-neutral-200 bg-neutral-50 px-3.5 py-2.5 text-xs leading-5 text-neutral-600 dark:border-white/10 dark:bg-neutral-800/60 dark:text-neutral-300">
              Ingresá con el DNI y la clave asignada por la Mutual para gestionar liquidaciones y
              nómina de tu empresa.
            </p>
          )}
          <div>
            <label
              htmlFor="login-dni"
              className="mb-2 block text-xs sm:text-sm font-semibold text-neutral-700 dark:text-neutral-300"
            >
              {modo === 'empresa' ? 'DNI del responsable' : 'DNI'}
            </label>
            <input
              id="login-dni"
              name="dni"
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              autoComplete="username"
              required
              minLength={6}
              maxLength={9}
              placeholder="Ej: 12345678 (sin puntos)"
              className="h-12 w-full rounded-full border border-neutral-300 bg-white px-5 text-sm text-neutral-900 placeholder:text-neutral-400 transition-all focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 focus:outline-none dark:border-neutral-700 dark:bg-neutral-800 dark:text-white dark:placeholder:text-neutral-500"
            />
          </div>
          <div>
            <label
              htmlFor="login-dni-password"
              className="mb-2 block text-xs sm:text-sm font-semibold text-neutral-700 dark:text-neutral-300"
            >
              Contraseña
            </label>
            <input
              id="login-dni-password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              minLength={6}
              placeholder="••••••••"
              className="h-12 w-full rounded-full border border-neutral-300 bg-white px-5 text-sm text-neutral-900 placeholder:text-neutral-400 transition-all focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 focus:outline-none dark:border-neutral-700 dark:bg-neutral-800 dark:text-white dark:placeholder:text-neutral-500"
            />
          </div>
          {mostrarCaptchaDni && <TurnstileWidget resetKey={resetDni} />}
          <button
            type="submit"
            disabled={pendiente}
            className="inline-flex h-12 w-full items-center justify-center rounded-full bg-brand-700 text-sm font-bold text-white shadow-md transition-all hover:bg-brand-800 active:scale-[0.98] disabled:opacity-50 dark:bg-brand-600 dark:hover:bg-brand-700 cursor-pointer"
          >
            {pendienteDni
              ? 'Ingresando…'
              : modo === 'empresa'
                ? 'Ingresar como empresa'
                : 'Ingresar'}
          </button>
        </form>
      )}

      {/* Email login form (staff) */}
      {modo === 'email' && (
        <form action={accionEmail} className="space-y-5">
          <div>
            <label
              htmlFor="login-email"
              className="mb-2 block text-xs sm:text-sm font-semibold text-neutral-700 dark:text-neutral-300"
            >
              Correo Institucional
            </label>
            <input
              id="login-email"
              name="email"
              type="email"
              autoComplete="username"
              required
              placeholder="tu-usuario@mutual.org"
              className="h-12 w-full rounded-full border border-neutral-300 bg-white px-5 text-sm text-neutral-900 placeholder:text-neutral-400 transition-all focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 focus:outline-none dark:border-neutral-700 dark:bg-neutral-800 dark:text-white dark:placeholder:text-neutral-500"
            />
          </div>
          <div>
            <label
              htmlFor="login-email-password"
              className="mb-2 block text-xs sm:text-sm font-semibold text-neutral-700 dark:text-neutral-300"
            >
              Contraseña
            </label>
            <input
              id="login-email-password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              minLength={6}
              placeholder="••••••••"
              className="h-12 w-full rounded-full border border-neutral-300 bg-white px-5 text-sm text-neutral-900 placeholder:text-neutral-400 transition-all focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 focus:outline-none dark:border-neutral-700 dark:bg-neutral-800 dark:text-white dark:placeholder:text-neutral-500"
            />
          </div>
          {mostrarCaptchaEmail && <TurnstileWidget resetKey={resetEmail} />}
          <button
            type="submit"
            disabled={pendiente}
            className="inline-flex h-12 w-full items-center justify-center rounded-full bg-brand-700 text-sm font-bold text-white shadow-md transition-all hover:bg-brand-800 active:scale-[0.98] disabled:opacity-50 dark:bg-brand-600 dark:hover:bg-brand-700 cursor-pointer"
          >
            {pendienteEmail ? 'Ingresando…' : 'Ingresar'}
          </button>
        </form>
      )}
    </div>
  );
}
