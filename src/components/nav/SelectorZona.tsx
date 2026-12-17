'use client';

import * as React from 'react';
import Link from 'next/link';
import { ROLES_POR_ZONA } from '@/lib/config';
import type { UsuarioActual } from '@/types/dominio';

interface SelectorZonaProps {
  usuario: UsuarioActual;
  zonaActual: 'afiliado' | 'comercio' | 'empresa' | 'panel';
}

interface ZonaOpcion {
  id: 'afiliado' | 'comercio' | 'empresa' | 'panel';
  nombre: string;
  href: string;
  subtitulo: string;
}

export function SelectorZona({ usuario, zonaActual }: SelectorZonaProps) {
  const [abierto, setAbierto] = React.useState(false);
  const containerRef = React.useRef<HTMLDivElement>(null);

  const nombresRoles = (usuario.roles || []).map((r) => r.rol);

  const zonasDisponibles: ZonaOpcion[] = [];

  const puedePanel = nombresRoles.some((r) => ROLES_POR_ZONA.panel.includes(r));
  if (puedePanel) {
    zonasDisponibles.push({
      id: 'panel',
      nombre: 'Panel Mutual',
      href: '/panel',
      subtitulo: 'Administración y padrón',
    });
  }

  const puedeEmpresa = nombresRoles.some((r) => ROLES_POR_ZONA.empresa.includes(r));
  if (puedeEmpresa) {
    zonasDisponibles.push({
      id: 'empresa',
      nombre: 'Portal Empresa',
      href: '/empresa',
      subtitulo: 'Liquidaciones y convenios',
    });
  }

  const puedeComercio = nombresRoles.some((r) => ROLES_POR_ZONA.comercio.includes(r));
  if (puedeComercio) {
    zonasDisponibles.push({
      id: 'comercio',
      nombre: 'Portal Comercio',
      href: '/comercio',
      subtitulo: 'Escaneo y ventas',
    });
  }

  const puedeAfiliado = nombresRoles.some((r) => ROLES_POR_ZONA.afiliado.includes(r));
  if (puedeAfiliado) {
    zonasDisponibles.push({
      id: 'afiliado',
      nombre: 'Portal Afiliado',
      href: '/afiliado',
      subtitulo: 'Credencial y beneficios',
    });
  }

  // Close on outside click
  React.useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setAbierto(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // If user has access to only 1 zone, don't show the switcher
  if (zonasDisponibles.length <= 1) {
    return null;
  }

  const zonaActiva = zonasDisponibles.find((z) => z.id === zonaActual) || zonasDisponibles[0];
  const otrasZonas = zonasDisponibles.filter((z) => z.id !== zonaActual);

  return (
    <div ref={containerRef} className="relative inline-block text-left">
      <button
        type="button"
        onClick={() => setAbierto((prev) => !prev)}
        aria-haspopup="true"
        aria-expanded={abierto}
        className="inline-flex min-h-[36px] items-center gap-2 rounded-xl border border-neutral-200/80 bg-white/70 px-3 py-1.5 text-xs font-semibold text-neutral-800 shadow-2xs backdrop-blur-md transition-all hover:bg-neutral-100 hover:border-brand-300 dark:border-white/10 dark:bg-white/5 dark:text-neutral-200 dark:hover:bg-white/10"
      >
        <span className="h-2 w-2 rounded-full bg-brand-500 ring-2 ring-brand-400/20" />
        <span className="truncate max-w-[120px] sm:max-w-none">{zonaActiva?.nombre}</span>
        <svg
          className={`h-3.5 w-3.5 text-neutral-400 transition-transform duration-200 ${
            abierto ? 'rotate-180' : ''
          }`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {abierto && (
        <div className="absolute right-0 z-50 mt-2 w-56 origin-top-right rounded-2xl border border-neutral-200/80 bg-white/95 p-1.5 shadow-xl backdrop-blur-xl transition-all dark:border-white/10 dark:bg-neutral-900/95">
          <div className="px-3 py-2 border-b border-neutral-100 dark:border-white/5">
            <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 dark:text-neutral-500">
              Cambiar de espacio
            </p>
          </div>
          <div className="py-1 space-y-0.5">
            {otrasZonas.map((zona) => (
              <Link
                key={zona.id}
                href={zona.href}
                onClick={() => setAbierto(false)}
                className="group flex flex-col rounded-xl px-3 py-2 text-left transition-colors hover:bg-neutral-100 dark:hover:bg-white/5"
              >
                <span className="text-xs font-semibold text-neutral-900 group-hover:text-brand-700 dark:text-neutral-100 dark:group-hover:text-brand-300">
                  {zona.nombre}
                </span>
                <span className="text-[11px] text-neutral-500 dark:text-neutral-400">
                  {zona.subtitulo}
                </span>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
