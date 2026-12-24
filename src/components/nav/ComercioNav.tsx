'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { UsuarioActual } from '@/types/dominio';
import { BotonCerrarSesion } from './BotonCerrarSesion';
import { SelectorZona } from './SelectorZona';

interface ComercioNavProps {
  usuario: UsuarioActual;
}

export function ComercioNav({ usuario }: ComercioNavProps) {
  const pathname = usePathname();

  const esEscanear = pathname.startsWith('/comercio/escanear');
  const esCotizar = pathname.startsWith('/comercio/cotizar');
  const esRetiros = pathname.startsWith('/comercio/retiros');
  const esHistorial = pathname.startsWith('/comercio/historial');
  const esEquipo = pathname.startsWith('/comercio/equipo');
  const esDirectorio = pathname.startsWith('/directorio');
  const esInicio = pathname === '/comercio';
  const puedeEquipo = usuario.capacidades.includes('comercio.gestionar_vendedores');

  return (
    <>
      {/* Header Desktop & Tablet */}
      <header className="sticky top-0 z-30 border-b border-neutral-200/60 bg-white/65 backdrop-blur-xl backdrop-saturate-150 dark:border-white/10 dark:bg-brand-950/65">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          {/* Logo / Marca */}
          <Link
            href="/comercio"
            className="flex items-center gap-3 transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 rounded-lg"
          >
            <Image
              src="/imagenes/logo-mutual.png"
              alt="Logo Mutual"
              width={38}
              height={34}
              className="h-9 w-auto object-contain shrink-0 drop-shadow-xs"
            />
            <div>
              <span className="block text-xs font-bold uppercase tracking-wider text-neutral-400">
                Mutual Unidad
              </span>
              <span className="block text-sm font-extrabold text-neutral-900 dark:text-white leading-tight">
                Punto de Venta
              </span>
            </div>
          </Link>

          {/* Navegación Desktop */}
          <nav className="hidden md:flex items-center gap-2">
            <Link
              href="/comercio/escanear"
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-all ${
                esEscanear
                  ? 'bg-emerald-600 text-white shadow-sm shadow-emerald-600/30'
                  : 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100 dark:bg-emerald-950/40 dark:text-emerald-300 dark:hover:bg-emerald-950/60'
              }`}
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
              <span>Escanear Credencial QR</span>
            </Link>

            <Link
              href="/comercio"
              className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold transition-all ${
                esInicio
                  ? 'bg-neutral-100 text-neutral-900 dark:bg-neutral-800 dark:text-white'
                  : 'text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-white'
              }`}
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
                  d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
                />
              </svg>
              <span>Panel</span>
            </Link>

            <Link
              href="/comercio/cotizar"
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition-colors ${
                esCotizar
                  ? 'bg-neutral-100 text-neutral-900 dark:bg-neutral-800 dark:text-white'
                  : 'text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-white'
              }`}
            >
              <span>Cotizar</span>
            </Link>

            <Link
              href="/comercio/retiros"
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition-colors ${
                esRetiros
                  ? 'bg-neutral-100 text-neutral-900 dark:bg-neutral-800 dark:text-white'
                  : 'text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-white'
              }`}
            >
              <span>Retiros</span>
            </Link>

            <Link
              href="/comercio/historial"
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition-colors ${
                esHistorial
                  ? 'bg-neutral-100 text-neutral-900 dark:bg-neutral-800 dark:text-white'
                  : 'text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-white'
              }`}
            >
              <span>Historial</span>
            </Link>

            {puedeEquipo && (
              <Link
                href="/comercio/equipo"
                className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition-colors ${
                  esEquipo
                    ? 'bg-neutral-100 text-neutral-900 dark:bg-neutral-800 dark:text-white'
                    : 'text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-white'
                }`}
              >
                <span>Equipo</span>
              </Link>
            )}

            <Link
              href="/directorio"
              className="inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-white transition-all"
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
                  d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                />
              </svg>
              <span>Ver Directorio</span>
            </Link>
          </nav>

          {/* Usuario & Logout */}
          <div className="flex items-center gap-3">
            <SelectorZona usuario={usuario} zonaActual="comercio" />

            <div className="text-right hidden sm:block">
              <span className="block text-xs font-extrabold text-neutral-900 dark:text-white">
                {usuario.nombre} {usuario.apellido}
              </span>
              <span className="block text-[11px] text-emerald-700 dark:text-emerald-400 font-semibold">
                Mostrador Comercio
              </span>
            </div>

            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-xs font-bold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
              {usuario.nombre.slice(0, 1)}
              {usuario.apellido.slice(0, 1)}
            </div>

            <div className="hidden sm:block pl-2 border-l border-neutral-200 dark:border-white/10">
              <BotonCerrarSesion />
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Navegación móvil del comercio"
        className="fixed bottom-0 left-0 right-0 z-40 border-t border-neutral-200/80 bg-white/90 md:hidden dark:border-white/10 dark:bg-neutral-900/90 pb-[env(safe-area-inset-bottom)]"
      >
        <div className="mx-auto grid h-16 max-w-md grid-cols-3 items-center px-4">
          {/* 1. Inicio */}
          <Link
            href="/comercio"
            className={`flex flex-col items-center justify-center gap-1 min-h-[48px] py-1 transition-all ${
              esInicio
                ? 'text-emerald-700 dark:text-emerald-400 font-bold'
                : 'text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white'
            }`}
          >
            <div
              className={`flex h-8 w-8 items-center justify-center rounded-xl transition-all ${
                esInicio
                  ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                  : 'text-neutral-500'
              }`}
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
                  d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
                />
              </svg>
            </div>
            <span className="text-[11px] leading-tight">Inicio</span>
          </Link>

          {/* 2. Escáner QR (Botón Destacado) */}
          <Link
            href="/comercio/escanear"
            className={`flex flex-col items-center justify-center gap-1 min-h-[48px] py-1 transition-all ${
              esEscanear
                ? 'text-emerald-700 dark:text-emerald-400 font-bold'
                : 'text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white'
            }`}
          >
            <div
              className={`flex h-9 w-9 items-center justify-center rounded-2xl transition-all ${
                esEscanear
                  ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/30'
                  : 'bg-emerald-500 text-white shadow-md shadow-emerald-500/20'
              }`}
            >
              <svg
                className="h-5 w-5"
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
            <span className="text-[11px] leading-tight font-bold">Escanear</span>
          </Link>

          {/* 3. Directorio */}
          <Link
            href="/directorio"
            className={`flex flex-col items-center justify-center gap-1 min-h-[48px] py-1 transition-all ${
              esDirectorio
                ? 'text-emerald-700 dark:text-emerald-400 font-bold'
                : 'text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white'
            }`}
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-xl transition-all text-neutral-500">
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
                  d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
                />
              </svg>
            </div>
            <span className="text-[11px] leading-tight">Directorio</span>
          </Link>
        </div>
      </nav>
    </>
  );
}
