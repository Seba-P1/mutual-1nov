'use client';

import { useEffect, useId, useRef, useState, useTransition } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';

import { normalizarRutaImagenComercio } from '@/lib/formato';
import type { EstadoComercio } from '@/types/db.types';
import type {
  ComercioPanelItem,
  ComercioDetallePanel,
  RubroOption,
  SucursalItem,
} from '@/lib/queries/comercios';
import {
  activarAccesoComercioPanelAction,
  actualizarPerfilComercioAction,
  cambiarPublicacionComercioAction,
  cambiarEstadoComercioAction,
  guardarSucursalAction,
  eliminarSucursalAction,
} from './actions';
import { GaleriaComercioClient } from './[id]/galeria/GaleriaComercioClient';

interface GestionComerciosProps {
  comercios: ComercioPanelItem[];
  total: number;
  pagina: number;
  totalPaginas: number;
  rubros: RubroOption[];
  comercioSeleccionado: ComercioDetallePanel | null;
  filtros: {
    busqueda?: string | undefined;
    rubro?: string | undefined;
    estado?: EstadoComercio | undefined;
    publicado?: boolean | undefined;
  };
}

export function GestionComercios({
  comercios,
  total,
  pagina,
  totalPaginas,
  rubros,
  comercioSeleccionado,
  filtros,
}: GestionComerciosProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const formId = useId();

  const tabActiva: 'lista' | 'editor' = comercioSeleccionado ? 'editor' : 'lista';
  const [cargandoId, setCargandoId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  // Scroll smoothly to top when opening a merchant editor
  useEffect(() => {
    if (comercioSeleccionado?.id) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [comercioSeleccionado?.id]);

  const cargandoActual =
    cargandoId !== null && cargandoId !== comercioSeleccionado?.id ? cargandoId : null;
  const [mensajeFeedback, setMensajeFeedback] = useState<{
    tipo: 'exito' | 'error';
    texto: string;
  } | null>(null);

  // Modal para agregar o editar sucursal
  const [modalSucursalAbierto, setModalSucursalAbierto] = useState(false);
  const [sucursalParaEditar, setSucursalParaEditar] = useState<SucursalItem | null>(null);

  // Activación directa de administrador de comercio
  const [contactoDni, setContactoDni] = useState('');
  const [contactoNombre, setContactoNombre] = useState('');
  const [contactoApellido, setContactoApellido] = useState('');
  const [contactoTelefono, setContactoTelefono] = useState(
    comercioSeleccionado?.whatsapp ?? comercioSeleccionado?.telefono ?? '',
  );
  const [infoAccesoComercio, setInfoAccesoComercio] = useState<{
    dni: string;
    claveTemporal: string;
    whatsappUrl: string;
  } | null>(null);

  // Filtros de búsqueda
  const [busqueda, setBusqueda] = useState(filtros.busqueda ?? '');
  const [rubroFiltro, setRubroFiltro] = useState(filtros.rubro ?? '');
  const [estadoFiltro, setEstadoFiltro] = useState(filtros.estado ?? '');
  const [publicadoFiltro, setPublicadoFiltro] = useState<string>(
    typeof filtros.publicado === 'boolean' ? String(filtros.publicado) : '',
  );
  const debounceBusquedaRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const ultimaBusquedaRef = useRef((filtros.busqueda ?? '').trim());

  // Live smart search as you type (250ms debounce)
  useEffect(() => {
    const limpia = busqueda.trim();
    if (limpia === ultimaBusquedaRef.current) return;
    if (debounceBusquedaRef.current) clearTimeout(debounceBusquedaRef.current);
    debounceBusquedaRef.current = setTimeout(() => {
      ultimaBusquedaRef.current = limpia;
      const params = new URLSearchParams(searchParams.toString());
      params.set('pagina', '1');
      if (limpia) params.set('q', limpia);
      else params.delete('q');
      startTransition(() => {
        router.push(`/panel/comercios?${params.toString()}`);
      });
    }, 250);
    return () => {
      if (debounceBusquedaRef.current) clearTimeout(debounceBusquedaRef.current);
    };
  }, [busqueda, searchParams, router]);

  function aplicarFiltros(novosParams: Record<string, string | undefined>) {
    const params = new URLSearchParams(searchParams.toString());
    params.set('pagina', '1');

    Object.entries(novosParams).forEach(([k, v]) => {
      const urlKey = k === 'busqueda' ? 'q' : k;
      if (v !== undefined && v !== '') {
        params.set(urlKey, v);
      } else {
        params.delete(urlKey);
      }
    });

    startTransition(() => {
      router.push(`/panel/comercios?${params.toString()}`);
    });
  }

  function cambiarPagina(nuevaPagina: number) {
    const params = new URLSearchParams(searchParams.toString());
    params.set('pagina', String(nuevaPagina));
    startTransition(() => {
      router.push(`/panel/comercios?${params.toString()}`);
    });
  }

  function handleTogglePublicacion(comercio: ComercioPanelItem) {
    const nuevoEstado = !comercio.perfil_publico;
    startTransition(async () => {
      const res = await cambiarPublicacionComercioAction(comercio.id, nuevoEstado);
      if (res.ok) {
        setMensajeFeedback({ tipo: 'exito', texto: res.mensaje });
        router.refresh();
      } else {
        setMensajeFeedback({ tipo: 'error', texto: res.mensaje });
      }
    });
  }

  function handleCambiarEstado(comercioId: string, nuevoEstado: EstadoComercio) {
    startTransition(async () => {
      const res = await cambiarEstadoComercioAction(comercioId, nuevoEstado);
      if (res.ok) {
        setMensajeFeedback({ tipo: 'exito', texto: res.mensaje });
        router.refresh();
      } else {
        setMensajeFeedback({ tipo: 'error', texto: res.mensaje });
      }
    });
  }

  function abrirEditor(comercioId: string) {
    setCargandoId(comercioId);
    setMensajeFeedback(null);
    startTransition(() => {
      const params = new URLSearchParams(searchParams.toString());
      params.set('id', comercioId);
      router.push(`/panel/comercios?${params.toString()}`);
    });
  }

  function cerrarEditor() {
    setCargandoId(null);
    const params = new URLSearchParams(searchParams.toString());
    params.delete('id');
    startTransition(() => {
      router.push(`/panel/comercios?${params.toString()}`);
    });
  }

  async function handleGuardarComercio(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);

    startTransition(async () => {
      const res = await actualizarPerfilComercioAction(formData);
      if (res.ok) {
        setMensajeFeedback({ tipo: 'exito', texto: res.mensaje });
        router.refresh();
      } else {
        setMensajeFeedback({ tipo: 'error', texto: res.mensaje });
      }
    });
  }

  async function handleGuardarSucursal(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);

    startTransition(async () => {
      const res = await guardarSucursalAction(formData);
      if (res.ok) {
        setMensajeFeedback({ tipo: 'exito', texto: res.mensaje });
        setModalSucursalAbierto(false);
        setSucursalParaEditar(null);
        router.refresh();
      } else {
        setMensajeFeedback({ tipo: 'error', texto: res.mensaje });
      }
    });
  }

  async function handleEliminarSucursal(sucursalId: string, comercioId: string) {
    if (!confirm('¿Confirma que desea eliminar esta sucursal?')) return;

    startTransition(async () => {
      const res = await eliminarSucursalAction(sucursalId, comercioId);
      if (res.ok) {
        setMensajeFeedback({ tipo: 'exito', texto: res.mensaje });
        router.refresh();
      } else {
        setMensajeFeedback({ tipo: 'error', texto: res.mensaje });
      }
    });
  }

  const publicadosCount = comercios.filter((c) => c.perfil_publico).length;
  const conDescuentoCount = comercios.filter(
    (c) => c.descuento_credencial_bps !== null && c.descuento_credencial_bps > 0,
  ).length;

  return (
    <div className="space-y-6">
      {/* Encabezado Principal */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Link
              href="/panel"
              className="text-xs font-semibold text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-300"
            >
              Panel
            </Link>
            <span className="text-xs text-neutral-400">/</span>
            <span className="text-xs font-semibold text-neutral-900 dark:text-white">
              Comercios
            </span>
          </div>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-neutral-900 dark:text-white sm:text-3xl">
            Gestión de Comercios Adheridos
          </h1>
          <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
            Convenios comerciales, perfiles públicos, sucursales y beneficios con credencial.
          </p>
        </div>

        {/* Pestañas y accesos rápidos */}
        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/panel/comercios/facturacion"
            className="rounded-xl border border-brand-300 bg-brand-50 px-3.5 py-2 text-xs font-bold text-brand-800 hover:bg-brand-100 dark:border-brand-700 dark:bg-brand-950/60 dark:text-brand-200"
          >
            Control de Facturación ↗
          </Link>
          <div className="flex rounded-xl border border-neutral-200/80 bg-neutral-100/80 p-1 dark:border-white/10 dark:bg-neutral-800/80">
            <button
              type="button"
              onClick={() => {
                if (comercioSeleccionado) cerrarEditor();
              }}
              className={`flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold transition-all ${tabActiva === 'lista'
                ? 'bg-white text-neutral-900 shadow-sm dark:bg-neutral-900 dark:text-white'
                : 'text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white'
                }`}
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 6h16M4 10h16M4 14h16M4 18h16"
                />
              </svg>
              <span>Lista de Comercios ({total})</span>
            </button>

            {comercioSeleccionado && (
              <button
                type="button"
                className={`flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold transition-all ${tabActiva === 'editor'
                  ? 'bg-white text-neutral-900 shadow-sm dark:bg-neutral-900 dark:text-white'
                  : 'text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white'
                  }`}
              >
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                  />
                </svg>
                <span>Editar: {comercioSeleccionado.nombre_fantasia}</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Banner de Feedback */}
      {mensajeFeedback && (
        <div
          role="alert"
          className={`flex items-center justify-between rounded-xl p-4 text-xs font-semibold ${mensajeFeedback.tipo === 'exito'
            ? 'border border-emerald-500/20 bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300'
            : 'border border-rose-500/20 bg-rose-50 text-rose-800 dark:bg-rose-950/40 dark:text-rose-300'
            }`}
        >
          <div className="flex items-center gap-2">
            {mensajeFeedback.tipo === 'exito' ? (
              <svg
                className="h-4 w-4 text-emerald-600"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M5 13l4 4L19 7"
                />
              </svg>
            ) : (
              <svg
                className="h-4 w-4 text-rose-600"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                />
              </svg>
            )}
            <span>{mensajeFeedback.texto}</span>
          </div>
          <button
            type="button"
            onClick={() => setMensajeFeedback(null)}
            className="text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-200"
          >
            Cerrar
          </button>
        </div>
      )}

      {/* VISTA 1: LISTADO DE COMERCIOS */}
      {tabActiva === 'lista' && (
        <div className="space-y-4">
          {/* Tarjetas de Métricas Rápidas */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-neutral-200/80 bg-white/70 p-4 shadow-sm backdrop-blur-xl dark:border-white/10 dark:bg-neutral-900/70">
              <span className="text-xs font-semibold text-neutral-500">Total en Padrón</span>
              <div className="mt-2 text-2xl font-extrabold text-neutral-900 dark:text-white font-tabular">
                {total}
              </div>
              <p className="mt-1 text-[11px] text-neutral-400">Convenios registrados</p>
            </div>

            <div className="rounded-2xl border border-neutral-200/80 bg-white/70 p-4 shadow-sm backdrop-blur-xl dark:border-white/10 dark:bg-neutral-900/70">
              <span className="text-xs font-semibold text-neutral-500">
                Publicados en Directorio
              </span>
              <div className="mt-2 text-2xl font-extrabold text-emerald-600 dark:text-emerald-400 font-tabular">
                {publicadosCount}
              </div>
              <p className="mt-1 text-[11px] text-neutral-400">Visibles para afiliados</p>
            </div>

            <div className="rounded-2xl border border-neutral-200/80 bg-white/70 p-4 shadow-sm backdrop-blur-xl dark:border-white/10 dark:bg-neutral-900/70">
              <span className="text-xs font-semibold text-neutral-500">Con Descuento Efectivo</span>
              <div className="mt-2 text-2xl font-extrabold text-brand-600 dark:text-brand-400 font-tabular">
                {conDescuentoCount}
              </div>
              <p className="mt-1 text-[11px] text-neutral-400">Beneficio activo al contado</p>
            </div>

            <div className="rounded-2xl border border-amber-500/20 bg-amber-50/50 p-4 shadow-sm backdrop-blur-xl dark:border-amber-400/10 dark:bg-amber-950/20">
              <span className="text-xs font-semibold text-amber-700 dark:text-amber-300">
                Financiación Controlada
              </span>
              <p className="mt-2 text-xs text-amber-900/80 dark:text-amber-200/80">
                Las altas nuevas publican solo descuento al contado. La financiación se gestiona por
                configuración del sistema.
              </p>
            </div>
          </div>

          {/* Barra de Filtros y Búsqueda */}
          <div className="rounded-2xl border border-neutral-200/80 bg-white/70 p-4 shadow-sm backdrop-blur-xl dark:border-white/10 dark:bg-neutral-900/70">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {/* Buscador */}
              <div className="relative">
                <input
                  type="text"
                  placeholder="Buscar comercio, razón social, CUIT..."
                  value={busqueda}
                  onChange={(e) => setBusqueda(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      aplicarFiltros({ busqueda });
                    }
                  }}
                  className="w-full rounded-xl border border-neutral-200 bg-white px-3 py-2 text-xs text-neutral-900 placeholder:text-neutral-400 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500 dark:border-white/10 dark:bg-neutral-800 dark:text-white"
                />
                {busqueda && (
                  <button
                    type="button"
                    onClick={() => {
                      setBusqueda('');
                      aplicarFiltros({ busqueda: '' });
                    }}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-200"
                  >
                    <svg className="h-3.5 w-3.5" viewBox="0 0 20 20" fill="currentColor">
                      <path
                        fillRule="evenodd"
                        d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </button>
                )}
              </div>

              {/* Rubro */}
              <select
                value={rubroFiltro}
                onChange={(e) => {
                  setRubroFiltro(e.target.value);
                  aplicarFiltros({ rubro: e.target.value });
                }}
                className="rounded-xl border border-neutral-200 bg-white px-3 py-2 text-xs text-neutral-900 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500 dark:border-white/10 dark:bg-neutral-800 dark:text-white"
              >
                <option value="">Todos los rubros</option>
                {rubros.map((r) => (
                  <option key={r.id} value={r.slug}>
                    {r.nombre}
                  </option>
                ))}
              </select>

              {/* Estado Operativo */}
              <select
                value={estadoFiltro}
                onChange={(e) => {
                  setEstadoFiltro(e.target.value);
                  aplicarFiltros({ estado: e.target.value });
                }}
                className="rounded-xl border border-neutral-200 bg-white px-3 py-2 text-xs text-neutral-900 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500 dark:border-white/10 dark:bg-neutral-800 dark:text-white"
              >
                <option value="">Todos los estados</option>
                <option value="activo">Activo</option>
                <option value="suspendido">Suspendido</option>
                <option value="baja">De baja</option>
              </select>

              {/* Publicación en Directorio */}
              <div className="flex gap-2">
                <select
                  value={publicadoFiltro}
                  onChange={(e) => {
                    setPublicadoFiltro(e.target.value);
                    aplicarFiltros({ publicado: e.target.value });
                  }}
                  className="w-full rounded-xl border border-neutral-200 bg-white px-3 py-2 text-xs text-neutral-900 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500 dark:border-white/10 dark:bg-neutral-800 dark:text-white"
                >
                  <option value="">Todos los convenios</option>
                  <option value="true">Solo publicados</option>
                  <option value="false">Solo ocultos</option>
                </select>

                <button
                  type="button"
                  onClick={() => aplicarFiltros({ busqueda })}
                  disabled={isPending}
                  className="rounded-xl bg-brand-700 px-4 py-2 text-xs font-bold text-white shadow-sm transition-all hover:bg-brand-800 disabled:opacity-50"
                >
                  {isPending ? 'Buscando...' : 'Filtrar'}
                </button>
              </div>
            </div>
          </div>

          {/* Tabla de Comercios */}
          <div className="overflow-hidden rounded-2xl border border-neutral-200/80 bg-white/70 shadow-sm backdrop-blur-xl dark:border-white/10 dark:bg-neutral-900/70">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-neutral-200 bg-neutral-50/50 text-neutral-500 dark:border-white/10 dark:bg-neutral-800/50">
                    <th scope="col" className="p-4 font-bold">
                      Comercio / Razón Social
                    </th>
                    <th scope="col" className="p-4 font-bold">
                      Rubro
                    </th>
                    <th scope="col" className="p-4 font-bold">
                      Sucursales
                    </th>
                    <th scope="col" className="p-4 font-bold">
                      Beneficio Contado
                    </th>
                    <th scope="col" className="p-4 font-bold text-center">
                      Directorio
                    </th>
                    <th scope="col" className="p-4 font-bold">
                      Estado
                    </th>
                    <th scope="col" className="p-4 text-right font-bold">
                      Acciones
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-200/60 dark:divide-white/5">
                  {comercios.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="p-8 text-center text-neutral-400">
                        No se encontraron comercios con los filtros especificados.
                      </td>
                    </tr>
                  ) : (
                    comercios.map((c) => {
                      const descPct =
                        c.descuento_credencial_bps !== null
                          ? (c.descuento_credencial_bps / 100).toFixed(0)
                          : null;

                      return (
                        <tr
                          key={c.id}
                          className="hover:bg-neutral-50/50 dark:hover:bg-neutral-800/30 transition-colors"
                        >
                          {/* Datos Identificación */}
                          <td className="p-4">
                            <div className="flex items-center gap-3">
                              {/* Thumbnail / Inicial */}
                              <div className="relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-neutral-100 font-bold text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300">
                                {normalizarRutaImagenComercio(
                                  c.logo_path ?? c.imagen_principal_path,
                                ) ? (
                                  <Image
                                    src={
                                      normalizarRutaImagenComercio(
                                        c.logo_path ?? c.imagen_principal_path,
                                      )!
                                    }
                                    alt={c.nombre_fantasia}
                                    width={40}
                                    height={40}
                                    unoptimized
                                    className="h-full w-full object-cover"
                                  />
                                ) : (
                                  <span>{c.nombre_fantasia.slice(0, 2).toUpperCase()}</span>
                                )}
                              </div>
                              <div className="min-w-0">
                                <div className="font-extrabold text-neutral-900 dark:text-white truncate max-w-xs">
                                  {c.nombre_fantasia}
                                </div>
                                <div className="text-[11px] text-neutral-400 truncate max-w-xs">
                                  {c.razon_social}
                                  {c.cuit && <span> · CUIT: {c.cuit}</span>}
                                </div>
                                {c.subtitulo && (
                                  <div className="text-[10px] text-brand-600 dark:text-brand-400 truncate max-w-xs">
                                    {c.subtitulo}
                                  </div>
                                )}
                              </div>
                            </div>
                          </td>

                          {/* Rubro */}
                          <td className="p-4">
                            {c.rubro_nombre ? (
                              <span className="inline-flex rounded-lg bg-neutral-100 px-2.5 py-1 text-[11px] font-semibold text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300">
                                {c.rubro_nombre}
                              </span>
                            ) : (
                              <span className="text-[11px] text-neutral-400">Sin rubro</span>
                            )}
                          </td>

                          {/* Sucursales */}
                          <td className="p-4">
                            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-neutral-600 dark:text-neutral-300 font-tabular">
                              <svg
                                className="h-3.5 w-3.5 text-neutral-400"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                                />
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                                />
                              </svg>
                              {c.total_sucursales}{' '}
                              {c.total_sucursales === 1 ? 'sucursal' : 'sucursales'}
                            </span>
                          </td>

                          {/* Beneficio Contado */}
                          <td className="p-4">
                            {descPct ? (
                              <span className="inline-flex items-center rounded-lg bg-brand-50 px-2.5 py-1 text-[11px] font-bold text-brand-700 dark:bg-brand-950/40 dark:text-brand-300 font-tabular">
                                {descPct}% de descuento
                              </span>
                            ) : (
                              <span className="text-[11px] text-neutral-400">—</span>
                            )}
                          </td>

                          {/* Conmutador de Publicación */}
                          <td className="p-4 text-center">
                            <button
                              type="button"
                              onClick={() => handleTogglePublicacion(c)}
                              disabled={isPending}
                              title={
                                c.perfil_publico
                                  ? 'Clic para ocultar del directorio'
                                  : 'Clic para publicar en el directorio'
                              }
                              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold transition-all ${c.perfil_publico
                                ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300'
                                : 'bg-neutral-100 text-neutral-500 hover:bg-neutral-200 dark:bg-neutral-800 dark:text-neutral-400'
                                }`}
                            >
                              <span
                                className={`h-1.5 w-1.5 rounded-full ${c.perfil_publico ? 'bg-emerald-500' : 'bg-neutral-400'
                                  }`}
                              />
                              <span>{c.perfil_publico ? 'Publicado' : 'Oculto'}</span>
                            </button>
                          </td>

                          {/* Estado Operativo */}
                          <td className="p-4">
                            <select
                              value={c.estado}
                              onChange={(e) =>
                                handleCambiarEstado(c.id, e.target.value as EstadoComercio)
                              }
                              disabled={isPending}
                              className={`rounded-lg border px-2 py-1 text-[11px] font-bold focus:outline-none ${c.estado === 'activo'
                                ? 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-300'
                                : c.estado === 'suspendido'
                                  ? 'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-800 dark:bg-amber-950/30 dark:text-amber-300'
                                  : 'border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-800 dark:bg-rose-950/30 dark:text-rose-300'
                                }`}
                            >
                              <option value="activo">Activo</option>
                              <option value="suspendido">Suspendido</option>
                              <option value="baja">Baja</option>
                            </select>
                          </td>

                          {/* Acciones */}
                          <td className="p-4 text-right">
                            <div className="flex items-center justify-end gap-2">
                              <button
                                type="button"
                                onClick={() => abrirEditor(c.id)}
                                disabled={isPending && cargandoActual === c.id}
                                className="inline-flex items-center gap-1 rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs font-semibold text-neutral-700 shadow-sm transition-all hover:bg-neutral-50 disabled:opacity-60 dark:border-white/10 dark:bg-brand-800 dark:text-neutral-200 dark:hover:bg-brand-700 cursor-pointer"
                              >
                                <svg
                                  className="h-3.5 w-3.5"
                                  fill="none"
                                  viewBox="0 0 24 24"
                                  stroke="currentColor"
                                >
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                                  />
                                </svg>
                                <span>{cargandoActual === c.id ? 'Abriendo…' : 'Editar'}</span>
                              </button>

                              {c.rubro_slug && (
                                <Link
                                  href={`/directorio/${c.id}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  title="Ver en directorio público"
                                  className="rounded-lg p-1.5 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-600 dark:hover:bg-neutral-800 dark:hover:text-neutral-200"
                                >
                                  <svg
                                    className="h-4 w-4"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                  >
                                    <path
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      strokeWidth={2}
                                      d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                                    />
                                  </svg>
                                </Link>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {/* Paginación */}
            {totalPaginas > 1 && (
              <div className="flex items-center justify-between border-t border-neutral-200 p-4 dark:border-white/10">
                <span className="text-xs text-neutral-500 font-tabular">
                  Página {pagina} de {totalPaginas} ({total} comercios en total)
                </span>
                <div className="flex gap-1">
                  <button
                    type="button"
                    onClick={() => cambiarPagina(pagina - 1)}
                    disabled={pagina <= 1 || isPending}
                    className="rounded-lg border border-neutral-200 px-3 py-1.5 text-xs font-semibold text-neutral-600 hover:bg-neutral-100 disabled:opacity-40 dark:border-white/10 dark:text-neutral-300 dark:hover:bg-neutral-800"
                  >
                    Anterior
                  </button>
                  <button
                    type="button"
                    onClick={() => cambiarPagina(pagina + 1)}
                    disabled={pagina >= totalPaginas || isPending}
                    className="rounded-lg border border-neutral-200 px-3 py-1.5 text-xs font-semibold text-neutral-600 hover:bg-neutral-100 disabled:opacity-40 dark:border-white/10 dark:text-neutral-300 dark:hover:bg-neutral-800"
                  >
                    Siguiente
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* VISTA 2: EDITOR DE FICHA DE COMERCIO */}
      {tabActiva === 'editor' && comercioSeleccionado && (
        <div className="space-y-6">
          <form
            key={comercioSeleccionado.id}
            id={formId}
            onSubmit={handleGuardarComercio}
            className="space-y-6"
          >
            <input type="hidden" name="id" value={comercioSeleccionado.id} />

            {/* Barra de Acciones del Editor */}
            <div className="flex items-center justify-between rounded-2xl border border-neutral-200/80 bg-white/70 p-4 shadow-sm backdrop-blur-xl dark:border-white/10 dark:bg-neutral-900/70">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={cerrarEditor}
                  className="rounded-xl border border-neutral-200 p-2 text-neutral-600 hover:bg-neutral-100 dark:border-white/10 dark:text-neutral-300 dark:hover:bg-neutral-800"
                >
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M10 19l-7-7m0 0l7-7m-7 7h18"
                    />
                  </svg>
                </button>
                <div>
                  <h2 className="text-base font-extrabold text-neutral-900 dark:text-white">
                    Editando: {comercioSeleccionado.nombre_fantasia}
                  </h2>
                  <p className="text-xs text-neutral-400">
                    ID: {comercioSeleccionado.id} · Creado el{' '}
                    {new Date(comercioSeleccionado.created_at).toLocaleDateString('es-AR')}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Link
                  href={`/directorio/${comercioSeleccionado.slug ?? comercioSeleccionado.id}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-xl border border-neutral-300 px-3.5 py-2 text-xs font-bold text-neutral-800 hover:bg-neutral-100 dark:border-white/15 dark:text-neutral-200 dark:hover:bg-brand-800"
                >
                  Ver página pública ↗
                </Link>
                <button
                  type="button"
                  onClick={cerrarEditor}
                  className="rounded-xl border border-neutral-200 px-4 py-2 text-xs font-semibold text-neutral-600 hover:bg-neutral-100 dark:border-white/10 dark:text-neutral-300 dark:hover:bg-neutral-800"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="rounded-xl bg-brand-700 px-5 py-2 text-xs font-bold text-white shadow-sm transition-all hover:bg-brand-800 disabled:opacity-50"
                >
                  {isPending ? 'Guardando...' : 'Guardar Ficha'}
                </button>
              </div>
            </div>

            {/* Bloque 1: Identificación y Rubro */}
            <div className="rounded-2xl border border-neutral-200/80 bg-white/70 p-6 shadow-sm backdrop-blur-xl dark:border-white/10 dark:bg-neutral-900/70 space-y-4">
              <h3 className="text-sm font-extrabold text-neutral-900 dark:text-white">
                1. Identificación y Rubro
              </h3>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <div>
                  <label className="block text-xs font-bold text-neutral-700 dark:text-neutral-300 mb-1">
                    Nombre de Fantasía *
                  </label>
                  <input
                    type="text"
                    name="nombre_fantasia"
                    required
                    defaultValue={comercioSeleccionado.nombre_fantasia}
                    className="w-full rounded-xl border border-neutral-200 bg-white px-3 py-2 text-xs text-neutral-900 focus:border-brand-500 focus:outline-none dark:border-white/10 dark:bg-neutral-800 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-neutral-700 dark:text-neutral-300 mb-1">
                    Razón Social *
                  </label>
                  <input
                    type="text"
                    name="razon_social"
                    required
                    defaultValue={comercioSeleccionado.razon_social}
                    className="w-full rounded-xl border border-neutral-200 bg-white px-3 py-2 text-xs text-neutral-900 focus:border-brand-500 focus:outline-none dark:border-white/10 dark:bg-neutral-800 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-neutral-700 dark:text-neutral-300 mb-1">
                    CUIT (opcional)
                  </label>
                  <input
                    type="text"
                    name="cuit"
                    defaultValue={comercioSeleccionado.cuit ?? ''}
                    placeholder="ej: 30-71234567-8"
                    className="w-full rounded-xl border border-neutral-200 bg-white px-3 py-2 text-xs text-neutral-900 focus:border-brand-500 focus:outline-none dark:border-white/10 dark:bg-neutral-800 dark:text-white font-tabular"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-neutral-700 dark:text-neutral-300 mb-1">
                    Rubro Principal
                  </label>
                  <select
                    name="rubro_id"
                    defaultValue={comercioSeleccionado.rubro_id ?? ''}
                    className="w-full rounded-xl border border-neutral-200 bg-white px-3 py-2 text-xs text-neutral-900 focus:border-brand-500 focus:outline-none dark:border-white/10 dark:bg-neutral-800 dark:text-white"
                  >
                    <option value="">Seleccionar rubro</option>
                    {rubros.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.nombre}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-neutral-700 dark:text-neutral-300 mb-1">
                    Subtítulo / Especialidad
                  </label>
                  <input
                    type="text"
                    name="subtitulo"
                    defaultValue={comercioSeleccionado.subtitulo ?? ''}
                    placeholder="ej: Colchonería - Ropa de cama"
                    className="w-full rounded-xl border border-neutral-200 bg-white px-3 py-2 text-xs text-neutral-900 focus:border-brand-500 focus:outline-none dark:border-white/10 dark:bg-neutral-800 dark:text-white"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-6 pt-6">
                  <label className="inline-flex items-center gap-2 text-xs font-medium text-neutral-700 dark:text-neutral-300">
                    <input
                      type="checkbox"
                      id="es_online"
                      name="es_online"
                      defaultChecked={comercioSeleccionado.es_online}
                      className="h-4 w-4 rounded border-neutral-300 text-brand-600 focus:ring-brand-500"
                    />
                    <span>Es tienda o catálogo 100% online</span>
                  </label>
                  <label className="inline-flex items-center gap-2 text-xs font-semibold text-neutral-800 dark:text-neutral-200">
                    <input
                      type="checkbox"
                      id="acepta_ordenes_consumo"
                      name="acepta_ordenes_consumo"
                      defaultChecked={comercioSeleccionado.acepta_ordenes_consumo}
                      className="h-4 w-4 rounded border-neutral-300 text-brand-600 focus:ring-brand-500"
                    />
                    <span>Acepta órdenes de compra por monto</span>
                  </label>
                </div>
              </div>
            </div>

            {/* Bloque 2: Beneficio con Credencial y Aviso Fijo Obligatorio */}
            <div className="rounded-2xl border border-neutral-200/80 bg-white/70 p-6 shadow-sm backdrop-blur-xl dark:border-white/10 dark:bg-neutral-900/70 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-extrabold text-neutral-900 dark:text-white">
                  2. Beneficio de Contado con Credencial
                </h3>
                <span className="rounded-full bg-brand-50 px-2.5 py-1 text-[11px] font-bold text-brand-700 dark:bg-brand-950/40 dark:text-brand-300">
                  Descuento en Mostrador
                </span>
              </div>

              {/* Aviso de política de publicación */}
              <div className="rounded-xl border border-amber-500/30 bg-amber-50/60 p-4 text-xs text-amber-900 dark:border-amber-500/20 dark:bg-amber-950/30 dark:text-amber-200">
                <div className="flex items-start gap-2.5">
                  <svg
                    className="h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400 mt-0.5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                    />
                  </svg>
                  <div>
                    <strong className="font-extrabold">Política de publicación:</strong>
                    <p className="mt-1 font-semibold">
                      «Las altas y ediciones desde este formulario solo actualizan el descuento al
                      contado».
                    </p>
                    <p className="mt-0.5 text-[11px] opacity-80">
                      La habilitación de financiación en cuotas y órdenes de compra se administra
                      centralmente desde la configuración del sistema.
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-bold text-neutral-700 dark:text-neutral-300 mb-1">
                    Porcentaje de Descuento (%)
                  </label>
                  <input
                    type="number"
                    name="descuento_pct"
                    step="0.5"
                    min="0"
                    max="100"
                    defaultValue={
                      comercioSeleccionado.descuento_credencial_bps !== null
                        ? (comercioSeleccionado.descuento_credencial_bps / 100).toString()
                        : ''
                    }
                    placeholder="ej: 15"
                    className="w-full rounded-xl border border-neutral-200 bg-white px-3 py-2 text-xs text-neutral-900 focus:border-brand-500 focus:outline-none dark:border-white/10 dark:bg-neutral-800 dark:text-white font-tabular"
                  />
                  <p className="mt-1 text-[11px] text-neutral-400">
                    Se muestra en la tarjeta del escáner del vendedor y en la ficha pública.
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-bold text-neutral-700 dark:text-neutral-300 mb-1">
                    Detalle o Aclaración del Beneficio
                  </label>
                  <input
                    type="text"
                    name="descuento_credencial_detalle"
                    defaultValue={comercioSeleccionado.descuento_credencial_detalle ?? ''}
                    placeholder="ej: 15% pago en efectivo o débito"
                    className="w-full rounded-xl border border-neutral-200 bg-white px-3 py-2 text-xs text-neutral-900 focus:border-brand-500 focus:outline-none dark:border-white/10 dark:bg-neutral-800 dark:text-white"
                  />
                </div>
              </div>

              <div className="grid gap-4 border-t border-neutral-200 pt-4 sm:grid-cols-2 dark:border-white/10">
                <label className="flex items-start gap-2.5 cursor-pointer pt-1">
                  <input
                    type="checkbox"
                    name="mostrar_financiacion"
                    defaultChecked={comercioSeleccionado.mostrar_financiacion}
                    className="mt-0.5 h-4 w-4 rounded border-neutral-300 text-brand-700"
                  />
                  <span>
                    <span className="block text-xs font-bold text-neutral-800 dark:text-neutral-200">
                      Mostrar financiación en el directorio público
                    </span>
                    <span className="block text-[11px] text-neutral-500 dark:text-neutral-400">
                      Mantiene visible la leyenda de cuotas ofrecidas por la Mutual en la ficha del
                      comercio.
                    </span>
                  </span>
                </label>

                <div>
                  <label className="block text-xs font-bold text-neutral-700 dark:text-neutral-300 mb-1">
                    Texto de financiación
                  </label>
                  <input
                    type="text"
                    name="financiacion_texto"
                    defaultValue={comercioSeleccionado.financiacion_texto ?? ''}
                    placeholder="ej: Te financiamos hasta 12 cuotas por medio de La Mutual."
                    className="w-full rounded-xl border border-neutral-200 bg-white px-3 py-2 text-xs text-neutral-900 focus:border-brand-500 focus:outline-none dark:border-white/10 dark:bg-neutral-800 dark:text-white"
                  />
                </div>
              </div>
            </div>

            {/* Bloque 3: Contacto y Redes Sociales */}
            <div className="rounded-2xl border border-neutral-200/80 bg-white/70 p-6 shadow-sm backdrop-blur-xl dark:border-white/10 dark:bg-neutral-900/70 space-y-4">
              <h3 className="text-sm font-extrabold text-neutral-900 dark:text-white">
                3. Canales de Contacto y Redes
              </h3>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <div>
                  <label className="block text-xs font-bold text-neutral-700 dark:text-neutral-300 mb-1">
                    Teléfono Fijo / Central
                  </label>
                  <input
                    type="text"
                    name="telefono"
                    defaultValue={comercioSeleccionado.telefono ?? ''}
                    placeholder="ej: 0291 452-1234"
                    className="w-full rounded-xl border border-neutral-200 bg-white px-3 py-2 text-xs text-neutral-900 focus:border-brand-500 focus:outline-none dark:border-white/10 dark:bg-neutral-800 dark:text-white font-tabular"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-neutral-700 dark:text-neutral-300 mb-1">
                    WhatsApp de Atención
                  </label>
                  <input
                    type="text"
                    name="whatsapp"
                    defaultValue={comercioSeleccionado.whatsapp ?? ''}
                    placeholder="ej: 2914123456"
                    className="w-full rounded-xl border border-neutral-200 bg-white px-3 py-2 text-xs text-neutral-900 focus:border-brand-500 focus:outline-none dark:border-white/10 dark:bg-neutral-800 dark:text-white font-tabular"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-neutral-700 dark:text-neutral-300 mb-1">
                    Correo Electrónico
                  </label>
                  <input
                    type="email"
                    name="email"
                    defaultValue={comercioSeleccionado.email ?? ''}
                    placeholder="ej: contacto@comercio.com.ar"
                    className="w-full rounded-xl border border-neutral-200 bg-white px-3 py-2 text-xs text-neutral-900 focus:border-brand-500 focus:outline-none dark:border-white/10 dark:bg-neutral-800 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-neutral-700 dark:text-neutral-300 mb-1">
                    Sitio Web Oficial
                  </label>
                  <input
                    type="url"
                    name="sitio_web"
                    defaultValue={comercioSeleccionado.sitio_web ?? ''}
                    placeholder="https://..."
                    className="w-full rounded-xl border border-neutral-200 bg-white px-3 py-2 text-xs text-neutral-900 focus:border-brand-500 focus:outline-none dark:border-white/10 dark:bg-neutral-800 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-neutral-700 dark:text-neutral-300 mb-1">
                    Facebook URL o Usuario
                  </label>
                  <input
                    type="text"
                    name="facebook"
                    defaultValue={comercioSeleccionado.facebook ?? ''}
                    placeholder="ej: https://facebook.com/comercio"
                    className="w-full rounded-xl border border-neutral-200 bg-white px-3 py-2 text-xs text-neutral-900 focus:border-brand-500 focus:outline-none dark:border-white/10 dark:bg-neutral-800 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-neutral-700 dark:text-neutral-300 mb-1">
                    Instagram URL o Usuario
                  </label>
                  <input
                    type="text"
                    name="instagram"
                    defaultValue={comercioSeleccionado.instagram ?? ''}
                    placeholder="ej: https://instagram.com/comercio"
                    className="w-full rounded-xl border border-neutral-200 bg-white px-3 py-2 text-xs text-neutral-900 focus:border-brand-500 focus:outline-none dark:border-white/10 dark:bg-neutral-800 dark:text-white"
                  />
                </div>
              </div>
            </div>

            {/* Bloque 4: Sucursales Físicas */}
            <div className="rounded-2xl border border-neutral-200/80 bg-white/70 p-6 shadow-sm backdrop-blur-xl dark:border-white/10 dark:bg-neutral-900/70 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-extrabold text-neutral-900 dark:text-white">
                    4. Sucursales de Atención ({comercioSeleccionado.sucursales.length})
                  </h3>
                  <p className="text-xs text-neutral-400">
                    Direcciones físicas donde los afiliados pueden validar su credencial.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSucursalParaEditar(null);
                    setModalSucursalAbierto(true);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-neutral-900 px-3.5 py-2 text-xs font-bold text-white hover:bg-neutral-800 dark:bg-white dark:text-neutral-900 dark:hover:bg-neutral-100"
                >
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 4v16m8-8H4"
                    />
                  </svg>
                  <span>Nueva Sucursal</span>
                </button>
              </div>

              {comercioSeleccionado.sucursales.length === 0 ? (
                <div className="rounded-xl border border-dashed border-neutral-300 p-6 text-center text-xs text-neutral-400 dark:border-neutral-700">
                  No hay sucursales registradas para este comercio. Podés agregar una sucursal
                  principal con el botón superior.
                </div>
              ) : (
                <div className="grid gap-3 sm:grid-cols-2">
                  {comercioSeleccionado.sucursales.map((s) => (
                    <div
                      key={s.id}
                      className="flex items-start justify-between rounded-xl border border-neutral-200 bg-white/60 p-4 dark:border-white/5 dark:bg-neutral-800/40"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-neutral-900 dark:text-white text-xs">
                            {s.nombre}
                          </span>
                          {!s.activa && (
                            <span className="rounded bg-rose-100 px-1.5 py-0.5 text-[10px] font-semibold text-rose-700 dark:bg-rose-950/40 dark:text-rose-300">
                              Inactiva
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-neutral-600 dark:text-neutral-300">
                          {s.direccion ? `${s.direccion}, ${s.ciudad}` : s.ciudad}
                        </p>
                        {s.telefono && (
                          <p className="text-[11px] text-neutral-400 font-tabular">
                            Tel: {s.telefono}
                          </p>
                        )}
                        {s.horario && (
                          <p className="text-[11px] text-neutral-400">Horarios: {s.horario}</p>
                        )}
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            setSucursalParaEditar(s);
                            setModalSucursalAbierto(true);
                          }}
                          className="rounded-lg p-1.5 text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900 dark:hover:bg-neutral-700 dark:hover:text-white"
                          title="Editar sucursal"
                        >
                          <svg
                            className="h-4 w-4"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                            />
                          </svg>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleEliminarSucursal(s.id, comercioSeleccionado.id)}
                          className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                          title="Eliminar sucursal"
                        >
                          <svg
                            className="h-4 w-4"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                            />
                          </svg>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Bloque 5: Descripción y Condiciones */}
            <div className="rounded-2xl border border-neutral-200/80 bg-white/70 p-6 shadow-sm backdrop-blur-xl dark:border-white/10 dark:bg-neutral-900/70 space-y-4">
              <h3 className="text-sm font-extrabold text-neutral-900 dark:text-white">
                5. Textos y Condiciones
              </h3>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-bold text-neutral-700 dark:text-neutral-300 mb-1">
                    Descripción del Comercio
                  </label>
                  <textarea
                    name="descripcion"
                    rows={4}
                    defaultValue={comercioSeleccionado.descripcion ?? ''}
                    placeholder="Descripción institucional o comercial que figurará en el directorio..."
                    className="w-full rounded-xl border border-neutral-200 bg-white p-3 text-xs text-neutral-900 focus:border-brand-500 focus:outline-none dark:border-white/10 dark:bg-neutral-800 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-neutral-700 dark:text-neutral-300 mb-1">
                    Condiciones Comerciales (una por línea)
                  </label>
                  <textarea
                    name="condiciones"
                    rows={4}
                    defaultValue={comercioSeleccionado.condiciones.join('\n')}
                    placeholder="ej:&#10;Válido solo en mostrador&#10;No acumulable con otras promociones"
                    className="w-full rounded-xl border border-neutral-200 bg-white p-3 text-xs text-neutral-900 focus:border-brand-500 focus:outline-none dark:border-white/10 dark:bg-neutral-800 dark:text-white"
                  />
                </div>
              </div>
            </div>

            {/* Bloque 6: Estado y Publicación */}
            <div className="rounded-2xl border border-neutral-200/80 bg-white/70 p-6 shadow-sm backdrop-blur-xl dark:border-white/10 dark:bg-neutral-900/70 space-y-4">
              <h3 className="text-sm font-extrabold text-neutral-900 dark:text-white">
                6. Estado de Publicación y Operativo
              </h3>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="flex items-center gap-3 rounded-xl border border-neutral-200 p-4 dark:border-white/5">
                  <input
                    type="checkbox"
                    id="perfil_publico"
                    name="perfil_publico"
                    defaultChecked={comercioSeleccionado.perfil_publico}
                    className="h-4 w-4 rounded border-neutral-300 text-brand-600 focus:ring-brand-500"
                  />
                  <div>
                    <label
                      htmlFor="perfil_publico"
                      className="text-xs font-bold text-neutral-900 dark:text-white"
                    >
                      Publicar en el Directorio Público
                    </label>
                    <p className="text-[11px] text-neutral-400">
                      Si está desmarcado, el comercio queda oculto para los afiliados y visitantes.
                    </p>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-neutral-700 dark:text-neutral-300 mb-1">
                    Estado Operativo del Convenio
                  </label>
                  <select
                    name="estado"
                    defaultValue={comercioSeleccionado.estado}
                    className="w-full rounded-xl border border-neutral-200 bg-white px-3 py-2 text-xs text-neutral-900 focus:border-brand-500 focus:outline-none dark:border-white/10 dark:bg-neutral-800 dark:text-white"
                  >
                    <option value="activo">Activo (convenio vigente)</option>
                    <option value="suspendido">Suspendido temporalmente</option>
                    <option value="baja">Dado de baja</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Botón de Guardado Inferior */}
            <div className="flex items-center justify-end gap-3 pt-4">
              <button
                type="button"
                onClick={cerrarEditor}
                className="rounded-xl border border-neutral-200 px-5 py-2.5 text-xs font-semibold text-neutral-600 hover:bg-neutral-100 dark:border-white/10 dark:text-neutral-300 dark:hover:bg-neutral-800"
              >
                Volver a la lista
              </button>
              <button
                type="submit"
                disabled={isPending}
                className="rounded-xl bg-brand-700 px-6 py-2.5 text-xs font-bold text-white shadow-sm transition-all hover:bg-brand-800 disabled:opacity-50"
              >
                {isPending ? 'Guardando cambios...' : 'Guardar Ficha del Comercio'}
              </button>
            </div>
          </form>

          {/* Bloque 7: Activación directa del administrador del comercio */}
          <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-xs space-y-4 dark:border-white/10 dark:bg-brand-900">
            <div>
              <h3 className="text-sm font-extrabold text-neutral-900 dark:text-white">
                7. Portada (Hero), Logo y Galería WebP
              </h3>
              <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
                Subí la imagen principal para la portada, el logo del comercio y las fotos de
                galería o publicidad. Todo se convierte automáticamente a WebP liviano.
              </p>
            </div>
            <GaleriaComercioClient
              comercioId={comercioSeleccionado.id}
              nombreComercio={comercioSeleccionado.nombre_fantasia}
              logoPath={comercioSeleccionado.logo_path}
              imagenPrincipalPath={comercioSeleccionado.imagen_principal_path}
              imagenes={comercioSeleccionado.imagenes}
            />
          </div>

          <div className="rounded-2xl border border-neutral-200/80 bg-white/70 p-6 shadow-sm backdrop-blur-xl dark:border-white/10 dark:bg-neutral-900/70 space-y-4">
            <div>
              <h3 className="text-sm font-extrabold text-neutral-900 dark:text-white">
                8. Acceso al Portal del Comercio
              </h3>
              <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
                Habilitá el ingreso del titular o responsable del comercio sin solicitud previa.
                Deberá cambiar su clave temporal en el primer ingreso.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-4">
              <div>
                <label className="block text-xs font-bold text-neutral-700 dark:text-neutral-300 mb-1">
                  DNI Responsable *
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  value={contactoDni}
                  onChange={(e) => setContactoDni(e.target.value)}
                  placeholder="Ej: 30123456"
                  className="w-full rounded-xl border border-neutral-200 bg-white px-3 py-2 text-xs text-neutral-900 focus:border-brand-500 focus:outline-none dark:border-white/10 dark:bg-neutral-800 dark:text-white font-tabular"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-neutral-700 dark:text-neutral-300 mb-1">
                  Nombre *
                </label>
                <input
                  type="text"
                  value={contactoNombre}
                  onChange={(e) => setContactoNombre(e.target.value)}
                  placeholder="Nombre"
                  className="w-full rounded-xl border border-neutral-200 bg-white px-3 py-2 text-xs text-neutral-900 focus:border-brand-500 focus:outline-none dark:border-white/10 dark:bg-neutral-800 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-neutral-700 dark:text-neutral-300 mb-1">
                  Apellido *
                </label>
                <input
                  type="text"
                  value={contactoApellido}
                  onChange={(e) => setContactoApellido(e.target.value)}
                  placeholder="Apellido"
                  className="w-full rounded-xl border border-neutral-200 bg-white px-3 py-2 text-xs text-neutral-900 focus:border-brand-500 focus:outline-none dark:border-white/10 dark:bg-neutral-800 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-neutral-700 dark:text-neutral-300 mb-1">
                  WhatsApp *
                </label>
                <input
                  type="text"
                  value={contactoTelefono}
                  onChange={(e) => setContactoTelefono(e.target.value)}
                  placeholder="2914123456"
                  className="w-full rounded-xl border border-neutral-200 bg-white px-3 py-2 text-xs text-neutral-900 focus:border-brand-500 focus:outline-none dark:border-white/10 dark:bg-neutral-800 dark:text-white font-tabular"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                disabled={isPending}
                onClick={() => {
                  setInfoAccesoComercio(null);
                  startTransition(async () => {
                    const res = await activarAccesoComercioPanelAction({
                      comercioId: comercioSeleccionado.id,
                      contactoDni,
                      contactoNombre,
                      contactoApellido,
                      contactoTelefono,
                    });
                    if (res.ok && res.claveTemporal && res.whatsappUrl) {
                      setInfoAccesoComercio({
                        dni: contactoDni.replace(/\D/g, ''),
                        claveTemporal: res.claveTemporal,
                        whatsappUrl: res.whatsappUrl,
                      });
                      setMensajeFeedback({ tipo: 'exito', texto: res.mensaje });
                    } else {
                      setMensajeFeedback({ tipo: 'error', texto: res.mensaje });
                    }
                  });
                }}
                className="rounded-xl bg-brand-700 px-5 py-2 text-xs font-bold text-white shadow-sm transition-all hover:bg-brand-800 disabled:opacity-50"
              >
                {isPending ? 'Activando...' : 'Activar acceso de comercio'}
              </button>
            </div>

            {infoAccesoComercio && (
              <div className="flex flex-col gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-xs text-emerald-900 sm:flex-row sm:items-center sm:justify-between dark:border-emerald-900/40 dark:bg-emerald-950/30 dark:text-emerald-200">
                <div className="space-y-1">
                  <p className="font-bold">Acceso habilitado</p>
                  <p className="font-tabular">
                    Usuario (DNI): <strong>{infoAccesoComercio.dni}</strong> · Clave temporal:{' '}
                    <strong>{infoAccesoComercio.claveTemporal}</strong>
                  </p>
                </div>
                <a
                  href={infoAccesoComercio.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-9 items-center justify-center rounded-xl bg-emerald-600 px-4 font-bold text-white shadow-sm hover:bg-emerald-700"
                >
                  Enviar por WhatsApp
                </a>
              </div>
            )}
          </div>

          {/* Modal de Sucursal */}
          {modalSucursalAbierto && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
              <div className="w-full max-w-md rounded-2xl border border-neutral-200/80 bg-white p-6 shadow-2xl dark:border-white/10 dark:bg-neutral-900">
                <div className="flex items-center justify-between pb-4 border-b border-neutral-100 dark:border-neutral-800">
                  <h3 className="text-sm font-extrabold text-neutral-900 dark:text-white">
                    {sucursalParaEditar ? 'Editar Sucursal' : 'Nueva Sucursal'}
                  </h3>
                  <button
                    type="button"
                    onClick={() => {
                      setModalSucursalAbierto(false);
                      setSucursalParaEditar(null);
                    }}
                    className="text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-200"
                  >
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M6 18L18 6M6 6l12 12"
                      />
                    </svg>
                  </button>
                </div>

                <form onSubmit={handleGuardarSucursal} className="mt-4 space-y-3">
                  <input type="hidden" name="comercio_id" value={comercioSeleccionado.id} />
                  {sucursalParaEditar && (
                    <input type="hidden" name="id" value={sucursalParaEditar.id} />
                  )}

                  <div>
                    <label className="block text-xs font-bold text-neutral-700 dark:text-neutral-300 mb-1">
                      Nombre o Identificador *
                    </label>
                    <input
                      type="text"
                      name="nombre"
                      required
                      defaultValue={sucursalParaEditar?.nombre ?? 'Sucursal Centro'}
                      className="w-full rounded-xl border border-neutral-200 bg-white px-3 py-2 text-xs text-neutral-900 focus:border-brand-500 focus:outline-none dark:border-white/10 dark:bg-neutral-800 dark:text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-neutral-700 dark:text-neutral-300 mb-1">
                      Dirección
                    </label>
                    <input
                      type="text"
                      name="direccion"
                      defaultValue={sucursalParaEditar?.direccion ?? ''}
                      placeholder="ej: Alsina 123"
                      className="w-full rounded-xl border border-neutral-200 bg-white px-3 py-2 text-xs text-neutral-900 focus:border-brand-500 focus:outline-none dark:border-white/10 dark:bg-neutral-800 dark:text-white"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-xs font-bold text-neutral-700 dark:text-neutral-300 mb-1">
                        Ciudad
                      </label>
                      <input
                        type="text"
                        name="ciudad"
                        defaultValue={sucursalParaEditar?.ciudad ?? 'Bahía Blanca'}
                        className="w-full rounded-xl border border-neutral-200 bg-white px-3 py-2 text-xs text-neutral-900 focus:border-brand-500 focus:outline-none dark:border-white/10 dark:bg-neutral-800 dark:text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-neutral-700 dark:text-neutral-300 mb-1">
                        Teléfono
                      </label>
                      <input
                        type="text"
                        name="telefono"
                        defaultValue={sucursalParaEditar?.telefono ?? ''}
                        placeholder="0291-..."
                        className="w-full rounded-xl border border-neutral-200 bg-white px-3 py-2 text-xs text-neutral-900 focus:border-brand-500 focus:outline-none dark:border-white/10 dark:bg-neutral-800 dark:text-white font-tabular"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-neutral-700 dark:text-neutral-300 mb-1">
                      Horarios de Atención
                    </label>
                    <input
                      type="text"
                      name="horario"
                      defaultValue={sucursalParaEditar?.horario ?? ''}
                      placeholder="ej: Lun a Vie 8:30 a 12:30 y 16:00 a 20:00"
                      className="w-full rounded-xl border border-neutral-200 bg-white px-3 py-2 text-xs text-neutral-900 focus:border-brand-500 focus:outline-none dark:border-white/10 dark:bg-neutral-800 dark:text-white"
                    />
                  </div>

                  <div className="flex items-center gap-2 pt-2">
                    <input
                      type="checkbox"
                      id="sucursal_activa"
                      name="activa"
                      defaultChecked={sucursalParaEditar ? sucursalParaEditar.activa : true}
                      className="h-4 w-4 rounded border-neutral-300 text-brand-600 focus:ring-brand-500"
                    />
                    <label
                      htmlFor="sucursal_activa"
                      className="text-xs font-medium text-neutral-700 dark:text-neutral-300"
                    >
                      Sucursal activa y disponible
                    </label>
                  </div>

                  <div className="flex items-center justify-end gap-2 pt-4 border-t border-neutral-100 dark:border-neutral-800">
                    <button
                      type="button"
                      onClick={() => {
                        setModalSucursalAbierto(false);
                        setSucursalParaEditar(null);
                      }}
                      className="rounded-xl border border-neutral-200 px-4 py-2 text-xs font-semibold text-neutral-600 hover:bg-neutral-100 dark:border-white/10 dark:text-neutral-300 dark:hover:bg-neutral-800"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      disabled={isPending}
                      className="rounded-xl bg-brand-700 px-4 py-2 text-xs font-bold text-white shadow-sm transition-all hover:bg-brand-800 disabled:opacity-50"
                    >
                      {isPending ? 'Guardando...' : 'Guardar Sucursal'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
