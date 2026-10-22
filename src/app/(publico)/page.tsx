import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Mutual Unidad 1° de Noviembre — Red de Beneficios y Comercios en Bahía Blanca',
  description:
    'Más de 130 comercios adheridos en Bahía Blanca con descuentos exclusivos presentando tu credencial digital de afiliado. Hogar, salud, gastronomía, indumentaria y más.',
};

const RUBROS_DESTACADOS = [
  {
    nombre: 'Art. Hogar y Mueblerías',
    slug: 'art-hogar',
    comercios: '11 locales',
    descuento: 'Hasta 40% OFF',
    icono: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
      />
    ),
  },
  {
    nombre: 'Gastronomía y Salidas',
    slug: 'gastronomia',
    comercios: '16 locales',
    descuento: 'Hasta 20% OFF',
    icono: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
      />
    ),
  },
  {
    nombre: 'Automotor y Motos',
    slug: 'automotor-motos',
    comercios: '14 locales',
    descuento: 'Hasta 25% OFF',
    icono: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M8 7h8m-8 5h8m-4 5h4m-12 3h16a2 2 0 002-2V6a2 2 0 00-2-2H4a2 2 0 00-2 2v12a2 2 0 002 2z"
      />
    ),
  },
  {
    nombre: 'Indumentaria y Calzado',
    slug: 'indumentaria',
    comercios: '14 locales',
    descuento: 'Hasta 30% OFF',
    icono: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
      />
    ),
  },
  {
    nombre: 'Salud, Farmacias y Belleza',
    slug: 'salud-belleza',
    comercios: '13 locales',
    descuento: 'Hasta 25% OFF',
    icono: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
      />
    ),
  },
  {
    nombre: 'Ópticas y Profesionales',
    slug: 'opticas',
    comercios: '18 locales',
    descuento: 'Hasta 30% OFF',
    icono: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M15 12a3 3 0 11-6 0 3 3 0 016 0z M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
      />
    ),
  },
];

