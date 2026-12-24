'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';

import {
  ETIQUETAS_PLANTILLAS,
  ETIQUETAS_TABLAS_PENDIENTES,
  formatearGrupo,
  formatearOpcion,
  obtenerEtiquetaParametro,
  ordenarGrupo,
} from '@/lib/configuracion/etiquetas';
import {
  VARIABLES_AUTORIZACION_PERMITIDAS,
  detectarVariablesNoPermitidas,
  renderizarVistaPreviaPlantilla,
} from '@/lib/documentos/plantillas';
import { pesos } from '@/lib/formato';
import type { ResultadoSimulacion } from '@/types/dominio';

import {
  actualizarReglaControlAction,
  actualizarTramoPlanAction,
  aprobarCambioConfigAction,
  clonarPlanPendienteAction,
  guardarMutualDatosAction,
  proponerParametroAction,
  proponerPlantillaAction,
  rechazarCambioConfigAction,
  simularPlanConfigAction,
} from './actions';

export interface ParametroConfigItem {
  clave: string;
  grupo: string;
  descripcion: string;
  tipo: string;
  valor_defecto: unknown;
  valor_vigente: unknown;
  critico: boolean;
  opciones: string[] | null;
}

export interface CambioPendienteItem {
  tabla: string;
  id: string;
  detalle: string;
  version: number;
  vigente_desde: string;
  motivo: string | null;
  creado_por: string | null;
  created_at: string;
  critico: boolean;
}

export interface PlanConfigItem {
  id: string;
  codigo: string;
  version: number;
  metodo: string;
  cuotas_min: number;
  cuotas_max: number;
  estado: string;
  tramos: Array<{ cuotas_desde: number; cuotas_hasta: number; tasa_bps: number }>;
}

export interface ReglaConfigItem {
  id: string;
  codigo: string;
  nombre: string;
  severidad: string;
  activa: boolean;
  orden: number;
}

export interface PlantillaConfigItem {
  id: string;
  tipo: string;
  codigo: string;
  version: number;
  cuerpo: string;
  estado: string;
}

export interface MutualDatosItem {
  razon_social: string | null;
  cuit: string | null;
  domicilio: string | null;
  localidad: string | null;
  matricula_inaes: string | null;
  telefono: string | null;
  email: string | null;
  representante_nombre: string | null;
  representante_cargo: string | null;
  representante_dni: string | null;
  banco: string | null;
  cuenta_corriente: string | null;
  cbu: string | null;
  sitio_web: string | null;
}

interface ConfiguracionClientProps {
  usuarioId: string;
  esSuperAdmin: boolean;
  parametros: ParametroConfigItem[];
  pendientes: CambioPendienteItem[];
  planes: PlanConfigItem[];
  reglas: ReglaConfigItem[];
  plantillas: PlantillaConfigItem[];
  mutualDatos: MutualDatosItem | null;
  whatsapp24h: { enviadas: number; pendientes: number; errores: number };
  capacidades: string[];
}

