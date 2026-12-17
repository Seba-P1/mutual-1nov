import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';

import { ComercioCard } from '@/app/(publico)/directorio/ComercioCard';
import { consultarResumenPortada } from '@/lib/queries/directorio';

export const revalidate = 300;

export const metadata: Metadata = {
  title: 'Mutual Unidad 1° de Noviembre — Descuentos y Comercios en Bahía Blanca',
  description:
    'Mostrá tu credencial digital y pagá con descuento en los comercios adheridos de Bahía Blanca.',
};

const PREGUNTAS_FRECUENTES = [
  {
    pregunta: '¿Qué es la Mutual Unidad 1° de Noviembre?',
    respuesta:
      'Es una asociación mutual de Bahía Blanca que brinda servicios sociales y una red de beneficios comerciales para trabajadores y familias afiliadas.',
  },
  {
    pregunta: '¿Quién puede afiliarse?',
    respuesta:
      'Pueden solicitar la afiliación trabajadores de empresas adheridas o socios individuales, completando el formulario online con su DNI y datos de contacto.',
  },
  {
    pregunta: '¿Cómo se usa la credencial digital en los comercios?',
    respuesta:
      'Ingresás con tu DNI desde el navegador del celular, abrís «Mi Credencial QR» y se la mostrás al comercio. El código rota cada 2 minutos por seguridad.',
  },
  {
    pregunta: '¿Qué pasa si el comercio o mi celular no tienen conexión?',
    respuesta:
      'Por seguridad la credencial no muestra códigos QR sin renovar. Si no hay conexión en el teléfono, el vendedor del comercio puede identificarte con tu número de DNI.',
  },
  {
    pregunta: '¿A quién consultar ante dudas sobre mi estado o beneficios?',
    respuesta:
      'Podés acercarte a General Paz 319, Bahía Blanca (lunes a viernes de 9:00 a 17:00) o comunicarte a través de la sección Contacto.',
  },
];

function iconoPorRubro(slug: string): string {
  if (slug.includes('hogar') || slug.includes('mueble')) {
    return 'M3 10l9-7 9 7v10a1 1 0 01-1 1h-5v-6H9v6H4a1 1 0 01-1-1V10z';
  }
  if (slug.includes('auto') || slug.includes('moto')) {
    return 'M5 13l1.5-4.5A2 2 0 018.4 7h7.2a2 2 0 011.9 1.5L19 13m-14 0v4a1 1 0 001 1h1m12-5v4a1 1 0 01-1 1h-1M5 13h14';
  }
  if (slug.includes('salud') || slug.includes('optica') || slug.includes('farmacia')) {
    return 'M4.318 6.318a4.5 4.5 0 016.364 0L12 7.636l1.318-1.318a4.5 4.5 0 116.364 6.364L12 20.364l-7.682-7.682a4.5 4.5 0 010-6.364z';
  }
  if (slug.includes('gastro')) {
    return 'M3 3h18M5 7h14l-1.5 11a2 2 0 01-2 1.7H8.5a2 2 0 01-2-1.7L5 7z';
  }
  if (slug.includes('educ') || slug.includes('librer')) {
    return 'M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253';
  }
  if (slug.includes('indument') || slug.includes('deport')) {
    return 'M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z';
  }
  return 'M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5';
}

