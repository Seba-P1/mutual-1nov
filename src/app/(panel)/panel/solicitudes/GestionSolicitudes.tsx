'use client';

import { useState, useTransition } from 'react';
import type { SolicitudAfiliacionRow, SolicitudComercioRow } from '@/lib/queries/panel';
import {
  aprobarAfiliacionAction,
  aprobarComercioAction,
  rechazarSolicitudAction,
  activarAccesoAfiliadoAction,
  activarAccesoComercioAction,
} from './actions';

interface EmpresaItem {
  id: string;
  nombre: string;
}

interface RubroItem {
  id: string;
  nombre: string;
}

interface Props {
  solicitudesAfiliacion: SolicitudAfiliacionRow[];
  solicitudesComercio: SolicitudComercioRow[];
  dnisExistentes: string[];
  empresas: EmpresaItem[];
  rubros: RubroItem[];
  puedeGestionarAfiliaciones: boolean;
  puedeGestionarComercios: boolean;
}

type TabActivo = 'afiliaciones' | 'comercios';
type FiltroEstado = 'pendiente' | 'aprobada' | 'rechazada' | 'todos';

export function GestionSolicitudes({
  solicitudesAfiliacion: initialAfiliaciones,
  solicitudesComercio: initialComercios,
  dnisExistentes,
  empresas,
  rubros,
  puedeGestionarAfiliaciones,
  puedeGestionarComercios,
}: Props) {
  const [tab, setTab] = useState<TabActivo>(
    puedeGestionarAfiliaciones ? 'afiliaciones' : 'comercios',
  );
  const [filtro, setFiltro] = useState<FiltroEstado>('pendiente');
  const [afiliaciones, setAfiliaciones] = useState(initialAfiliaciones);
  const [comercios, setComercios] = useState(initialComercios);

  const [isPending, startTransition] = useTransition();
  const [mensajeExito, setMensajeExito] = useState<string | null>(null);
  const [mensajeError, setMensajeError] = useState<string | null>(null);

  // Modal Rechazo State
  const [solicitudARechazar, setSolicitudARechazar] = useState<{
    tipo: 'afiliacion' | 'comercio';
    id: string;
    titulo: string;
  } | null>(null);
  const [motivoRechazo, setMotivoRechazo] = useState('');

  // Modal Aprobación Afiliación State
  const [aprobandoAfiliacion, setAprobandoAfiliacion] = useState<SolicitudAfiliacionRow | null>(
    null,
  );
  const [empresaSeleccionada, setEmpresaSeleccionada] = useState<string>('');

  // Modal Aprobación Comercio State
  const [aprobandoComercio, setAprobandoComercio] = useState<SolicitudComercioRow | null>(null);
  const [rubroSeleccionado, setRubroSeleccionado] = useState<string>('');
  const [publicarComercio, setPublicarComercio] = useState(false);

  // Activación & WhatsApp Link State
  const [infoActivacion, setInfoActivacion] = useState<{
    nombre: string;
    email: string;
    claveTemporal: string;
    whatsappUrl: string;
  } | null>(null);

  const setDnisSet = new Set(dnisExistentes);

  const pendientesAfiliacionCount = afiliaciones.filter((s) => s.estado === 'pendiente').length;
  const pendientesComercioCount = comercios.filter((s) => s.estado === 'pendiente').length;

  const afiliacionesFiltradas = afiliaciones.filter((s) =>
    filtro === 'todos' ? true : s.estado === filtro,
  );

  const comerciosFiltrados = comercios.filter((s) =>
    filtro === 'todos' ? true : s.estado === filtro,
  );

  const handleConfirmarAprobarAfiliacion = () => {
    if (!aprobandoAfiliacion) return;
    setMensajeError(null);
    setMensajeExito(null);

    startTransition(async () => {
      const res = await aprobarAfiliacionAction(
        aprobandoAfiliacion.id,
        empresaSeleccionada ? empresaSeleccionada : null,
      );
      if (!res.ok) {
        setMensajeError(res.mensaje);
        return;
      }

      setAfiliaciones((prev) =>
        prev.map((s) => (s.id === aprobandoAfiliacion.id ? { ...s, estado: 'aprobada' } : s)),
      );
      setMensajeExito(res.mensaje);

      // Offer direct activation if not already activated
      if (res.datos?.afiliado_id) {
        const actRes = await activarAccesoAfiliadoAction({
          afiliadoId: res.datos.afiliado_id,
          dni: aprobandoAfiliacion.dni,
          nombre: aprobandoAfiliacion.nombre,
          telefono: aprobandoAfiliacion.telefono_whatsapp,
        });

        if (actRes.ok && actRes.whatsappUrl) {
          setInfoActivacion({
            nombre: `${aprobandoAfiliacion.nombre} ${aprobandoAfiliacion.apellido}`,
            email: actRes.email ?? '',
            claveTemporal: actRes.claveTemporal ?? '',
            whatsappUrl: actRes.whatsappUrl,
          });
        }
      }
      setAprobandoAfiliacion(null);
    });
  };

  const handleConfirmarAprobarComercio = () => {
    if (!aprobandoComercio) return;
    setMensajeError(null);
    setMensajeExito(null);

    startTransition(async () => {
      const res = await aprobarComercioAction(
        aprobandoComercio.id,
        rubroSeleccionado ? rubroSeleccionado : null,
        publicarComercio,
      );
      if (!res.ok) {
        setMensajeError(res.mensaje);
        return;
      }

      setComercios((prev) =>
        prev.map((s) => (s.id === aprobandoComercio.id ? { ...s, estado: 'aprobada' } : s)),
      );
      setMensajeExito(res.mensaje);

      if (res.datos?.comercio_id) {
        const actRes = await activarAccesoComercioAction({
          comercioId: res.datos.comercio_id,
          contactoDni: res.datos.contacto_dni,
          contactoNombre: res.datos.contacto_nombre,
          contactoApellido: res.datos.contacto_apellido,
          contactoTelefono: aprobandoComercio.contacto_telefono ?? '',
        });

        if (actRes.ok && actRes.whatsappUrl) {
          setInfoActivacion({
            nombre: `${res.datos.contacto_nombre} ${res.datos.contacto_apellido}`,
            email: actRes.email ?? '',
            claveTemporal: actRes.claveTemporal ?? '',
            whatsappUrl: actRes.whatsappUrl,
          });
        }
      }
      setAprobandoComercio(null);
    });
  };

  const handleConfirmarRechazo = () => {
    if (!solicitudARechazar || !motivoRechazo.trim()) return;
    setMensajeError(null);
    setMensajeExito(null);

    startTransition(async () => {
      const res = await rechazarSolicitudAction(
        solicitudARechazar.tipo,
        solicitudARechazar.id,
        motivoRechazo.trim(),
      );

      if (!res.ok) {
        setMensajeError(res.mensaje);
        return;
      }

      if (solicitudARechazar.tipo === 'afiliacion') {
        setAfiliaciones((prev) =>
          prev.map((s) => (s.id === solicitudARechazar.id ? { ...s, estado: 'rechazada' } : s)),
        );
      } else {
        setComercios((prev) =>
          prev.map((s) => (s.id === solicitudARechazar.id ? { ...s, estado: 'rechazada' } : s)),
        );
      }

      setMensajeExito(res.mensaje);
      setSolicitudARechazar(null);
      setMotivoRechazo('');
    });
  };

  return (
    <div className="space-y-6">
      {/* Banner de mensajes */}
      {mensajeExito && (
        <div className="flex items-center justify-between rounded-2xl border border-emerald-500/20 bg-emerald-50/80 p-4 text-emerald-800 backdrop-blur-md dark:bg-emerald-950/30 dark:text-emerald-300">
          <div className="flex items-center gap-2.5 text-sm font-medium">
            <svg
              className="h-5 w-5 text-emerald-600 dark:text-emerald-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
            <span>{mensajeExito}</span>
          </div>
          <button
            onClick={() => setMensajeExito(null)}
            className="text-xs font-semibold text-emerald-700 hover:underline dark:text-emerald-400"
          >
            Cerrar
          </button>
        </div>
      )}

      {mensajeError && (
        <div className="flex items-center justify-between rounded-2xl border border-rose-500/20 bg-rose-50/80 p-4 text-rose-800 backdrop-blur-md dark:bg-rose-950/30 dark:text-rose-300">
          <div className="flex items-center gap-2.5 text-sm font-medium">
            <svg
              className="h-5 w-5 text-rose-600 dark:text-rose-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <circle cx="12" cy="12" r="9" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
            <span>{mensajeError}</span>
          </div>
          <button
            onClick={() => setMensajeError(null)}
            className="text-xs font-semibold text-rose-700 hover:underline dark:text-rose-400"
          >
            Cerrar
          </button>
        </div>
      )}

      {/* Selector de pestañas */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-neutral-200/80 pb-4 dark:border-white/10">
        <div className="flex items-center gap-2">
          {puedeGestionarAfiliaciones && (
            <button
              onClick={() => {
                setTab('afiliaciones');
                setFiltro('pendiente');
              }}
              className={`flex h-11 items-center gap-2.5 rounded-xl px-5 text-sm font-semibold transition-all ${
                tab === 'afiliaciones'
                  ? 'bg-neutral-900 text-white shadow-md dark:bg-white dark:text-neutral-900'
                  : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200 dark:bg-neutral-800 dark:text-neutral-400 dark:hover:bg-neutral-700'
              }`}
            >
              <span>Afiliaciones</span>
              {pendientesAfiliacionCount > 0 && (
                <span className="flex h-5 items-center justify-center rounded-full bg-amber-500 px-2 text-[11px] font-bold text-neutral-900">
                  {pendientesAfiliacionCount}
                </span>
              )}
            </button>
          )}

          {puedeGestionarComercios && (
            <button
              onClick={() => {
                setTab('comercios');
                setFiltro('pendiente');
              }}
              className={`flex h-11 items-center gap-2.5 rounded-xl px-5 text-sm font-semibold transition-all ${
                tab === 'comercios'
                  ? 'bg-neutral-900 text-white shadow-md dark:bg-white dark:text-neutral-900'
                  : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200 dark:bg-neutral-800 dark:text-neutral-400 dark:hover:bg-neutral-700'
              }`}
            >
              <span>Comercios Adheridos</span>
              {pendientesComercioCount > 0 && (
                <span className="flex h-5 items-center justify-center rounded-full bg-amber-500 px-2 text-[11px] font-bold text-neutral-900">
                  {pendientesComercioCount}
                </span>
              )}
            </button>
          )}
        </div>

        {/* Filtros de estado */}
        <div className="flex items-center gap-1.5 rounded-xl bg-neutral-100 p-1 dark:bg-neutral-800">
          {(['pendiente', 'aprobada', 'rechazada', 'todos'] as FiltroEstado[]).map((f) => (
            <button
              key={f}
              onClick={() => setFiltro(f)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize transition-all ${
                filtro === f
                  ? 'bg-white text-neutral-900 shadow-sm dark:bg-neutral-700 dark:text-white'
                  : 'text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white'
              }`}
            >
              {f === 'todos' ? 'Todas' : f === 'pendiente' ? 'Pendientes' : `${f}s`}
            </button>
          ))}
        </div>
      </div>

      {/* Contenido de pestaña: Afiliaciones */}
      {tab === 'afiliaciones' && (
        <div className="space-y-4">
          {afiliacionesFiltradas.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-neutral-300 p-12 text-center dark:border-neutral-800">
              <p className="text-sm text-neutral-500 dark:text-neutral-400">
                No hay solicitudes de afiliación en este estado.
              </p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {afiliacionesFiltradas.map((item) => {
                const existeEnPadron = setDnisSet.has(item.dni);
                return (
                  <div
                    key={item.id}
                    className="relative flex flex-col justify-between overflow-hidden rounded-2xl border border-neutral-200/80 bg-white/70 p-5 shadow-sm backdrop-blur-xl transition-all hover:border-neutral-300 hover:shadow-md dark:border-white/10 dark:bg-neutral-900/70"
                  >
                    <div>
                      {/* Estado y Advertencia Padrón */}
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                            item.estado === 'pendiente'
                              ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300'
                              : item.estado === 'aprobada'
                                ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300'
                                : 'bg-rose-100 text-rose-800 dark:bg-rose-950/40 dark:text-rose-300'
                          }`}
                        >
                          {item.estado}
                        </span>

                        <span className="text-[11px] text-neutral-400 font-tabular">
                          {new Date(item.created_at).toLocaleDateString('es-AR')}
                        </span>
                      </div>

                      {existeEnPadron && item.estado === 'pendiente' && (
                        <div className="mt-2.5 rounded-lg border border-amber-300 bg-amber-50 p-2 text-[11px] font-medium text-amber-900 dark:border-amber-800/40 dark:bg-amber-950/30 dark:text-amber-300">
                          DNI registrado en el padrón. Al aprobar se vinculará a la ficha existente.
                        </div>
                      )}

                      {/* Datos del solicitante */}
                      <div className="mt-3">
                        <h3 className="text-base font-bold text-neutral-900 dark:text-white">
                          {item.apellido}, {item.nombre}
                        </h3>
                        <p className="text-xs text-neutral-500 font-tabular">DNI: {item.dni}</p>
                      </div>

                      <div className="mt-4 space-y-1.5 text-xs text-neutral-600 dark:text-neutral-300">
                        <div className="flex items-center gap-1.5">
                          <span className="font-semibold text-neutral-400">WhatsApp:</span>
                          <span className="font-tabular">{item.telefono_whatsapp}</span>
                        </div>
                        {item.email && (
                          <div className="flex items-center gap-1.5">
                            <span className="font-semibold text-neutral-400">Email:</span>
                            <span className="truncate">{item.email}</span>
                          </div>
                        )}
                        {item.empresa_texto && (
                          <div className="flex items-center gap-1.5">
                            <span className="font-semibold text-neutral-400">
                              Empresa declarada:
                            </span>
                            <span>{item.empresa_texto}</span>
                          </div>
                        )}
                        {item.motivo && (
                          <div className="mt-2 rounded-lg bg-neutral-100 p-2 text-neutral-700 dark:bg-white/5 dark:text-neutral-300">
                            <span className="font-semibold">Motivo:</span> {item.motivo}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Acciones */}
                    {item.estado === 'pendiente' && (
                      <div className="mt-5 flex items-center gap-2 border-t border-neutral-100 pt-3 dark:border-white/5">
                        <button
                          type="button"
                          onClick={() => {
                            setAprobandoAfiliacion(item);
                            setEmpresaSeleccionada('');
                          }}
                          disabled={isPending}
                          className="flex h-9 flex-1 items-center justify-center rounded-xl bg-neutral-900 text-xs font-semibold text-white shadow-sm transition-all hover:bg-neutral-800 active:scale-[0.98] disabled:opacity-50 dark:bg-white dark:text-neutral-900"
                        >
                          Aprobar
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setSolicitudARechazar({
                              tipo: 'afiliacion',
                              id: item.id,
                              titulo: `${item.apellido}, ${item.nombre}`,
                            });
                            setMotivoRechazo('');
                          }}
                          disabled={isPending}
                          className="flex h-9 items-center justify-center rounded-xl border border-rose-200 px-3 text-xs font-semibold text-rose-700 transition-all hover:bg-rose-50 active:scale-[0.98] disabled:opacity-50 dark:border-rose-900/40 dark:text-rose-400 dark:hover:bg-rose-950/30"
                        >
                          Rechazar
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Contenido de pestaña: Comercios */}
      {tab === 'comercios' && (
        <div className="space-y-4">
          {comerciosFiltrados.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-neutral-300 p-12 text-center dark:border-neutral-800">
              <p className="text-sm text-neutral-500 dark:text-neutral-400">
                No hay solicitudes de adhesión de comercios en este estado.
              </p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {comerciosFiltrados.map((item) => (
                <div
                  key={item.id}
                  className="relative flex flex-col justify-between overflow-hidden rounded-2xl border border-neutral-200/80 bg-white/70 p-5 shadow-sm backdrop-blur-xl transition-all hover:border-neutral-300 hover:shadow-md dark:border-white/10 dark:bg-neutral-900/70"
                >
                  <div>
                    {/* Estado */}
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          item.estado === 'pendiente'
                            ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300'
                            : item.estado === 'aprobada'
                              ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300'
                              : 'bg-rose-100 text-rose-800 dark:bg-rose-950/40 dark:text-rose-300'
                        }`}
                      >
                        {item.estado}
                      </span>

                      <span className="text-[11px] text-neutral-400 font-tabular">
                        {new Date(item.created_at).toLocaleDateString('es-AR')}
                      </span>
                    </div>

                    {/* Datos del comercio */}
                    <div className="mt-3">
                      <h3 className="text-base font-bold text-neutral-900 dark:text-white">
                        {item.nombre_fantasia}
                      </h3>
                      <p className="text-xs text-neutral-500">{item.razon_social}</p>
                    </div>

                    <div className="mt-4 space-y-1.5 text-xs text-neutral-600 dark:text-neutral-300">
                      {item.cuit && (
                        <div className="flex items-center gap-1.5">
                          <span className="font-semibold text-neutral-400">CUIT:</span>
                          <span className="font-tabular">{item.cuit}</span>
                        </div>
                      )}
                      {item.direccion && (
                        <div className="flex items-center gap-1.5">
                          <span className="font-semibold text-neutral-400">Dirección:</span>
                          <span>
                            {item.direccion} ({item.localidad || 'Bahía Blanca'})
                          </span>
                        </div>
                      )}
                      <div className="flex items-center gap-1.5">
                        <span className="font-semibold text-neutral-400">Contacto:</span>
                        <span>
                          {item.contacto_nombre} {item.contacto_apellido} (DNI: {item.contacto_dni})
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="font-semibold text-neutral-400">Tel/WA:</span>
                        <span className="font-tabular">
                          {item.contacto_telefono || item.telefono}
                        </span>
                      </div>
                      {item.rubro_texto && (
                        <div className="flex items-center gap-1.5">
                          <span className="font-semibold text-neutral-400">Rubro sugerido:</span>
                          <span>{item.rubro_texto}</span>
                        </div>
                      )}
                      {item.motivo && (
                        <div className="mt-2 rounded-lg bg-neutral-100 p-2 text-neutral-700 dark:bg-white/5 dark:text-neutral-300">
                          <span className="font-semibold">Motivo:</span> {item.motivo}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Acciones */}
                  {item.estado === 'pendiente' && (
                    <div className="mt-5 flex items-center gap-2 border-t border-neutral-100 pt-3 dark:border-white/5">
                      <button
                        type="button"
                        onClick={() => {
                          setAprobandoComercio(item);
                          setRubroSeleccionado(item.rubro_id || '');
                          setPublicarComercio(false);
                        }}
                        disabled={isPending}
                        className="flex h-9 flex-1 items-center justify-center rounded-xl bg-neutral-900 text-xs font-semibold text-white shadow-sm transition-all hover:bg-neutral-800 active:scale-[0.98] disabled:opacity-50 dark:bg-white dark:text-neutral-900"
                      >
                        Aprobar y Crear
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setSolicitudARechazar({
                            tipo: 'comercio',
                            id: item.id,
                            titulo: item.nombre_fantasia,
                          });
                          setMotivoRechazo('');
                        }}
                        disabled={isPending}
                        className="flex h-9 items-center justify-center rounded-xl border border-rose-200 px-3 text-xs font-semibold text-rose-700 transition-all hover:bg-rose-50 active:scale-[0.98] disabled:opacity-50 dark:border-rose-900/40 dark:text-rose-400 dark:hover:bg-rose-950/30"
                      >
                        Rechazar
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Modal Aprobación Afiliación */}
      {aprobandoAfiliacion && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full max-w-md rounded-3xl border border-neutral-200 bg-white p-6 shadow-2xl dark:border-white/10 dark:bg-neutral-900">
            <h3 className="text-lg font-bold text-neutral-900 dark:text-white">
              Aprobar Solicitud de Afiliación
            </h3>
            <p className="mt-1 text-xs text-neutral-500">
              {aprobandoAfiliacion.apellido}, {aprobandoAfiliacion.nombre} — DNI:{' '}
              {aprobandoAfiliacion.dni}
            </p>

            <div className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                  Empresa o Empleador Asignado
                </label>
                <select
                  value={empresaSeleccionada}
                  onChange={(e) => setEmpresaSeleccionada(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-900 dark:border-white/10 dark:bg-neutral-800 dark:text-white"
                >
                  <option value="">(Sin asignar por ahora / particular)</option>
                  {empresas.map((emp) => (
                    <option key={emp.id} value={emp.id}>
                      {emp.nombre}
                    </option>
                  ))}
                </select>
                {aprobandoAfiliacion.empresa_texto && (
                  <p className="mt-1 text-[11px] text-neutral-400">
                    Empresa declarada por el solicitante: {aprobandoAfiliacion.empresa_texto}
                  </p>
                )}
              </div>
            </div>

            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setAprobandoAfiliacion(null)}
                disabled={isPending}
                className="h-10 rounded-xl px-4 text-xs font-semibold text-neutral-600 hover:bg-neutral-100 dark:text-neutral-400 dark:hover:bg-neutral-800"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleConfirmarAprobarAfiliacion}
                disabled={isPending}
                className="flex h-10 items-center justify-center rounded-xl bg-neutral-900 px-5 text-xs font-semibold text-white shadow-md hover:bg-neutral-800 active:scale-[0.98] disabled:opacity-50 dark:bg-white dark:text-neutral-900"
              >
                {isPending ? 'Aprobando...' : 'Confirmar Aprobación'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Aprobación Comercio */}
      {aprobandoComercio && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full max-w-md rounded-3xl border border-neutral-200 bg-white p-6 shadow-2xl dark:border-white/10 dark:bg-neutral-900">
            <h3 className="text-lg font-bold text-neutral-900 dark:text-white">
              Aprobar Adhesión de Comercio
            </h3>
            <p className="mt-1 text-xs text-neutral-500">
              {aprobandoComercio.nombre_fantasia} ({aprobandoComercio.razon_social})
            </p>

            <div className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                  Rubro del Directorio
                </label>
                <select
                  value={rubroSeleccionado}
                  onChange={(e) => setRubroSeleccionado(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-900 dark:border-white/10 dark:bg-neutral-800 dark:text-white"
                >
                  <option value="">Seleccionar rubro...</option>
                  {rubros.map((rub) => (
                    <option key={rub.id} value={rub.id}>
                      {rub.nombre}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-3 pt-2">
                <input
                  type="checkbox"
                  id="chkPublicar"
                  checked={publicarComercio}
                  onChange={(e) => setPublicarComercio(e.target.checked)}
                  className="h-4 w-4 rounded border-neutral-300 text-brand-700 focus:ring-brand-500"
                />
                <label
                  htmlFor="chkPublicar"
                  className="text-xs text-neutral-700 dark:text-neutral-300"
                >
                  Publicar de inmediato en el directorio público (perfil visible)
                </label>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setAprobandoComercio(null)}
                disabled={isPending}
                className="h-10 rounded-xl px-4 text-xs font-semibold text-neutral-600 hover:bg-neutral-100 dark:text-neutral-400 dark:hover:bg-neutral-800"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleConfirmarAprobarComercio}
                disabled={isPending}
                className="flex h-10 items-center justify-center rounded-xl bg-neutral-900 px-5 text-xs font-semibold text-white shadow-md hover:bg-neutral-800 active:scale-[0.98] disabled:opacity-50 dark:bg-white dark:text-neutral-900"
              >
                {isPending ? 'Aprobando...' : 'Confirmar y Crear'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Rechazo con Motivo Obligatorio */}
      {solicitudARechazar && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full max-w-md rounded-3xl border border-neutral-200 bg-white p-6 shadow-2xl dark:border-white/10 dark:bg-neutral-900">
            <h3 className="text-lg font-bold text-neutral-900 dark:text-white">
              Rechazar Solicitud
            </h3>
            <p className="mt-1 text-xs text-neutral-500">
              Solicitud de: {solicitudARechazar.titulo}
            </p>

            <div className="mt-4">
              <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                Motivo del Rechazo (Obligatorio)
              </label>
              <textarea
                rows={3}
                value={motivoRechazo}
                onChange={(e) => setMotivoRechazo(e.target.value)}
                placeholder="Explicá brevemente la causa del rechazo (falta de documentación, datos incorrectos, etc.)..."
                className="mt-1.5 w-full rounded-xl border border-neutral-200 bg-white p-3 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-rose-500 focus:outline-none dark:border-white/10 dark:bg-neutral-800 dark:text-white"
              />
            </div>

            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setSolicitudARechazar(null)}
                disabled={isPending}
                className="h-10 rounded-xl px-4 text-xs font-semibold text-neutral-600 hover:bg-neutral-100 dark:text-neutral-400 dark:hover:bg-neutral-800"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleConfirmarRechazo}
                disabled={isPending || !motivoRechazo.trim()}
                className="flex h-10 items-center justify-center rounded-xl bg-rose-600 px-5 text-xs font-semibold text-white shadow-md hover:bg-rose-700 active:scale-[0.98] disabled:opacity-50"
              >
                {isPending ? 'Rechazando...' : 'Confirmar Rechazo'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Acceso Activado con WhatsApp Directo */}
      {infoActivacion && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full max-w-md rounded-3xl border border-emerald-500/30 bg-white p-6 shadow-2xl dark:border-emerald-500/20 dark:bg-neutral-900">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400">
              <svg
                className="h-6 w-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
            </div>

            <h3 className="mt-4 text-lg font-bold text-neutral-900 dark:text-white">
              ¡Acceso Activado para {infoActivacion.nombre}!
            </h3>
            <p className="mt-1 text-xs text-neutral-500">
              La cuenta fue vinculada en Supabase Auth. Podés compartirle las credenciales
              temporales por WhatsApp.
            </p>

            <div className="mt-4 rounded-2xl border border-neutral-200 bg-neutral-50 p-4 text-xs dark:border-white/10 dark:bg-white/5">
              <div className="flex justify-between">
                <span className="text-neutral-500">Usuario:</span>
                <span className="font-mono font-semibold text-neutral-800 dark:text-neutral-200">
                  {infoActivacion.email}
                </span>
              </div>
              <div className="mt-2 flex justify-between">
                <span className="text-neutral-500">Clave temporal:</span>
                <span className="font-mono font-bold text-accent-700 dark:text-accent-400">
                  {infoActivacion.claveTemporal}
                </span>
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-2.5">
              <a
                href={infoActivacion.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-11 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 text-sm font-semibold text-white shadow-md transition-all hover:bg-emerald-700 active:scale-[0.98]"
              >
                <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.582 2.128 2.182-.573c.978.58 1.911.928 3.145.929 3.178 0 5.767-2.587 5.768-5.766.001-3.187-2.575-5.77-5.764-5.771zm3.392 8.244c-.144.405-.837.774-1.17.824-.312.045-.698.077-2.227-.565-1.782-.751-2.91-2.569-3.001-2.689-.089-.12-1.229-1.635-1.229-3.118 0-1.483.774-2.213 1.049-2.513.275-.3.6-.375.8-.375.2 0 .4 0 .575.01.187.009.437-.07.684.526.257.625.875 2.133.951 2.289.076.156.126.339.025.539-.1.2-.15.325-.3.5s-.317.387-.452.52c-.15.148-.306.31-.132.61.175.3.778 1.282 1.669 2.075 1.144 1.02 2.107 1.335 2.407 1.485.3.15.475.125.65-.075.175-.2.75-.875.95-1.175.2-.3.4-.25.675-.15.275.1.75.825 2.05 1.465.175.088.291.139.394.249.125.132.125.769-.019 1.174z" />
                </svg>
                Enviar Acceso por WhatsApp
              </a>

              <button
                type="button"
                onClick={() => setInfoActivacion(null)}
                className="h-10 rounded-xl text-xs font-semibold text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
