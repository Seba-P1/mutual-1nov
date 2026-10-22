import type { Metadata } from 'next';
import Link from 'next/link';
import { FormularioAfiliacion } from './FormularioAfiliacion';

export const metadata: Metadata = {
  title: 'Quiero Afiliarme — Mutual Unidad 1° de Noviembre',
  description:
    'Solicitá tu afiliación a la Mutual Unidad 1° de Noviembre y accedé a la red de descuentos en comercios y beneficios sociales.',
};

export default function AfiliarsePage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-neutral-50 via-white to-neutral-50/50 py-12 dark:from-neutral-950 dark:via-neutral-900 dark:to-neutral-950">
      <div className="container-page max-w-5xl">
        {/* Navigation Breadcrumb */}
        <div className="mb-8">
          <Link
            href="/directorio"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-500 hover:text-brand-600 dark:text-neutral-400 dark:hover:text-brand-400"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 19l-7-7 7-7"
              />
            </svg>
            Volver al Directorio
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          {/* Left Column: Context & Benefits */}
          <div className="lg:col-span-5 space-y-8">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-brand-200/60 bg-brand-50/70 px-3 py-1 text-xs font-semibold text-brand-700 backdrop-blur-sm dark:border-brand-800/40 dark:bg-brand-950/40 dark:text-brand-300">
                <span className="h-1.5 w-1.5 rounded-full bg-brand-600 animate-pulse" />
                Nueva Afiliación
              </span>
              <h1 className="mt-3 text-3xl font-bold tracking-tight text-neutral-900 sm:text-4xl dark:text-white">
                Unite a la Mutual 1° de Noviembre
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
                Completá este formulario para iniciar tu solicitud de afiliación. Te brindamos
                beneficios directos, convenios comerciales y acompañamiento solidario.
              </p>
            </div>

            {/* Steps Guide */}
            <div className="space-y-4 rounded-2xl border border-neutral-200/80 bg-white/70 p-5 shadow-sm backdrop-blur-md dark:border-white/10 dark:bg-white/[0.02]">
              <h3 className="text-xs font-bold tracking-wider text-neutral-400 uppercase dark:text-neutral-500">
                ¿Cómo es el proceso?
              </h3>

              <div className="space-y-3.5">
                <div className="flex gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-100 text-xs font-bold text-brand-700 dark:bg-brand-900/60 dark:text-brand-300 font-tabular">
                    1
                  </span>
                  <div>
                    <h4 className="text-xs font-semibold text-neutral-900 dark:text-white">
                      Completás tus datos
                    </h4>
                    <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
                      Ingresás tu nombre, DNI y un teléfono con WhatsApp activo.
                    </p>
                  </div>
                </div>

                <div className="flex gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-100 text-xs font-bold text-brand-700 dark:bg-brand-900/60 dark:text-brand-300 font-tabular">
                    2
                  </span>
                  <div>
                    <h4 className="text-xs font-semibold text-neutral-900 dark:text-white">
                      Verificación en secretaría
                    </h4>
                    <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
                      Nos contactamos con vos por WhatsApp para confirmar tu identidad y empresa.
                    </p>
                  </div>
                </div>

                <div className="flex gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-100 text-xs font-bold text-brand-700 dark:bg-brand-900/60 dark:text-brand-300 font-tabular">
                    3
                  </span>
                  <div>
                    <h4 className="text-xs font-semibold text-neutral-900 dark:text-white">
                      Activación de tu credencial digital
                    </h4>
                    <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
                      Recibís tu acceso para mostrar tu credencial QR y acceder a todos los
                      descuentos.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Trust badge */}
            <div className="flex items-center gap-3 text-xs text-neutral-500 dark:text-neutral-400">
              <svg
                className="h-5 w-5 text-emerald-600 dark:text-emerald-400"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.8}
                  d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                />
              </svg>
              <span>Trámite seguro, sin intermediarios ni costos ocultos.</span>
            </div>
          </div>

          {/* Right Column: Form Card */}
          <div className="lg:col-span-7">
            <div className="rounded-3xl border border-neutral-200/80 bg-white/80 p-6 shadow-sm backdrop-blur-xl sm:p-8 dark:border-white/10 dark:bg-white/[0.03]">
              <h2 className="text-lg font-bold text-neutral-900 dark:text-white">
                Datos para la solicitud
              </h2>
              <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
                Los campos marcados con <span className="text-red-500">*</span> son obligatorios.
              </p>

              <div className="mt-6">
                <FormularioAfiliacion />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
