'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { UsuarioActual } from '@/types/dominio';
import { SelectorTema } from '@/components/ui/SelectorTema';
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
  const puedeVerRecibos = tieneCapacidad(usuario, 'recibos.ver');
  const puedeVerOperaciones = tieneCapacidad(usuario, 'operaciones.ver_todas');
  const puedeCrearOperaciones = tieneCapacidad(usuario, 'operaciones.crear');
  const puedeImportarCompromisos = tieneCapacidad(usuario, 'compromisos.importar');
  const puedeVerLiquidaciones = tieneCapacidad(usuario, 'liquidaciones.ver');
  const puedeVerCuotaSocial = tieneCapacidad(usuario, 'cuota_social.ver');
  const puedeVerFacturacion = tieneCapacidad(usuario, 'facturacion.ver');
  const puedeVerEmpresas = tieneCapacidad(usuario, 'config.calendario.editar');
  const puedeVerRubros = tieneCapacidad(usuario, 'contenido.editar');
  const puedeVerUsuarios =
    tieneCapacidad(usuario, 'usuarios.gestionar') || tieneCapacidad(usuario, 'config.roles.editar');
  const puedeVerConfig = tieneCapacidad(usuario, 'config.ver');
  const puedeVerReportes = tieneCapacidad(usuario, 'reportes.ver');
  const puedeVerActividad = tieneCapacidad(usuario, 'actividad.ver');
  const esSuperAdmin = usuario.roles.some((r) => r.rol === 'super_admin' && r.activo);

  const iconoLista = (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
    </svg>
  );

  const navItems = [
    {
      grupo: 'General',
      items: [
        {
          nombre: 'Tablero Principal',
          href: '/panel',
          exact: true,
          icono: iconoLista,
          mostrar: true,
        },
        {
          nombre: 'Reportes',
          href: '/panel/reportes',
          exact: false,
          icono: iconoLista,
          mostrar: puedeVerReportes,
        },
      ],
    },
    {
      grupo: 'Padrón y Convenios',
      items: [
        {
          nombre: 'Afiliados',
          href: '/panel/afiliados',
          exact: true,
          icono: iconoLista,
          mostrar: puedeVerAfiliados,
        },
        {
          nombre: 'Compromisos Previos',
          href: '/panel/afiliados/compromisos',
          exact: false,
          icono: iconoLista,
          mostrar: puedeImportarCompromisos,
        },
        {
          nombre: 'Empresas y Feriados',
          href: '/panel/empresas',
          exact: false,
          icono: iconoLista,
          mostrar: puedeVerEmpresas,
        },
        {
          nombre: 'Comercios',
          href: '/panel/comercios',
          exact: true,
          icono: iconoLista,
          mostrar: puedeVerComercios,
        },
        {
          nombre: 'Facturación Comercios',
          href: '/panel/comercios/facturacion',
          exact: false,
          icono: iconoLista,
          mostrar: puedeVerFacturacion,
        },
        {
          nombre: 'Rubros Públicos',
          href: '/panel/rubros',
          exact: false,
          icono: iconoLista,
          mostrar: puedeVerRubros,
        },
        {
          nombre: 'Solicitudes',
          href: '/panel/solicitudes',
          exact: false,
          icono: iconoLista,
          mostrar: puedeVerSolicitudes,
        },
      ],
    },
    {
      grupo: 'Financiación y Cobros',
      items: [
        {
          nombre: 'Recibos de Sueldo',
          href: '/panel/recibos',
          exact: false,
          icono: iconoLista,
          mostrar: puedeVerRecibos,
        },
        {
          nombre: 'Aprobaciones',
          href: '/panel/aprobaciones',
          exact: false,
          icono: iconoLista,
          mostrar: puedeVerOperaciones,
        },
        {
          nombre: 'Operaciones',
          href: '/panel/operaciones',
          exact: false,
          icono: iconoLista,
          mostrar: puedeVerOperaciones,
        },
        {
          nombre: 'Cargar Presupuesto',
          href: '/panel/presupuestos/nuevo',
          exact: false,
          icono: iconoLista,
          mostrar: puedeCrearOperaciones,
        },
        {
          nombre: 'Orden por Monto',
          href: '/panel/ordenes/nueva',
          exact: false,
          icono: iconoLista,
          mostrar: puedeCrearOperaciones,
        },
        {
          nombre: 'Liquidaciones',
          href: '/panel/liquidaciones',
          exact: false,
          icono: iconoLista,
          mostrar: puedeVerLiquidaciones,
        },
        {
          nombre: 'Planes y Simulador',
          href: '/panel/simulador',
          exact: false,
          icono: iconoLista,
          mostrar: puedeVerConfig,
        },
        {
          nombre: 'Cuota Social',
          href: '/panel/cuota-social',
          exact: false,
          icono: iconoLista,
          mostrar: puedeVerCuotaSocial,
        },
      ],
    },
    {
      grupo: 'Sistema y Control',
      items: [
        {
          nombre: 'Usuarios y Roles',
          href: '/panel/usuarios',
          exact: false,
          icono: iconoLista,
          mostrar: puedeVerUsuarios,
        },
        {
          nombre: 'Configuración',
          href: '/panel/configuracion',
          exact: false,
          icono: iconoLista,
          mostrar: puedeVerConfig,
        },
        {
          nombre: 'Módulos',
          href: '/panel/modulos',
          exact: false,
          icono: iconoLista,
          mostrar: puedeVerConfig,
        },
        {
          nombre: 'Actividad QR',
          href: '/panel/actividad',
          exact: false,
          icono: iconoLista,
          mostrar: puedeVerActividad,
        },
        {
          nombre: 'Auditoría',
          href: '/panel/auditoria',
          exact: false,
          icono: iconoLista,
          mostrar: esSuperAdmin,
        },
        {
          nombre: 'Etapas Proyecto',
          href: '/panel/etapas-proyecto',
          exact: false,
          icono: iconoLista,
          mostrar: esSuperAdmin,
        },
      ],
    },
  ];

  return (
    <div className="flex min-h-screen bg-neutral-50 text-neutral-900 dark:bg-brand-950 dark:text-neutral-100">
      {/* SIDEBAR DESKTOP */}
      <aside className="hidden lg:flex w-64 shrink-0 flex-col justify-between border-r border-neutral-200 bg-white dark:border-white/10 dark:bg-brand-900 p-5">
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
                            ? 'border border-neutral-200 bg-neutral-100 text-neutral-900 shadow-xs dark:border-white/10 dark:bg-brand-800 dark:text-white'
                            : 'border border-transparent text-neutral-600 hover:bg-neutral-100/70 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-brand-800/60 dark:hover:text-white'
                        }`}
                      >
                        <span
                          className={
                            activo ? 'text-neutral-900 dark:text-accent-400' : 'text-neutral-400'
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

          <div className="px-1 flex items-center justify-between gap-2">
            <SelectorZona usuario={usuario} zonaActual="panel" />
            <SelectorTema compacto />
          </div>

          <div className="px-1">
            <BotonCerrarSesion className="w-full justify-start py-1.5" />
          </div>
        </div>
      </aside>

      {/* CONTENIDO PRINCIPAL + HEADER MOBILE */}
      <div className="flex flex-1 flex-col min-w-0">
        {/* Header Superior Mobile */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-neutral-200/60 bg-white/65 px-4 backdrop-blur-xl backdrop-saturate-150 lg:hidden dark:border-white/10 dark:bg-brand-900/65">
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
            <SelectorTema compacto />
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
