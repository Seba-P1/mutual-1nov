import type { Metadata } from 'next';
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

function separarTituloYDescripcion(texto: string | null): {
  titulo: string;
  detalle: string | null;
} {
  if (!texto) return { titulo: '', detalle: null };
  const idx = texto.indexOf('|');
  if (idx === -1) return { titulo: texto.trim(), detalle: null };
  return {
    titulo: texto.slice(0, idx).trim(),
    detalle: texto.slice(idx + 1).trim() || null,
  };
}

export default async function DetalleComercioPage({ params }: Props) {
  const { id } = await params;
  const comercio = await consultarComercioPublico(id);

  if (!comercio) {
    notFound();
  }

  const logoNorm = normalizarRutaImagenComercio(comercio.logo_path);
  const principalNorm = normalizarRutaImagenComercio(comercio.imagen_principal_path);
  const primeraGaleria = normalizarRutaImagenComercio(comercio.imagenes[0]?.path ?? null);

  // Only use a full-bleed Hero background when it is NOT identical to the logo thumbnail
  const heroSrc =
    principalNorm && principalNorm !== logoNorm
      ? principalNorm
      : primeraGaleria && primeraGaleria !== logoNorm
        ? primeraGaleria
        : null;
  const logoSrc = logoNorm ?? principalNorm;
  const whatsappLimpio = (comercio.whatsapp ?? '').replace(/\D/g, '');
  const ciudadPrincipal = comercio.sucursales[0]?.ciudad ?? 'Bahía Blanca';
  const tieneFinanciacion = Boolean(comercio.financiacion_texto);
  const tieneDescuento = Boolean(
    comercio.descuento_credencial_bps && comercio.descuento_credencial_bps > 0,
  );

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
    <div className="min-h-screen bg-neutral-50 dark:bg-brand-950">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Full-bleed editorial Hero (Stitch mini landing) */}
      <section className="relative overflow-hidden bg-brand-950 text-white">
        {heroSrc ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={heroSrc}
            alt={`Portada de ${comercio.nombre_fantasia}`}
            className="absolute inset-0 h-full w-full object-cover object-center opacity-55"
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-brand-900 via-brand-950 to-black" />
        )}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/55 to-black/40"
        />

        <div className="relative mx-auto max-w-6xl px-4 pb-14 pt-24 sm:px-6 sm:pb-20 sm:pt-28 lg:px-8">
          {/* Top navigation row */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link
              href="/directorio"
              className="inline-flex min-h-[40px] items-center gap-1.5 text-xs font-semibold text-white/90 transition-colors hover:text-white sm:text-sm"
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

            <span className="inline-flex items-center rounded-full border border-white/15 bg-black/50 px-3.5 py-1.5 text-[11px] font-semibold text-white/90 backdrop-blur-sm">
              {ciudadPrincipal} · Comercio Adherido
            </span>
          </div>

          {/* Badges */}
          <div className="mt-10 flex flex-wrap items-center gap-2 sm:mt-16">
            {comercio.rubro && (
              <span className="inline-flex items-center rounded-full border border-white/15 bg-black/50 px-3 py-1 text-xs font-semibold text-white backdrop-blur-sm">
                {comercio.rubro.nombre}
              </span>
            )}
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-900">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
              Comercio Activo
            </span>
          </div>

          {/* Identity row */}
          <div className="mt-4 flex flex-col gap-5 sm:flex-row sm:items-center sm:gap-6">
            <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl border border-white/20 bg-white p-1.5 shadow-lg sm:h-20 sm:w-20">
              <ImagenComercio
                src={logoSrc}
                nombre={comercio.nombre_fantasia}
                priority
                className="object-contain p-1"
              />
            </div>

            <div className="min-w-0">
              <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl">
                {comercio.nombre_fantasia}
              </h1>
              {comercio.subtitulo && (
                <p className="mt-1 text-sm font-semibold text-accent-300 sm:text-base">
                  {comercio.subtitulo}
                </p>
              )}
            </div>
          </div>

          {comercio.descripcion && (
            <p className="mt-5 max-w-2xl text-sm leading-relaxed text-neutral-200 sm:text-base">
              {comercio.descripcion}
            </p>
          )}

          {/* Action buttons */}
          <div className="mt-7 flex flex-wrap items-center gap-3">
            {comercio.sitio_web && (
              <a
                href={comercio.sitio_web}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 items-center gap-2 rounded-xl bg-accent-500 px-5 text-xs font-bold text-brand-950 shadow-sm transition-colors hover:bg-accent-400 sm:text-sm"
              >
                <span>Visitar Sitio Web</span>
                <svg
                  className="h-4 w-4"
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
            )}

            {comercio.telefono && (
              <a
                href={`tel:${comercio.telefono}`}
                className="inline-flex h-11 items-center gap-2 rounded-xl border border-white/20 bg-black/50 px-4 text-xs font-semibold text-white backdrop-blur-sm transition-colors hover:bg-black/70 sm:text-sm"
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
                    d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                  />
                </svg>
                {comercio.telefono}
              </a>
            )}

            {whatsappLimpio && (
              <a
                href={`https://wa.me/${whatsappLimpio}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 items-center gap-2 rounded-xl bg-emerald-600 px-5 text-xs font-bold text-white shadow-sm transition-colors hover:bg-emerald-500 sm:text-sm"
              >
                WhatsApp
              </a>
            )}

            {comercio.email && (
              <a
                href={`mailto:${comercio.email}`}
                className="inline-flex h-11 items-center gap-2 rounded-xl border border-white/20 bg-black/50 px-4 text-xs font-semibold text-white backdrop-blur-sm transition-colors hover:bg-black/70 sm:text-sm"
              >
                Email
              </a>
            )}
          </div>
        </div>
      </section>

      {/* Main Content */}
      <div className="mx-auto max-w-6xl space-y-12 px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
        {/* Benefit highlight card */}
        <section className="rounded-3xl border border-neutral-200 bg-white p-6 shadow-xs sm:p-8 dark:border-white/10 dark:bg-brand-900">
          <div className="grid gap-6 lg:grid-cols-3 lg:items-center">
            <div className="space-y-3 lg:col-span-2">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-accent-100 text-accent-800 dark:bg-accent-950/60 dark:text-accent-300">
                  <svg
                    className="h-4 w-4"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                    />
                  </svg>
                </span>
                <span className="text-[11px] font-bold tracking-wider text-accent-700 uppercase dark:text-accent-400">
                  Beneficio exclusivo para afiliados
                </span>
              </div>

              {tieneFinanciacion && (
                <h2 className="text-xl font-extrabold tracking-tight text-neutral-900 sm:text-2xl dark:text-white">
                  {comercio.financiacion_texto}
                </h2>
              )}

              {tieneDescuento && (
                <p
                  className={
                    tieneFinanciacion
                      ? 'text-sm font-semibold text-neutral-700 sm:text-base dark:text-neutral-200'
                      : 'text-xl font-extrabold tracking-tight text-neutral-900 sm:text-2xl dark:text-white'
                  }
                >
                  {comercio.descuento_credencial_detalle ||
                    `${(comercio.descuento_credencial_bps! / 100).toFixed(0)}% de descuento contado efectivo con tu credencial.`}
                </p>
              )}

              {!tieneFinanciacion && !tieneDescuento && (
                <h2 className="text-lg font-bold text-neutral-900 dark:text-white">
                  Consultá en el local los beneficios vigentes para afiliados de la Mutual.
                </h2>
              )}

              {comercio.condiciones && comercio.condiciones.length > 0 && (
                <p className="text-xs text-neutral-500 dark:text-neutral-400">
                  {comercio.condiciones.join(' · ')}
                </p>
              )}

              {!tieneFinanciacion && tieneDescuento && (
                <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
                  Beneficio ofrecido por el comercio, no interviene la mutual.
                </p>
              )}
            </div>

            <div className="rounded-2xl border border-neutral-200 bg-neutral-50 p-5 dark:border-white/10 dark:bg-brand-950">
              <span className="block text-[11px] font-bold tracking-wider text-neutral-500 uppercase dark:text-neutral-400">
                Cómo acceder
              </span>
              <p className="mt-2 text-xs leading-relaxed text-neutral-700 sm:text-sm dark:text-neutral-300">
                {tieneFinanciacion
                  ? 'Pedí presupuesto en el local y presentá tu credencial digital de la Mutual 1° de Noviembre para gestionar las cuotas con orden de compra.'
                  : 'Presentá tu credencial digital o física de la Mutual 1° de Noviembre al momento de abonar en efectivo.'}
              </p>
            </div>
          </div>
        </section>

        {/* Marketing Gallery / Spaces section */}
        {comercio.imagenes.length > 0 && (
          <section className="space-y-5">
            <div>
              <h2 className="text-2xl font-extrabold tracking-tight text-neutral-900 sm:text-3xl dark:text-white">
                Espacios, Productos y Novedades
              </h2>
              <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
                Imágenes destacadas de {comercio.nombre_fantasia}.
              </p>
            </div>

            <div
              className={`grid gap-6 ${
                comercio.imagenes.length === 1
                  ? 'grid-cols-1'
                  : comercio.imagenes.length === 2
                    ? 'grid-cols-1 md:grid-cols-2'
                    : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
              }`}
            >
              {comercio.imagenes.map((img) => {
                const { titulo, detalle } = separarTituloYDescripcion(img.alt);
                return (
                  <article
                    key={img.id}
                    className="overflow-hidden rounded-3xl border border-neutral-200 bg-white shadow-xs transition-colors hover:border-neutral-300 dark:border-white/10 dark:bg-brand-900 dark:hover:border-white/20"
                  >
                    <div className="relative aspect-[16/10] bg-neutral-100 dark:bg-brand-950">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={img.path}
                        alt={titulo || comercio.nombre_fantasia}
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                    </div>
                    {(titulo || detalle) && (
                      <div className="p-5 sm:p-6">
                        {titulo && (
                          <h3 className="text-base font-bold text-neutral-900 sm:text-lg dark:text-white">
                            {titulo}
                          </h3>
                        )}
                        {detalle && (
                          <p className="mt-1.5 text-sm leading-relaxed text-neutral-600 dark:text-neutral-300">
                            {detalle}
                          </p>
                        )}
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          </section>
        )}

        {/* Branches */}
        {comercio.sucursales.length > 0 && (
          <section className="space-y-5">
            <div>
              <h2 className="text-2xl font-extrabold tracking-tight text-neutral-900 sm:text-3xl dark:text-white">
                Sucursales y Puntos de Atención
              </h2>
              <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
                {comercio.sucursales.length} sucursal
                {comercio.sucursales.length !== 1 ? 'es' : ''} disponible
                {comercio.sucursales.length !== 1 ? 's' : ''} en {ciudadPrincipal}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {comercio.sucursales.map((sucursal) => {
                const waSucursal = (sucursal.whatsapp || comercio.whatsapp || '').replace(
                  /\D/g,
                  '',
                );
                return (
                  <div
                    key={sucursal.id}
                    className="flex flex-col justify-between rounded-3xl border border-neutral-200 bg-white p-6 shadow-xs transition-colors hover:border-neutral-400 dark:border-white/10 dark:bg-brand-900 dark:hover:border-white/25"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-3">
                        <h3 className="text-lg font-bold text-neutral-900 dark:text-white">
                          {sucursal.nombre}
                        </h3>
                        <span className="shrink-0 rounded-full bg-neutral-100 px-3 py-1 text-[11px] font-semibold text-neutral-700 dark:bg-brand-800 dark:text-neutral-200">
                          {sucursal.ciudad}
                        </span>
                      </div>

                      <div className="mt-4 space-y-2.5 text-sm text-neutral-600 dark:text-neutral-300">
                        {sucursal.direccion && (
                          <div className="flex items-start gap-2.5">
                            <svg
                              className="mt-0.5 h-4 w-4 shrink-0 text-neutral-400"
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
                        {sucursal.telefono && (
                          <div className="flex items-start gap-2.5">
                            <svg
                              className="mt-0.5 h-4 w-4 shrink-0 text-neutral-400"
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
                              className="hover:text-neutral-900 dark:hover:text-white"
                            >
                              {sucursal.telefono}
                            </a>
                          </div>
                        )}
                        {sucursal.horario && (
                          <div className="flex items-start gap-2.5">
                            <svg
                              className="mt-0.5 h-4 w-4 shrink-0 text-neutral-400"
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
                      </div>
                    </div>

                    {(sucursal.direccion || waSucursal) && (
                      <div className="mt-5 flex flex-wrap items-center gap-5 border-t border-neutral-100 pt-4 dark:border-white/10">
                        {sucursal.direccion && (
                          <a
                            href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${sucursal.direccion}, ${sucursal.ciudad}`)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-xs font-bold text-neutral-800 hover:text-black dark:text-neutral-200 dark:hover:text-white"
                          >
                            Cómo llegar ↗
                          </a>
                        )}
                        {waSucursal && (
                          <a
                            href={`https://wa.me/${waSucursal}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 hover:text-emerald-800 dark:text-emerald-400"
                          >
                            WhatsApp
                          </a>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Bottom CTA */}
        <section className="flex flex-col items-start justify-between gap-4 rounded-3xl border border-neutral-200 bg-white p-6 shadow-xs sm:flex-row sm:items-center sm:p-8 dark:border-white/10 dark:bg-brand-900">
          <div>
            <h2 className="text-lg font-extrabold text-neutral-900 sm:text-xl dark:text-white">
              ¿Querés una página como esta para tu comercio?
            </h2>
            <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-300">
              Formá parte de la Red de Beneficios de Mutual 1° de Noviembre y llegá a todos los
              afiliados con tu propia vidriera digital.
            </p>
          </div>
          <Link
            href="/adherir-comercio"
            className="inline-flex h-11 shrink-0 items-center justify-center rounded-full border border-neutral-300 bg-white px-6 text-xs font-bold text-neutral-900 transition-colors hover:bg-neutral-100 dark:border-white/20 dark:bg-brand-800 dark:text-white dark:hover:bg-brand-700 sm:text-sm"
          >
            Adherir mi Comercio
          </Link>
        </section>
      </div>
    </div>
  );
}
