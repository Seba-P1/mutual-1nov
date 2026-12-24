'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { UsuarioActual } from '@/types/dominio';
import { BotonCerrarSesion } from './BotonCerrarSesion';
import { SelectorZona } from './SelectorZona';

interface AfiliadoNavProps {
  usuario: UsuarioActual;
}

export function AfiliadoNav({ usuario }: AfiliadoNavProps) {
  const pathname = usePathname();

  const esCredencial = pathname.startsWith('/afiliado/credencial');
  const esActividad = pathname.startsWith('/afiliado/actividad');
  const esAvisos = pathname.startsWith('/afiliado/avisos');
  const esPerfil = pathname.startsWith('/afiliado/perfil');
  const esDirectorio = pathname.startsWith('/directorio');
  const esInicio = pathname === '/afiliado';

  return (
    <>
      {/* Barra Superior / Header Desktop & Tablet */}
      <header className="sticky top-0 z-30 border-b border-neutral-200/60 bg-white/65 backdrop-blur-xl backdrop-saturate-150 dark:border-white/10 dark:bg-brand-950/65">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          {/* Logo / Marca */}
          <Link
            href="/afiliado"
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
                Portal Afiliados
              </span>
            </div>
          </Link>

          {/* Navegación Desktop */}
          <nav className="hidden md:flex items-center gap-1">
            <Link
              href="/afiliado/credencial"
              className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold transition-all ${
                esCredencial
                  ? 'bg-brand-50 text-brand-700 dark:bg-brand-950/40 dark:text-brand-300'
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
                  d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z"
                />
              </svg>
              <span>Mi Credencial QR</span>
            </Link>

            <Link
              href="/directorio"
              className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold transition-all ${
                esDirectorio
                  ? 'bg-brand-50 text-brand-700 dark:bg-brand-950/40 dark:text-brand-300'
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
                  d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
                />
              </svg>
              <span>Convenios y Comercios</span>
            </Link>

            <Link
              href="/afiliado/actividad"
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition-colors ${
                esActividad
                  ? 'bg-brand-50 text-brand-700 dark:bg-brand-950/40 dark:text-brand-300'
                  : 'text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-white'
              }`}
            >
              <span>Actividad</span>
            </Link>

            <Link
              href="/afiliado/avisos"
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition-colors ${
                esAvisos
                  ? 'bg-brand-50 text-brand-700 dark:bg-brand-950/40 dark:text-brand-300'
                  : 'text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-white'
              }`}
            >
              <span>Avisos</span>
            </Link>

            <Link
              href="/afiliado/perfil"
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition-colors ${
                esPerfil
                  ? 'bg-brand-50 text-brand-700 dark:bg-brand-950/40 dark:text-brand-300'
                  : 'text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-white'
              }`}
            >
              <span>Perfil</span>
            </Link>

            <Link
              href="/afiliado"
              className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold transition-all ${
                esInicio
                  ? 'bg-brand-50 text-brand-700 dark:bg-brand-950/40 dark:text-brand-300'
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
              <span>Inicio</span>
            </Link>
          </nav>

          {/* Perfil & Logout */}
          <div className="flex items-center gap-3">
            <SelectorZona usuario={usuario} zonaActual="afiliado" />

            <div className="text-right hidden sm:block">
              <span className="block text-xs font-extrabold text-neutral-900 dark:text-white">
                {usuario.nombre} {usuario.apellido}
              </span>
              <span className="block text-[11px] text-neutral-400 font-tabular">
                {usuario.dni ? `DNI ${usuario.dni}` : 'Afiliado'}
              </span>
            </div>

            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-neutral-200 text-xs font-bold text-neutral-700 dark:bg-neutral-800 dark:text-neutral-200">
              {usuario.nombre.slice(0, 1)}
              {usuario.apellido.slice(0, 1)}
            </div>

            <div className="hidden sm:block pl-2 border-l border-neutral-200 dark:border-white/10">
              <BotonCerrarSesion />
            </div>
          </div>
        </div>
      </header>

      {/* Barra de Navegación Inferior (Mobile Bottom Nav) */}
      <nav
        aria-label="Navegación móvil del afiliado"
        className="fixed bottom-0 left-0 right-0 z-40 border-t border-neutral-200/80 bg-white/90 md:hidden dark:border-white/10 dark:bg-neutral-900/90 pb-[env(safe-area-inset-bottom)]"
      >
        <div className="mx-auto grid h-16 max-w-md grid-cols-3 items-center px-4">
          {/* 1. Credencial QR (Botón Destacado) */}
          <Link
            href="/afiliado/credencial"
            className={`flex flex-col items-center justify-center gap-1 min-h-[48px] py-1 transition-all ${
              esCredencial
                ? 'text-brand-700 dark:text-brand-400 font-bold'
                : 'text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white'
            }`}
          >
            <div
              className={`flex h-8 w-8 items-center justify-center rounded-xl transition-all ${
                esCredencial
                  ? 'bg-brand-500 text-white shadow-md shadow-brand-500/25'
                  : 'bg-neutral-100 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300'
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
            </div>
            <span className="text-[11px] leading-tight">Credencial</span>
          </Link>

          {/* 2. Convenios / Comercios */}
          <Link
            href="/directorio"
            className={`flex flex-col items-center justify-center gap-1 min-h-[48px] py-1 transition-all ${
              esDirectorio
                ? 'text-brand-700 dark:text-brand-400 font-bold'
                : 'text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white'
            }`}
          >
            <div
              className={`flex h-8 w-8 items-center justify-center rounded-xl transition-all ${
                esDirectorio
                  ? 'bg-brand-50 text-brand-700 dark:bg-brand-950/60 dark:text-brand-300'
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
                  d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
                />
              </svg>
            </div>
            <span className="text-[11px] leading-tight">Comercios</span>
          </Link>

          {/* 3. Inicio / Mi Cuenta */}
          <Link
            href="/afiliado"
            className={`flex flex-col items-center justify-center gap-1 min-h-[48px] py-1 transition-all ${
              esInicio
                ? 'text-brand-700 dark:text-brand-400 font-bold'
                : 'text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white'
            }`}
          >
            <div
              className={`flex h-8 w-8 items-center justify-center rounded-xl transition-all ${
                esInicio
                  ? 'bg-brand-50 text-brand-700 dark:bg-brand-950/60 dark:text-brand-300'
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
                  d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                />
              </svg>
            </div>
            <span className="text-[11px] leading-tight">Mi Cuenta</span>
          </Link>
        </div>
      </nav>
    </>
  );
}
