import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';

import {
  CONFIG_RATE_LIMIT_LOGIN,
  obtenerIpCliente,
  UMBRAL_CAPTCHA_LOGIN,
} from '@/lib/seguridad/rate-limit';
import { consultarRateLimitPersistente } from '@/lib/seguridad/rate-limit-persistente';
import { LoginForm } from './LoginForm';

export const metadata: Metadata = {
  title: 'Ingresar',
  description: 'Ingresá a tu cuenta de la Mutual Unidad 1° de Noviembre.',
};

export default async function IngresarPage({
  searchParams,
}: {
  searchParams: Promise<{ motivo?: string; error?: string }>;
}) {
  const { motivo, error } = await searchParams;
  const ip = await obtenerIpCliente();
  const [rlDni, rlEmail] = await Promise.all([
    consultarRateLimitPersistente(`login_dni:${ip}`, CONFIG_RATE_LIMIT_LOGIN),
    consultarRateLimitPersistente(`login_email:${ip}`, CONFIG_RATE_LIMIT_LOGIN),
  ]);

  const captchaInicialDni = rlDni.intentosActuales >= UMBRAL_CAPTCHA_LOGIN || !rlDni.permitido;
  const captchaInicialEmail =
    rlEmail.intentosActuales >= UMBRAL_CAPTCHA_LOGIN || !rlEmail.permitido;

  return (
    <main className="flex min-h-[calc(100vh-5rem)] items-center justify-center py-12 px-4 sm:px-6">
      <div className="w-full max-w-md space-y-8">
        {/* Logo / Brand */}
        <div className="text-center">
          <Link
            href="/"
            className="inline-block transition-transform hover:scale-105 active:scale-95"
          >
            <Image
              src="/imagenes/logo-mutual.png"
              alt="Escudo Asociación Mutual Unidad 1° de Noviembre"
              width={100}
              height={90}
              className="mx-auto mb-3 h-24 w-auto object-contain drop-shadow-md"
              priority
            />
          </Link>
          <h1 className="text-2xl font-bold tracking-tight text-neutral-900 dark:text-white">
            Mutual Unidad
          </h1>
          <p className="mt-1 text-lg font-bold text-brand-600 dark:text-accent-400">
            1° de Noviembre
          </p>
          <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-400">
            Ingresá con tu DNI o email según tu tipo de cuenta.
          </p>
        </div>

        {error === 'auth' && (
          <div
            role="alert"
            className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-900 dark:border-rose-900/50 dark:bg-rose-950/40 dark:text-rose-200"
          >
            El enlace venció, ya fue usado o no es válido. Pedí uno nuevo desde «Personal Mutual →
            ¿Olvidaste tu contraseña?».
          </div>
        )}

        {motivo === 'mfa_reiniciado' && (
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-900 dark:border-emerald-900/50 dark:bg-emerald-950/40 dark:text-emerald-200">
            Autenticador reiniciado con código de recuperación. Ingresá nuevamente para vincular un
            nuevo dispositivo.
          </div>
        )}

        {motivo === 'inactividad' && (
          <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/40 dark:text-amber-200">
            Tu sesión en el panel venció por inactividad. Ingresá nuevamente para continuar.
          </div>
        )}

        <LoginForm
          captchaInicialDni={captchaInicialDni}
          captchaInicialEmail={captchaInicialEmail}
        />

        {/* First-time access & application links */}
        <div className="rounded-2xl border border-neutral-200/80 bg-neutral-50/70 p-4 text-center text-xs text-neutral-600 space-y-2.5 dark:border-neutral-800 dark:bg-neutral-900/60 dark:text-neutral-400">
          <p className="font-medium text-neutral-800 dark:text-neutral-200">
            ¿Es tu primera vez?{' '}
            <Link
              href="/activar-acceso"
              className="font-bold text-brand-700 underline underline-offset-4 hover:text-brand-800 dark:text-accent-400 dark:hover:text-accent-300"
            >
              Creá tu acceso con tu DNI
            </Link>
          </p>
          <p>
            ¿Todavía no sos afiliado?{' '}
            <Link
              href="/afiliarse"
              className="font-semibold text-neutral-700 underline underline-offset-2 hover:text-neutral-900 dark:text-neutral-300 dark:hover:text-white"
            >
              Completá tu solicitud acá
            </Link>
          </p>
          <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
            ¿Tenés un comercio y querés sumarte?{' '}
            <Link
              href="/adherir-comercio"
              className="font-semibold text-neutral-700 underline underline-offset-2 hover:text-neutral-900 dark:text-neutral-300 dark:hover:text-white"
            >
              Adherir comercio
            </Link>
          </p>
        </div>

        <p className="text-center text-xs text-neutral-500 dark:text-neutral-400">
          Sesión protegida con cifrado de 256 bits
        </p>
      </div>
    </main>
  );
}
