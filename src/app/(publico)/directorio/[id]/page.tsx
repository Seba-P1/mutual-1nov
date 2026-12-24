import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import { ImagenComercio } from '@/components/ui/ImagenComercio';
import { normalizarRutaImagenComercio } from '@/lib/formato';
import { consultarComercioPublico } from '@/lib/queries/directorio';

interface Props {
  params: Promise<{
    id: string;
  }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const comercio = await consultarComercioPublico(id);

  if (!comercio) {
    return {
      title: 'Comercio no encontrado',
    };
  }

  return {
    title: `${comercio.nombre_fantasia} — Comercios Adheridos`,
    description:
      comercio.descripcion ||
      `Conocé los beneficios y sucursales de ${comercio.nombre_fantasia} en la Mutual Unidad 1° de Noviembre.`,
  };
}

export default async function DetalleComercioPage({ params }: Props) {
  const { id } = await params;
  const comercio = await consultarComercioPublico(id);

  if (!comercio) {
    notFound();
  }

  // Schema.org structured data for SEO
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: comercio.nombre_fantasia,
    legalName: comercio.razon_social,
    description: comercio.descripcion,
    telephone: comercio.telefono,
    email: comercio.email,
    url: comercio.sitio_web,
    address: comercio.sucursales.map((s) => ({
      '@type': 'PostalAddress',
      streetAddress: s.direccion,
      addressLocality: s.ciudad,
      addressCountry: 'AR',
    })),
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-neutral-50 via-white to-neutral-50/50 py-10 dark:from-neutral-950 dark:via-neutral-900 dark:to-neutral-950">
      {/* Structured data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="container-page max-w-5xl">
        {/* Back Link */}
        <div className="mb-6">
          <Link
            href="/directorio"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-neutral-500 transition-colors hover:text-brand-600 dark:text-neutral-400 dark:hover:text-brand-400"
          >
            <svg
              className="h-4 w-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
            Volver al Directorio
          </Link>
        </div>

        {/* Hero Card */}
        <div className="overflow-hidden rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm sm:p-8 dark:border-white/12 dark:bg-brand-900">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
            {/* Identity */}
            <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:gap-6">
              <div className="relative aspect-[16/10] w-full max-w-[280px] shrink-0 overflow-hidden rounded-2xl border border-neutral-200 bg-neutral-100 sm:w-56 dark:border-white/10 dark:bg-brand-950">
                <ImagenComercio
                  src={normalizarRutaImagenComercio(
                    comercio.logo_path ?? comercio.imagen_principal_path,
                  )}
                  nombre={comercio.nombre_fantasia}
                  priority
                  sizes="(max-width: 640px) 100vw, 240px"
                />
              </div>

              <div>
                <div className="flex flex-wrap items-center gap-2">
                  {comercio.rubro && (
                    <span className="inline-flex items-center rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700 dark:bg-brand-950/60 dark:text-brand-300 dark:ring-1 dark:ring-brand-500/30">
                      {comercio.rubro.nombre}
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                    Comercio Activo
                  </span>
                </div>

                <h1 className="mt-2 text-2xl font-bold tracking-tight text-neutral-900 sm:text-3xl lg:text-4xl dark:text-white">
                  {comercio.nombre_fantasia}
                </h1>

                {comercio.razon_social && comercio.razon_social !== comercio.nombre_fantasia && (
                  <p className="mt-0.5 text-xs text-neutral-400 dark:text-neutral-500">
                    Razón Social: {comercio.razon_social}
                  </p>
                )}
              </div>
            </div>

            {/* Quick Contact Actions */}
            <div className="flex flex-wrap gap-2.5 sm:flex-col sm:items-end">
              {comercio.telefono && (
                <a
                  href={`tel:${comercio.telefono}`}
                  className="inline-flex h-10 items-center gap-2 rounded-xl border border-neutral-200 bg-white/70 px-4 text-xs font-semibold text-neutral-700 shadow-sm transition-all hover:bg-neutral-100 active:scale-[0.98] dark:border-white/10 dark:bg-white/5 dark:text-neutral-200 dark:hover:bg-white/10"
                >
                  <svg
                    className="h-4 w-4 text-brand-600 dark:text-brand-400"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={1.8}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                    />
                  </svg>
                  {comercio.telefono}
                </a>
              )}

              {comercio.email && (
                <a
                  href={`mailto:${comercio.email}`}
                  className="inline-flex h-10 items-center gap-2 rounded-xl border border-neutral-200 bg-white/70 px-4 text-xs font-semibold text-neutral-700 shadow-sm transition-all hover:bg-neutral-100 active:scale-[0.98] dark:border-white/10 dark:bg-white/5 dark:text-neutral-200 dark:hover:bg-white/10"
                >
                  <svg
                    className="h-4 w-4 text-brand-600 dark:text-brand-400"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={1.8}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                    />
                  </svg>
                  Contactar por Email
                </a>
              )}

              {comercio.sitio_web && (
                <a
                  href={comercio.sitio_web}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-10 items-center gap-2 rounded-xl bg-brand-700 px-4 text-xs font-semibold text-white shadow-sm transition-all hover:bg-brand-800 active:scale-[0.98] dark:bg-brand-600 dark:hover:bg-brand-700"
                >
                  <svg
                    className="h-4 w-4"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={1.8}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                    />
                  </svg>
                  Visitar Sitio Web
                </a>
              )}
            </div>
          </div>

          {/* Description */}
          {comercio.descripcion && (
            <div className="mt-8 border-t border-neutral-100 pt-6 dark:border-white/5">
              <h2 className="text-sm font-semibold tracking-wider text-neutral-400 uppercase dark:text-neutral-500">
                Sobre este comercio
              </h2>
              <p className="mt-2 text-base leading-relaxed text-neutral-700 dark:text-neutral-300">
                {comercio.descripcion}
              </p>
            </div>
          )}

          {/* Benefits panel: financing + cash discount */}
          <div className="mt-6 rounded-2xl border border-accent-200/60 bg-accent-50/70 p-5 text-accent-900 dark:border-accent-800/30 dark:bg-accent-950/30 dark:text-accent-200">
            <div className="flex items-start gap-3.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent-200/60 text-accent-800 dark:bg-accent-900/50 dark:text-accent-300">
                <svg
                  className="h-5 w-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={1.8}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                  />
                </svg>
              </div>
              <div className="min-w-0 flex-1 space-y-2.5">
                <h2 className="text-xs font-bold tracking-wider uppercase opacity-90">
                  Beneficios
                </h2>

                <ul className="space-y-2 text-sm leading-relaxed">
                  {comercio.financiacion_texto && (
                    <li className="flex items-start gap-2 font-semibold">
                      <span
                        aria-hidden="true"
                        className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent-500"
                      />
                      <span>{comercio.financiacion_texto}</span>
                    </li>
                  )}

                  {comercio.descuento_credencial_bps && comercio.descuento_credencial_bps > 0 && (
                    <li className="flex items-start gap-2">
                      <span
                        aria-hidden="true"
                        className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent-600/70"
                      />
                      <span>
                        {comercio.descuento_credencial_detalle ||
                          `${(comercio.descuento_credencial_bps / 100).toFixed(0)}% de descuento contado efectivo.`}
                      </span>
                    </li>
                  )}

                  {!comercio.financiacion_texto &&
                    (!comercio.descuento_credencial_bps ||
                      comercio.descuento_credencial_bps <= 0) && (
                      <li className="text-xs sm:text-sm">
                        Consultá en el local o en la oficina de la Mutual los beneficios vigentes
                        para afiliados.
                      </li>
                    )}
                </ul>

                {comercio.condiciones && comercio.condiciones.length > 0 && (
                  <p className="text-[11px] font-medium opacity-80">
                    {comercio.condiciones.join(' · ')}
                  </p>
                )}

                {!comercio.financiacion_texto &&
                  comercio.descuento_credencial_bps &&
                  comercio.descuento_credencial_bps > 0 && (
                    <p className="text-[11px] font-medium opacity-80">
                      Descuento contado efectivo ofrecido directamente por el comercio.
                    </p>
                  )}
              </div>
            </div>
          </div>
        </div>

        {/* Branches / Sucursales */}
        <div className="mt-10">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold tracking-tight text-neutral-900 sm:text-2xl dark:text-white">
                Sucursales y Puntos de Atención
              </h2>
              <p className="text-xs text-neutral-500 sm:text-sm dark:text-neutral-400">
                {comercio.sucursales.length} sucursal{comercio.sucursales.length !== 1 ? 'es' : ''}{' '}
                disponible{comercio.sucursales.length !== 1 ? 's' : ''}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {comercio.sucursales.map((sucursal) => (
              <div
                key={sucursal.id}
                className="flex flex-col justify-between rounded-2xl border border-neutral-200 bg-white p-5 shadow-xs transition-colors duration-150 hover:border-brand-500 dark:border-white/12 dark:bg-brand-900 dark:hover:border-brand-400"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-base font-semibold text-neutral-900 dark:text-neutral-100">
                      {sucursal.nombre}
                    </h3>
                    <span className="inline-flex items-center rounded-full bg-neutral-100 px-2 py-0.5 text-[11px] font-medium text-neutral-600 dark:bg-white/10 dark:text-neutral-400">
                      {sucursal.ciudad}
                    </span>
                  </div>

                  <div className="mt-4 space-y-2 text-xs text-neutral-600 dark:text-neutral-400">
                    {sucursal.direccion && (
                      <div className="flex items-start gap-2.5">
                        <svg
                          className="mt-0.5 h-4 w-4 shrink-0 text-neutral-400 dark:text-neutral-500"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                          strokeWidth={1.8}
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                          />
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                          />
                        </svg>
                        <span>
                          {sucursal.direccion}, {sucursal.ciudad}
                        </span>
                      </div>
                    )}

                    {sucursal.horario && (
                      <div className="flex items-start gap-2.5">
                        <svg
                          className="mt-0.5 h-4 w-4 shrink-0 text-neutral-400 dark:text-neutral-500"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                          strokeWidth={1.8}
                        >
                          <circle cx="12" cy="12" r="9" />
                          <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6l4 2" />
                        </svg>
                        <span>{sucursal.horario}</span>
                      </div>
                    )}

                    {sucursal.telefono && (
                      <div className="flex items-start gap-2.5">
                        <svg
                          className="mt-0.5 h-4 w-4 shrink-0 text-neutral-400 dark:text-neutral-500"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                          strokeWidth={1.8}
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                          />
                        </svg>
                        <a
                          href={`tel:${sucursal.telefono}`}
                          className="hover:text-brand-600 dark:hover:text-brand-400"
                        >
                          {sucursal.telefono}
                        </a>
                      </div>
                    )}
                  </div>
                </div>

                {sucursal.direccion && (
                  <div className="mt-5 pt-3 border-t border-neutral-100 dark:border-white/5 flex flex-wrap items-center gap-4">
                    <a
                      href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${sucursal.direccion}, ${sucursal.ciudad}`)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-700 transition-colors hover:text-brand-800 dark:text-brand-400 dark:hover:text-brand-300"
                    >
                      <span>Cómo llegar</span>
                      <svg
                        className="h-3.5 w-3.5"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={2}
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                        />
                      </svg>
                    </a>
                    {(sucursal.whatsapp || comercio.whatsapp) && (
                      <a
                        href={`https://wa.me/${(sucursal.whatsapp || comercio.whatsapp || '').replace(/\D/g, '')}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 hover:text-emerald-800 dark:text-emerald-400"
                      >
                        WhatsApp
                      </a>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Gallery if images exist */}
        {comercio.imagenes.length > 0 && (
          <div className="mt-12">
            <h2 className="text-xl font-bold tracking-tight text-neutral-900 sm:text-2xl dark:text-white">
              Galería del Comercio
            </h2>
            <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
              {comercio.imagenes.map((img) => {
                const rutaNormalizada = normalizarRutaImagenComercio(img.path) ?? img.path;
                return (
                  <div
                    key={img.id}
                    className="group relative aspect-square overflow-hidden rounded-2xl border border-neutral-200/80 bg-neutral-100 shadow-sm dark:border-white/10 dark:bg-white/5"
                  >
                    <Image
                      src={rutaNormalizada}
                      alt={img.alt || comercio.nombre_fantasia}
                      width={400}
                      height={400}
                      unoptimized
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