export default async function LandingHomePage() {
  const resumen = await consultarResumenPortada();

  return (
    <div>
      {/* 1. PORTADA / HERO */}
      <section className="border-b border-neutral-200 bg-white py-12 lg:py-20 dark:border-white/10 dark:bg-brand-950">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
          <div className="mx-auto max-w-3xl text-center space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-brand-50 px-3.5 py-1.5 text-xs font-semibold text-brand-800 dark:border-brand-700 dark:bg-brand-900 dark:text-brand-200">
              <Image
                src="/imagenes/logo-mutual.png"
                alt="Logo Mutual 1° de Noviembre"
                width={18}
                height={18}
                className="h-4 w-4 object-contain"
              />
              <span>Bahía Blanca · Red de Beneficios</span>
            </div>

            <h1 className="text-[32px] font-bold tracking-tight text-neutral-900 sm:text-4xl lg:text-[52px] leading-[1.1] dark:text-white">
              Descuentos y beneficios en los comercios de Bahía Blanca
            </h1>

            <p className="mx-auto max-w-2xl text-base leading-6 text-neutral-600 sm:text-[18px] sm:leading-[28px] dark:text-neutral-300">
              Mostrá tu credencial digital y pagá con descuento en los comercios adheridos.
              {resumen.totalComercios > 0
                ? ` Hoy contás con ${resumen.totalComercios} locales activos en ${resumen.totalRubros} rubros.`
                : ''}
            </p>

            {/* Buscador directo al directorio */}
            <form
              action="/directorio"
              method="GET"
              className="mx-auto flex max-w-xl flex-col gap-2.5 sm:flex-row"
            >
              <label htmlFor="busqueda-portada" className="sr-only">
                Buscar comercios o rubros
              </label>
              <input
                id="busqueda-portada"
                type="search"
                name="busqueda"
                placeholder="Buscar comercio, óptica, indumentaria, hogar…"
                className="h-12 flex-1 rounded-xl border border-neutral-300 bg-white px-4 text-base text-neutral-900 placeholder:text-neutral-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 focus:outline-none dark:border-white/15 dark:bg-brand-900 dark:text-white dark:placeholder:text-neutral-400"
              />
              <button
                type="submit"
                className="inline-flex h-12 shrink-0 items-center justify-center rounded-xl bg-brand-700 px-6 text-base font-semibold text-white transition-colors duration-150 hover:bg-brand-800 dark:bg-brand-600 dark:hover:bg-brand-700 cursor-pointer"
              >
                Buscar
              </button>
            </form>

            {/* Dos botones principales */}
            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <Link
                href="/directorio"
                className="inline-flex h-12 items-center justify-center rounded-xl bg-brand-700 px-6 text-base font-semibold text-white transition-colors duration-150 hover:bg-brand-800 dark:bg-brand-600 dark:hover:bg-brand-700"
              >
                Ver comercios
              </Link>
              <Link
                href="/afiliarse"
                className="inline-flex h-12 items-center justify-center rounded-xl border border-neutral-300 bg-white px-6 text-base font-semibold text-neutral-800 transition-colors duration-150 hover:border-brand-500 dark:border-white/20 dark:bg-brand-900 dark:text-white"
              >
                Quiero afiliarme
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 2. TODOS LOS RUBROS CON ÍCONO Y CANTIDAD */}
      {resumen.rubros.length > 0 && (
        <section className="py-14 lg:py-16">
          <div className="mx-auto max-w-[1200px] px-4 sm:px-6 space-y-8">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
              <div>
                <h2 className="text-2xl font-bold tracking-tight text-neutral-900 sm:text-3xl dark:text-white">
                  Rubros disponibles
                </h2>
                <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
                  Explorá los {resumen.totalRubros} rubros activos con descuento con credencial.
                </p>
              </div>
              <Link
                href="/directorio"
                className="text-sm font-semibold text-brand-700 underline underline-offset-4 hover:text-brand-800 dark:text-brand-400"
              >
                Ver directorio completo
              </Link>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
              {resumen.rubros.map((rubro) => (
                <Link
                  key={rubro.slug}
                  href={`/directorio?rubro=${rubro.slug}`}
                  className="group flex flex-col justify-between rounded-2xl border border-neutral-200 bg-white p-4 transition-colors duration-150 hover:border-brand-500 dark:border-white/12 dark:bg-brand-900 dark:hover:border-brand-400"
                >
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-50 text-brand-700 dark:bg-brand-800 dark:text-brand-200">
                    <svg
                      className="h-5 w-5"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={1.8}
                      aria-hidden="true"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d={iconoPorRubro(rubro.slug)}
                      />
                    </svg>
                  </div>
                  <div className="mt-3">
                    <h3 className="text-sm font-semibold text-neutral-900 group-hover:text-brand-700 dark:text-white dark:group-hover:text-accent-300">
                      {rubro.nombre}
                    </h3>
                    <p className="mt-0.5 text-xs text-neutral-600 font-tabular dark:text-neutral-400">
                      {rubro.cantidadComercios}{' '}
                      {rubro.cantidadComercios === 1 ? 'comercio' : 'comercios'}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 3. CÓMO FUNCIONA (3 PASOS) */}
      <section className="border-y border-neutral-200 bg-neutral-100 py-14 dark:border-white/10 dark:bg-brand-900">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 space-y-8">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-bold tracking-tight text-neutral-900 sm:text-3xl dark:text-white">
              Cómo funciona
            </h2>
            <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-300">
              En tres pasos simples ya usás tu credencial digital desde el celular.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            <div className="rounded-2xl border border-neutral-200 bg-white p-6 space-y-2.5 dark:border-white/12 dark:bg-brand-950">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-brand-700 text-sm font-bold text-white font-tabular">
                1
              </span>
              <h3 className="text-[18px] font-semibold text-neutral-900 dark:text-white">
                Te afiliás
              </h3>
              <p className="text-sm leading-5 text-neutral-600 dark:text-neutral-300">
                Completás la solicitud en línea con tu DNI y el personal de secretaría habilita tu
                cuenta.
              </p>
            </div>

            <div className="rounded-2xl border border-neutral-200 bg-white p-6 space-y-2.5 dark:border-white/12 dark:bg-brand-950">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-brand-700 text-sm font-bold text-white font-tabular">
                2
              </span>
              <h3 className="text-[18px] font-semibold text-neutral-900 dark:text-white">
                Mostrás tu credencial con QR
              </h3>
              <p className="text-sm leading-5 text-neutral-600 dark:text-neutral-300">
                Abrís tu credencial digital desde el celular. El código QR cambia cada 2 minutos por
                seguridad.
              </p>
            </div>

            <div className="rounded-2xl border border-neutral-200 bg-white p-6 space-y-2.5 dark:border-white/12 dark:bg-brand-950">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-brand-700 text-sm font-bold text-white font-tabular">
                3
              </span>
              <h3 className="text-[18px] font-semibold text-neutral-900 dark:text-white">
                Pagás con descuento
              </h3>
              <p className="text-sm leading-5 text-neutral-600 dark:text-neutral-300">
                El comercio verifica tu credencial y aplica el descuento de contado acordado en
                mostrador.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. COMERCIOS DESTACADOS (6 TARJETAS CON SEMILLA DIARIA) */}
      {resumen.destacados.length > 0 && (
        <section className="py-14 lg:py-16">
          <div className="mx-auto max-w-[1200px] px-4 sm:px-6 space-y-8">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
              <div>
                <h2 className="text-2xl font-bold tracking-tight text-neutral-900 sm:text-3xl dark:text-white">
                  Comercios destacados
                </h2>
                <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
                  Una selección de locales adheridos que renueva cada día.
                </p>
              </div>
              <Link
                href="/directorio"
                className="text-sm font-semibold text-brand-700 underline underline-offset-4 hover:text-brand-800 dark:text-brand-400"
              >
                Ver los {resumen.totalComercios} comercios
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {resumen.destacados.map((comercio, idx) => (
                <ComercioCard key={comercio.id} comercio={comercio} priority={idx < 3} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 5. PARA COMERCIOS */}
      <section className="mx-auto max-w-[1200px] px-4 pb-14 sm:px-6">
        <div className="rounded-3xl border border-brand-800 bg-brand-900 p-8 sm:p-10 text-white">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
            <div className="max-w-2xl space-y-2">
              <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
                Sumá tu comercio a la red
              </h2>
              <p className="text-sm leading-6 text-brand-100">
                Publicá tu negocio en el directorio oficial de Bahía Blanca y recibí afiliados con
                credencial digital verificable.
              </p>
            </div>
            <Link
              href="/adherir-comercio"
              className="inline-flex h-12 shrink-0 items-center justify-center rounded-xl bg-accent-400 px-6 text-base font-semibold text-neutral-950 transition-colors duration-150 hover:bg-accent-300"
            >
              Adherir mi comercio
            </Link>
          </div>
        </div>
      </section>

      {/* 6. PREGUNTAS FRECUENTES (5) */}
      <section className="border-t border-neutral-200 bg-white py-14 dark:border-white/10 dark:bg-brand-950">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 space-y-8">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-neutral-900 sm:text-3xl dark:text-white">
              Preguntas frecuentes
            </h2>
            <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
              Respuestas claras sobre la afiliación y el uso de la credencial.
            </p>
          </div>

          <div className="space-y-3">
            {PREGUNTAS_FRECUENTES.map((item) => (
              <details
                key={item.pregunta}
                className="group rounded-2xl border border-neutral-200 bg-neutral-50 p-5 dark:border-white/12 dark:bg-brand-900"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-base font-semibold text-neutral-900 dark:text-white">
                  <span>{item.pregunta}</span>
                  <span
                    aria-hidden="true"
                    className="text-neutral-500 transition-transform duration-150 group-open:rotate-45 dark:text-neutral-300"
                  >
                    +
                  </span>
                </summary>
                <p className="mt-3 text-sm leading-6 text-neutral-600 dark:text-neutral-300">
                  {item.respuesta}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
