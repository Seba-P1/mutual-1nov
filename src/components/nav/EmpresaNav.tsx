'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

import type { UsuarioActual } from '@/types/dominio';
import { BotonCerrarSesion } from './BotonCerrarSesion';
import { SelectorZona } from './SelectorZona';

export function EmpresaNav({ usuario }: { usuario: UsuarioActual }) {
  const pathname = usePathname();
  const esInicio = pathname === '/empresa';

  return (
    <header className="sticky top-0 z-30 border-b border-neutral-200/60 bg-white/65 backdrop-blur-xl backdrop-saturate-150 dark:border-white/10 dark:bg-brand-950/65">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-6">
          <Link href="/empresa" className="flex items-center gap-3">
            <Image
              src="/imagenes/logo-mutual.png"
              alt="Logo Mutual 1° de Noviembre"
              width={38}
              height={38}
              className="h-9 w-9 object-contain shrink-0"
            />
            <div>
              <span className="block text-[11px] font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                Mutual 1° de Noviembre
              </span>
              <span className="block text-sm font-bold text-neutral-900 dark:text-white leading-tight">
                Portal de Empresas
              </span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-2">
            <Link
              href="/empresa"
              className={`rounded-xl px-3.5 py-2 text-xs font-bold ${
                esInicio
                  ? 'bg-brand-50 text-brand-700 dark:bg-brand-900 dark:text-white'
                  : 'text-neutral-600 hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-brand-900'
              }`}
            >
              Mis planillas
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-3">
          <SelectorZona usuario={usuario} zonaActual="empresa" />
          <div className="hidden sm:block text-right">
            <span className="block text-xs font-bold text-neutral-900 dark:text-white">
              {usuario.nombre} {usuario.apellido}
            </span>
            <span className="block text-[11px] text-neutral-500 dark:text-neutral-400">
              Empleador adherido
            </span>
          </div>
          <div className="border-l border-neutral-200 pl-3 dark:border-white/10">
            <BotonCerrarSesion />
          </div>
        </div>
      </div>
    </header>
  );
}
