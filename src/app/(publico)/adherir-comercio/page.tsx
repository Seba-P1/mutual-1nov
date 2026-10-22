import type { Metadata } from 'next';
import Link from 'next/link';
import { consultarRubros } from '@/lib/queries/directorio';
import { FormularioComercio } from './FormularioComercio';

export const metadata: Metadata = {
  title: 'Adherir mi Comercio — Red de Beneficios Mutual',
  description:
    'Sumá tu comercio a la red de beneficios de la Mutual Unidad 1° de Noviembre y llegá a cientos de afiliados en Bahía Blanca y la región.',
};

export default async function AdherirComercioPage() {
  const rubros = await consultarRubros();

  const rubrosMapeados = rubros.map((r) => ({
    id: r.id,
    nombre: r.nombre,
    slug: r.slug,
  }));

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
          {/* Left Column: Commercial Proposition */}
          <div className="lg:col-span-5 space-y-8">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-brand-200/60 bg-brand-50/70 px-3 py-1 text-xs font-semibold text-brand-700 backdrop-blur-sm dark:border-brand-800/40 dark:bg-brand-950/40 dark:text-brand-300">
                <span className="h-1.5 w-1.5 rounded-full bg-brand-600 animate-pulse" />
                Red de Comercios
              </span>
              <h1 className="mt-3 text-3xl font-bold tracking-tight text-neutral-900 sm:text-4xl dark:text-white">
                Adherí tu Comercio a la Mutual
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
                Conectá tu negocio con nuestra comunidad de afiliados. Publicamos tu local en
                nuestro directorio oficial e impulsamos las compras mediante la credencial digital.
              </p>
            </div>

            {/* Commercial Highlights */}
            <div className="space-y-4 rounded-2xl border border-neutral-200/80 bg-white/70 p-5 shadow-sm backdrop-blur-md dark:border-white/10 dark:bg-white/[0.02]">
              <h3 className="text-xs font-bold tracking-wider text-neutral-400 uppercase dark:text-neutral-500">
                Beneficios para tu comercio
              </h3>

              <div className="space-y-3.5 text-xs">
                <div className="flex items-start gap-3">
                  <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400">
                    <svg
                      className="h-3.5 w-3.5"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={2.5}
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <div>
                    <h4 className="font-semibold text-neutral-900 dark:text-white">
                      Mayor afluencia de clientes
                    </h4>
                    <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
                      Nuestros afiliados buscan comercios con convenio antes de concretar sus
                      compras cotidianas.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400">
                    <svg
                      className="h-3.5 w-3.5"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={2.5}
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <div>
                    <h4 className="font-semibold text-neutral-900 dark:text-white">
                      Presencia en el Directorio Digital
                    </h4>
                    <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
                      Ficha propia con fotos, horarios, sucursales y geolocalización en Google Maps.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400">
                    <svg
                      className="h-3.5 w-3.5"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={2.5}
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <div>
                    <h4 className="font-semibold text-neutral-900 dark:text-white">
                      Validación instantánea
                    </h4>
                    <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
                      Tu personal escanea la credencial QR del afiliado desde cualquier celular sin
                      aplicaciones pesadas.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Trust badge */}
            <div className="flex items-center gap-3 text-xs text-neutral-500 dark:text-neutral-400">
              <svg
                className="h-5 w-5 text-brand-600 dark:text-brand-400"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.8}
                  d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                />
              </svg>
              <span>El comercio se publica en el directorio una vez aprobado por secretaría.</span>
            </div>
          </div>

          {/* Right Column: Form Card */}
          <div className="lg:col-span-7">
            <div className="rounded-3xl border border-neutral-200/80 bg-white/80 p-6 shadow-sm backdrop-blur-xl sm:p-8 dark:border-white/10 dark:bg-white/[0.03]">
              <h2 className="text-lg font-bold text-neutral-900 dark:text-white">
                Solicitud de Adhesión Comercial
              </h2>
              <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
                Completá los datos principales para que nuestro equipo se ponga en contacto con vos.
              </p>

              <div className="mt-6">
                <FormularioComercio rubros={rubrosMapeados} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
