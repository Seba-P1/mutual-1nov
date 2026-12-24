'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useId, useRef, useState, useTransition } from 'react';

import type {
  ColumnaDetectada,
  FilaPadronAnalizada,
  ResultadoAnalisisPadron,
} from '@/lib/importador/padron';
import { generarInformeImportacionCsv } from '@/lib/importador/padron';
import type { AfiliadoDetalle } from '@/lib/queries/afiliados';
import type { Database } from '@/types/db.types';

import {
  activarAccesoAfiliadoPanelAction,
  actualizarAfiliadoAction,
  analizarArchivoPadronAction,
  asociarAliasEmpresaDesdeImportadorAction,
  crearAfiliadoManualAction,
  importarPadronLoteAction,
  obtenerUrlFichaAfiliacionAction,
  subirFichaAfiliacionAction,
} from './actions';

type EstadoAfiliado = Database['public']['Enums']['estado_afiliado'];

interface EmpresaOption {
  id: string;
  nombre: string;
}

interface GestionAfiliadosProps {
  afiliados: AfiliadoDetalle[];
  total: number;
  pagina: number;
  totalPaginas: number;
  empresas: EmpresaOption[];
  filtros: {
    busqueda?: string | undefined;
    empresaId?: string | undefined;
    estado?: EstadoAfiliado | undefined;
  };
}

