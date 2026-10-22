import Image from 'next/image';
import Link from 'next/link';
import { normalizarRutaImagenComercio } from '@/lib/formato';
import type { ComercioPublico } from '@/types/dominio';

interface Props {
  comercio: ComercioPublico;
}

export function ComercioCard({ comercio }: Props) {
  const sucursalPrincipal = comercio.sucursales[0];
  const href = comercio.slug ? `/directorio/${comercio.slug}` : `/directorio/${comercio.id}`;
  const descPct =
    comercio.descuento_credencial_bps && comercio.descuento_credencial_bps > 0
      ? (comercio.descuento_credencial_bps / 100).toFixed(0)
      : null;

  return (
    <Link
      href={href}
      className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-neutral-200/80 bg-white/90 shadow-sm backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:border-brand-300 hover:shadow-xl dark:border-white/10 dark:bg-white/[0.03] dark:hover:border-brand-500/40"
    >
      {/* Glow highlight on hover */}
      <div className="pointer-events-none absolute -inset-px rounded-2xl opacity-0 transition-opacity duration-300 group-hover:opacity-100 bg-gradient-to-br from-brand-500/10 via-transparent to-accent-500/10" />

      <div>
        {/* Merchant Visual Header: Photo or Brand Banner */}
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-neutral-100 dark:bg-neutral-900/60">
          {normalizarRutaImagenComercio(comercio.logo_path) ? (
            <Image
              src={normalizarRutaImagenComercio(comercio.logo_path)!}
              alt={comercio.nombre_fantasia}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              unoptimized
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-brand-950 via-brand-900 to-neutral-950">
              <span className="text-3xl font-bold tracking-tight text-brand-300/80 font-heading">
                {comercio.nombre_fantasia.slice(0, 2).toUpperCase()}
              </span>
            </div>
          )}

          {/* Overlay gradient for contrast */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20" />

          {/* Discount badge top-right */}
          {descPct && (
            <div className="absolute right-3 top-3 rounded-full bg-amber-500 px-2.5 py-0.5 text-xs font-bold text-white shadow-md backdrop-blur-md font-tabular">
              {descPct}% OFF
            </div>
          )}

          {/* Category badge bottom-left */}
          {comercio.rubro && (
            <div className="absolute bottom-3 left-3 rounded-full bg-neutral-900/85 px-2.5 py-0.5 text-[11px] font-semibold text-white/95 backdrop-blur-md border border-white/10 shadow-sm">
              {comercio.rubro.nombre}
            </div>
          )}
        </div>

        {/* Content body */}
        <div className="p-5">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0 flex-1">
              <h3 className="truncate text-base font-semibold text-neutral-900 transition-colors group-hover:text-brand-700 dark:text-neutral-100 dark:group-hover:text-brand-300 font-heading">
                {comercio.nombre_fantasia}
              </h3>
              {comercio.razon_social && comercio.razon_social !== comercio.nombre_fantasia && (
                <p className="truncate text-xs text-neutral-400 dark:text-neutral-500">
                  {comercio.razon_social}
                </p>
              )}
            </div>

            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-neutral-100 text-neutral-400 transition-colors group-hover:bg-brand-600 group-hover:text-white dark:bg-white/5 dark:text-neutral-400">
              <svg
                className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
              </svg>
            </span>
          </div>

          {/* Description */}
          {comercio.descripcion && (
            <p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-neutral-600 dark:text-neutral-400">
              {comercio.descripcion}
            </p>
          )}
        </div>
      </div>

      {/* Footer: Branch info without emojis (clean SVG icons) */}
      {sucursalPrincipal && (
        <div className="px-5 pb-5 pt-0 space-y-1.5 border-t border-neutral-100 pt-3 text-xs text-neutral-500 dark:border-white/5 dark:text-neutral-400">
          {sucursalPrincipal.direccion && (
            <div className="flex items-center gap-2 truncate">
              <svg
                className="h-3.5 w-3.5 shrink-0 text-neutral-400 dark:text-neutral-500"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={1.8}
                aria-hidden="true"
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
              <span className="truncate">
                {sucursalPrincipal.direccion}
                {sucursalPrincipal.ciudad ? `, ${sucursalPrincipal.ciudad}` : ''}
              </span>
            </div>
          )}

          {sucursalPrincipal.horario && (
            <div className="flex items-center gap-2 truncate">
              <svg
                className="h-3.5 w-3.5 shrink-0 text-neutral-400 dark:text-neutral-500"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={1.8}
                aria-hidden="true"
              >
                <circle cx="12" cy="12" r="9" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6l4 2" />
              </svg>
              <span className="truncate">{sucursalPrincipal.horario}</span>
            </div>
          )}
        </div>
      )}
    </Link>
  );
}