export function ConfiguracionClient({
  usuarioId,
  esSuperAdmin,
  parametros,
  pendientes,
  planes,
  reglas,
  plantillas,
  mutualDatos,
  whatsapp24h,
  capacidades,
}: ConfiguracionClientProps) {
  const router = useRouter();
  const [tab, setTab] = useState<
    'parametros' | 'pendientes' | 'planes' | 'reglas' | 'plantillas' | 'mutual'
  >('parametros');
  const [isPending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<{ tipo: 'ok' | 'error'; texto: string } | null>(null);
  const [motivosRechazo, setMotivosRechazo] = useState<Record<string, string>>({});
  const [simulacion, setSimulacion] = useState<ResultadoSimulacion | null>(null);
  const [plantillaSelCodigo, setPlantillaSelCodigo] = useState<string>('autorizacion_compra');
  const [cuerpoPlantilla, setCuerpoPlantilla] = useState<string>(
    plantillas.find((p) => p.codigo === 'autorizacion_compra')?.cuerpo ?? '',
  );

  const puedeEditarParams = capacidades.includes('config.parametros.editar');
  const puedeAprobar = capacidades.includes('config.cambios.aprobar');
  const puedeEditarPlanes = capacidades.includes('config.planes.editar');
  const puedeEditarReglas = capacidades.includes('config.reglas.editar');
  const puedeEditarPlantillas = capacidades.includes('config.plantillas.editar');
  const puedeEditarMutual = capacidades.includes('mutual.datos.editar');

  const varsInvalidas = detectarVariablesNoPermitidas(cuerpoPlantilla);

  function exec(fn: () => Promise<{ ok: boolean; mensaje: string }>) {
    setFeedback(null);
    startTransition(async () => {
      const res = await fn();
      setFeedback({ tipo: res.ok ? 'ok' : 'error', texto: res.mensaje });
      if (res.ok) router.refresh();
    });
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-3 sm:grid-cols-4">
        <div className="rounded-2xl border border-neutral-200 bg-white p-4 shadow-xs dark:border-white/12 dark:bg-brand-900">
          <span className="text-xs text-neutral-500">Pendientes de aprobación</span>
          <p className="mt-1 text-2xl font-extrabold">{pendientes.length}</p>
        </div>
        <div className="rounded-2xl border border-neutral-200 bg-white p-4 shadow-xs dark:border-white/12 dark:bg-brand-900">
          <span className="text-xs text-neutral-500">WhatsApp 24h · Enviados</span>
          <p className="mt-1 text-2xl font-extrabold text-emerald-700 dark:text-emerald-300">
            {whatsapp24h.enviadas}
          </p>
        </div>
        <div className="rounded-2xl border border-neutral-200 bg-white p-4 shadow-xs dark:border-white/12 dark:bg-brand-900">
          <span className="text-xs text-neutral-500">WhatsApp 24h · En cola</span>
          <p className="mt-1 text-2xl font-extrabold text-amber-700 dark:text-amber-300">
            {whatsapp24h.pendientes}
          </p>
        </div>
        <div className="rounded-2xl border border-neutral-200 bg-white p-4 shadow-xs dark:border-white/12 dark:bg-brand-900">
          <span className="text-xs text-neutral-500">WhatsApp 24h · Errores</span>
          <p className="mt-1 text-2xl font-extrabold text-red-700 dark:text-red-300">
            {whatsapp24h.errores}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 border-b border-neutral-200 pb-3 dark:border-white/10">
        {(
          [
            ['parametros', `Parámetros (${parametros.length})`],
            ['pendientes', `Pendientes (${pendientes.length})`],
            ['planes', 'Planes y Simulador'],
            ['reglas', 'Reglas de Control'],
            ['plantillas', 'Documentos Legales'],
            ['mutual', 'Datos de la Mutual'],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={`rounded-xl px-4 py-2 text-xs font-bold ${
              tab === key
                ? 'bg-brand-800 text-white dark:bg-brand-600'
                : 'bg-neutral-100 text-neutral-700 dark:bg-white/10 dark:text-neutral-200'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {feedback && (
        <div
          className={`rounded-xl border p-4 text-sm font-semibold ${
            feedback.tipo === 'ok'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-800/40 dark:bg-emerald-950/30 dark:text-emerald-200'
              : 'border-red-200 bg-red-50 text-red-900 dark:border-red-800/40 dark:bg-red-950/30 dark:text-red-200'
          }`}
        >
          {feedback.texto}
        </div>
      )}

      {tab === 'parametros' && (
        <div className="space-y-8">
          {Array.from(
            parametros.reduce((acc, p) => {
              const lista = acc.get(p.grupo) ?? [];
              lista.push(p);
              acc.set(p.grupo, lista);
              return acc;
            }, new Map<string, ParametroConfigItem[]>()),
          )
            .sort(([a], [b]) => ordenarGrupo(a) - ordenarGrupo(b))
            .map(([grupo, items]) => (
              <section key={grupo} className="space-y-3">
                <h2 className="border-b border-neutral-200 pb-2 text-base font-bold text-neutral-900 dark:border-white/10 dark:text-white">
                  {formatearGrupo(grupo)}
                </h2>

                <div className="space-y-3">
                  {items.map((p) => {
                    const etiqueta = obtenerEtiquetaParametro(p.clave, p.descripcion);
                    const valorActualStr =
                      p.tipo === 'dinero'
                        ? String((Number(p.valor_vigente ?? p.valor_defecto) || 0) / 100)
                        : String(p.valor_vigente ?? p.valor_defecto ?? '');
                    const booleanoActivo = Boolean(p.valor_vigente ?? p.valor_defecto);

                    return (
                      <form
                        key={p.clave}
                        action={(fd) => {
                          if (p.clave === 'modulo.pagos_comercio' && fd.get('valor') === 'true') {
                            const ok = window.confirm(
                              'Activar el módulo de pagos exige factura obligatoria por operación entregada. ¿Confirmás proponer el encendido?',
                            );
                            if (!ok) return;
                          }
                          exec(() => proponerParametroAction(fd));
                        }}
                        className="flex flex-col gap-3 rounded-2xl border border-neutral-200 bg-white p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between dark:border-white/12 dark:bg-brand-900"
                      >
                        <input type="hidden" name="clave" value={p.clave} />
                        <input type="hidden" name="tipo" value={p.tipo} />
                        <div className="max-w-xl space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-bold text-neutral-900 dark:text-white">
                              {etiqueta.titulo}
                            </span>
                            {p.tipo === 'booleano' && (
                              <span
                                className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                  booleanoActivo
                                    ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                                    : 'bg-neutral-200 text-neutral-700 dark:bg-brand-800 dark:text-neutral-300'
                                }`}
                              >
                                {booleanoActivo ? 'Activado' : 'Desactivado'}
                              </span>
                            )}
                            {p.critico && (
                              <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800 dark:bg-amber-950/50 dark:text-amber-300">
                                Requiere 2ª aprobación
                              </span>
                            )}
                          </div>
                          <p className="text-xs leading-relaxed text-neutral-600 dark:text-neutral-300">
                            {etiqueta.explicacion || p.descripcion}
                          </p>
                          <p className="font-mono text-[10px] text-neutral-400 dark:text-neutral-500">
                            Código interno: {p.clave}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          {p.tipo === 'booleano' ? (
                            <select
                              name="valor"
                              defaultValue={String(booleanoActivo)}
                              disabled={!puedeEditarParams}
                              className="h-9 rounded-xl border border-neutral-300 bg-white px-3 text-xs font-medium text-neutral-900 dark:border-white/15 dark:bg-brand-950 dark:text-neutral-100"
                            >
                              <option value="true">Activado</option>
                              <option value="false">Desactivado</option>
                            </select>
                          ) : p.opciones && p.opciones.length > 0 ? (
                            <select
                              name="valor"
                              defaultValue={valorActualStr}
                              disabled={!puedeEditarParams}
                              className="h-9 rounded-xl border border-neutral-300 bg-white px-3 text-xs font-medium text-neutral-900 dark:border-white/15 dark:bg-brand-950 dark:text-neutral-100"
                            >
                              {p.opciones.map((op) => (
                                <option key={op} value={op}>
                                  {formatearOpcion(op)}
                                </option>
                              ))}
                            </select>
                          ) : (
                            <div className="flex items-center gap-1.5">
                              <input
                                name="valor"
                                defaultValue={valorActualStr}
                                disabled={!puedeEditarParams}
                                className="h-9 w-28 rounded-xl border border-neutral-300 bg-white px-3 text-xs font-medium text-neutral-900 dark:border-white/15 dark:bg-brand-950 dark:text-neutral-100 font-tabular"
                              />
                              {etiqueta.unidad && (
                                <span className="text-[11px] font-medium text-neutral-500 dark:text-neutral-400">
                                  {etiqueta.unidad}
                                </span>
                              )}
                            </div>
                          )}

                          {puedeEditarParams && (
                            <>
                              <input
                                name="motivo"
                                placeholder="Motivo del cambio"
                                className="h-9 w-40 rounded-xl border border-neutral-300 bg-white px-2.5 text-xs text-neutral-900 dark:border-white/15 dark:bg-brand-950 dark:text-neutral-100"
                              />
                              <button
                                type="submit"
                                disabled={isPending}
                                className="h-9 rounded-xl bg-brand-800 px-3.5 text-xs font-bold text-white transition-colors hover:bg-brand-900 disabled:opacity-50 dark:bg-brand-700 dark:hover:bg-brand-600 cursor-pointer"
                              >
                                Proponer
                              </button>
                            </>
                          )}
                        </div>
                      </form>
                    );
                  })}
                </div>
              </section>
            ))}
        </div>
      )}

      {tab === 'pendientes' && (
        <div className="space-y-3">
          {pendientes.length === 0 ? (
            <div className="rounded-2xl border border-neutral-200 bg-white p-8 text-center text-sm text-neutral-500 dark:border-white/12 dark:bg-brand-900">
              No hay cambios pendientes de aprobación.
            </div>
          ) : (
            pendientes.map((c) => {
              const esPropio = c.creado_por === usuarioId;
              return (
                <div
                  key={`${c.tabla}-${c.id}`}
                  className="flex flex-col gap-3 rounded-2xl border border-neutral-200 bg-white p-5 shadow-xs sm:flex-row sm:items-center sm:justify-between dark:border-white/12 dark:bg-brand-900"
                >
                  <div>
                    <p className="text-sm font-bold text-neutral-900 dark:text-white">
                      {ETIQUETAS_PLANTILLAS[c.detalle.split(':')[1] ?? ''] ??
                        obtenerEtiquetaParametro(c.detalle, c.detalle).titulo}{' '}
                      · v{c.version}
                    </p>
                    <p className="text-xs text-neutral-600 dark:text-neutral-300">
                      Sección: {ETIQUETAS_TABLAS_PENDIENTES[c.tabla] ?? c.tabla} · Motivo:{' '}
                      {c.motivo || 'Sin especificar'}
                    </p>
                    {esPropio && c.critico && !esSuperAdmin && (
                      <p className="mt-1 text-xs font-semibold text-amber-700 dark:text-amber-300">
                        Doble control: otra persona autorizada debe aprobar esta propuesta tuya.
                      </p>
                    )}
                    {esPropio && c.critico && esSuperAdmin && (
                      <p className="mt-1 text-xs font-semibold text-neutral-500 dark:text-neutral-400">
                        Como Super Administrador podés aprobar esta propuesta directamente (requiere
                        la migración 012 aplicada en Supabase).
                      </p>
                    )}
                  </div>

                  {puedeAprobar && (
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        disabled={isPending || (esPropio && c.critico && !esSuperAdmin)}
                        onClick={() => exec(() => aprobarCambioConfigAction(c.tabla, c.id))}
                        className="h-9 rounded-xl bg-emerald-700 px-3.5 text-xs font-bold text-white hover:bg-emerald-800 disabled:opacity-40 cursor-pointer"
                      >
                        Aprobar
                      </button>
                      <input
                        value={motivosRechazo[c.id] ?? ''}
                        onChange={(e) =>
                          setMotivosRechazo((prev) => ({ ...prev, [c.id]: e.target.value }))
                        }
                        placeholder="Motivo rechazo..."
                        className="h-9 w-36 rounded-xl border border-neutral-300 px-2.5 text-xs dark:border-white/15 dark:bg-brand-950"
                      />
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() =>
                          exec(() =>
                            rechazarCambioConfigAction(c.tabla, c.id, motivosRechazo[c.id] ?? ''),
                          )
                        }
                        className="h-9 rounded-xl border border-red-200 px-3 text-xs font-bold text-red-700 hover:bg-red-50"
                      >
                        Rechazar
                      </button>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}

      {tab === 'planes' && (
        <div className="space-y-6">
          <form
            action={(fd) => {
              setFeedback(null);
              startTransition(async () => {
                const res = await simularPlanConfigAction(fd);
                if (!res.ok) {
                  setSimulacion(null);
                  setFeedback({ tipo: 'error', texto: res.mensaje ?? 'Error al simular.' });
                  return;
                }
                setSimulacion(res.resultado ?? null);
              });
            }}
            className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-xs space-y-4 dark:border-white/12 dark:bg-brand-900"
          >
            <div>
              <h2 className="text-base font-bold text-neutral-900 dark:text-white">
                Simulador de cuotas
              </h2>
              <p className="mt-1 text-xs text-neutral-600 dark:text-neutral-300">
                Calculá cuánto va a pagar un afiliado en total y por cuota antes de aprobar una
                compra.
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-4">
              <div>
                <label className="mb-1 block text-xs font-bold text-neutral-700 dark:text-neutral-300">
                  Plan
                </label>
                <select
                  name="plan"
                  className="h-10 w-full rounded-xl border border-neutral-300 bg-white px-3 text-sm text-neutral-900 dark:border-white/15 dark:bg-brand-950 dark:text-neutral-100"
                >
                  {planes
                    .filter((p) => p.codigo !== 'MIGRACION')
                    .map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.codigo === 'GENERAL'
                          ? `Plan General (${p.estado === 'aprobado' ? 'vigente' : p.estado})`
                          : `${p.codigo} (versión ${p.version})`}
                      </option>
                    ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-neutral-700 dark:text-neutral-300">
                  Precio del producto ($)
                </label>
                <input
                  name="precio"
                  defaultValue="100000"
                  placeholder="Ej: 100000"
                  className="h-10 w-full rounded-xl border border-neutral-300 bg-white px-3 text-sm text-neutral-900 dark:border-white/15 dark:bg-brand-950 dark:text-neutral-100 font-tabular"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-neutral-700 dark:text-neutral-300">
                  Cantidad de cuotas
                </label>
                <input
                  name="cuotas"
                  type="number"
                  defaultValue={8}
                  min={1}
                  max={12}
                  className="h-10 w-full rounded-xl border border-neutral-300 bg-white px-3 text-sm text-neutral-900 dark:border-white/15 dark:bg-brand-950 dark:text-neutral-100 font-tabular"
                />
              </div>
              <div className="flex items-end">
                <button
                  type="submit"
                  disabled={isPending}
                  className="h-10 w-full rounded-xl bg-brand-800 px-4 text-xs font-bold text-white transition-colors hover:bg-brand-900 disabled:opacity-50 dark:bg-brand-700 dark:hover:bg-brand-600 cursor-pointer"
                >
                  {isPending ? 'Calculando…' : 'Calcular cuotas'}
                </button>
              </div>
            </div>
            {simulacion && (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 space-y-3 dark:border-emerald-800/40 dark:bg-emerald-950/30">
                <div className="grid gap-3 sm:grid-cols-4 text-sm">
                  <div>
                    <span className="block text-[11px] font-semibold text-neutral-600 dark:text-neutral-400">
                      Precio de lista
                    </span>
                    <strong className="text-neutral-900 dark:text-white font-tabular">
                      {pesos(simulacion.precio_lista_centavos)}
                    </strong>
                  </div>
                  <div>
                    <span className="block text-[11px] font-semibold text-neutral-600 dark:text-neutral-400">
                      Total a pagar ({simulacion.cuotas_n} cuotas)
                    </span>
                    <strong className="text-neutral-900 dark:text-white font-tabular">
                      {pesos(simulacion.total_a_pagar_centavos)}
                    </strong>
                  </div>
                  <div>
                    <span className="block text-[11px] font-semibold text-neutral-600 dark:text-neutral-400">
                      Valor cuota mensual
                    </span>
                    <strong className="text-emerald-800 dark:text-emerald-300 font-tabular">
                      {pesos(simulacion.cuota_estandar_centavos)}
                    </strong>
                  </div>
                  <div>
                    <span className="block text-[11px] font-semibold text-neutral-600 dark:text-neutral-400">
                      Tasa mensual / CFT
                    </span>
                    <strong className="text-neutral-900 dark:text-white font-tabular">
                      {(simulacion.tasa_bps / 100).toFixed(2)}% /{' '}
                      {(simulacion.cft_tea * 100).toFixed(1)}%
                    </strong>
                  </div>
                </div>
                {simulacion.cuotas_centavos.length > 0 && (
                  <p className="border-t border-emerald-200 pt-2 text-[11px] text-neutral-700 dark:border-emerald-800/40 dark:text-neutral-300 font-tabular">
                    Detalle por cuota:{' '}
                    {simulacion.cuotas_centavos.map((c, i) => `C${i + 1}: ${pesos(c)}`).join(' · ')}
                  </p>
                )}
              </div>
            )}
          </form>

          <div className="space-y-3">
            {planes
              .filter((pl) => pl.codigo !== 'MIGRACION')
              .map((pl) => {
                const metodoLegible =
                  pl.metodo === 'simple_sobre_lista'
                    ? 'Interés simple mensual sobre el precio de lista'
                    : pl.metodo === 'sin_interes'
                      ? 'Sin interés'
                      : pl.metodo.replace(/_/g, ' ');

                return (
                  <div
                    key={pl.id}
                    className="flex flex-wrap items-start justify-between gap-4 rounded-2xl border border-neutral-200 bg-white p-5 shadow-xs dark:border-white/12 dark:bg-brand-900"
                  >
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-base font-bold text-neutral-900 dark:text-white">
                          {pl.codigo === 'GENERAL'
                            ? 'Plan General de Financiación'
                            : `Plan ${pl.codigo}`}
                        </p>
                        <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                          {pl.estado === 'aprobado' ? 'Vigente' : 'Pendiente de aprobación'}
                        </span>
                        <span className="text-[11px] text-neutral-500 dark:text-neutral-400">
                          Versión {pl.version}
                        </span>
                      </div>
                      <p className="text-xs text-neutral-600 dark:text-neutral-300">
                        {metodoLegible} · De {pl.cuotas_min} a {pl.cuotas_max} cuotas.
                      </p>
                      {pl.tramos.length > 0 && (
                        <div className="flex flex-wrap gap-2 pt-1">
                          {pl.tramos
                            .sort((a, b) => a.cuotas_desde - b.cuotas_desde)
                            .map((t) =>
                              pl.estado === 'pendiente' && puedeEditarPlanes ? (
                                <form
                                  key={`${t.cuotas_desde}-${t.cuotas_hasta}`}
                                  action={(fd) => exec(() => actualizarTramoPlanAction(fd))}
                                  className="flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-2.5 py-1.5 text-xs dark:border-amber-700/50 dark:bg-amber-950/30"
                                >
                                  <input type="hidden" name="planId" value={pl.id} />
                                  <input type="hidden" name="cuotasDesde" value={t.cuotas_desde} />
                                  <input type="hidden" name="cuotasHasta" value={t.cuotas_hasta} />
                                  <span className="font-semibold text-neutral-800 dark:text-neutral-200">
                                    {t.cuotas_desde}–{t.cuotas_hasta} cuotas:
                                  </span>
                                  <input
                                    name="tasaPct"
                                    defaultValue={(t.tasa_bps / 100).toString()}
                                    inputMode="decimal"
                                    aria-label={`Tasa mensual para ${t.cuotas_desde} a ${t.cuotas_hasta} cuotas`}
                                    className="h-7 w-16 rounded-lg border border-neutral-300 bg-white px-2 text-xs font-bold text-neutral-900 dark:border-white/15 dark:bg-brand-950 dark:text-white font-tabular"
                                  />
                                  <span className="text-[11px] text-neutral-600 dark:text-neutral-300">
                                    %
                                  </span>
                                  <button
                                    type="submit"
                                    disabled={isPending}
                                    className="h-7 rounded-lg bg-brand-800 px-2 text-[11px] font-bold text-white hover:bg-brand-900 cursor-pointer"
                                  >
                                    Guardar
                                  </button>
                                </form>
                              ) : (
                                <span
                                  key={`${t.cuotas_desde}-${t.cuotas_hasta}`}
                                  className="rounded-lg border border-neutral-200 bg-neutral-50 px-2.5 py-1 text-[11px] font-semibold text-neutral-700 dark:border-white/10 dark:bg-brand-950 dark:text-neutral-200"
                                >
                                  {t.cuotas_desde} a {t.cuotas_hasta} cuotas:{' '}
                                  {t.tasa_bps === 0
                                    ? 'Sin interés'
                                    : `${(t.tasa_bps / 100).toFixed(0)}% mensual`}
                                </span>
                              ),
                            )}
                        </div>
                      )}
                    </div>
                    {puedeEditarPlanes && pl.estado === 'aprobado' && (
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() => exec(() => clonarPlanPendienteAction(pl.id))}
                        className="rounded-xl border border-neutral-300 px-3.5 py-2 text-xs font-bold text-neutral-800 hover:bg-neutral-100 dark:border-white/15 dark:text-neutral-200 dark:hover:bg-brand-800 cursor-pointer"
                      >
                        Crear nueva versión para editar
                      </button>
                    )}
                  </div>
                );
              })}
            <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
              Nota: existe además un plan interno oculto llamado <em>Operaciones anteriores</em> que
              usa el sistema solo para importar deudas viejas del Excel. No se ofrece en comercios.
            </p>
          </div>
        </div>
      )}

      {tab === 'reglas' && (
        <div className="space-y-3">
          {reglas.map((r) => {
            const bloqueada = r.codigo === 'capacidad_mensual';
            return (
              <form
                key={r.id}
                action={(fd) => exec(() => actualizarReglaControlAction(fd))}
                className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-neutral-200 bg-white p-4 shadow-xs dark:border-white/12 dark:bg-brand-900"
              >
                <input type="hidden" name="id" value={r.id} />
                <input type="hidden" name="codigo" value={r.codigo} />
                <div>
                  <p className="text-sm font-bold text-neutral-900 dark:text-white">{r.nombre}</p>
                  <p className="font-mono text-xs text-neutral-500">{r.codigo}</p>
                </div>

                <div className="flex items-center gap-3">
                  <select
                    name="severidad"
                    defaultValue={r.severidad}
                    disabled={bloqueada || !puedeEditarReglas}
                    className="h-9 rounded-xl border border-neutral-300 px-3 text-xs dark:border-white/15 dark:bg-brand-950"
                  >
                    <option value="bloquea">Bloquea</option>
                    <option value="revision">Pasa a revisión</option>
                    <option value="advierte">Solo advierte</option>
                  </select>
                  <label className="inline-flex items-center gap-1.5 text-xs font-semibold">
                    <input
                      type="checkbox"
                      name="activa"
                      defaultChecked={r.activa}
                      disabled={bloqueada || !puedeEditarReglas}
                    />
                    <span>Activa</span>
                  </label>
                  {bloqueada ? (
                    <span className="rounded-lg bg-neutral-100 px-2.5 py-1 text-[11px] font-bold text-neutral-600 dark:bg-white/10 dark:text-neutral-300">
                      Protegida
                    </span>
                  ) : (
                    puedeEditarReglas && (
                      <button
                        type="submit"
                        disabled={isPending}
                        className="h-9 rounded-xl bg-brand-800 px-3 text-xs font-bold text-white"
                      >
                        Guardar
                      </button>
                    )
                  )}
                </div>
              </form>
            );
          })}
        </div>
      )}

      {tab === 'plantillas' && (
        <div className="space-y-4">
          {/* Panel de cláusulas en revisión para la Comisión Directiva */}
          <div className="rounded-2xl border border-amber-300 bg-amber-50 p-5 space-y-3 dark:border-amber-700/40 dark:bg-amber-950/25">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="rounded-full bg-amber-200 px-2.5 py-0.5 text-[10px] font-bold uppercase text-amber-950 dark:bg-amber-900/70 dark:text-amber-200">
                  En revisión · Comisión
                </span>
                <h2 className="text-sm font-bold text-neutral-900 dark:text-white">
                  Cláusulas pendientes de definición
                </h2>
              </div>
              <button
                type="button"
                onClick={() => {
                  setPlantillaSelCodigo('mutuo_asociado');
                  setCuerpoPlantilla(
                    plantillas.find((p) => p.codigo === 'mutuo_asociado')?.cuerpo ?? '',
                  );
                }}
                className="h-9 rounded-xl bg-brand-800 px-3.5 text-xs font-bold text-white hover:bg-brand-900 cursor-pointer"
              >
                Editar en el Mutuo ↓
              </button>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 text-xs">
              <div className="rounded-xl border border-amber-200 bg-white/80 p-3 dark:border-amber-800/40 dark:bg-brand-900">
                <p className="font-bold text-neutral-900 dark:text-white">
                  Cancelación anticipada (Cláusula 5ª)
                </p>
                <p className="mt-1 text-neutral-600 dark:text-neutral-300">
                  Hoy se gestiona de forma manual. Cuando la comisión defina el descuento por
                  servicios no prestados, puede actualizar el texto acá mismo.
                </p>
              </div>
              <div className="rounded-xl border border-amber-200 bg-white/80 p-3 dark:border-amber-800/40 dark:bg-brand-900">
                <p className="font-bold text-neutral-900 dark:text-white">
                  Mora y desvinculación laboral (Cláusula 6ª)
                </p>
                <p className="mt-1 text-neutral-600 dark:text-neutral-300">
                  En revisión para confirmar interés punitorio (tasa activa Banco Nación) y criterio
                  de cobro ante baja laboral.
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-accent-300 bg-accent-50 p-4 text-xs leading-relaxed text-accent-950 dark:border-accent-700/40 dark:bg-accent-950/30 dark:text-accent-200">
            <strong className="font-bold">¿Qué son estas plantillas?</strong> Son los 3 documentos
            oficiales que el sistema completa solo con los datos del afiliado, comercio, monto y
            cuotas cada vez que se aprueba una operación (listos para descargar e imprimir en PDF
            desde <em>Operaciones → Ficha de Operación</em>):{' '}
            <strong>1) Autorización de compra</strong>, <strong>2) Mutuo con el asociado</strong> y{' '}
            <strong>3) Planilla de débito para la empresa</strong>. Cuando los apruebes en{' '}
            <em>Pendientes</em>, se generan automáticamente al aprobar cada compra.{' '}
            <em>
              (Recomendación: que el asesor legal revise el texto antes de empezar a prestar dinero
              real, por contradicciones detectadas en los Word originales.)
            </em>
          </div>
          <div className="grid gap-6 lg:grid-cols-2">
            <form
              action={(fd) => exec(() => proponerPlantillaAction(fd))}
              className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-xs space-y-4 dark:border-white/12 dark:bg-brand-900"
            >
              <input type="hidden" name="tipo" value="autorizacion_descuento" />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-base font-bold text-neutral-900 dark:text-white">
                  Editor de documentos legales
                </h2>
                <select
                  name="codigo"
                  value={plantillaSelCodigo}
                  onChange={(e) => {
                    const cod = e.target.value;
                    setPlantillaSelCodigo(cod);
                    setCuerpoPlantilla(plantillas.find((p) => p.codigo === cod)?.cuerpo ?? '');
                  }}
                  className="h-9 rounded-xl border border-neutral-300 bg-white px-3 text-xs font-bold text-neutral-900 dark:border-white/15 dark:bg-brand-950 dark:text-neutral-100"
                >
                  <option value="autorizacion_compra">Autorización de compra</option>
                  <option value="mutuo_asociado">Mutuo con el asociado</option>
                  <option value="debito_empresa">Planilla de débito de empresa</option>
                </select>
              </div>

              <textarea
                name="cuerpo"
                rows={14}
                value={cuerpoPlantilla}
                onChange={(e) => setCuerpoPlantilla(e.target.value)}
                disabled={!puedeEditarPlantillas}
                className="w-full rounded-xl border border-neutral-300 p-3 font-mono text-xs dark:border-white/15 dark:bg-brand-950"
              />

              {varsInvalidas.length > 0 && (
                <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-bold text-red-800">
                  Variables desconocidas (rechazadas por el servidor): {varsInvalidas.join(', ')}
                </div>
              )}

              <details className="text-xs text-neutral-500">
                <summary className="cursor-pointer font-bold">
                  Ver variables permitidas ({VARIABLES_AUTORIZACION_PERMITIDAS.length})
                </summary>
                <p className="mt-2 font-mono leading-relaxed">
                  {VARIABLES_AUTORIZACION_PERMITIDAS.map((v) => `{{${v}}}`).join(' · ')}
                </p>
              </details>

              {puedeEditarPlantillas && (
                <div className="flex gap-2">
                  <input
                    name="motivo"
                    placeholder="Motivo de esta versión"
                    className="h-10 flex-1 rounded-xl border border-neutral-300 px-3 text-xs dark:border-white/15 dark:bg-brand-950"
                  />
                  <button
                    type="submit"
                    disabled={isPending || varsInvalidas.length > 0}
                    className="h-10 rounded-xl bg-brand-800 px-4 text-xs font-bold text-white disabled:opacity-50"
                  >
                    Proponer nueva versión
                  </button>
                </div>
              )}
            </form>

            <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-xs space-y-3 dark:border-white/12 dark:bg-brand-900">
              <h3 className="text-sm font-bold text-neutral-900 dark:text-white">
                Vista previa con datos de ejemplo
              </h3>
              <pre className="max-h-[460px] overflow-auto whitespace-pre-wrap rounded-xl bg-neutral-50 p-4 font-sans text-xs leading-relaxed text-neutral-800 dark:bg-brand-950 dark:text-neutral-200">
                {renderizarVistaPreviaPlantilla(cuerpoPlantilla) ||
                  'Seleccioná una plantilla para previsualizar.'}
              </pre>
            </div>
          </div>
        </div>
      )}

      {tab === 'mutual' && (
        <form
          action={(fd) => exec(() => guardarMutualDatosAction(fd))}
          className="max-w-3xl rounded-2xl border border-neutral-200 bg-white p-6 shadow-xs space-y-4 dark:border-white/12 dark:bg-brand-900"
        >
          <h2 className="text-base font-bold">Datos institucionales de la Mutual</h2>
          <p className="text-xs text-neutral-500">
            Se usan automáticamente como variables en los 3 documentos legales de cada operación.
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            {(
              [
                ['razon_social', 'Razón Social'],
                ['cuit', 'CUIT'],
                ['domicilio', 'Domicilio'],
                ['localidad', 'Localidad'],
                ['matricula_inaes', 'Matrícula INAES'],
                ['telefono', 'Teléfono'],
                ['email', 'Email'],
                ['representante_nombre', 'Representante legal'],
                ['representante_cargo', 'Cargo'],
                ['representante_dni', 'DNI representante'],
                ['banco', 'Banco'],
                ['cuenta_corriente', 'Cuenta corriente'],
                ['cbu', 'CBU'],
                ['sitio_web', 'Sitio web'],
              ] as const
            ).map(([campo, label]) => (
              <div key={campo}>
                <label className="block text-xs font-bold">{label}</label>
                <input
                  name={campo}
                  defaultValue={mutualDatos?.[campo] ?? ''}
                  disabled={!puedeEditarMutual}
                  className="mt-1 h-10 w-full rounded-xl border border-neutral-300 px-3 text-sm dark:border-white/15 dark:bg-brand-950"
                />
              </div>
            ))}
          </div>
          {puedeEditarMutual && (
            <button
              type="submit"
              disabled={isPending}
              className="h-10 rounded-xl bg-brand-800 px-5 text-xs font-bold text-white"
            >
              Guardar datos de la Mutual
            </button>
          )}
        </form>
      )}
    </div>
  );
}