export function GestionAfiliados({
  afiliados,
  total,
  pagina,
  totalPaginas,
  empresas,
  filtros,
}: GestionAfiliadosProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const formId = useId();

  const [tabActiva, setTabActiva] = useState<'lista' | 'importar'>('lista');
  const [modalAltaAbierto, setModalAltaAbierto] = useState(false);
  const [afiliadoParaEditar, setAfiliadoParaEditar] = useState<AfiliadoDetalle | null>(null);
  const [afiliadoParaActivar, setAfiliadoParaActivar] = useState<AfiliadoDetalle | null>(null);
  const [telefonoActivacion, setTelefonoActivacion] = useState('');
  const [infoActivacion, setInfoActivacion] = useState<{
    nombre: string;
    dni: string;
    claveTemporal: string;
    whatsappUrl: string;
  } | null>(null);

  const [isPending, startTransition] = useTransition();
  const [mensajeFeedback, setMensajeFeedback] = useState<{
    tipo: 'exito' | 'error';
    texto: string;
  } | null>(null);

  // Search and filter state
  const [busqueda, setBusqueda] = useState(filtros.busqueda ?? '');
  const [empresaFiltro, setEmpresaFiltro] = useState(filtros.empresaId ?? '');
  const [estadoFiltro, setEstadoFiltro] = useState(filtros.estado ?? '');

  // Import State (CSV / Excel server-side)
  const [archivoSeleccionado, setArchivoSeleccionado] = useState<File | null>(null);
  const [archivoNombre, setArchivoNombre] = useState<string | null>(null);
  const [analisisImport, setAnalisisImport] = useState<ResultadoAnalisisPadron | null>(null);
  const [filasAnalizadas, setFilasAnalizadas] = useState<FilaPadronAnalizada[]>([]);
  const [columnasDetectadas, setColumnasDetectadas] = useState<ColumnaDetectada[]>([]);
  const [usarFechaHoySinFecha, setUsarFechaHoySinFecha] = useState(false);
  const [actualizarFechaAltaExistentes, setActualizarFechaAltaExistentes] = useState(false);
  const [hojaSeleccionada, setHojaSeleccionada] = useState<string>('');
  const [aliasEmpresaDestino, setAliasEmpresaDestino] = useState<Record<string, string>>({});
  const [filtroVistaImport, setFiltroVistaImport] = useState<'todas' | 'validas' | 'errores'>(
    'todas',
  );
  const [modoImportacion, setModoImportacion] = useState<'actualizar_existentes' | 'solo_nuevos'>(
    'actualizar_existentes',
  );
  const [confirmarImportAbierto, setConfirmarImportAbierto] = useState(false);
  const debounceBusquedaRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const ultimaBusquedaRef = useRef((filtros.busqueda ?? '').trim());

  // Live smart search as you type (300ms debounce)
  useEffect(() => {
    const limpia = busqueda.trim();
    if (limpia === ultimaBusquedaRef.current) return;
    if (debounceBusquedaRef.current) clearTimeout(debounceBusquedaRef.current);
    debounceBusquedaRef.current = setTimeout(() => {
      ultimaBusquedaRef.current = limpia;
      const params = new URLSearchParams(searchParams.toString());
      if (limpia) params.set('q', limpia);
      else params.delete('q');
      if (empresaFiltro) params.set('empresa', empresaFiltro);
      else params.delete('empresa');
      if (estadoFiltro) params.set('estado', estadoFiltro);
      else params.delete('estado');
      params.set('pagina', '1');
      startTransition(() => {
        router.push(`/panel/afiliados?${params.toString()}`);
      });
    }, 300);
    return () => {
      if (debounceBusquedaRef.current) clearTimeout(debounceBusquedaRef.current);
    };
  }, [busqueda, empresaFiltro, estadoFiltro, searchParams, router]);

  function aplicarFiltros() {
    const params = new URLSearchParams(searchParams.toString());
    if (busqueda.trim()) {
      params.set('q', busqueda.trim());
    } else {
      params.delete('q');
    }

    if (empresaFiltro) {
      params.set('empresa', empresaFiltro);
    } else {
      params.delete('empresa');
    }

    if (estadoFiltro) {
      params.set('estado', estadoFiltro);
    } else {
      params.delete('estado');
    }

    params.set('pagina', '1');
    startTransition(() => {
      router.push(`/panel/afiliados?${params.toString()}`);
    });
  }

  function cambiarPagina(nuevaPagina: number) {
    const params = new URLSearchParams(searchParams.toString());
    params.set('pagina', String(nuevaPagina));
    startTransition(() => {
      router.push(`/panel/afiliados?${params.toString()}`);
    });
  }

  function analizarArchivoEnServidor(file: File, usarHoy: boolean, hoja?: string) {
    setArchivoNombre(file.name);
    setArchivoSeleccionado(file);
    setMensajeFeedback(null);

    const fd = new FormData();
    fd.append('archivo', file);
    fd.append('usarFechaHoySinFecha', String(usarHoy));
    if (hoja) fd.append('hojaNombre', hoja);

    startTransition(async () => {
      const res = await analizarArchivoPadronAction(fd);
      if (!res.ok) {
        setAnalisisImport(null);
        setFilasAnalizadas([]);
        setColumnasDetectadas([]);
        setMensajeFeedback({ tipo: 'error', texto: res.mensaje });
        return;
      }

      setAnalisisImport(res.datos);
      setFilasAnalizadas(res.datos.filas);
      setColumnasDetectadas(res.datos.columnas);
      if (res.datos.hojaSeleccionada) {
        setHojaSeleccionada(res.datos.hojaSeleccionada);
      }
    });
  }

  function procesarArchivoPadron(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    analizarArchivoEnServidor(file, usarFechaHoySinFecha, hojaSeleccionada || undefined);
  }

  function editarNombreEnPreview(idFila: number, campo: 'apellido' | 'nombre', valor: string) {
    setFilasAnalizadas((prev) =>
      prev.map((f) => (f.idFila === idFila ? { ...f, [campo]: valor } : f)),
    );
  }

  function guardarAliasEmpresaDesdePreview(aliasNombre: string) {
    const empresaId = aliasEmpresaDestino[aliasNombre];
    if (!empresaId) return;
    startTransition(async () => {
      const res = await asociarAliasEmpresaDesdeImportadorAction(empresaId, aliasNombre);
      if (res.ok && archivoSeleccionado) {
        analizarArchivoEnServidor(archivoSeleccionado, usarFechaHoySinFecha, hojaSeleccionada);
      }
      setMensajeFeedback({ tipo: res.ok ? 'exito' : 'error', texto: res.mensaje });
    });
  }

  function descargarInformeErrores() {
    if (filasAnalizadas.length === 0) return;
    const csv = generarInformeImportacionCsv(filasAnalizadas);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const enlace = document.createElement('a');
    enlace.href = url;
    enlace.download = `informe-importacion-${Date.now()}.csv`;
    enlace.click();
    URL.revokeObjectURL(url);
  }

  async function ejecutarImportacion() {
    const validas = filasAnalizadas.filter((f) => f.esValida && !f.esDuplicadoArchivo);
    if (validas.length === 0) return;

    setConfirmarImportAbierto(false);
    startTransition(async () => {
      const res = await importarPadronLoteAction(validas, modoImportacion, {
        usarFechaHoySinFecha,
        actualizarFechaAltaExistentes,
      });
      if (res.ok) {
        setMensajeFeedback({ tipo: 'exito', texto: res.mensaje });
        setFilasAnalizadas([]);
        setAnalisisImport(null);
        setColumnasDetectadas([]);
        setArchivoNombre(null);
        setArchivoSeleccionado(null);
        setTabActiva('lista');
        router.refresh();
      } else {
        setMensajeFeedback({
          tipo: 'error',
          texto: res.mensaje || 'Ocurrió un error al procesar el lote.',
        });
      }
    });
  }

  const filasValidasCount = filasAnalizadas.filter(
    (f) => f.esValida && !f.esDuplicadoArchivo,
  ).length;
  const filasErrorCount = filasAnalizadas.filter(
    (f) => !f.esValida && !f.esDuplicadoArchivo,
  ).length;
  const filasDuplicadasCount = filasAnalizadas.filter((f) => f.esDuplicadoArchivo).length;
  const filasNuevasCount = filasAnalizadas.filter(
    (f) => f.esValida && !f.esDuplicadoArchivo && !f.existeEnBase,
  ).length;
  const filasActualizacionesCount = filasAnalizadas.filter(
    (f) => f.esValida && !f.esDuplicadoArchivo && f.existeEnBase,
  ).length;

  const filasFiltradasImport = filasAnalizadas.filter((f) => {
    if (filtroVistaImport === 'validas') return f.esValida && !f.esDuplicadoArchivo;
    if (filtroVistaImport === 'errores') return !f.esValida || f.esDuplicadoArchivo;
    return true;
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Top Header */}
      <div className="flex flex-col gap-4 border-b border-neutral-200/80 pb-6 sm:flex-row sm:items-center sm:justify-between dark:border-white/10">
        <div>
          <div className="flex items-center gap-2">
            <Link
              href="/panel"
              className="text-xs font-semibold text-accent-700 uppercase hover:underline dark:text-accent-400"
            >
              ← Volver al Tablero
            </Link>
          </div>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-neutral-900 sm:text-3xl dark:text-white">
            Padrón de Afiliados
          </h1>
          <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
            Administración del padrón habilitado, altas manuales e importación masiva.
          </p>
        </div>

        {/* Global Action Buttons */}
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setModalAltaAbierto(true)}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-accent-600 px-4 text-xs font-bold text-white shadow-sm transition-all hover:bg-accent-700 active:scale-[0.98] dark:bg-accent-500 dark:hover:bg-accent-600"
          >
            <svg
              className="h-4 w-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2.5}
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
            </svg>
            Alta Manual
          </button>
        </div>
      </div>

      {/* Global Feedback Alert */}
      {mensajeFeedback && (
        <div
          className={`mt-6 flex items-center justify-between rounded-2xl border p-4 text-xs backdrop-blur-md ${
            mensajeFeedback.tipo === 'exito'
              ? 'border-emerald-200 bg-emerald-50/80 text-emerald-900 dark:border-emerald-900/30 dark:bg-emerald-950/30 dark:text-emerald-300'
              : 'border-rose-200 bg-rose-50/80 text-rose-900 dark:border-rose-900/30 dark:bg-rose-950/30 dark:text-rose-300'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <span className="font-semibold">{mensajeFeedback.texto}</span>
          </div>
          <button
            type="button"
            onClick={() => setMensajeFeedback(null)}
            className="text-neutral-500 hover:text-neutral-800 dark:hover:text-white"
          >
            ✕
          </button>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="mt-6 flex items-center gap-2 border-b border-neutral-200 dark:border-white/10">
        <button
          type="button"
          onClick={() => setTabActiva('lista')}
          className={`inline-flex h-11 items-center gap-2 border-b-2 px-4 text-xs font-bold transition-all ${
            tabActiva === 'lista'
              ? 'border-accent-600 text-accent-700 dark:border-accent-400 dark:text-accent-300'
              : 'border-transparent text-neutral-500 hover:text-neutral-900 dark:hover:text-white'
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
              d="M4 6h16M4 10h16M4 14h16M4 18h16"
            />
          </svg>
          Padrón de Afiliados ({total})
        </button>

        <button
          type="button"
          onClick={() => setTabActiva('importar')}
          className={`inline-flex h-11 items-center gap-2 border-b-2 px-4 text-xs font-bold transition-all ${
            tabActiva === 'importar'
              ? 'border-accent-600 text-accent-700 dark:border-accent-400 dark:text-accent-300'
              : 'border-transparent text-neutral-500 hover:text-neutral-900 dark:hover:text-white'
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
              d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"
            />
          </svg>
          Importar Padrón (CSV / Excel)
        </button>
      </div>

      {/* TAB 1: LISTADO DE AFILIADOS */}
      {tabActiva === 'lista' && (
        <div className="mt-6 space-y-6">
          {/* Filters Bar */}
          <div className="grid gap-3 rounded-2xl border border-neutral-200/80 bg-white/70 p-4 shadow-sm backdrop-blur-xl sm:grid-cols-4 dark:border-white/10 dark:bg-neutral-900/70">
            {/* Search Input */}
            <div className="sm:col-span-2">
              <label htmlFor={`${formId}-busqueda`} className="sr-only">
                Buscar por DNI o nombre
              </label>
              <div className="relative">
                <input
                  id={`${formId}-busqueda`}
                  type="text"
                  value={busqueda}
                  onChange={(e) => setBusqueda(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && aplicarFiltros()}
                  placeholder="Buscar por DNI, apellido o nombre..."
                  className="h-11 w-full rounded-xl border border-neutral-200 bg-white/80 pl-10 pr-4 text-xs text-neutral-900 outline-none transition-all placeholder:text-neutral-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 dark:border-white/10 dark:bg-neutral-800/80 dark:text-white"
                />
                <svg
                  className="absolute left-3.5 top-3.5 h-4 w-4 text-neutral-400"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                  />
                </svg>
              </div>
            </div>

            {/* Empresa Filter */}
            <div>
              <label htmlFor={`${formId}-empresa`} className="sr-only">
                Empresa
              </label>
              <select
                id={`${formId}-empresa`}
                value={empresaFiltro}
                onChange={(e) => setEmpresaFiltro(e.target.value)}
                className="h-11 w-full rounded-xl border border-neutral-200 bg-white/80 px-3 text-xs text-neutral-900 outline-none transition-all focus:border-brand-500 dark:border-white/10 dark:bg-neutral-800/80 dark:text-white"
              >
                <option value="">Todas las empresas</option>
                {empresas.map((emp) => (
                  <option key={emp.id} value={emp.id}>
                    {emp.nombre}
                  </option>
                ))}
              </select>
            </div>

            {/* Estado Filter & Apply button */}
            <div className="flex gap-2">
              <select
                aria-label="Estado del afiliado"
                value={estadoFiltro}
                onChange={(e) => setEstadoFiltro(e.target.value as EstadoAfiliado)}
                className="h-11 flex-1 rounded-xl border border-neutral-200 bg-white/80 px-3 text-xs text-neutral-900 outline-none transition-all focus:border-brand-500 dark:border-white/10 dark:bg-neutral-800/80 dark:text-white"
              >
                <option value="">Todos los estados</option>
                <option value="activo">Activo</option>
                <option value="suspendido">Suspendido</option>
                <option value="baja">Baja</option>
              </select>

              <button
                type="button"
                onClick={aplicarFiltros}
                disabled={isPending}
                className="inline-flex h-11 items-center justify-center rounded-xl bg-neutral-900 px-4 text-xs font-semibold text-white shadow-sm transition-all hover:bg-neutral-800 disabled:opacity-50 dark:bg-white dark:text-neutral-900 dark:hover:bg-neutral-100"
              >
                Filtrar
              </button>
            </div>
          </div>

          {/* Table Container */}
          <div className="overflow-hidden rounded-2xl border border-neutral-200/80 bg-white/70 shadow-sm backdrop-blur-xl dark:border-white/10 dark:bg-neutral-900/70">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-neutral-600 dark:text-neutral-300">
                <thead className="border-b border-neutral-200/80 bg-neutral-50/50 text-[11px] font-bold uppercase tracking-wider text-neutral-500 dark:border-white/10 dark:bg-neutral-800/50">
                  <tr>
                    <th scope="col" className="px-5 py-3.5">
                      Afiliado
                    </th>
                    <th scope="col" className="px-5 py-3.5">
                      DNI
                    </th>
                    <th scope="col" className="px-5 py-3.5">
                      Empresa
                    </th>
                    <th scope="col" className="px-5 py-3.5">
                      Contacto
                    </th>
                    <th scope="col" className="px-5 py-3.5">
                      Estado
                    </th>
                    <th scope="col" className="px-5 py-3.5 text-right">
                      Acciones
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-200/60 dark:divide-white/5">
                  {afiliados.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-5 py-10 text-center text-neutral-500">
                        No se encontraron afiliados que coincidan con la búsqueda.
                      </td>
                    </tr>
                  ) : (
                    afiliados.map((a) => (
                      <tr
                        key={a.id}
                        className="transition-colors hover:bg-neutral-50/50 dark:hover:bg-neutral-800/40"
                      >
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-3">
                            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-100 font-bold text-brand-800 text-[11px] dark:bg-brand-950 dark:text-brand-300">
                              {a.nombre.charAt(0)}
                              {a.apellido.charAt(0)}
                            </div>
                            <div>
                              <span className="font-semibold text-neutral-900 dark:text-white">
                                {a.apellido}, {a.nombre}
                              </span>
                              {a.nro_afiliado && (
                                <p className="text-[10px] text-neutral-400 font-tabular">
                                  Nº {a.nro_afiliado}
                                </p>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-3.5 font-mono text-[11px] text-neutral-900 dark:text-neutral-200 font-tabular">
                          {a.dni}
                        </td>
                        <td className="px-5 py-3.5">
                          {a.empresas?.nombre ? (
                            <span className="inline-flex rounded-lg bg-neutral-100 px-2 py-0.5 text-[11px] font-medium text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300">
                              {a.empresas.nombre}
                            </span>
                          ) : (
                            <span className="text-neutral-400 italic">Sin empresa</span>
                          )}
                        </td>
                        <td className="px-5 py-3.5">
                          <div className="flex flex-col gap-0.5">
                            {a.telefono_whatsapp ? (
                              <a
                                href={`https://wa.me/549${a.telefono_whatsapp}`}
                                target="_blank"
                                rel="noreferrer"
                                className="font-mono text-[11px] text-emerald-700 hover:underline dark:text-emerald-400 font-tabular"
                              >
                                {a.telefono_whatsapp}
                              </a>
                            ) : (
                              <span className="text-neutral-400">—</span>
                            )}
                            {a.email && (
                              <span className="text-[10px] text-neutral-500 truncate max-w-[150px]">
                                {a.email}
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-5 py-3.5">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                              a.estado === 'activo'
                                ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300'
                                : a.estado === 'suspendido'
                                  ? 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300'
                                  : a.estado === 'baja'
                                    ? 'bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300'
                                    : 'bg-neutral-100 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-400'
                            }`}
                          >
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${
                                a.estado === 'activo'
                                  ? 'bg-emerald-500'
                                  : a.estado === 'suspendido'
                                    ? 'bg-amber-500'
                                    : a.estado === 'baja'
                                      ? 'bg-rose-500'
                                      : 'bg-neutral-400'
                              }`}
                            />
                            {a.estado}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <div className="inline-flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setAfiliadoParaActivar(a);
                                setTelefonoActivacion(a.telefono_whatsapp ?? '');
                                setInfoActivacion(null);
                              }}
                              className="inline-flex h-8 items-center justify-center rounded-lg border border-brand-200 bg-brand-50/70 px-2.5 text-[11px] font-semibold text-brand-700 shadow-sm transition-all hover:bg-brand-100 active:scale-[0.98] dark:border-brand-800/40 dark:bg-brand-950/30 dark:text-brand-300"
                            >
                              {a.perfil_id ? 'Reiniciar acceso' : 'Activar acceso'}
                            </button>
                            <button
                              type="button"
                              onClick={() => setAfiliadoParaEditar(a)}
                              className="inline-flex h-8 items-center justify-center rounded-lg border border-neutral-200 bg-white px-2.5 text-[11px] font-semibold text-neutral-700 shadow-sm transition-all hover:bg-neutral-50 active:scale-[0.98] dark:border-white/10 dark:bg-neutral-800 dark:text-neutral-200"
                            >
                              Editar
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination Controls */}
            {totalPaginas > 1 && (
              <div className="flex items-center justify-between border-t border-neutral-200/80 px-5 py-3.5 text-xs text-neutral-500 dark:border-white/10">
                <span>
                  Página <strong>{pagina}</strong> de <strong>{totalPaginas}</strong> ({total}{' '}
                  afiliados)
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => cambiarPagina(pagina - 1)}
                    disabled={pagina <= 1 || isPending}
                    className="inline-flex h-8 items-center rounded-lg border border-neutral-200 bg-white px-3 font-semibold text-neutral-700 shadow-sm hover:bg-neutral-50 disabled:opacity-40 dark:border-white/10 dark:bg-neutral-800 dark:text-neutral-300"
                  >
                    Anterior
                  </button>
                  <button
                    type="button"
                    onClick={() => cambiarPagina(pagina + 1)}
                    disabled={pagina >= totalPaginas || isPending}
                    className="inline-flex h-8 items-center rounded-lg border border-neutral-200 bg-white px-3 font-semibold text-neutral-700 shadow-sm hover:bg-neutral-50 disabled:opacity-40 dark:border-white/10 dark:bg-neutral-800 dark:text-neutral-300"
                  >
                    Siguiente
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: IMPORTADOR DE PADRON CSV / EXCEL */}
      {tabActiva === 'importar' && (
        <div className="mt-6 space-y-6">
          {/* Upload Card */}
          <div className="rounded-2xl border border-neutral-200/80 bg-white/70 p-6 shadow-sm backdrop-blur-xl dark:border-white/10 dark:bg-neutral-900/70 space-y-4">
            <div>
              <h2 className="text-base font-bold text-neutral-900 dark:text-white">
                Cargar planilla de padrón (.xlsx o .csv)
              </h2>
              <p className="mt-1 text-xs text-neutral-500">
                Procesamiento en servidor para Excel (.xlsx) y CSV. Detecta DNI, Fecha de Alta
                (DD/MM/AAAA o AAAA-MM-DD), Apellido y Nombre, Empresa, Teléfono, Email, Legajo y
                Estado (activo, suspendido o baja). Columnas adicionales (CUIL/CUIT, domicilio) se
                informan como omitidas por ahora.
              </p>
            </div>

            <div className="rounded-xl border border-amber-200 bg-amber-50/80 p-3.5 text-xs text-amber-900 dark:border-amber-900/40 dark:bg-amber-950/20 dark:text-amber-200">
              <label className="flex items-start gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={usarFechaHoySinFecha}
                  onChange={(e) => {
                    const nuevo = e.target.checked;
                    setUsarFechaHoySinFecha(nuevo);
                    if (archivoSeleccionado) {
                      analizarArchivoEnServidor(archivoSeleccionado, nuevo);
                    }
                  }}
                  className="mt-0.5 h-4 w-4 rounded border-amber-400 text-brand-700"
                />
                <span>
                  <strong>Usar la fecha de hoy para las filas sin fecha de alta</strong>
                  <span className="block text-[11px] mt-0.5">
                    Advertencia: Estos afiliados quedarán en período de espera de 3 meses. Si dejás
                    esta casilla desmarcada, toda fila sin fecha de alta válida se marcará con error
                    y no se importará.
                  </span>
                </span>
              </label>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center gap-4">
              <label className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl bg-brand-600 px-5 text-xs font-bold text-white shadow-sm transition-all hover:bg-brand-700 active:scale-[0.98] dark:bg-brand-500">
                <svg
                  className="h-4 w-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                </svg>
                {archivoNombre ? 'Cambiar archivo' : 'Seleccionar archivo (.xlsx / .csv)'}
                <input
                  type="file"
                  accept=".xlsx,.csv,.txt"
                  onChange={procesarArchivoPadron}
                  className="hidden"
                />
              </label>

              {archivoNombre && (
                <div className="flex flex-wrap items-center gap-3 text-xs text-neutral-700 dark:text-neutral-300">
                  <span className="font-semibold">{archivoNombre}</span>
                  <span className="text-neutral-400">
                    ({analisisImport?.totalFilas ?? filasAnalizadas.length} filas leídas)
                  </span>
                  {analisisImport?.hojasDisponibles &&
                    analisisImport.hojasDisponibles.length > 1 && (
                      <select
                        value={hojaSeleccionada}
                        onChange={(e) => {
                          const nueva = e.target.value;
                          setHojaSeleccionada(nueva);
                          if (archivoSeleccionado) {
                            analizarArchivoEnServidor(
                              archivoSeleccionado,
                              usarFechaHoySinFecha,
                              nueva,
                            );
                          }
                        }}
                        className="h-9 rounded-lg border border-neutral-300 px-2.5 text-xs dark:border-white/15 dark:bg-brand-950"
                      >
                        {analisisImport.hojasDisponibles.map((h) => (
                          <option key={h} value={h}>
                            Hoja: {h}
                          </option>
                        ))}
                      </select>
                    )}
                </div>
              )}
            </div>

            {columnasDetectadas.length > 0 && (
              <div className="border-t border-neutral-200/70 pt-3 dark:border-white/10">
                <p className="text-[11px] font-bold uppercase tracking-wider text-neutral-500 mb-2">
                  Columnas detectadas en el archivo
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {columnasDetectadas.map((col) => (
                    <span
                      key={`${col.indice}-${col.encabezadoOriginal}`}
                      className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-medium ${
                        col.estadoMapeo === 'mapeada'
                          ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-300'
                          : col.estadoMapeo === 'ignorada_etapa3'
                            ? 'bg-amber-50 text-amber-800 dark:bg-amber-950/30 dark:text-amber-300'
                            : 'bg-neutral-100 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-400'
                      }`}
                    >
                      <strong>{col.encabezadoOriginal}</strong>
                      <span>→ {col.campoDestino ?? 'No reconocida'}</span>
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Validation Metrics */}
          {filasAnalizadas.length > 0 && (
            <div className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-5">
                <div className="rounded-2xl border border-neutral-200/80 bg-white/70 p-4 shadow-sm backdrop-blur-xl dark:border-white/10 dark:bg-neutral-900/70">
                  <span className="text-[11px] font-semibold text-neutral-500">Total Filas</span>
                  <p className="mt-2 text-2xl font-extrabold text-neutral-900 dark:text-white font-tabular">
                    {filasAnalizadas.length}
                  </p>
                </div>

                <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 shadow-sm backdrop-blur-xl dark:border-emerald-900/30 dark:bg-emerald-950/20">
                  <span className="text-[11px] font-semibold text-emerald-800 dark:text-emerald-300">
                    Altas nuevas válidas
                  </span>
                  <p className="mt-2 text-2xl font-extrabold text-emerald-900 dark:text-emerald-200 font-tabular">
                    {filasNuevasCount}
                  </p>
                </div>

                <div className="rounded-2xl border border-neutral-200 bg-neutral-50/80 p-4 shadow-sm backdrop-blur-xl dark:border-white/12 dark:bg-neutral-800/60">
                  <span className="text-[11px] font-semibold text-neutral-700 dark:text-neutral-300">
                    Actualizaciones válidas
                  </span>
                  <p className="mt-2 text-2xl font-extrabold text-neutral-900 dark:text-white font-tabular">
                    {filasActualizacionesCount}
                  </p>
                </div>

                <div className="rounded-2xl border border-rose-200 bg-rose-50/70 p-4 shadow-sm backdrop-blur-xl dark:border-rose-900/30 dark:bg-rose-950/20">
                  <span className="text-[11px] font-semibold text-rose-800 dark:text-rose-300">
                    Con errores
                  </span>
                  <p className="mt-2 text-2xl font-extrabold text-rose-900 dark:text-rose-200 font-tabular">
                    {filasErrorCount}
                  </p>
                </div>

                <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4 shadow-sm backdrop-blur-xl dark:border-amber-900/30 dark:bg-amber-950/20">
                  <span className="text-[11px] font-semibold text-amber-800 dark:text-amber-300">
                    Duplicados en archivo
                  </span>
                  <p className="mt-2 text-2xl font-extrabold text-amber-900 dark:text-amber-200 font-tabular">
                    {filasDuplicadasCount}
                  </p>
                </div>
              </div>

              {analisisImport && (
                <div className="flex flex-wrap gap-3 text-xs font-semibold">
                  <span className="rounded-xl border border-neutral-200 bg-white px-3 py-1.5 dark:border-white/10 dark:bg-brand-900">
                    Desvinculados (baja): {analisisImport.desvinculados}
                  </span>
                  <span className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-1.5 text-amber-900 dark:border-amber-800/40 dark:bg-amber-950/30 dark:text-amber-200">
                    Quedarían en período de espera: {analisisImport.enEspera}
                  </span>
                </div>
              )}

              {analisisImport && analisisImport.empresasSinCoincidencia.length > 0 && (
                <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4 space-y-3 text-xs dark:border-amber-700/50 dark:bg-amber-950/20">
                  <p className="font-bold text-amber-950 dark:text-amber-200">
                    Empresas del archivo sin coincidencia exacta (guardá un alias antes de
                    importar):
                  </p>
                  <div className="space-y-2">
                    {analisisImport.empresasSinCoincidencia.map((nombreArc) => (
                      <div key={nombreArc} className="flex flex-wrap items-center gap-2">
                        <span className="min-w-[180px] font-mono font-bold">{nombreArc}</span>
                        <select
                          value={aliasEmpresaDestino[nombreArc] ?? ''}
                          onChange={(e) =>
                            setAliasEmpresaDestino((prev) => ({
                              ...prev,
                              [nombreArc]: e.target.value,
                            }))
                          }
                          className="h-8 rounded-lg border border-neutral-300 bg-white px-2 text-xs dark:border-white/15 dark:bg-brand-950"
                        >
                          <option value="">Elegir empresa existente...</option>
                          {empresas.map((emp) => (
                            <option key={emp.id} value={emp.id}>
                              {emp.nombre}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          disabled={!aliasEmpresaDestino[nombreArc] || isPending}
                          onClick={() => guardarAliasEmpresaDesdePreview(nombreArc)}
                          className="h-8 rounded-lg bg-brand-800 px-3 font-bold text-white disabled:opacity-50"
                        >
                          Guardar alias
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Action and Filter Controls */}
              <div className="flex flex-col gap-4 rounded-2xl border border-neutral-200/80 bg-white/70 p-4 shadow-sm backdrop-blur-xl dark:border-white/10 dark:bg-neutral-900/70">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex flex-wrap items-center gap-3">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-neutral-600 dark:text-neutral-400">
                        Modo:
                      </span>
                      <select
                        value={modoImportacion}
                        onChange={(e) =>
                          setModoImportacion(
                            e.target.value as 'actualizar_existentes' | 'solo_nuevos',
                          )
                        }
                        className="h-9 rounded-lg border border-neutral-200 bg-white px-2.5 text-xs text-neutral-900 outline-none dark:border-white/10 dark:bg-neutral-800 dark:text-white"
                      >
                        <option value="actualizar_existentes">
                          Actualizar existentes y agregar nuevos
                        </option>
                        <option value="solo_nuevos">Solo dar de alta DNIs nuevos</option>
                      </select>
                    </div>

                    {modoImportacion === 'actualizar_existentes' && (
                      <label className="inline-flex items-center gap-2 text-xs text-neutral-700 dark:text-neutral-300 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={actualizarFechaAltaExistentes}
                          onChange={(e) => setActualizarFechaAltaExistentes(e.target.checked)}
                          className="h-4 w-4 rounded border-neutral-300"
                        />
                        <span>Sobrescribir fecha de alta en existentes si el archivo la trae</span>
                      </label>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <div className="flex rounded-lg border border-neutral-200 p-0.5 text-xs dark:border-white/10">
                      <button
                        type="button"
                        onClick={() => setFiltroVistaImport('todas')}
                        className={`px-3 py-1 rounded-md font-semibold transition-all ${
                          filtroVistaImport === 'todas'
                            ? 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-900'
                            : 'text-neutral-500 hover:text-neutral-900 dark:hover:text-white'
                        }`}
                      >
                        Todas ({filasAnalizadas.length})
                      </button>
                      <button
                        type="button"
                        onClick={() => setFiltroVistaImport('validas')}
                        className={`px-3 py-1 rounded-md font-semibold transition-all ${
                          filtroVistaImport === 'validas'
                            ? 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-900'
                            : 'text-neutral-500 hover:text-neutral-900 dark:hover:text-white'
                        }`}
                      >
                        Válidas ({filasValidasCount})
                      </button>
                      <button
                        type="button"
                        onClick={() => setFiltroVistaImport('errores')}
                        className={`px-3 py-1 rounded-md font-semibold transition-all ${
                          filtroVistaImport === 'errores'
                            ? 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-900'
                            : 'text-neutral-500 hover:text-neutral-900 dark:hover:text-white'
                        }`}
                      >
                        Con problema ({filasErrorCount + filasDuplicadasCount})
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={descargarInformeErrores}
                      className="inline-flex h-10 items-center justify-center rounded-xl border border-neutral-200 bg-white px-4 text-xs font-semibold text-neutral-700 hover:bg-neutral-50 dark:border-white/10 dark:bg-neutral-800 dark:text-neutral-200"
                    >
                      Descargar informe CSV
                    </button>

                    <button
                      type="button"
                      onClick={() => setConfirmarImportAbierto(true)}
                      disabled={
                        filasValidasCount === 0 ||
                        filasErrorCount > 0 ||
                        filasDuplicadasCount > 0 ||
                        isPending
                      }
                      title={
                        filasErrorCount + filasDuplicadasCount > 0
                          ? 'Corregí las filas con error o duplicadas antes de confirmar.'
                          : undefined
                      }
                      className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-accent-600 px-5 text-xs font-bold text-white shadow-sm transition-all hover:bg-accent-700 active:scale-[0.98] disabled:opacity-50 dark:bg-accent-500"
                    >
                      Confirmar e Importar ({filasValidasCount})
                    </button>
                  </div>
                </div>
              </div>

              {/* Preview Table */}
              <div className="overflow-hidden rounded-2xl border border-neutral-200/80 bg-white/70 shadow-sm backdrop-blur-xl dark:border-white/10 dark:bg-neutral-900/70">
                <div className="overflow-x-auto max-h-[500px]">
                  <table className="w-full text-left text-xs text-neutral-600 dark:text-neutral-300">
                    <thead className="sticky top-0 border-b border-neutral-200/80 bg-neutral-50/90 text-[11px] font-bold uppercase tracking-wider text-neutral-500 backdrop-blur-md dark:border-white/10 dark:bg-neutral-800/90">
                      <tr>
                        <th scope="col" className="px-4 py-3">
                          Fila
                        </th>
                        <th scope="col" className="px-4 py-3">
                          Validación
                        </th>
                        <th scope="col" className="px-4 py-3">
                          DNI
                        </th>
                        <th scope="col" className="px-4 py-3">
                          Apellido y Nombre
                        </th>
                        <th scope="col" className="px-4 py-3">
                          Fecha de alta
                        </th>
                        <th scope="col" className="px-4 py-3">
                          Estado
                        </th>
                        <th scope="col" className="px-4 py-3">
                          Empresa
                        </th>
                        <th scope="col" className="px-4 py-3">
                          Observación
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-200/60 dark:divide-white/5">
                      {filasFiltradasImport.slice(0, 100).map((f) => (
                        <tr
                          key={f.idFila}
                          className={`transition-colors ${
                            !f.esValida || f.esDuplicadoArchivo
                              ? 'bg-rose-50/30 dark:bg-rose-950/10'
                              : 'hover:bg-neutral-50/40 dark:hover:bg-neutral-800/30'
                          }`}
                        >
                          <td className="px-4 py-2.5 font-mono text-[11px] text-neutral-400 font-tabular">
                            #{f.idFila}
                          </td>
                          <td className="px-4 py-2.5">
                            <span
                              className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                f.esValida && !f.esDuplicadoArchivo
                                  ? f.existeEnBase
                                    ? 'bg-neutral-100 text-neutral-700 dark:bg-white/10 dark:text-neutral-200'
                                    : 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300'
                                  : 'bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300'
                              }`}
                            >
                              {f.esValida && !f.esDuplicadoArchivo
                                ? f.existeEnBase
                                  ? 'Actualizar'
                                  : 'Alta nueva'
                                : 'Error'}
                            </span>
                          </td>
                          <td className="px-4 py-2.5 font-mono text-[11px] text-neutral-900 dark:text-white font-tabular">
                            {f.dni || '—'}
                          </td>
                          <td className="px-4 py-2.5 font-semibold text-neutral-900 dark:text-neutral-100">
                            {f.nombreCompuestoDudoso ? (
                              <div className="flex gap-1">
                                <input
                                  value={f.apellido}
                                  onChange={(e) =>
                                    editarNombreEnPreview(f.idFila, 'apellido', e.target.value)
                                  }
                                  className="h-7 w-24 rounded border border-amber-400 px-1.5 text-xs dark:bg-brand-950"
                                  aria-label={`Apellido fila ${f.idFila}`}
                                />
                                <input
                                  value={f.nombre}
                                  onChange={(e) =>
                                    editarNombreEnPreview(f.idFila, 'nombre', e.target.value)
                                  }
                                  className="h-7 w-28 rounded border border-amber-400 px-1.5 text-xs dark:bg-brand-950"
                                  aria-label={`Nombre fila ${f.idFila}`}
                                />
                              </div>
                            ) : (
                              `${f.apellido} ${f.nombre}`
                            )}
                          </td>
                          <td className="px-4 py-2.5 font-mono text-[11px] font-tabular">
                            {f.fecha_alta ?? <span className="text-rose-600">Sin fecha</span>}
                          </td>
                          <td className="px-4 py-2.5 text-[11px]">{f.estado ?? 'activo'}</td>
                          <td className="px-4 py-2.5 text-neutral-500">
                            {f.empresaNombreResuelta ? (
                              <span className="text-emerald-700 dark:text-emerald-400">
                                {f.empresaNombreResuelta}
                              </span>
                            ) : (
                              <span className="text-neutral-400">
                                {f.empresaNombreArchivo || 'Sin empresa'}
                              </span>
                            )}
                          </td>
                          <td className="px-4 py-2.5 text-[11px]">
                            {f.motivoError ? (
                              <span className="font-semibold text-rose-600 dark:text-rose-400">
                                {f.motivoError}
                              </span>
                            ) : f.advertencias.length > 0 ? (
                              <span className="text-amber-700 dark:text-amber-300">
                                {f.advertencias.join(' · ')}
                              </span>
                            ) : (
                              <span className="text-neutral-400">Correcto</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {filasFiltradasImport.length > 100 && (
                  <div className="border-t border-neutral-200/80 px-4 py-2 text-center text-xs text-neutral-400 dark:border-white/10">
                    Mostrando las primeras 100 filas de {filasFiltradasImport.length}.
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* MODAL: CONFIRMAR IMPORTACION */}
      {confirmarImportAbierto && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full max-w-md rounded-3xl border border-neutral-200 bg-white p-6 shadow-2xl dark:border-white/10 dark:bg-neutral-900">
            <h3 className="text-lg font-bold text-neutral-900 dark:text-white">
              Confirmar importación masiva
            </h3>
            <p className="mt-2 text-xs text-neutral-600 dark:text-neutral-400">
              Se crearán <strong>{filasNuevasCount} altas nuevas</strong> y{' '}
              <strong>
                {modoImportacion === 'actualizar_existentes' ? filasActualizacionesCount : 0}{' '}
                actualizaciones
              </strong>
              .{' '}
              {filasErrorCount + filasDuplicadasCount > 0 &&
                `Se omitirán ${filasErrorCount + filasDuplicadasCount} filas con errores o duplicados.`}
            </p>

            <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900 dark:border-amber-900/30 dark:bg-amber-950/20 dark:text-amber-300 space-y-1">
              <p>
                <strong>Modo seleccionado:</strong>{' '}
                {modoImportacion === 'actualizar_existentes'
                  ? 'Actualizar datos de afiliados existentes y crear nuevas altas.'
                  : 'Dar de alta solo los DNIs que no existan aún en el padrón.'}
              </p>
              {usarFechaHoySinFecha && (
                <p>
                  <strong>Atención:</strong> Las filas sin fecha de alta usarán la fecha de hoy y
                  quedarán en período de espera de 3 meses.
                </p>
              )}
            </div>

            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmarImportAbierto(false)}
                className="h-10 rounded-xl px-4 text-xs font-semibold text-neutral-600 hover:bg-neutral-100 dark:text-neutral-400 dark:hover:bg-neutral-800"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={ejecutarImportacion}
                disabled={isPending}
                className="inline-flex h-10 items-center justify-center rounded-xl bg-accent-600 px-5 text-xs font-bold text-white shadow-sm hover:bg-accent-700 disabled:opacity-50 dark:bg-accent-500"
              >
                {isPending ? 'Procesando...' : 'Sí, aplicar importación'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: ALTA MANUAL */}
      {modalAltaAbierto && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full max-w-lg rounded-3xl border border-neutral-200 bg-white p-6 shadow-2xl dark:border-white/10 dark:bg-neutral-900">
            <div className="flex items-center justify-between border-b border-neutral-100 pb-4 dark:border-white/10">
              <h3 className="text-lg font-bold text-neutral-900 dark:text-white">
                Alta manual de afiliado
              </h3>
              <button
                type="button"
                onClick={() => setModalAltaAbierto(false)}
                className="text-neutral-400 hover:text-neutral-700 dark:hover:text-white"
              >
                ✕
              </button>
            </div>

            <form
              action={async (formData) => {
                startTransition(async () => {
                  const res = await crearAfiliadoManualAction(null, formData);
                  if (res.ok) {
                    setMensajeFeedback({ tipo: 'exito', texto: res.mensaje });
                    setModalAltaAbierto(false);
                  } else {
                    setMensajeFeedback({ tipo: 'error', texto: res.mensaje });
                  }
                });
              }}
              className="mt-4 space-y-4 text-xs"
            >
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor={`${formId}-alta-dni`}
                    className="font-semibold text-neutral-700 dark:text-neutral-300"
                  >
                    DNI *
                  </label>
                  <input
                    id={`${formId}-alta-dni`}
                    name="dni"
                    required
                    pattern="\d{7,8}"
                    placeholder="Ej: 34567890"
                    className="mt-1 h-10 w-full rounded-xl border border-neutral-200 px-3 outline-none focus:border-brand-500 dark:border-white/10 dark:bg-neutral-800 dark:text-white font-tabular"
                  />
                </div>
                <div>
                  <label
                    htmlFor={`${formId}-alta-nro`}
                    className="font-semibold text-neutral-700 dark:text-neutral-300"
                  >
                    Nº Afiliado / Legajo
                  </label>
                  <input
                    id={`${formId}-alta-nro`}
                    name="nro_afiliado"
                    placeholder="Opcional"
                    className="mt-1 h-10 w-full rounded-xl border border-neutral-200 px-3 outline-none focus:border-brand-500 dark:border-white/10 dark:bg-neutral-800 dark:text-white font-tabular"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor={`${formId}-alta-apellido`}
                    className="font-semibold text-neutral-700 dark:text-neutral-300"
                  >
                    Apellido *
                  </label>
                  <input
                    id={`${formId}-alta-apellido`}
                    name="apellido"
                    required
                    placeholder="Ej: Pérez"
                    className="mt-1 h-10 w-full rounded-xl border border-neutral-200 px-3 outline-none focus:border-brand-500 dark:border-white/10 dark:bg-neutral-800 dark:text-white"
                  />
                </div>
                <div>
                  <label
                    htmlFor={`${formId}-alta-nombre`}
                    className="font-semibold text-neutral-700 dark:text-neutral-300"
                  >
                    Nombre *
                  </label>
                  <input
                    id={`${formId}-alta-nombre`}
                    name="nombre"
                    required
                    placeholder="Ej: Juan Carlos"
                    className="mt-1 h-10 w-full rounded-xl border border-neutral-200 px-3 outline-none focus:border-brand-500 dark:border-white/10 dark:bg-neutral-800 dark:text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor={`${formId}-alta-tel`}
                    className="font-semibold text-neutral-700 dark:text-neutral-300"
                  >
                    WhatsApp (sin 0 ni 15)
                  </label>
                  <input
                    id={`${formId}-alta-tel`}
                    name="telefono_whatsapp"
                    placeholder="Ej: 2914123456"
                    className="mt-1 h-10 w-full rounded-xl border border-neutral-200 px-3 outline-none focus:border-brand-500 dark:border-white/10 dark:bg-neutral-800 dark:text-white font-tabular"
                  />
                </div>
                <div>
                  <label
                    htmlFor={`${formId}-alta-email`}
                    className="font-semibold text-neutral-700 dark:text-neutral-300"
                  >
                    Email
                  </label>
                  <input
                    id={`${formId}-alta-email`}
                    type="email"
                    name="email"
                    placeholder="afiliado@correo.com"
                    className="mt-1 h-10 w-full rounded-xl border border-neutral-200 px-3 outline-none focus:border-brand-500 dark:border-white/10 dark:bg-neutral-800 dark:text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor={`${formId}-alta-empresa`}
                    className="font-semibold text-neutral-700 dark:text-neutral-300"
                  >
                    Empresa Empleadora
                  </label>
                  <select
                    id={`${formId}-alta-empresa`}
                    name="empresa_id"
                    className="mt-1 h-10 w-full rounded-xl border border-neutral-200 px-3 outline-none focus:border-brand-500 dark:border-white/10 dark:bg-neutral-800 dark:text-white"
                  >
                    <option value="">Sin empresa asignada</option>
                    {empresas.map((emp) => (
                      <option key={emp.id} value={emp.id}>
                        {emp.nombre}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label
                    htmlFor={`${formId}-alta-estado`}
                    className="font-semibold text-neutral-700 dark:text-neutral-300"
                  >
                    Estado inicial
                  </label>
                  <select
                    id={`${formId}-alta-estado`}
                    name="estado"
                    defaultValue="activo"
                    className="mt-1 h-10 w-full rounded-xl border border-neutral-200 px-3 outline-none focus:border-brand-500 dark:border-white/10 dark:bg-neutral-800 dark:text-white"
                  >
                    <option value="activo">Activo (habilitado)</option>
                    <option value="suspendido">Suspendido</option>
                    <option value="baja">Baja</option>
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor={`${formId}-alta-fecha`}
                  className="font-semibold text-neutral-700 dark:text-neutral-300"
                >
                  Fecha de alta en la Mutual
                </label>
                <input
                  id={`${formId}-alta-fecha`}
                  type="date"
                  name="fecha_alta"
                  defaultValue={new Date().toISOString().slice(0, 10)}
                  className="mt-1 h-10 w-full rounded-xl border border-neutral-200 px-3 outline-none focus:border-brand-500 dark:border-white/10 dark:bg-neutral-800 dark:text-white font-tabular"
                />
              </div>

              <div className="mt-6 flex items-center justify-end gap-3 pt-3 border-t border-neutral-100 dark:border-white/10">
                <button
                  type="button"
                  onClick={() => setModalAltaAbierto(false)}
                  className="h-10 rounded-xl px-4 font-semibold text-neutral-600 hover:bg-neutral-100 dark:text-neutral-400 dark:hover:bg-neutral-800"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="inline-flex h-10 items-center justify-center rounded-xl bg-accent-600 px-5 font-bold text-white shadow-sm hover:bg-accent-700 disabled:opacity-50 dark:bg-accent-500"
                >
                  {isPending ? 'Guardando...' : 'Crear Afiliado'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: EDITAR AFILIADO */}
      {afiliadoParaEditar && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full max-w-lg rounded-3xl border border-neutral-200 bg-white p-6 shadow-2xl dark:border-white/10 dark:bg-neutral-900">
            <div className="flex items-center justify-between border-b border-neutral-100 pb-4 dark:border-white/10">
              <div>
                <h3 className="text-lg font-bold text-neutral-900 dark:text-white">
                  Editar Afiliado
                </h3>
                <p className="text-xs text-neutral-400 font-tabular">
                  DNI {afiliadoParaEditar.dni}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAfiliadoParaEditar(null)}
                className="text-neutral-400 hover:text-neutral-700 dark:hover:text-white"
              >
                ✕
              </button>
            </div>

            <form
              action={async (formData) => {
                startTransition(async () => {
                  const res = await actualizarAfiliadoAction(null, formData);
                  if (res.ok) {
                    setMensajeFeedback({ tipo: 'exito', texto: res.mensaje });
                    setAfiliadoParaEditar(null);
                  } else {
                    setMensajeFeedback({ tipo: 'error', texto: res.mensaje });
                  }
                });
              }}
              className="mt-4 space-y-4 text-xs"
            >
              <input type="hidden" name="id" value={afiliadoParaEditar.id} />

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor={`${formId}-edit-apellido`}
                    className="font-semibold text-neutral-700 dark:text-neutral-300"
                  >
                    Apellido *
                  </label>
                  <input
                    id={`${formId}-edit-apellido`}
                    name="apellido"
                    required
                    defaultValue={afiliadoParaEditar.apellido}
                    className="mt-1 h-10 w-full rounded-xl border border-neutral-200 px-3 outline-none focus:border-brand-500 dark:border-white/10 dark:bg-neutral-800 dark:text-white"
                  />
                </div>
                <div>
                  <label
                    htmlFor={`${formId}-edit-nombre`}
                    className="font-semibold text-neutral-700 dark:text-neutral-300"
                  >
                    Nombre *
                  </label>
                  <input
                    id={`${formId}-edit-nombre`}
                    name="nombre"
                    required
                    defaultValue={afiliadoParaEditar.nombre}
                    className="mt-1 h-10 w-full rounded-xl border border-neutral-200 px-3 outline-none focus:border-brand-500 dark:border-white/10 dark:bg-neutral-800 dark:text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor={`${formId}-edit-tel`}
                    className="font-semibold text-neutral-700 dark:text-neutral-300"
                  >
                    WhatsApp
                  </label>
                  <input
                    id={`${formId}-edit-tel`}
                    name="telefono_whatsapp"
                    defaultValue={afiliadoParaEditar.telefono_whatsapp || ''}
                    placeholder="2914123456"
                    className="mt-1 h-10 w-full rounded-xl border border-neutral-200 px-3 outline-none focus:border-brand-500 dark:border-white/10 dark:bg-neutral-800 dark:text-white font-tabular"
                  />
                </div>
                <div>
                  <label
                    htmlFor={`${formId}-edit-email`}
                    className="font-semibold text-neutral-700 dark:text-neutral-300"
                  >
                    Email
                  </label>
                  <input
                    id={`${formId}-edit-email`}
                    type="email"
                    name="email"
                    defaultValue={afiliadoParaEditar.email || ''}
                    placeholder="afiliado@correo.com"
                    className="mt-1 h-10 w-full rounded-xl border border-neutral-200 px-3 outline-none focus:border-brand-500 dark:border-white/10 dark:bg-neutral-800 dark:text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="font-semibold text-neutral-700 dark:text-neutral-300">
                    CUIL (11 dígitos)
                  </label>
                  <input
                    name="cuil"
                    defaultValue={afiliadoParaEditar.cuil || ''}
                    placeholder="20301112223"
                    className="mt-1 h-10 w-full rounded-xl border border-neutral-200 px-3 outline-none focus:border-brand-500 dark:border-white/10 dark:bg-neutral-800 dark:text-white font-tabular"
                  />
                </div>
                <div>
                  <label className="font-semibold text-neutral-700 dark:text-neutral-300">
                    Domicilio
                  </label>
                  <input
                    name="domicilio"
                    defaultValue={afiliadoParaEditar.domicilio || ''}
                    className="mt-1 h-10 w-full rounded-xl border border-neutral-200 px-3 outline-none focus:border-brand-500 dark:border-white/10 dark:bg-neutral-800 dark:text-white"
                  />
                </div>
                <div>
                  <label className="font-semibold text-neutral-700 dark:text-neutral-300">
                    Localidad
                  </label>
                  <input
                    name="localidad"
                    defaultValue={afiliadoParaEditar.localidad || ''}
                    className="mt-1 h-10 w-full rounded-xl border border-neutral-200 px-3 outline-none focus:border-brand-500 dark:border-white/10 dark:bg-neutral-800 dark:text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor={`${formId}-edit-empresa`}
                    className="font-semibold text-neutral-700 dark:text-neutral-300"
                  >
                    Empresa Empleadora
                  </label>
                  <select
                    id={`${formId}-edit-empresa`}
                    name="empresa_id"
                    defaultValue={afiliadoParaEditar.empresa_id || ''}
                    className="mt-1 h-10 w-full rounded-xl border border-neutral-200 px-3 outline-none focus:border-brand-500 dark:border-white/10 dark:bg-neutral-800 dark:text-white"
                  >
                    <option value="">Sin empresa asignada</option>
                    {empresas.map((emp) => (
                      <option key={emp.id} value={emp.id}>
                        {emp.nombre}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label
                    htmlFor={`${formId}-edit-estado`}
                    className="font-semibold text-neutral-700 dark:text-neutral-300"
                  >
                    Estado
                  </label>
                  <select
                    id={`${formId}-edit-estado`}
                    name="estado"
                    defaultValue={afiliadoParaEditar.estado}
                    className="mt-1 h-10 w-full rounded-xl border border-neutral-200 px-3 outline-none focus:border-brand-500 dark:border-white/10 dark:bg-neutral-800 dark:text-white"
                  >
                    <option value="activo">Activo (habilitado)</option>
                    <option value="suspendido">Suspendido</option>
                    <option value="baja">Baja</option>
                  </select>
                </div>
              </div>

              <div className="mt-6 flex items-center justify-end gap-3 pt-3 border-t border-neutral-100 dark:border-white/10">
                <button
                  type="button"
                  onClick={() => setAfiliadoParaEditar(null)}
                  className="h-10 rounded-xl px-4 font-semibold text-neutral-600 hover:bg-neutral-100 dark:text-neutral-400 dark:hover:bg-neutral-800"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="inline-flex h-10 items-center justify-center rounded-xl bg-accent-600 px-5 font-bold text-white shadow-sm hover:bg-accent-700 disabled:opacity-50 dark:bg-accent-500"
                >
                  {isPending ? 'Guardando...' : 'Guardar Cambios'}
                </button>
              </div>
            </form>

            <div className="mt-5 border-t border-neutral-200 pt-4 text-xs dark:border-white/10 space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-bold text-neutral-800 dark:text-neutral-200">
                  Ficha de afiliación firmada
                </span>
                {afiliadoParaEditar.ficha_afiliacion_path && (
                  <button
                    type="button"
                    onClick={() => {
                      const path = afiliadoParaEditar.ficha_afiliacion_path;
                      if (!path) return;
                      startTransition(async () => {
                        const res = await obtenerUrlFichaAfiliacionAction(path);
                        if (res.ok && res.url) window.open(res.url, '_blank', 'noopener');
                      });
                    }}
                    className="font-bold text-brand-700 hover:underline dark:text-brand-300"
                  >
                    Ver ficha guardada (60s) ↗
                  </button>
                )}
              </div>
              <form
                action={async (fd) => {
                  startTransition(async () => {
                    const res = await subirFichaAfiliacionAction(fd);
                    setMensajeFeedback({ tipo: res.ok ? 'exito' : 'error', texto: res.mensaje });
                    if (res.ok) router.refresh();
                  });
                }}
                className="flex items-center gap-2"
              >
                <input type="hidden" name="afiliadoId" value={afiliadoParaEditar.id} />
                <input
                  type="file"
                  name="archivo"
                  required
                  accept="image/jpeg,image/png,image/webp,application/pdf"
                  className="flex-1 text-[11px] text-neutral-600 dark:text-neutral-300"
                />
                <button
                  type="submit"
                  disabled={isPending}
                  className="h-8 rounded-lg bg-brand-800 px-3 font-bold text-white"
                >
                  Subir ficha
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: ACTIVAR ACCESO AFILIADO */}
      {afiliadoParaActivar && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl border border-neutral-200 bg-white p-6 shadow-2xl dark:border-white/10 dark:bg-neutral-900">
            <div className="flex items-center justify-between border-b border-neutral-100 pb-4 dark:border-white/10">
              <div>
                <h3 className="text-lg font-bold text-neutral-900 dark:text-white">
                  {afiliadoParaActivar.perfil_id ? 'Reiniciar acceso' : 'Activar acceso al portal'}
                </h3>
                <p className="text-xs text-neutral-500 font-tabular">
                  {afiliadoParaActivar.apellido}, {afiliadoParaActivar.nombre} · DNI{' '}
                  {afiliadoParaActivar.dni}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setAfiliadoParaActivar(null);
                  setInfoActivacion(null);
                }}
                className="text-neutral-400 hover:text-neutral-700 dark:hover:text-white"
              >
                ✕
              </button>
            </div>

            {!infoActivacion ? (
              <div className="mt-4 space-y-4 text-xs">
                <div>
                  <label
                    htmlFor={`${formId}-act-tel`}
                    className="font-semibold text-neutral-700 dark:text-neutral-300"
                  >
                    Teléfono / WhatsApp del afiliado *
                  </label>
                  <input
                    id={`${formId}-act-tel`}
                    type="text"
                    value={telefonoActivacion}
                    onChange={(e) => setTelefonoActivacion(e.target.value)}
                    placeholder="Ej: 2914123456"
                    className="mt-1 h-10 w-full rounded-xl border border-neutral-200 px-3 outline-none focus:border-brand-500 dark:border-white/10 dark:bg-neutral-800 dark:text-white font-tabular"
                  />
                  <p className="mt-1 text-[11px] text-neutral-500">
                    Se creará o actualizará la cuenta con correo interno por DNI y cambio de clave
                    obligatorio al primer ingreso.
                  </p>
                </div>

                <div className="flex items-center justify-end gap-2 pt-3 border-t border-neutral-100 dark:border-white/10">
                  <button
                    type="button"
                    onClick={() => setAfiliadoParaActivar(null)}
                    className="h-10 rounded-xl px-4 font-semibold text-neutral-600 hover:bg-neutral-100 dark:text-neutral-400 dark:hover:bg-neutral-800"
                  >
                    Cancelar
                  </button>
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => {
                      startTransition(async () => {
                        const res = await activarAccesoAfiliadoPanelAction({
                          afiliadoId: afiliadoParaActivar.id,
                          dni: afiliadoParaActivar.dni,
                          nombre: afiliadoParaActivar.nombre,
                          telefono: telefonoActivacion,
                          perfilId: afiliadoParaActivar.perfil_id,
                        });
                        if (res.ok && res.claveTemporal && res.whatsappUrl) {
                          setInfoActivacion({
                            nombre: `${afiliadoParaActivar.nombre} ${afiliadoParaActivar.apellido}`,
                            dni: afiliadoParaActivar.dni,
                            claveTemporal: res.claveTemporal,
                            whatsappUrl: res.whatsappUrl,
                          });
                          router.refresh();
                        } else {
                          setMensajeFeedback({ tipo: 'error', texto: res.mensaje });
                          setAfiliadoParaActivar(null);
                        }
                      });
                    }}
                    className="inline-flex h-10 items-center justify-center rounded-xl bg-brand-700 px-5 font-bold text-white shadow-sm hover:bg-brand-800 disabled:opacity-50"
                  >
                    {isPending ? 'Activando...' : 'Generar acceso'}
                  </button>
                </div>
              </div>
            ) : (
              <div className="mt-4 space-y-4 text-xs">
                <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-900 dark:border-emerald-900/40 dark:bg-emerald-950/30 dark:text-emerald-200 space-y-1.5">
                  <p className="font-bold">Acceso habilitado</p>
                  <p className="font-tabular">
                    Usuario (DNI): <strong>{infoActivacion.dni}</strong>
                  </p>
                  <p className="font-tabular">
                    Clave temporal: <strong>{infoActivacion.claveTemporal}</strong>
                  </p>
                </div>

                <div className="flex flex-col gap-2">
                  <a
                    href={infoActivacion.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-10 items-center justify-center rounded-xl bg-emerald-600 px-4 font-bold text-white shadow-sm hover:bg-emerald-700"
                  >
                    Enviar acceso por WhatsApp
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      setAfiliadoParaActivar(null);
                      setInfoActivacion(null);
                    }}
                    className="h-10 rounded-xl border border-neutral-200 font-semibold text-neutral-700 hover:bg-neutral-50 dark:border-white/10 dark:text-neutral-300 dark:hover:bg-neutral-800"
                  >
                    Cerrar
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
