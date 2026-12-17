import type { Metadata } from 'next';
import Link from 'next/link';

import { requireUsuario } from '@/lib/auth/guardas';

export const metadata: Metadata = {
  title: 'Panel del Comercio — Mutual 1° de Noviembre',
};

export default async function ComercioPage() {
  const usuario = await requireUsuario();

  return (
    <div className="min-h-screen bg-gradient-to-b from-neutral-50 via-white to-neutral-50/50 py-10 dark:from-neutral-950 dark:via-neutral-900 dark:to-neutral-950">
      <div className="container-page max-w-4xl space-y-8">
        {/* Header */}
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700 dark:bg-brand-950/60 dark:text-brand-300">
              Punto de Venta Autorizado
            </span>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-neutral-900 sm:text-3xl dark:text-white">
              Panel del Comercio
            </h1>
            <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
              Bienvenido, {usuario.nombre}. Validá credenciales y gestioná tus ventas.
            </p>
          </div>

          <Link
            href="/comercio/escanear"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-brand-700 px-5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-brand-800 active:scale-[0.98] dark:bg-brand-600 dark:hover:bg-brand-700"
          >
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
                d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z"
              />
            </svg>
            <span>Escanear Credencial</span>
          </Link>
        </div>

        {/* Action Grid */}
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {/* Main Action: Escanear */}
          <Link
            href="/comercio/escanear"
            className="group relative overflow-hidden rounded-2xl border border-brand-200/90 bg-gradient-to-br from-brand-50/80 via-white to-brand-50/40 p-6 shadow-sm transition-all hover:-translate-y-1 hover:border-brand-400 hover:shadow-md dark:border-brand-800/40 dark:from-brand-950/30 dark:via-neutral-900 dark:to-neutral-900"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-700 text-white shadow-sm">
              <svg
                className="h-6 w-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z"
                />
              </svg>
            </div>
            <h2 className="mt-4 text-base font-bold text-neutral-900 group-hover:text-brand-700 dark:text-white dark:group-hover:text-brand-300">
              Escanear Credencial QR
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-neutral-500 dark:text-neutral-400">
              Validá la identidad del afiliado en el mostrador y aplicá el descuento de contado
              acordado.
            </p>
          </Link>

          {/* Directorio de Comercios */}
          <Link
            href="/directorio"
            className="group rounded-2xl border border-neutral-200/80 bg-white/80 p-6 shadow-sm transition-all hover:-translate-y-1 hover:border-neutral-300 hover:shadow-md dark:border-white/10 dark:bg-white/[0.03]"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-neutral-100 text-neutral-700 dark:bg-white/10 dark:text-neutral-300">
              <svg
                className="h-6 w-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={1.8}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                />
              </svg>
            </div>
            <h2 className="mt-4 text-base font-bold text-neutral-900 group-hover:text-brand-700 dark:text-white dark:group-hover:text-brand-300">
              Directorio Público
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-neutral-500 dark:text-neutral-400">
              Verificá cómo ven los afiliados el perfil público y sucursales de tu comercio.
            </p>
          </Link>

          {/* Cotizar */}
          <Link
            href="/comercio/cotizar"
            className="group rounded-2xl border border-neutral-200 bg-white p-6 shadow-xs transition-colors hover:border-brand-500 dark:border-white/12 dark:bg-brand-900"
          >
            <h2 className="text-base font-bold text-neutral-900 group-hover:text-brand-700 dark:text-white dark:group-hover:text-brand-300">
              Cotizar Financiación
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-neutral-500 dark:text-neutral-400">
              Cargá productos con el afiliado presente y enviá solicitudes a la mutual.
            </p>
          </Link>

          {/* Para Retirar */}
          <Link
            href="/comercio/retiros"
            className="group rounded-2xl border border-neutral-200 bg-white p-6 shadow-xs transition-colors hover:border-brand-500 dark:border-white/12 dark:bg-brand-900"
          >
            <h2 className="text-base font-bold text-neutral-900 group-hover:text-brand-700 dark:text-white dark:group-hover:text-brand-300">
              Para Retirar y Entregas
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-neutral-500 dark:text-neutral-400">
              Validá el DNI al retirar, adjuntá factura obligatoria o cerrá órdenes por monto.
            </p>
          </Link>

          {/* Historial */}
          <Link
            href="/comercio/historial"
            className="group rounded-2xl border border-neutral-200 bg-white p-6 shadow-xs transition-colors hover:border-brand-500 dark:border-white/12 dark:bg-brand-900"
          >
            <h2 className="text-base font-bold text-neutral-900 group-hover:text-brand-700 dark:text-white dark:group-hover:text-brand-300">
              Historial
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-neutral-500 dark:text-neutral-400">
              Consultá escaneos de credenciales y operaciones realizadas en tus sucursales.
            </p>
          </Link>

          {usuario.capacidades.includes('comercio.gestionar_vendedores') && (
            <Link
              href="/comercio/equipo"
              className="group rounded-2xl border border-neutral-200 bg-white p-6 shadow-xs transition-colors hover:border-brand-500 dark:border-white/12 dark:bg-brand-900"
            >
              <h2 className="text-base font-bold text-neutral-900 group-hover:text-brand-700 dark:text-white dark:group-hover:text-brand-300">
                Equipo y Sucursales
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-neutral-500 dark:text-neutral-400">
                Administrá vendedores y permisos por sucursal de tu comercio.
              </p>
            </Link>
          )}

          {/* Soporte de la Mutual */}
          <Link
            href="/contacto"
            className="group rounded-2xl border border-neutral-200/80 bg-white/80 p-6 shadow-sm transition-all hover:-translate-y-1 hover:border-neutral-300 hover:shadow-md dark:border-white/10 dark:bg-white/[0.03]"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-neutral-100 text-neutral-700 dark:bg-white/10 dark:text-neutral-300">
              <svg
                className="h-6 w-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={1.8}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                />
              </svg>
            </div>
            <h2 className="mt-4 text-base font-bold text-neutral-900 group-hover:text-brand-700 dark:text-white dark:group-hover:text-brand-300">
              Mesa de Ayuda
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-neutral-500 dark:text-neutral-400">
              Contactá a la secretaría por consultas de convenios, facturación o modificaciones en
              tu perfil.
            </p>
          </Link>
        </div>
      </div>
    </div>
  );
}
