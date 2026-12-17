import type { Metadata } from 'next';
import Image from 'next/image';
import { redirect } from 'next/navigation';

import { cerrarSesion } from '@/app/(publico)/ingresar/actions';
import { verificarNivelAal2 } from '@/lib/auth/mfa';
import {
  obtenerZonaDefaultPorRoles,
  requiereMfaPorRoles,
  RUTA_CAMBIAR_CLAVE,
  RUTA_LOGIN,
} from '@/lib/config';
import { crearClienteServidor } from '@/lib/supabase/server';

import { MfaForm } from './MfaForm';

export const metadata: Metadata = {
  title: 'Verificación en dos pasos — Mutual 1° de Noviembre',
};

export default async function MfaPage() {
  const supabase = await crearClienteServidor();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(RUTA_LOGIN);
  }

  if (user.app_metadata?.debe_cambiar_clave === true) {
    redirect(RUTA_CAMBIAR_CLAVE);
  }

  const roles = (user.app_metadata?.roles as string[] | undefined) ?? [];
  const destino = obtenerZonaDefaultPorRoles(roles);
  if (!requiereMfaPorRoles(roles)) {
    redirect(destino);
  }

  const { aal2 } = await verificarNivelAal2();
  if (aal2) {
    redirect(destino);
  }

  const { data: factorsData } = await supabase.auth.mfa.listFactors();
  const factorVerificado = factorsData?.totp.find((f) => f.status === 'verified');

  let factorId = factorVerificado?.id ?? '';
  let esEnrolamiento = false;
  let qrCode: string | undefined;
  let secret: string | undefined;

  if (!factorVerificado) {
    esEnrolamiento = true;
    for (const factor of factorsData?.all ?? []) {
      if (factor.factor_type === 'totp' && factor.status === 'unverified') {
        await supabase.auth.mfa.unenroll({ factorId: factor.id });
      }
    }

    const { data: enrolled, error: enrollError } = await supabase.auth.mfa.enroll({
      factorType: 'totp',
      friendlyName: 'Mutual 1° de Noviembre',
    });

    if (enrollError || !enrolled) {
      throw new Error(
        `No pudimos iniciar la configuración MFA: ${enrollError?.message ?? 'Error desconocido.'}`,
      );
    }

    factorId = enrolled.id;
    qrCode = enrolled.totp.qr_code;
    secret = enrolled.totp.secret;
  }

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
            {esEnrolamiento ? 'Configurar verificación en dos pasos' : 'Verificación en dos pasos'}
          </h1>
          <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-400">
            {esEnrolamiento
              ? 'El acceso al panel administrativo requiere autenticación de doble factor (TOTP).'
              : 'Ingresá el código de 6 dígitos generado por tu aplicación autenticadora.'}
          </p>
        </div>

        <div className="rounded-3xl border border-neutral-200/80 bg-white p-6 shadow-xl sm:p-8 dark:border-white/10 dark:bg-neutral-900">
          <MfaForm
            factorId={factorId}
            esEnrolamiento={esEnrolamiento}
            qrCode={qrCode}
            secret={secret}
            destinoPostMfa={destino}
          />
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
