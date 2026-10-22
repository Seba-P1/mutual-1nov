import type { Metadata } from 'next';
import Link from 'next/link';

import { consultarDirectorio, consultarRubros } from '@/lib/queries/directorio';
import { DirectorioGrid } from './DirectorioGrid';
import { FiltroRubros } from './FiltroRubros';
import { BuscadorDirectorio } from './BuscadorDirectorio';
import { Paginacion } from './Paginacion';

export const metadata: Metadata = {
  title: 'Comercios Adheridos — Directorio de Beneficios',
  description:
    'Encontrá los comercios adheridos a la Mutual Unidad 1° de Noviembre. Descuentos y beneficios exclusivos en tu ciudad.',
};

interface Props {
  searchParams: Promise<{
    rubro?: string;
    busqueda?: string;
    pagina?: string;
  }>;
}

export default async function DirectorioPage({ searchParams }: Props) {
  const params = await searchParams;
  const pagina = Number(params.pagina) || 1;
  const rubroFiltro = params.rubro || undefined;
  const busquedaFiltro = params.busqueda || undefined;

  const [{ comercios, total }, rubros] = await Promise.all([
    consultarDirectorio({
      pagina,
      rubro: rubroFiltro,
      busqueda: busquedaFiltro,
    }),
    consultarRubros(),
  ]);

  const totalPaginas = Math.ceil(total / 24);
  const rubroActual = rubros.find((r) => r.slug === rubroFiltro);

  return (
    <div className="min-h-screen bg-gradient-to-b from-neutral-50 via-white to-neutral-50/50 py-10 dark:from-neutral-950 dark:via-neutral-900 dark:to-neutral-950">
      <div className="container-page">
        {/* Asymmetric Section Header (taste-skill anti-center directive) */}
        <div className="mb-10 max-w-3xl">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-brand-200/60 bg-brand-50/70 px-3 py-1 text-xs font-semibold text-brand-700 backdrop-blur-sm dark:border-brand-800/40 dark:bg-brand-950/40 dark:text-brand-300">
            <span className="h-1.5 w-1.5 rounded-full bg-brand-600 animate-pulse" />
            Red de Beneficios
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-neutral-900 sm:text-4xl lg:text-5xl dark:text-white">
            Comercios Adheridos
          </h1>
          <p className="mt-3 text-base leading-relaxed text-neutral-600 sm:text-lg dark:text-neutral-400">
            Descubrí todos los locales donde contás con beneficios, descuentos exclusivos y
            financiación con tu credencial de afiliado.
          </p>
        </div>

        {/* Toolbar: Search + Filter */}
        <div className="mb-8 rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm dark:border-neutral-700 dark:bg-neutral-800/50">
          <div className="flex flex-col gap-3 md:flex-row md:items-center">
            <BuscadorDirectorio valorInicial={busquedaFiltro} />
            <div className="h-px w-full bg-neutral-200 md:h-8 md:w-px dark:bg-neutral-800" />
            <FiltroRubros rubros={rubros} seleccionado={rubroFiltro} />
          </div>
        </div>

        {/* Results Metadata & Clear Filters Indicator */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 text-sm text-neutral-500 dark:text-neutral-400">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-neutral-800 dark:text-neutral-200 font-tabular">
              {total}
            </span>
            <span>
              comercio{total !== 1 ? 's' : ''} disponible{total !== 1 ? 's' : ''}
            </span>

            {rubroActual && (
              <span className="inline-flex items-center gap-1 rounded-full bg-neutral-100 px-2.5 py-0.5 text-xs font-medium text-neutral-700 dark:bg-white/10 dark:text-neutral-300">
                Rubro: {rubroActual.nombre}
              </span>
            )}

            {busquedaFiltro && (
              <span className="inline-flex items-center gap-1 rounded-full bg-neutral-100 px-2.5 py-0.5 text-xs font-medium text-neutral-700 dark:bg-white/10 dark:text-neutral-300">
                Búsqueda: &ldquo;{busquedaFiltro}&rdquo;
              </span>
            )}
          </div>

          {(rubroFiltro || busquedaFiltro) && (
            <Link
              href="/directorio"
              className="text-xs font-medium text-brand-600 underline-offset-4 hover:underline dark:text-brand-400"
            >
              Restablecer filtros
            </Link>
          )}
        </div>

        {/* Results List or Empty State */}
        {comercios.length > 0 ? (
          <>
            <DirectorioGrid comercios={comercios} />
            {totalPaginas > 1 && <Paginacion paginaActual={pagina} totalPaginas={totalPaginas} />}
          </>
        ) : (
          /* High Agency Empty State (Anti-Slop) */
          <div className="mx-auto my-12 max-w-md rounded-3xl border border-dashed border-neutral-300 bg-white/50 p-8 text-center backdrop-blur-sm dark:border-neutral-800 dark:bg-white/[0.02]">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-600 dark:bg-brand-950/50 dark:text-brand-400">
              <svg
                className="h-7 w-7"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={1.5}
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                />
              </svg>
            </div>
            <h3 className="mt-4 text-base font-semibold text-neutral-900 dark:text-white">
              No encontramos comercios con esos criterios
            </h3>
            <p className="mt-2 text-sm text-neutral-500 dark:text-neutral-400">
              Probá modificando el texto de búsqueda o cambiando el rubro seleccionado.
            </p>
            <div className="mt-6">
              <Link
                href="/directorio"
                className="inline-flex h-10 items-center justify-center rounded-xl bg-brand-700 px-4 text-sm font-semibold text-white shadow-sm transition-all hover:bg-brand-800 active:scale-[0.98] dark:bg-brand-600 dark:hover:bg-brand-700"
              >
                Ver todos los comercios
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