export default function LandingHomePage() {
  return (
    <div className="relative overflow-hidden">
      {/* Background radial glow */}
      <div className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 h-[500px] w-[800px] rounded-full bg-gradient-to-b from-brand-600/15 via-brand-500/5 to-transparent blur-3xl dark:from-brand-500/10" />

      {/* ================================================================= */}
      {/* 1. HERO SECTION */}
      {/* ================================================================= */}
      <section className="relative pt-12 pb-20 lg:pt-20 lg:pb-28">
        <div className="container-page text-center max-w-4xl space-y-6">
          {/* Eyebrow Badge */}
          <div className="inline-flex items-center gap-2.5 rounded-full border border-brand-200/80 bg-brand-50/80 px-4 py-1.5 text-xs font-bold text-brand-800 shadow-2xs backdrop-blur-md dark:border-brand-500/30 dark:bg-brand-950/60 dark:text-brand-300">
            <Image
              src="/imagenes/logo-mutual.png"
              alt="Logo Mutual"
              width={20}
              height={18}
              className="h-4 w-auto object-contain shrink-0"
            />
            <span>Red de Beneficios Exclusiva en Bahía Blanca</span>
          </div>

          {/* Main Headline */}
          <h1 className="text-4xl font-extrabold tracking-tight text-neutral-900 sm:text-5xl lg:text-6xl dark:text-white font-heading leading-[1.1]">
            Tu ahorro diario con la{' '}
            <span className="text-brand-600 dark:text-accent-400">Mutual 1° de Noviembre</span>
          </h1>

          {/* Subheading */}
          <p className="mx-auto max-w-2xl text-base leading-relaxed text-neutral-600 sm:text-lg dark:text-neutral-300">
            Más de{' '}
            <strong className="font-semibold text-neutral-900 dark:text-white">
              130 comercios adheridos
            </strong>{' '}
            en Bahía Blanca. Presentá tu credencial digital desde tu celular y disfrutá descuentos
            directos en el acto al pagar de contado.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-wrap items-center justify-center gap-3.5 pt-2">
            <Link
              href="/directorio"
              className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-brand-700 px-6 text-sm font-bold text-white shadow-md shadow-brand-900/20 transition-all hover:bg-brand-800 active:scale-[0.98] dark:bg-brand-600 dark:hover:bg-brand-700 cursor-pointer"
            >
              <span>Explorar Comercios</span>
              <svg
                className="h-4 w-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2.5}
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3" />
              </svg>
            </Link>

            <Link
              href="/afiliarse"
              className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-neutral-300/80 bg-white/80 px-6 text-sm font-bold text-neutral-800 shadow-2xs backdrop-blur-md transition-all hover:bg-neutral-50 hover:border-neutral-400 active:scale-[0.98] dark:border-white/10 dark:bg-white/5 dark:text-neutral-100 dark:hover:bg-white/10 cursor-pointer"
            >
              <span>Solicitar Afiliación</span>
            </Link>

            <Link
              href="/ingresar"
              className="inline-flex min-h-[46px] items-center justify-center gap-1.5 px-4 text-xs font-semibold text-neutral-600 hover:text-brand-700 dark:text-neutral-400 dark:hover:text-brand-300 transition-colors"
            >
              <span>Ingresar al Portal</span>
              <span>→</span>
            </Link>
          </div>

          {/* Stats Bar (Bento Metrics) */}
          <div className="pt-10">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4 rounded-3xl border border-neutral-200/80 bg-white/70 p-5 shadow-sm backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.02]">
              <div className="p-3 text-center">
                <span className="block text-2xl font-black text-brand-700 sm:text-3xl font-tabular dark:text-brand-400">
                  134
                </span>
                <span className="text-xs font-semibold text-neutral-500 uppercase tracking-wider dark:text-neutral-400">
                  Comercios Adheridos
                </span>
              </div>
              <div className="p-3 text-center border-l border-neutral-200/60 dark:border-white/10">
                <span className="block text-2xl font-black text-brand-700 sm:text-3xl font-tabular dark:text-brand-400">
                  18
                </span>
                <span className="text-xs font-semibold text-neutral-500 uppercase tracking-wider dark:text-neutral-400">
                  Rubros Comerciales
                </span>
              </div>
              <div className="p-3 text-center border-t sm:border-t-0 sm:border-l border-neutral-200/60 dark:border-white/10">
                <span className="block text-2xl font-black text-amber-600 sm:text-3xl font-tabular dark:text-amber-400">
                  40%
                </span>
                <span className="text-xs font-semibold text-neutral-500 uppercase tracking-wider dark:text-neutral-400">
                  Ahorro Máximo
                </span>
              </div>
              <div className="p-3 text-center border-t sm:border-t-0 sm:border-l border-neutral-200/60 dark:border-white/10">
                <span className="block text-2xl font-black text-emerald-600 sm:text-3xl font-tabular dark:text-emerald-400">
                  100%
                </span>
                <span className="text-xs font-semibold text-neutral-500 uppercase tracking-wider dark:text-neutral-400">
                  QR Dinámico Seguro
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* 2. CÓMO FUNCIONA */}
      {/* ================================================================= */}
      <section className="border-t border-neutral-200/80 bg-neutral-100/50 py-16 dark:border-white/10 dark:bg-neutral-900/40">
        <div className="container-page max-w-5xl space-y-10">
          <div className="text-center space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-brand-700 dark:text-brand-400">
              Paso a Paso
            </span>
            <h2 className="text-2xl font-extrabold tracking-tight text-neutral-900 sm:text-3xl dark:text-white font-heading">
              ¿Cómo acceder a los beneficios?
            </h2>
            <p className="text-xs text-neutral-600 sm:text-sm dark:text-neutral-400 max-w-xl mx-auto">
              El proceso es 100% digital, seguro y pensado para que no dependas de carnets plásticos
              ni trámites presenciales.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {/* Step 1 */}
            <div className="rounded-2xl border border-neutral-200/80 bg-white/80 p-6 shadow-sm backdrop-blur-md dark:border-white/10 dark:bg-white/[0.03] space-y-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-700 dark:bg-brand-950/60 dark:text-brand-300 font-extrabold text-sm font-tabular">
                01
              </div>
              <h3 className="text-base font-bold text-neutral-900 dark:text-white font-heading">
                Solicitá tu Afiliación
              </h3>
              <p className="text-xs leading-relaxed text-neutral-600 dark:text-neutral-400">
                Completá el formulario online con tu DNI y datos de contacto. La secretaría de la
                Mutual valida tu solicitud y te da de alta.
              </p>
            </div>

            {/* Step 2 */}
            <div className="rounded-2xl border border-neutral-200/80 bg-white/80 p-6 shadow-sm backdrop-blur-md dark:border-white/10 dark:bg-white/[0.03] space-y-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent-50 text-accent-700 dark:bg-accent-950/60 dark:text-accent-300 font-extrabold text-sm font-tabular">
                02
              </div>
              <h3 className="text-base font-bold text-neutral-900 dark:text-white font-heading">
                Abrí tu Credencial Digital
              </h3>
              <p className="text-xs leading-relaxed text-neutral-600 dark:text-neutral-400">
                Ingresás desde cualquier navegador en tu celular con tu DNI. Tu código QR dinámico
                se auto-renueva cada 2 minutos para máxima seguridad.
              </p>
            </div>

            {/* Step 3 */}
            <div className="rounded-2xl border border-neutral-200/80 bg-white/80 p-6 shadow-sm backdrop-blur-md dark:border-white/10 dark:bg-white/[0.03] space-y-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 font-extrabold text-sm font-tabular">
                03
              </div>
              <h3 className="text-base font-bold text-neutral-900 dark:text-white font-heading">
                Ahorrá en el Acto
              </h3>
              <p className="text-xs leading-relaxed text-neutral-600 dark:text-neutral-400">
                Mostrá la pantalla al comerciante en el punto de venta. El comercio escanea tu QR o
                verifica tu identidad y aplica el descuento en caja.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* 3. RUBROS DESTACADOS */}
      {/* ================================================================= */}
      <section className="py-16 lg:py-20">
        <div className="container-page max-w-5xl space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-brand-700 dark:text-brand-400">
                Categorías Populares
              </span>
              <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-neutral-900 sm:text-3xl dark:text-white font-heading">
                Comercios por Rubro
              </h2>
            </div>
            <Link
              href="/directorio"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-700 hover:text-brand-800 dark:text-brand-400 dark:hover:text-brand-300"
            >
              <span>Ver los 18 rubros</span>
              <span>→</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {RUBROS_DESTACADOS.map((rubro) => (
              <Link
                key={rubro.slug}
                href={`/directorio?rubro=${rubro.slug}`}
                className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-neutral-200/80 bg-white/80 p-5 shadow-2xs backdrop-blur-md transition-all hover:-translate-y-1 hover:border-brand-300 hover:shadow-lg dark:border-white/10 dark:bg-white/[0.03] dark:hover:border-brand-500/40"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-700 transition-colors group-hover:bg-brand-600 group-hover:text-white dark:bg-brand-950/60 dark:text-brand-300">
                      <svg
                        className="h-5 w-5"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={1.8}
                      >
                        {rubro.icono}
                      </svg>
                    </div>
                    <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-bold text-amber-800 dark:bg-amber-950/50 dark:text-amber-300 font-tabular">
                      {rubro.descuento}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-base font-bold text-neutral-900 transition-colors group-hover:text-brand-700 dark:text-white dark:group-hover:text-brand-300 font-heading">
                      {rubro.nombre}
                    </h3>
                    <p className="text-xs text-neutral-500 dark:text-neutral-400 font-tabular">
                      {rubro.comercios}
                    </p>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-neutral-100 flex items-center justify-between text-xs font-semibold text-neutral-600 group-hover:text-brand-700 dark:border-white/5 dark:text-neutral-400 dark:group-hover:text-brand-300">
                  <span>Explorar locales</span>
                  <span className="transition-transform duration-200 group-hover:translate-x-1">
                    →
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* 4. COMERCIOS CTA BANNER */}
      {/* ================================================================= */}
      <section className="container-page max-w-5xl pb-20">
        <div className="relative overflow-hidden rounded-3xl border border-brand-200/80 bg-gradient-to-br from-brand-900 via-brand-950 to-neutral-950 p-8 sm:p-12 text-white shadow-xl dark:border-white/10">
          <div className="relative z-10 max-w-2xl space-y-4">
            <span className="inline-flex items-center rounded-full bg-brand-500/20 px-3 py-1 text-xs font-bold text-brand-300 ring-1 ring-brand-400/30">
              Para Comercios y Emprendedores
            </span>
            <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl lg:text-4xl font-heading">
              ¿Tenés un comercio en Bahía Blanca? Sumate a nuestra red
            </h2>
            <p className="text-xs leading-relaxed text-neutral-300 sm:text-sm">
              Conectá tu negocio con cientos de afiliados de la mutual que buscan comprar de contado
              y con beneficios en locales de la ciudad. Sin comisiones ocultas ni costos de
              mantenimiento.
            </p>
            <div className="pt-2">
              <Link
                href="/adherir-comercio"
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-accent-500 px-6 text-xs font-bold text-neutral-950 shadow-md transition-all hover:bg-accent-400 active:scale-[0.98] cursor-pointer"
              >
                <span>Solicitar Adhesión de Comercio</span>
                <span>→</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
