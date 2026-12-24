import Link from 'next/link';

import { ImagenComercio } from '@/components/ui/ImagenComercio';
import { normalizarRutaImagenComercio } from '@/lib/formato';
import type { ComercioPublico } from '@/types/dominio';

interface Props {
  comercio: ComercioPublico;
  priority?: boolean | undefined;
}

export function ComercioCard({ comercio, priority = false }: Props) {
  const sucursalPrincipal = comercio.sucursales[0];
  const href = comercio.slug ? `/directorio/${comercio.slug}` : `/directorio/${comercio.id}`;
  const descPct =
    comercio.descuento_credencial_bps && comercio.descuento_credencial_bps > 0
      ? (comercio.descuento_credencial_bps / 100).toFixed(0)
      : null;
  const imagenSrc = normalizarRutaImagenComercio(
    comercio.logo_path ?? comercio.imagen_principal_path,
  );
  const cantidadSucursales = comercio.sucursales.length;

  return (
    <Link
      href={href}
      className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-xs transition-colors duration-150 hover:border-brand-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 dark:border-white/12 dark:bg-brand-900 dark:hover:border-brand-400"
    >
      <div>
        {/* Imagen 16:10 centrada con respaldo neutro; el nombre va debajo */}
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-neutral-100 dark:bg-brand-950">
          <ImagenComercio
            src={imagenSrc}
            nombre={comercio.nombre_fantasia}
            priority={priority}
            className="h-full w-full object-cover"
          />

          {descPct && (
            <div className="absolute right-3 top-3 rounded-full bg-amber-600 px-2.5 py-0.5 text-xs font-bold text-white shadow-xs font-tabular">
              {descPct}% de descuento
            </div>
          )}
        </div>

        {/* Nombre debajo de la imagen e insignias */}
        <div className="p-5">
          <div className="mb-2 flex flex-wrap items-center gap-1.5">
            {comercio.rubro && (
              <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-[11px] font-semibold text-brand-700 dark:bg-brand-800 dark:text-brand-200">
                {comercio.rubro.nombre}
              </span>
            )}
            {comercio.financiacion_texto && (
              <span className="rounded-full bg-accent-100 px-2.5 py-0.5 text-[11px] font-semibold text-accent-800 dark:bg-accent-950/60 dark:text-accent-300">
                {/12\s*cuotas/i.test(comercio.financiacion_texto)
                  ? 'Hasta 12 cuotas'
                  : 'Orden Mutual'}
              </span>
            )}
            {comercio.es_online && (
              <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                Tienda online
              </span>
            )}
            {cantidadSucursales > 1 && (
              <span className="rounded-full bg-neutral-100 px-2.5 py-0.5 text-[11px] font-medium text-neutral-700 dark:bg-white/10 dark:text-neutral-300">
                {cantidadSucursales} sucursales
              </span>
            )}
          </div>

          <h3 className="truncate text-[18px] font-semibold text-neutral-900 group-hover:text-brand-700 dark:text-white dark:group-hover:text-accent-300">
            {comercio.nombre_fantasia}
          </h3>

          {comercio.descripcion && (
            <p className="mt-2 line-clamp-2 text-sm leading-5 text-neutral-600 dark:text-neutral-300">
              {comercio.descripcion}
            </p>
          )}
        </div>
      </div>

      {/* Pie de tarjeta: sucursal principal */}
      {sucursalPrincipal && (sucursalPrincipal.direccion || sucursalPrincipal.horario) && (
        <div className="space-y-1.5 border-t border-neutral-100 px-5 py-3.5 text-xs text-neutral-600 dark:border-white/10 dark:text-neutral-400">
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
