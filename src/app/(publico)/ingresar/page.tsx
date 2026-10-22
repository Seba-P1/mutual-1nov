import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';

import { LoginForm } from './LoginForm';

export const metadata: Metadata = {
  title: 'Ingresar',
  description: 'Ingresá a tu cuenta de la Mutual Unidad 1° de Noviembre.',
};

export default function IngresarPage() {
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

        <LoginForm />

        {/* Member and merchant application links */}
        <div className="rounded-2xl border border-neutral-200/80 bg-neutral-50/70 p-4 text-center text-xs text-neutral-600 backdrop-blur-sm dark:border-neutral-800 dark:bg-neutral-900/60 dark:text-neutral-400">
          <p className="font-medium">
            ¿Todavía no sos afiliado?{' '}
            <Link
              href="/afiliarse"
              className="font-bold text-brand-700 underline underline-offset-4 hover:text-brand-800 dark:text-brand-400 dark:hover:text-brand-300"
            >
              Completá tu solicitud acá
            </Link>
          </p>
          <p className="mt-2 text-[11px] text-neutral-500 dark:text-neutral-400">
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
