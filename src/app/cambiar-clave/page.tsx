import type { Metadata } from 'next';
import Image from 'next/image';
import { redirect } from 'next/navigation';

import { cerrarSesion } from '@/app/(publico)/ingresar/actions';
import { RUTA_LOGIN } from '@/lib/config';
import { crearClienteServidor } from '@/lib/supabase/server';

import { CambiarClaveForm } from './CambiarClaveForm';

export const metadata: Metadata = {
  title: 'Cambiar contraseña — Mutual 1° de Noviembre',
};

export default async function CambiarClavePage() {
  const supabase = await crearClienteServidor();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(RUTA_LOGIN);
  }

  const esPrimerIngreso = user.app_metadata?.debe_cambiar_clave === true;

  return (
    <main className="flex min-h-screen items-center justify-center bg-neutral-50 px-4 py-12 dark:bg-neutral-950">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center">
          <Image
            src="/imagenes/logo-mutual.png"
            alt="Escudo Asociación Mutual Unidad 1° de Noviembre"
            width={88}
            height={80}
            className="mx-auto mb-3 h-20 w-auto object-contain"
            priority
          />
          <h1 className="text-2xl font-bold tracking-tight text-neutral-900 dark:text-white">
            {esPrimerIngreso ? 'Creá tu contraseña personal' : 'Cambiar contraseña'}
          </h1>
          <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-400">
            {esPrimerIngreso
              ? 'Por seguridad, antes de usar la plataforma debés reemplazar la clave temporal por una propia.'
              : 'Elegí una nueva contraseña de al menos 8 caracteres.'}
          </p>
        </div>

        <div className="rounded-3xl border border-neutral-200/80 bg-white p-6 shadow-xl sm:p-8 dark:border-white/10 dark:bg-neutral-900">
          <CambiarClaveForm />
        </div>

        <form action={cerrarSesion} className="text-center">
          <button
            type="submit"
            className="text-xs font-semibold text-neutral-500 underline underline-offset-4 hover:text-neutral-800 dark:text-neutral-400 dark:hover:text-neutral-200 cursor-pointer"
          >
            Cerrar sesión
          </button>
        </form>
      </div>
    </main>
  );
}
