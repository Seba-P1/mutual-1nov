'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState, useTransition, useId } from 'react';

import type { AfiliadoDetalle } from '@/lib/queries/afiliados';
import type { Database } from '@/types/db.types';

import {
  actualizarAfiliadoAction,
  crearAfiliadoManualAction,
  importarPadronLoteAction,
  type FilaPadronImportar,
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

interface FilaValidada extends FilaPadronImportar {
  idFila: number;
  esValida: boolean;
  motivoError?: string | undefined;
  esDuplicadoArchivo?: boolean | undefined;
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

  const [isPending, startTransition] = useTransition();
  const [mensajeFeedback, setMensajeFeedback] = useState<{
    tipo: 'exito' | 'error';
    texto: string;
  } | null>(null);

  // Search and filter state
  const [busqueda, setBusqueda] = useState(filtros.busqueda ?? '');
  const [empresaFiltro, setEmpresaFiltro] = useState(filtros.empresaId ?? '');
  const [estadoFiltro, setEstadoFiltro] = useState(filtros.estado ?? '');

  // CSV Import State
  const [archivoNombre, setArchivoNombre] = useState<string | null>(null);
  const [filasAnalizadas, setFilasAnalizadas] = useState<FilaValidada[]>([]);
  const [filtroVistaImport, setFiltroVistaImport] = useState<'todas' | 'validas' | 'errores'>(
    'todas',
  );
  const [modoImportacion, setModoImportacion] = useState<'actualizar_existentes' | 'solo_nuevos'>(
    'actualizar_existentes',
  );
  const [confirmarImportAbierto, setConfirmarImportAbierto] = useState(false);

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

  // Parse CSV client-side
  function procesarArchivoCSV(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setArchivoNombre(file.name);
    setMensajeFeedback(null);

    const reader = new FileReader();
    reader.onload = (event) => {
      const contenido = event.target?.result as string;
      if (!contenido) return;

      const lineas = contenido
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean);
      if (lineas.length === 0) return;

      // Determine separator (comma or semicolon or tab)
      const primeraLinea = lineas[0] ?? '';
      if (!primeraLinea) return;
      const separador = primeraLinea.includes(';') ? ';' : primeraLinea.includes('\t') ? '\t' : ',';

      // Parse header
      const headers = primeraLinea
        .split(separador)
        .map((h) => h.trim().toLowerCase().replace(/["']/g, ''));

      // Find column indices
      const idxDni = headers.findIndex(
        (h) => h.includes('dni') || h.includes('documento') || h.includes('cedula'),
      );
      const idxNombre = headers.findIndex((h) => h.includes('nombre'));
      const idxApellido = headers.findIndex((h) => h.includes('apellido'));
      const idxEmpresa = headers.findIndex((h) => h.includes('empresa') || h.includes('empleador'));
      const idxTel = headers.findIndex(
        (h) => h.includes('tel') || h.includes('cel') || h.includes('whatsapp'),
      );
      const idxEmail = headers.findIndex((h) => h.includes('mail') || h.includes('correo'));
      const idxNro = headers.findIndex(
        (h) => h.includes('nro') || h.includes('legajo') || h.includes('afiliado'),
      );

      const filas: FilaValidada[] = [];
      const dnisVistos = new Set<string>();

      // Parse rows
      for (let i = 1; i < lineas.length; i++) {
        const linea = lineas[i];
        if (!linea) continue;
        const celdas = linea.split(separador).map((c) => c.trim().replace(/^["']|["']$/g, ''));
        if (celdas.length <= 1 && !celdas[0]) continue;

        const rawDni = (idxDni !== -1 && idxDni < celdas.length ? celdas[idxDni] : celdas[0]) || '';
        const dniLimpio = rawDni.replace(/\D/g, '');

        let nombre = '';
        let apellido = '';

        if (idxNombre !== -1 && idxApellido !== -1) {
          nombre = celdas[idxNombre] ?? '';
          apellido = celdas[idxApellido] ?? '';
        } else if (idxNombre !== -1) {
          // Single name field: split
          const parts = (celdas[idxNombre] ?? '').split(' ');
          apellido = parts[0] ?? '';
          nombre = parts.slice(1).join(' ') || '';
        } else {
          // Fallback to columns 1 and 2
          apellido = celdas[1] ?? '';
          nombre = celdas[2] ?? '';
        }

        const empresaTxt = (idxEmpresa !== -1 ? celdas[idxEmpresa] : '') ?? '';
        const tel = (idxTel !== -1 ? celdas[idxTel] : '') ?? '';
        const email = (idxEmail !== -1 ? celdas[idxEmail] : '') ?? '';
        const nroAfiliado = (idxNro !== -1 ? celdas[idxNro] : '') ?? '';

        // Match empresa by name if possible
        const empEncontrada = empresaTxt
          ? empresas.find(
              (emp) =>
                emp.nombre.toLowerCase().includes(empresaTxt.toLowerCase()) ||
                empresaTxt.toLowerCase().includes(emp.nombre.toLowerCase()),
            )
          : undefined;

        let esValida = true;
        let motivoError: string | undefined = undefined;
        let esDuplicado = false;

        if (!/^\d{7,8}$/.test(dniLimpio)) {
          esValida = false;
          motivoError = `DNI inválido: "${rawDni}". Debe tener 7 u 8 dígitos.`;
        } else if (!nombre.trim() || !apellido.trim()) {
          esValida = false;
          motivoError = 'Nombre y apellido son obligatorios.';
        } else if (dnisVistos.has(dniLimpio)) {
          esDuplicado = true;
          motivoError = 'DNI duplicado dentro del mismo archivo.';
        } else {
          dnisVistos.add(dniLimpio);
        }

        filas.push({
          idFila: i,
          dni: dniLimpio,
          nombre: nombre.trim(),
          apellido: apellido.trim(),
          empresa_id: empEncontrada?.id || null,
          telefono_whatsapp: tel ? tel.replace(/\D/g, '') : null,
          email: email.trim() || null,
          nro_afiliado: nroAfiliado.trim() || null,
          estado: 'activo',
          esValida,
          motivoError,
          esDuplicadoArchivo: esDuplicado,
        });
      }

      setFilasAnalizadas(filas);
    };

    reader.readAsText(file, 'utf-8');
  }

  async function ejecutarImportacion() {
    const validas = filasAnalizadas.filter((f) => f.esValida && !f.esDuplicadoArchivo);
    if (validas.length === 0) return;

    setConfirmarImportAbierto(false);
    startTransition(async () => {
      const res = await importarPadronLoteAction(validas, modoImportacion);
      if (res.ok) {
        setMensajeFeedback({ tipo: 'exito', texto: res.mensaje });
        setFilasAnalizadas([]);
        setArchivoNombre(null);
        setTabActiva('lista');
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
  const filasErrorCount = filasAnalizadas.filter((f) => !f.esValida).length;
  const filasDuplicadasCount = filasAnalizadas.filter((f) => f.esDuplicadoArchivo).length;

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
          Importar Padrón (CSV)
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
                <option value="inactivo">Inactivo</option>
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
                          <button
                            type="button"
                            onClick={() => setAfiliadoParaEditar(a)}
                            className="inline-flex h-8 items-center justify-center rounded-lg border border-neutral-200 bg-white px-2.5 text-[11px] font-semibold text-neutral-700 shadow-sm transition-all hover:bg-neutral-50 active:scale-[0.98] dark:border-white/10 dark:bg-neutral-800 dark:text-neutral-200"
                          >
                            Editar
                          </button>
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

      {/* TAB 2: IMPORTADOR DE PADRON CSV */}
      {tabActiva === 'importar' && (
        <div className="mt-6 space-y-6">
          {/* Upload Card */}
          <div className="rounded-2xl border border-neutral-200/80 bg-white/70 p-6 shadow-sm backdrop-blur-xl dark:border-white/10 dark:bg-neutral-900/70">
            <h2 className="text-base font-bold text-neutral-900 dark:text-white">
              Cargar planilla de padrón (CSV)
            </h2>
            <p className="mt-1 text-xs text-neutral-500">
              Formato admitido: CSV o archivo de texto delimitado por comas, punto y coma o
              tabulaciones. Detecta automáticamente las columnas: DNI, Nombre, Apellido, Empresa,
              Teléfono, Email y Legajo.
            </p>

            <div className="mt-4 flex flex-col sm:flex-row sm:items-center gap-4">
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
                {archivoNombre ? 'Cambiar archivo' : 'Seleccionar archivo CSV'}
                <input
                  type="file"
                  accept=".csv,.txt"
                  onChange={procesarArchivoCSV}
                  className="hidden"
                />
              </label>

              {archivoNombre && (
                <div className="flex items-center gap-2 text-xs text-neutral-700 dark:text-neutral-300">
                  <span className="font-semibold">{archivoNombre}</span>
                  <span className="text-neutral-400">({filasAnalizadas.length} filas leídas)</span>
                </div>
              )}
            </div>
          </div>

          {/* Validation Metrics */}
          {filasAnalizadas.length > 0 && (
            <div className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-4">
                <div className="rounded-2xl border border-neutral-200/80 bg-white/70 p-4 shadow-sm backdrop-blur-xl dark:border-white/10 dark:bg-neutral-900/70">
                  <span className="text-[11px] font-semibold text-neutral-500">Total Filas</span>
                  <p className="mt-2 text-2xl font-extrabold text-neutral-900 dark:text-white font-tabular">
                    {filasAnalizadas.length}
                  </p>
                </div>

                <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 shadow-sm backdrop-blur-xl dark:border-emerald-900/30 dark:bg-emerald-950/20">
                  <span className="text-[11px] font-semibold text-emerald-800 dark:text-emerald-300">
                    Válidas para importar
                  </span>
                  <p className="mt-2 text-2xl font-extrabold text-emerald-900 dark:text-emerald-200 font-tabular">
                    {filasValidasCount}
                  </p>
                </div>

                <div className="rounded-2xl border border-rose-200 bg-rose-50/70 p-4 shadow-sm backdrop-blur-xl dark:border-rose-900/30 dark:bg-rose-950/20">
                  <span className="text-[11px] font-semibold text-rose-800 dark:text-rose-300">
                    Con errores de formato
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

              {/* Action and Filter Controls */}
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between rounded-2xl border border-neutral-200/80 bg-white/70 p-4 shadow-sm backdrop-blur-xl dark:border-white/10 dark:bg-neutral-900/70">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-neutral-600 dark:text-neutral-400">
                    Modo de importación:
                  </span>
                  <select
                    value={modoImportacion}
                    onChange={(e) =>
                      setModoImportacion(e.target.value as 'actualizar_existentes' | 'solo_nuevos')
                    }
                    className="h-9 rounded-lg border border-neutral-200 bg-white px-2.5 text-xs text-neutral-900 outline-none dark:border-white/10 dark:bg-neutral-800 dark:text-white"
                  >
                    <option value="actualizar_existentes">
                      Actualizar existentes y agregar nuevos
                    </option>
                    <option value="solo_nuevos">Solo dar de alta DNIs nuevos</option>
                  </select>
                </div>

                <div className="flex items-center gap-3">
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
                    onClick={() => setConfirmarImportAbierto(true)}
                    disabled={filasValidasCount === 0 || isPending}
                    className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-accent-600 px-5 text-xs font-bold text-white shadow-sm transition-all hover:bg-accent-700 active:scale-[0.98] disabled:opacity-50 dark:bg-accent-500"
                  >
                    Confirmar e Importar ({filasValidasCount})
                  </button>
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
                          Estado
                        </th>
                        <th scope="col" className="px-4 py-3">
                          DNI
                        </th>
                        <th scope="col" className="px-4 py-3">
                          Apellido y Nombre
                        </th>
                        <th scope="col" className="px-4 py-3">
                          Empresa ID
                        </th>
                        <th scope="col" className="px-4 py-3">
                          Teléfono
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
                                  ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300'
                                  : 'bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300'
                              }`}
                            >
                              {f.esValida && !f.esDuplicadoArchivo ? 'Válida' : 'Error'}
                            </span>
                          </td>
                          <td className="px-4 py-2.5 font-mono text-[11px] text-neutral-900 dark:text-white font-tabular">
                            {f.dni || '—'}
                          </td>
                          <td className="px-4 py-2.5 font-semibold text-neutral-900 dark:text-neutral-100">
                            {f.apellido} {f.nombre}
                          </td>
                          <td className="px-4 py-2.5 text-neutral-500">
                            {f.empresa_id ? (
                              <span className="text-emerald-700 dark:text-emerald-400">
                                Asignada
                              </span>
                            ) : (
                              <span className="text-neutral-400">Sin empresa</span>
                            )}
                          </td>
                          <td className="px-4 py-2.5 font-mono text-[11px] text-neutral-600 dark:text-neutral-400 font-tabular">
                            {f.telefono_whatsapp || '—'}
                          </td>
                          <td className="px-4 py-2.5 text-[11px]">
                            {f.motivoError ? (
                              <span className="font-semibold text-rose-600 dark:text-rose-400">
                                {f.motivoError}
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
              Estás por procesar <strong>{filasValidasCount} filas válidas</strong> del padrón.{' '}
              {filasErrorCount > 0 &&
                `Se omitirán ${filasErrorCount} filas con errores de formato.`}
            </p>

            <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900 dark:border-amber-900/30 dark:bg-amber-950/20 dark:text-amber-300">
              <strong>Modo seleccionado:</strong>{' '}
              {modoImportacion === 'actualizar_existentes'
                ? 'Actualizar datos de afiliados existentes y crear nuevas altas.'
                : 'Dar de alta solo los DNIs que no existan aún en el padrón.'}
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
                    <option value="inactivo">Inactivo</option>
                    <option value="suspendido">Suspendido</option>
                  </select>
                </div>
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
                    <option value="inactivo">Inactivo</option>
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
          </div>
        </div>
      )}
    </div>
  );
}
