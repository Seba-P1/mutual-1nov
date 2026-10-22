import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Institucional — Nuestra Organización',
  description:
    'Conocé la historia, misión y valores de la Asociación Mutual Unidad 1° de Noviembre en Bahía Blanca.',
};

export default function InstitucionalPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-neutral-50 via-white to-neutral-50/50 py-12 dark:from-neutral-950 dark:via-neutral-900 dark:to-neutral-950">
      <div className="container-page max-w-4xl space-y-10">
        {/* Breadcrumb */}
        <div>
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

        {/* Hero Section with Official Emblem */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-6 sm:gap-8">
          <Image
            src="/imagenes/logo-mutual.png"
            alt="Emblema de la Asociación Mutual Unidad 1° de Noviembre"
            width={120}
            height={108}
            className="h-28 w-auto object-contain shrink-0 drop-shadow-md"
            priority
          />
          <div className="space-y-3">
            <span className="inline-flex items-center gap-2 rounded-full border border-brand-200/60 bg-brand-50/70 px-3 py-1 text-xs font-semibold text-brand-700 backdrop-blur-sm dark:border-brand-800/40 dark:bg-brand-950/40 dark:text-brand-300">
              Solidaridad & Apoyo Mutuo
            </span>
            <h1 className="text-3xl font-bold tracking-tight text-neutral-900 sm:text-4xl lg:text-5xl dark:text-white">
              Asociación Mutual Unidad 1° de Noviembre
            </h1>
            <p className="text-base leading-relaxed text-neutral-600 sm:text-lg dark:text-neutral-300">
              Nacimos con la convicción de que la unión y la cooperación solidaria son el camino más
              genuino para el bienestar y el progreso de los trabajadores y sus familias.
            </p>
          </div>
        </div>

        {/* Main Content Card */}
        <div className="overflow-hidden rounded-3xl border border-neutral-200/80 bg-white/80 p-8 shadow-sm backdrop-blur-xl sm:p-12 space-y-8 dark:border-white/10 dark:bg-white/[0.03]">
          <section className="space-y-3">
            <h2 className="text-xl font-bold text-neutral-900 dark:text-white">Nuestra Misión</h2>
            <p className="text-sm leading-relaxed text-neutral-600 dark:text-neutral-300">
              Brindar servicios de ayuda mutua, asistencia social y convenios comerciales
              estratégicos que mejoren de manera tangible el poder adquisitivo y la calidad de vida
              de nuestros afiliados, con transparencia, eficiencia y calidez humana.
            </p>
          </section>

          <section className="space-y-4 border-t border-neutral-100 pt-6 dark:border-white/5">
            <h2 className="text-xl font-bold text-neutral-900 dark:text-white">
              Valores que nos Guían
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-neutral-200/60 bg-neutral-50/60 p-4 dark:border-white/5 dark:bg-white/[0.02]">
                <h3 className="text-sm font-semibold text-brand-700 dark:text-brand-400">
                  Solidaridad
                </h3>
                <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
                  El esfuerzo colectivo para dar respuesta a las necesidades de cada integrante de
                  nuestra comunidad.
                </p>
              </div>

              <div className="rounded-2xl border border-neutral-200/60 bg-neutral-50/60 p-4 dark:border-white/5 dark:bg-white/[0.02]">
                <h3 className="text-sm font-semibold text-brand-700 dark:text-brand-400">
                  Transparencia
                </h3>
                <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
                  Rigor administrativo, auditoría constante y apego a las normas del INAES y el
                  mutualismo nacional.
                </p>
              </div>

              <div className="rounded-2xl border border-neutral-200/60 bg-neutral-50/60 p-4 dark:border-white/5 dark:bg-white/[0.02]">
                <h3 className="text-sm font-semibold text-brand-700 dark:text-brand-400">
                  Cercanía
                </h3>
                <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
                  Atención personalizada y directa, sin trámites burocráticos ni barreras
                  tecnológicas innecesarias.
                </p>
              </div>
            </div>
          </section>

          <section className="space-y-3 border-t border-neutral-100 pt-6 dark:border-white/5">
            <h2 className="text-xl font-bold text-neutral-900 dark:text-white">
              Marco Institucional
            </h2>
            <p className="text-sm leading-relaxed text-neutral-600 dark:text-neutral-300">
              La Mutual opera bajo la fiscalización del Instituto Nacional de Asociativismo y
              Economía Social (INAES). Todos nuestros servicios de proveeduría, convenios y
              beneficios comerciales se rigen por los principios de la Ley Nacional de Mutualidades
              N° 20.321.
            </p>
            <div className="pt-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-neutral-100 px-3 py-1 text-xs font-semibold text-neutral-700 dark:bg-white/10 dark:text-neutral-300">
                Matrícula INAES vigente
              </span>
            </div>
          </section>

          <div className="flex flex-col sm:flex-row gap-4 border-t border-neutral-100 pt-8 dark:border-white/5">
            <Link
              href="/afiliarse"
              className="inline-flex h-11 items-center justify-center rounded-xl bg-brand-700 px-6 text-sm font-semibold text-white shadow-sm transition-all hover:bg-brand-800 active:scale-[0.98] dark:bg-brand-600 dark:hover:bg-brand-700"
            >
              Quiero Afiliarme
            </Link>
            <Link
              href="/contacto"
              className="inline-flex h-11 items-center justify-center rounded-xl border border-neutral-200 bg-white/70 px-6 text-sm font-semibold text-neutral-700 shadow-sm backdrop-blur-md transition-all hover:bg-neutral-100 active:scale-[0.98] dark:border-white/10 dark:bg-white/5 dark:text-neutral-300 dark:hover:bg-white/10"
            >
              Contactar a la Sede
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
