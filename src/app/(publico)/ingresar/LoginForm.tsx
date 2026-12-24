'use client';

import { useActionState, useState } from 'react';

import { TurnstileWidget } from '@/components/seguridad/TurnstileWidget';
import {
  loginConDni,
  loginConEmail,
  solicitarRecuperacionClave,
  type EstadoLogin,
  type EstadoRecuperacion,
} from './actions';

type ModoLogin = 'dni' | 'empresa' | 'email';

const estadoInicial: EstadoLogin = {};
const estadoRecuperacionInicial: EstadoRecuperacion = {};

interface LoginFormProps {
  captchaInicialDni?: boolean;
  captchaInicialEmail?: boolean;
}

export function LoginForm({
  captchaInicialDni = false,
  captchaInicialEmail = false,
}: LoginFormProps) {
  const [modo, setModo] = useState<ModoLogin>('dni');
  const [modoRecuperar, setModoRecuperar] = useState(false);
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

  const [estadoRecuperacion, accionRecuperacion, pendienteRecuperacion] = useActionState(
    solicitarRecuperacionClave,
    estadoRecuperacionInicial,
  );

  const pendiente = pendienteDni || pendienteEmail || pendienteRecuperacion;
  const error =
    modo === 'email'
      ? modoRecuperar
        ? estadoRecuperacion.error
        : estadoEmail.error
      : estadoDni.error;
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
          onClick={() => {
            setModo('email');
            setModoRecuperar(false);
          }}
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
          <p className="text-center text-xs text-neutral-500 dark:text-neutral-400">
            ¿Olvidaste tu clave? Solicitá un blanqueo en la oficina de la Mutual.
          </p>
          <p className="rounded-xl border border-neutral-200 bg-neutral-50 px-3 py-2 text-center text-[11px] leading-4 text-neutral-600 dark:border-white/10 dark:bg-neutral-800/50 dark:text-neutral-300">
            En el celular, podés guardar tu DNI y clave en el gestor de contraseñas para entrar con
            huella o Face ID.
          </p>
          <p className="rounded-xl border border-neutral-200 bg-neutral-50 px-3 py-2 text-center text-[11px] leading-4 text-neutral-600 dark:border-white/10 dark:bg-neutral-800/50 dark:text-neutral-300">
            En el celular, podés guardar tu DNI y clave en el gestor de contraseñas para entrar con
            huella o Face ID.
          </p>
        </form>
      )}

      {/* Email login form (staff) and inline password recovery */}
      {modo === 'email' && !modoRecuperar && (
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
          <div className="text-center">
            <button
              type="button"
              onClick={() => setModoRecuperar(true)}
              className="text-xs font-semibold text-neutral-600 underline underline-offset-4 transition-colors hover:text-neutral-900 dark:text-neutral-300 dark:hover:text-white cursor-pointer"
            >
              ¿Olvidaste tu contraseña?
            </button>
          </div>
        </form>
      )}

      {modo === 'email' && modoRecuperar && (
        <form action={accionRecuperacion} className="space-y-5">
          <div className="space-y-1 text-center">
            <h2 className="text-sm font-bold text-neutral-900 dark:text-white">
              Recuperar contraseña
            </h2>
            <p className="text-xs leading-5 text-neutral-500 dark:text-neutral-400">
              Ingresá tu correo de la comisión y te enviamos un enlace para crear una clave nueva.
            </p>
          </div>

          {estadoRecuperacion.ok && (
            <div
              role="status"
              className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium leading-5 text-emerald-900 dark:border-emerald-900/50 dark:bg-emerald-950/40 dark:text-emerald-200"
            >
              {estadoRecuperacion.ok}
            </div>
          )}

          <div>
            <label
              htmlFor="recuperar-email"
              className="mb-2 block text-xs sm:text-sm font-semibold text-neutral-700 dark:text-neutral-300"
            >
              Correo electrónico
            </label>
            <input
              id="recuperar-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              placeholder="tu-usuario@gmail.com"
              className="h-12 w-full rounded-full border border-neutral-300 bg-white px-5 text-sm text-neutral-900 placeholder:text-neutral-400 transition-all focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 focus:outline-none dark:border-neutral-700 dark:bg-neutral-800 dark:text-white dark:placeholder:text-neutral-500"
            />
          </div>

          <button
            type="submit"
            disabled={pendiente}
            className="inline-flex h-12 w-full items-center justify-center rounded-full bg-brand-700 text-sm font-bold text-white shadow-md transition-all hover:bg-brand-800 active:scale-[0.98] disabled:opacity-50 dark:bg-brand-600 dark:hover:bg-brand-700 cursor-pointer"
          >
            {pendienteRecuperacion ? 'Enviando…' : 'Enviar enlace de recuperación'}
          </button>

          <div className="text-center">
            <button
              type="button"
              onClick={() => setModoRecuperar(false)}
              className="text-xs font-semibold text-neutral-600 underline underline-offset-4 transition-colors hover:text-neutral-900 dark:text-neutral-300 dark:hover:text-white cursor-pointer"
            >
              Volver a ingresar
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
