import fs from 'node:fs';
import path from 'node:path';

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

export default async function LandingHomePage() {
  const resumen = await consultarResumenPortada();

  return (
    <div>
      {/* 1. PORTADA / HERO */}
      <section className="relative flex min-h-[100svh] items-center justify-center overflow-hidden border-b border-neutral-300 bg-brand-950 pb-16 pt-24 sm:pb-20 sm:pt-28 dark:border-b-0">
        {/* Imagen de fondo del frente de la Mutual con blur sutil */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <Image
            src="/imagenes/frente-mutual.webp"
            alt=""
            fill
            priority
            sizes="100vw"
            className="scale-105 object-cover object-center blur-[3px] saturate-[0.85]"
          />
          {/* Overlay oscuro para contraste de textos */}
          <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/60 to-black/75" />
          {/* Fundido inferior únicamente en modo oscuro; en claro corta en seco con línea */}
          <div className="hidden dark:block absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-brand-950 via-brand-950/50 to-transparent" />
        </div>

        <div className="relative z-10 mx-auto w-full max-w-[1200px] px-4 sm:px-6">
          <div className="mx-auto max-w-3xl text-center space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-black/45 px-3.5 py-1.5 text-xs font-semibold text-white backdrop-blur-md">
              <Image
                src="/imagenes/logo-mutual.png"
                alt="Logo Mutual 1° de Noviembre"
                width={18}
                height={18}
                className="h-4 w-4 object-contain"
              />
              <span>Bahía Blanca · Red de Beneficios</span>
            </div>

            <h1 className="text-[32px] font-bold tracking-tight text-white sm:text-4xl lg:text-[52px] leading-[1.1] drop-shadow-sm">
              Descuentos y beneficios en los comercios de Bahía Blanca
            </h1>

            <p className="mx-auto max-w-2xl text-base leading-6 text-neutral-200 sm:text-[18px] sm:leading-[28px]">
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
                className="h-12 flex-1 rounded-xl border border-white/25 bg-white/95 px-4 text-base text-neutral-900 placeholder:text-neutral-500 shadow-md backdrop-blur-md focus:border-accent-400 focus:ring-2 focus:ring-accent-400/30 focus:outline-none dark:border-white/20 dark:bg-brand-900/90 dark:text-white dark:placeholder:text-neutral-400"
              />
              <button
                type="submit"
                className="inline-flex h-12 shrink-0 items-center justify-center rounded-xl bg-accent-500 px-6 text-base font-bold text-brand-950 shadow-md transition-colors duration-150 hover:bg-accent-400 cursor-pointer"
              >
                Buscar
              </button>
            </form>

            {/* Dos botones principales */}
            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <Link
                href="/directorio"
                className="inline-flex h-12 items-center justify-center rounded-xl bg-brand-800 px-6 text-base font-semibold text-white shadow-md transition-colors duration-150 hover:bg-brand-900 dark:bg-white dark:text-brand-950 dark:hover:bg-neutral-200"
              >
                Ver comercios
              </Link>
              <Link
                href="/afiliarse"
                className="inline-flex h-12 items-center justify-center rounded-xl border border-white/30 bg-black/45 px-6 text-base font-semibold text-white backdrop-blur-md transition-colors duration-150 hover:bg-black/65"
              >
                Quiero afiliarme
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 2. TODOS LOS RUBROS CON IMAGEN VERTICAL Y OVERLAY */}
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
                className="text-sm font-semibold text-neutral-800 underline underline-offset-4 hover:text-neutral-950 dark:text-neutral-200 dark:hover:text-white"
              >
                Ver directorio completo
              </Link>
            </div>

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
              {resumen.rubros.map((rubro) => {
                const tieneImagen = fs.existsSync(
                  path.join(process.cwd(), 'public', 'imagenes', 'rubros', `${rubro.slug}.jpg`),
                );
                const inicial = rubro.nombre.trim().charAt(0).toUpperCase();

                return (
                  <Link
                    key={rubro.slug}
                    href={`/directorio?rubro=${rubro.slug}`}
                    className="group relative block aspect-[3/4] overflow-hidden rounded-2xl border border-neutral-200 bg-neutral-900 transition-colors duration-200 hover:border-accent-400 dark:border-white/10 dark:hover:border-accent-400"
                  >
                    {tieneImagen ? (
                      <Image
                        src={`/imagenes/rubros/${rubro.slug}.jpg`}
                        alt={rubro.nombre}
                        fill
                        sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 18vw"
                        className="object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 bg-[radial-gradient(circle_at_75%_20%,rgba(244,196,48,0.16),transparent_55%),linear-gradient(160deg,#27272a_0%,#18181b_55%,#0f0f11_100%)]"
                      >
                        <div className="absolute inset-0 opacity-20 [background-image:linear-gradient(to_right,rgba(255,255,255,0.08)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.08)_1px,transparent_1px)] [background-size:24px_24px]" />
                        <span className="absolute right-4 top-3 select-none text-6xl font-black tracking-tighter text-white/15 transition-transform duration-300 group-hover:scale-110 group-hover:text-accent-400/25">
                          {inicial}
                        </span>
                      </div>
                    )}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 border-t border-white/15 bg-gradient-to-t from-black/95 via-black/82 to-black/68 backdrop-blur-[2px]"
                    />
                    <div className="relative z-10 flex h-full flex-col justify-end p-4">
                      <h3 className="text-sm font-bold leading-snug text-white transition-colors duration-150 group-hover:text-accent-300">
                        {rubro.nombre}
                      </h3>
                      <p className="mt-1 text-xs font-medium text-neutral-300 font-tabular">
                        {rubro.cantidadComercios}{' '}
                        {rubro.cantidadComercios === 1 ? 'comercio' : 'comercios'}
                      </p>
                    </div>
                  </Link>
                );
              })}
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
