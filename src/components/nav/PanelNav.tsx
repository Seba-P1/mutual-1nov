'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { UsuarioActual } from '@/types/dominio';
import { BotonCerrarSesion } from './BotonCerrarSesion';
import { SelectorZona } from './SelectorZona';

function tieneCapacidad(usuario: UsuarioActual, capacidad: string): boolean {
  return usuario.capacidades.includes(capacidad);
}

interface PanelNavProps {
  usuario: UsuarioActual;
  children: React.ReactNode;
}

export function PanelNav({ usuario, children }: PanelNavProps) {
  const pathname = usePathname();
  const [menuMovilAbierto, setMenuMovilAbierto] = useState(false);

  const puedeVerAfiliados =
    tieneCapacidad(usuario, 'afiliados.ver') || tieneCapacidad(usuario, 'afiliados.editar');
  const puedeVerComercios =
    tieneCapacidad(usuario, 'comercios.ver') || tieneCapacidad(usuario, 'comercios.editar');
  const puedeVerSolicitudes =
    tieneCapacidad(usuario, 'solicitudes.afiliacion.gestionar') ||
    tieneCapacidad(usuario, 'solicitudes.comercio.gestionar');

  const navItems = [
    {
      grupo: 'General',
      items: [
        {
          nombre: 'Tablero Principal',
          href: '/panel',
          exact: true,
          icono: (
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
                d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"
              />
            </svg>
          ),
          mostrar: true,
        },
      ],
    },
    {
      grupo: 'Padrón y Convenios',
      items: [
        {
          nombre: 'Afiliados',
          href: '/panel/afiliados',
          exact: false,
          icono: (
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
                d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
              />
            </svg>
          ),
          mostrar: puedeVerAfiliados,
        },
        {
          nombre: 'Comercios',
          href: '/panel/comercios',
          exact: false,
          icono: (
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
                d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
              />
            </svg>
          ),
          mostrar: puedeVerComercios,
        },
        {
          nombre: 'Solicitudes',
          href: '/panel/solicitudes',
          exact: false,
          icono: (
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
                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              />
            </svg>
          ),
          mostrar: puedeVerSolicitudes,
        },
      ],
    },
    {
      grupo: 'Operaciones y Sistema',
      items: [
        {
          nombre: 'Actividad de Escaneos',
          href: '/panel/actividad',
          exact: false,
          icono: (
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
                d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01"
              />
            </svg>
          ),
          mostrar: true,
        },
        {
          nombre: 'Módulos del Sistema',
          href: '/panel/modulos',
          exact: false,
          icono: (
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
                d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
              />
            </svg>
          ),
          mostrar: true,
        },
      ],
    },
  ];

  return (
    <div className="flex min-h-screen bg-neutral-50/50 dark:bg-neutral-950">
      {/* SIDEBAR DESKTOP */}
      <aside className="hidden lg:flex w-64 flex-col justify-between border-r border-neutral-200/80 bg-white/70 backdrop-blur-xl dark:border-white/10 dark:bg-neutral-900/70 p-5">
        <div className="space-y-6">
          {/* Logo y Encabezado de la Mutual */}
          <Link
            href="/panel"
            className="flex items-center gap-3 transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 rounded-xl p-1"
          >
            <Image
              src="/imagenes/logo-mutual.png"
              alt="Logo Mutual 1° de Noviembre"
              width={40}
              height={36}
              className="h-10 w-auto object-contain shrink-0 drop-shadow-xs"
            />
            <div>
              <span className="block text-[11px] font-bold uppercase tracking-wider text-neutral-400">
                Mutual Unidad
              </span>
              <span className="block text-sm font-extrabold text-neutral-900 dark:text-white leading-tight">
                Panel de Control
              </span>
            </div>
          </Link>

          {/* Menú de Navegación por Grupos */}
          <nav className="space-y-5" aria-label="Navegación principal del panel">
            {navItems.map((seccion) => {
              const itemsVisibles = seccion.items.filter((i) => i.mostrar);
              if (itemsVisibles.length === 0) return null;

              return (
                <div key={seccion.grupo} className="space-y-1">
                  <span className="block px-3 text-[10px] font-extrabold uppercase tracking-wider text-neutral-400">
                    {seccion.grupo}
                  </span>
                  {itemsVisibles.map((item) => {
                    const activo = item.exact
                      ? pathname === item.href
                      : pathname.startsWith(item.href);

                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        className={`flex items-center gap-3 rounded-xl px-3 py-2 text-xs font-bold transition-all ${
                          activo
                            ? 'bg-brand-50 text-brand-700 shadow-sm dark:bg-brand-950/40 dark:text-brand-300'
                            : 'text-neutral-600 hover:bg-neutral-100/70 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-800/60 dark:hover:text-white'
                        }`}
                      >
                        <span
                          className={
                            activo ? 'text-brand-600 dark:text-brand-400' : 'text-neutral-400'
                          }
                        >
                          {item.icono}
                        </span>
                        <span>{item.nombre}</span>
                      </Link>
                    );
                  })}
                </div>
              );
            })}

            {/* Acceso Directo al Directorio */}
            <div className="pt-2">
              <span className="block px-3 text-[10px] font-extrabold uppercase tracking-wider text-neutral-400">
                Sitio
              </span>
              <Link
                href="/directorio"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between rounded-xl px-3 py-2 text-xs font-bold text-neutral-600 hover:bg-neutral-100/70 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-800/60 dark:hover:text-white transition-all mt-1"
              >
                <div className="flex items-center gap-3">
                  <svg
                    className="h-4 w-4 text-neutral-400"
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
                </div>
                <span className="text-[10px] font-semibold text-neutral-400">↗</span>
              </Link>
            </div>
          </nav>
        </div>

        {/* Footer Sidebar: Usuario & Cerrar Sesión */}
        <div className="border-t border-neutral-200/80 dark:border-white/10 pt-4 space-y-3">
          <div className="flex items-center gap-3 px-1">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-100 text-xs font-black text-brand-800 dark:bg-brand-950 dark:text-brand-300">
              {usuario.nombre.slice(0, 1)}
              {usuario.apellido.slice(0, 1)}
            </div>
            <div className="min-w-0 flex-1">
              <span className="block truncate text-xs font-extrabold text-neutral-900 dark:text-white">
                {usuario.nombre} {usuario.apellido}
              </span>
              <span className="block text-[10px] text-neutral-400 font-semibold uppercase tracking-wider">
                Personal Mutual
              </span>
            </div>
          </div>

          <div className="px-1">
            <SelectorZona usuario={usuario} zonaActual="panel" />
          </div>

          <div className="px-1">
            <BotonCerrarSesion className="w-full justify-start py-1.5" />
          </div>
        </div>
      </aside>

      {/* CONTENIDO PRINCIPAL + HEADER MOBILE */}
      <div className="flex flex-1 flex-col min-w-0">
        {/* Header Superior Mobile */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-neutral-200/80 bg-white/70 px-4 backdrop-blur-xl lg:hidden dark:border-white/10 dark:bg-neutral-900/70">
          <Link href="/panel" className="flex items-center gap-2">
            <Image
              src="/imagenes/logo-mutual.png"
              alt="Logo Mutual"
              width={32}
              height={28}
              className="h-8 w-auto object-contain shrink-0"
            />
            <span className="text-sm font-extrabold text-neutral-900 dark:text-white">
              Panel Mutual
            </span>
          </Link>

          <div className="flex items-center gap-2">
            <SelectorZona usuario={usuario} zonaActual="panel" />

            <button
              type="button"
              onClick={() => setMenuMovilAbierto(!menuMovilAbierto)}
              className="rounded-xl border border-neutral-200 p-2 text-neutral-600 hover:bg-neutral-100 dark:border-white/10 dark:text-neutral-300 dark:hover:bg-neutral-800"
              aria-label="Abrir menú"
            >
              <svg
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>
        </header>

        {/* Drawer Móvil Desplegable */}
        {menuMovilAbierto && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            {/* Backdrop */}
            <div
              className="fixed inset-0 bg-black/60 backdrop-blur-sm"
              onClick={() => setMenuMovilAbierto(false)}
            />

            {/* Menú Lateral */}
            <div className="relative flex w-4/5 max-w-xs flex-1 flex-col justify-between bg-white p-5 shadow-2xl dark:bg-neutral-900">
              <div className="space-y-6">
                <div className="flex items-center justify-between border-b border-neutral-100 pb-4 dark:border-neutral-800">
                  <div className="flex items-center gap-2">
                    <Image
                      src="/imagenes/logo-mutual.png"
                      alt="Logo Mutual"
                      width={32}
                      height={28}
                      className="h-8 w-auto object-contain shrink-0"
                    />
                    <span className="text-sm font-extrabold text-neutral-900 dark:text-white">
                      Panel Mutual
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setMenuMovilAbierto(false)}
                    className="text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-200 p-1"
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

                <nav className="space-y-4">
                  {navItems.map((seccion) => {
                    const itemsVisibles = seccion.items.filter((i) => i.mostrar);
                    if (itemsVisibles.length === 0) return null;

                    return (
                      <div key={seccion.grupo} className="space-y-1">
                        <span className="block px-2 text-[10px] font-extrabold uppercase tracking-wider text-neutral-400">
                          {seccion.grupo}
                        </span>
                        {itemsVisibles.map((item) => (
                          <Link
                            key={item.href}
                            href={item.href}
                            onClick={() => setMenuMovilAbierto(false)}
                            className="flex items-center gap-3 rounded-xl px-3 py-2 text-xs font-bold text-neutral-700 hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-800"
                          >
                            <span className="text-neutral-400">{item.icono}</span>
                            <span>{item.nombre}</span>
                          </Link>
                        ))}
                      </div>
                    );
                  })}
                </nav>
              </div>

              <div className="border-t border-neutral-100 pt-4 dark:border-neutral-800">
                <div className="flex items-center gap-3 mb-3">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-100 text-xs font-black text-brand-800 dark:bg-brand-950 dark:text-brand-300">
                    {usuario.nombre.slice(0, 1)}
                    {usuario.apellido.slice(0, 1)}
                  </div>
                  <div className="min-w-0">
                    <span className="block truncate text-xs font-extrabold text-neutral-900 dark:text-white">
                      {usuario.nombre} {usuario.apellido}
                    </span>
                    <span className="block text-[10px] text-neutral-400">Personal Autorizado</span>
                  </div>
                </div>
                <BotonCerrarSesion />
              </div>
            </div>
          </div>
        )}

        {/* Área del Contenido */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
