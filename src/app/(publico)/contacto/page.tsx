import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Contacto — Canales Oficiales y Sede',
  description:
    'Comunicate con la secretaría de la Mutual Unidad 1° de Noviembre en Bahía Blanca. Teléfonos, WhatsApp y atención presencial.',
};

export default function ContactoPage() {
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

        {/* Header */}
        <div className="space-y-3">
          <span className="inline-flex items-center gap-2 rounded-full border border-brand-200/60 bg-brand-50/70 px-3 py-1 text-xs font-semibold text-brand-700 backdrop-blur-sm dark:border-brand-800/40 dark:bg-brand-950/40 dark:text-brand-300">
            Atención al Afiliado
          </span>
          <h1 className="text-3xl font-bold tracking-tight text-neutral-900 sm:text-4xl dark:text-white">
            Canales de Atención y Sede
          </h1>
          <p className="text-base text-neutral-600 dark:text-neutral-400">
            Estamos a tu disposición para asesorarte sobre tu afiliación, el uso de la credencial
            digital y la adhesión de nuevos comercios.
          </p>
        </div>

        {/* Contact Cards Grid */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          {/* Card: Sede y Atención */}
          <div className="rounded-3xl border border-neutral-200/80 bg-white/80 p-6 shadow-sm backdrop-blur-xl sm:p-8 dark:border-white/10 dark:bg-white/[0.03]">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-700 dark:bg-brand-950/60 dark:text-brand-300">
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.8}
                  d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.8}
                  d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                />
              </svg>
            </div>
            <h2 className="mt-4 text-lg font-bold text-neutral-900 dark:text-white">
              Sede Central
            </h2>
            <div className="mt-3 space-y-1 text-sm text-neutral-600 dark:text-neutral-400">
              <p className="font-medium text-neutral-800 dark:text-neutral-200">
                Bahía Blanca, Provincia de Buenos Aires
              </p>
              <p className="text-xs text-neutral-500">
                Atención presencial en secretaría de lunes a viernes.
              </p>
            </div>
            <div className="mt-6 border-t border-neutral-100 pt-4 dark:border-white/5">
              <span className="text-xs font-semibold text-brand-700 dark:text-brand-400">
                Horario habitual: 8:00 a 16:00 hs
              </span>
            </div>
          </div>

          {/* Card: WhatsApp y Teléfonos */}
          <div className="rounded-3xl border border-neutral-200/80 bg-white/80 p-6 shadow-sm backdrop-blur-xl sm:p-8 dark:border-white/10 dark:bg-white/[0.03]">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.8}
                  d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                />
              </svg>
            </div>
            <h2 className="mt-4 text-lg font-bold text-neutral-900 dark:text-white">
              Canales Digitales
            </h2>
            <div className="mt-3 space-y-2 text-sm text-neutral-600 dark:text-neutral-400">
              <p>
                <strong className="text-neutral-800 dark:text-neutral-200">
                  WhatsApp Oficial:
                </strong>{' '}
                Atención personalizada para trámites de afiliación y consultas.
              </p>
              <p>
                <strong className="text-neutral-800 dark:text-neutral-200">
                  Correo Electrónico:
                </strong>{' '}
                Consultas administrativas e institucionales.
              </p>
            </div>
            <div className="mt-6 border-t border-neutral-100 pt-4 dark:border-white/5">
              <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                Respuesta en el día hábil
              </span>
            </div>
          </div>
        </div>

        {/* Direct Action Banner */}
        <div className="rounded-3xl border border-brand-200/60 bg-brand-50/70 p-8 shadow-sm backdrop-blur-md sm:flex sm:items-center sm:justify-between dark:border-brand-800/40 dark:bg-brand-950/30">
          <div className="space-y-1">
            <h3 className="text-lg font-bold text-neutral-900 dark:text-white">
              ¿Querés iniciar un trámite hoy mismo?
            </h3>
            <p className="text-xs text-neutral-600 dark:text-neutral-400">
              Podés completar las solicitudes online de manera rápida y segura.
            </p>
          </div>
          <div className="mt-4 sm:mt-0 flex flex-wrap gap-3">
            <Link
              href="/afiliarse"
              className="inline-flex h-10 items-center justify-center rounded-xl bg-brand-700 px-4 text-xs font-semibold text-white shadow-sm transition-all hover:bg-brand-800 active:scale-[0.98] dark:bg-brand-600 dark:hover:bg-brand-700"
            >
              Solicitar Afiliación
            </Link>
            <Link
              href="/adherir-comercio"
              className="inline-flex h-10 items-center justify-center rounded-xl border border-neutral-200 bg-white/70 px-4 text-xs font-semibold text-neutral-700 shadow-sm backdrop-blur-md transition-all hover:bg-neutral-100 active:scale-[0.98] dark:border-white/10 dark:bg-white/5 dark:text-neutral-300 dark:hover:bg-white/10"
            >
              Adherir Comercio
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
