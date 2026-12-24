'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';

import { SelectorTema } from '@/components/ui/SelectorTema';

const ENLACES = [
  { href: '/directorio', label: 'Comercios' },
  { href: '/afiliarse', label: 'Afiliarse' },
  { href: '/adherir-comercio', label: 'Adherir Comercio' },
  { href: '/institucional', label: 'Institucional' },
  { href: '/contacto', label: 'Contacto' },
];

interface SesionHeader {
  autenticado: boolean;
  nombre?: string;
  inicial?: string;
  destino?: string;
}

export function PublicHeader() {
  const pathname = usePathname();
  const [menuAbierto, setMenuAbierto] = useState(false);
  const [sesion, setSesion] = useState<SesionHeader | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/sesion-publica', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: SesionHeader | null) => {
        if (!cancelled && data?.autenticado) setSesion(data);
        else if (!cancelled) setSesion({ autenticado: false });
      })
      .catch(() => {
        if (!cancelled) setSesion({ autenticado: false });
      });
    return () => {
      cancelled = true;
    };
  }, [pathname]);

  useEffect(() => {
    if (!menuAbierto) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuAbierto(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuAbierto]);

  const esFullBleed =
    pathname === '/' || (pathname.startsWith('/directorio/') && pathname !== '/directorio/');

  return (
    <>
      <a
        href="#contenido-principal"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-brand-700 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white focus:shadow-lg"
      >
        Saltar al contenido
      </a>

      <header className="fixed inset-x-0 top-0 z-40 border-b border-neutral-200/60 bg-white/70 backdrop-blur-xl backdrop-saturate-150 dark:border-white/10 dark:bg-brand-950/55">
        <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-4 px-4 sm:h-[72px] sm:px-6">
          {/* Marca */}
          <Link
            href="/"
            className="flex shrink-0 items-center gap-3 transition-opacity duration-150 hover:opacity-90"
          >
            <Image
              src="/imagenes/logo-mutual.png"
              alt="Escudo Asociación Mutual Unidad 1° de Noviembre"
              width={40}
              height={40}
              className="h-10 w-10 object-contain shrink-0"
              priority
            />
            <div className="flex flex-col leading-tight">
              <span className="text-base sm:text-[18px] font-semibold tracking-tight text-neutral-900 dark:text-white whitespace-nowrap">
                Mutual 1° de Noviembre
              </span>
              <span className="hidden sm:block text-[12px] font-semibold tracking-wider text-neutral-500 uppercase dark:text-neutral-400">
                Red de Beneficios
              </span>
            </div>
          </Link>

          {/* Navegación Desktop >= 1024px */}
          <nav className="hidden lg:flex items-center gap-2" aria-label="Navegación principal">
            {ENLACES.map((enlace) => {
              const activo = pathname === enlace.href || pathname.startsWith(`${enlace.href}/`);
              return (
                <Link
                  key={enlace.href}
                  href={enlace.href}
                  className={`inline-flex h-11 items-center px-3 text-[16px] font-medium whitespace-nowrap transition-colors duration-150 ${
                    activo
                      ? 'border-b-2 border-accent-500 text-brand-700 dark:text-accent-400'
                      : 'border-b-2 border-transparent text-neutral-700 hover:text-brand-700 dark:text-neutral-200 dark:hover:text-accent-400'
                  }`}
                >
                  {enlace.label}
                </Link>
              );
            })}
          </nav>

          {/* Acciones derecha desktop */}
          <div className="hidden lg:flex items-center gap-3 shrink-0">
            <SelectorTema />
            {sesion?.autenticado ? (
              <Link
                href={sesion.destino ?? '/panel'}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-brand-800 px-4 text-[15px] font-semibold text-white transition-colors duration-150 hover:bg-brand-900 dark:bg-brand-700 dark:hover:bg-brand-600 whitespace-nowrap"
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white/20 text-xs font-bold">
                  {sesion.inicial ?? 'M'}
                </span>
                <span>{sesion.nombre}</span>
              </Link>
            ) : (
              <Link
                href="/ingresar"
                className="inline-flex h-11 items-center justify-center rounded-xl bg-brand-700 px-5 text-[16px] font-semibold text-white transition-colors duration-150 hover:bg-brand-800 dark:bg-brand-600 dark:hover:bg-brand-700"
              >
                Ingresar
              </Link>
            )}
          </div>

          {/* Controles móvil / tableta (< 1024px) */}
          <div className="flex items-center gap-2 lg:hidden">
            <SelectorTema compacto />
            <button
              type="button"
              onClick={() => setMenuAbierto(true)}
              aria-label="Abrir menú de navegación"
              aria-expanded={menuAbierto}
              className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-neutral-200 bg-white text-neutral-800 dark:border-white/15 dark:bg-brand-900 dark:text-white cursor-pointer"
            >
              <svg
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
                aria-hidden="true"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>
        </div>
      </header>
      {!esFullBleed && <div aria-hidden="true" className="h-16 sm:h-[72px]" />}

      {/* Menú lateral tableta y celular (320px sólido, Escape para cerrar) */}
      {menuAbierto && (
        <div
          className="fixed inset-0 z-50 flex justify-end lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Menú principal"
        >
          <div className="fixed inset-0 bg-neutral-950/60" onClick={() => setMenuAbierto(false)} />
          <div className="relative z-10 flex h-full w-80 max-w-full flex-col justify-between border-l border-neutral-200 bg-white p-6 shadow-xl dark:border-white/10 dark:bg-brand-950">
            <div className="space-y-6">
              <div className="flex items-center justify-between border-b border-neutral-200 pb-4 dark:border-white/10">
                <span className="text-base font-bold text-neutral-900 dark:text-white">Menú</span>
                <button
                  type="button"
                  onClick={() => setMenuAbierto(false)}
                  aria-label="Cerrar menú"
                  autoFocus
                  className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-neutral-200 text-neutral-700 dark:border-white/15 dark:text-neutral-200 cursor-pointer"
                >
                  <svg
                    className="h-5 w-5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <nav className="flex flex-col" aria-label="Navegación móvil">
                {ENLACES.map((enlace) => {
                  const activo = pathname === enlace.href || pathname.startsWith(`${enlace.href}/`);
                  return (
                    <Link
                      key={enlace.href}
                      href={enlace.href}
                      onClick={() => setMenuAbierto(false)}
                      className={`flex h-14 items-center border-b border-neutral-100 px-2 text-[18px] font-medium dark:border-white/5 ${
                        activo
                          ? 'text-brand-700 font-semibold dark:text-accent-400'
                          : 'text-neutral-800 dark:text-neutral-200'
                      }`}
                    >
                      {enlace.label}
                    </Link>
                  );
                })}
              </nav>

              <div className="pt-2">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                  Apariencia
                </p>
                <SelectorTema />
              </div>
            </div>

            {sesion?.autenticado ? (
              <Link
                href={sesion.destino ?? '/panel'}
                onClick={() => setMenuAbierto(false)}
                className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-brand-800 text-[16px] font-semibold text-white hover:bg-brand-900 dark:bg-brand-700"
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white/20 text-xs font-bold">
                  {sesion.inicial ?? 'M'}
                </span>
                <span>{sesion.nombre}</span>
              </Link>
            ) : (
              <Link
                href="/ingresar"
                onClick={() => setMenuAbierto(false)}
                className="inline-flex h-12 w-full items-center justify-center rounded-xl bg-brand-700 text-[16px] font-semibold text-white hover:bg-brand-800 dark:bg-brand-600"
              >
                Ingresar
              </Link>
            )}
          </div>
        </div>
      )}
    </>
  );
}
