'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';

import {
  VARIABLES_AUTORIZACION_PERMITIDAS,
  detectarVariablesNoPermitidas,
  renderizarVistaPreviaPlantilla,
} from '@/lib/documentos/plantillas';
import { pesos } from '@/lib/formato';
import type { ResultadoSimulacion } from '@/types/dominio';

import {
  actualizarReglaControlAction,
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
        <div className="space-y-4">
          {parametros.map((p) => {
            const valorActualStr =
              p.tipo === 'dinero'
                ? String((Number(p.valor_vigente ?? p.valor_defecto) || 0) / 100)
                : String(p.valor_vigente ?? p.valor_defecto ?? '');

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
                <div className="max-w-xl">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-brand-800 dark:text-brand-200">
                      {p.clave}
                    </span>
                    <span className="rounded bg-neutral-100 px-1.5 py-0.5 text-[10px] font-bold uppercase text-neutral-600 dark:bg-white/10 dark:text-neutral-300">
                      {p.grupo}
                    </span>
                    {p.critico && (
                      <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800">
                        Doble control
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-xs text-neutral-600 dark:text-neutral-300">
                    {p.descripcion}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {p.tipo === 'booleano' ? (
                    <select
                      name="valor"
                      defaultValue={String(Boolean(p.valor_vigente ?? p.valor_defecto))}
                      disabled={!puedeEditarParams}
                      className="h-9 rounded-xl border border-neutral-300 px-3 text-xs dark:border-white/15 dark:bg-brand-950"
                    >
                      <option value="true">Activado (true)</option>
                      <option value="false">Desactivado (false)</option>
                    </select>
                  ) : p.opciones && p.opciones.length > 0 ? (
                    <select
                      name="valor"
                      defaultValue={valorActualStr}
                      disabled={!puedeEditarParams}
                      className="h-9 rounded-xl border border-neutral-300 px-3 text-xs dark:border-white/15 dark:bg-brand-950"
                    >
                      {p.opciones.map((op) => (
                        <option key={op} value={op}>
                          {op}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      name="valor"
                      defaultValue={valorActualStr}
                      disabled={!puedeEditarParams}
                      className="h-9 w-36 rounded-xl border border-neutral-300 px-3 text-xs dark:border-white/15 dark:bg-brand-950"
                    />
                  )}

                  {puedeEditarParams && (
                    <>
                      <input
                        name="motivo"
                        placeholder="Motivo del cambio"
                        className="h-9 w-40 rounded-xl border border-neutral-300 px-2.5 text-xs dark:border-white/15 dark:bg-brand-950"
                      />
                      <button
                        type="submit"
                        disabled={isPending}
                        className="h-9 rounded-xl bg-brand-800 px-3 text-xs font-bold text-white hover:bg-brand-900 disabled:opacity-50"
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
                      {c.detalle} · v{c.version}
                    </p>
                    <p className="text-xs text-neutral-500">
                      Tabla: {c.tabla} · Motivo: {c.motivo || 'Sin especificar'}
                    </p>
                    {esPropio && c.critico && (
                      <p className="mt-1 text-xs font-semibold text-amber-700">
                        Doble control: otra persona autorizada debe aprobar esta propuesta tuya.
                      </p>
                    )}
                  </div>

                  {puedeAprobar && (
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        disabled={isPending || (esPropio && c.critico)}
                        onClick={() => exec(() => aprobarCambioConfigAction(c.tabla, c.id))}
                        className="h-9 rounded-xl bg-emerald-700 px-3.5 text-xs font-bold text-white hover:bg-emerald-800 disabled:opacity-40"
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
              startTransition(async () => {
                const res = await simularPlanConfigAction(fd);
                if (!res.ok) {
                  setFeedback({ tipo: 'error', texto: res.mensaje ?? 'Error al simular.' });
                  return;
                }
                setSimulacion(res.resultado ?? null);
              });
            }}
            className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-xs space-y-4 dark:border-white/12 dark:bg-brand-900"
          >
            <h2 className="text-base font-bold">Simulador oficial (`rpc_simular_plan`)</h2>
            <div className="grid gap-3 sm:grid-cols-4">
              <select
                name="plan"
                className="h-10 rounded-xl border border-neutral-300 px-3 text-sm dark:border-white/15 dark:bg-brand-950"
              >
                {Array.from(new Set(planes.map((p) => p.codigo))).map((cod) => (
                  <option key={cod} value={cod}>
                    {cod}
                  </option>
                ))}
              </select>
              <input
                name="precio"
                defaultValue="10000"
                placeholder="Precio ($)"
                className="h-10 rounded-xl border border-neutral-300 px-3 text-sm dark:border-white/15 dark:bg-brand-950"
              />
              <input
                name="cuotas"
                type="number"
                defaultValue={8}
                min={1}
                max={24}
                className="h-10 rounded-xl border border-neutral-300 px-3 text-sm dark:border-white/15 dark:bg-brand-950"
              />
              <button
                type="submit"
                disabled={isPending}
                className="h-10 rounded-xl bg-brand-800 px-4 text-xs font-bold text-white"
              >
                Simular en BD
              </button>
            </div>
            {simulacion && (
              <div className="rounded-xl bg-brand-50 p-4 text-sm dark:bg-brand-950/60">
                Total a pagar: <strong>{pesos(simulacion.total_a_pagar_centavos)}</strong> · Cuota
                estándar: <strong>{pesos(simulacion.cuota_estandar_centavos)}</strong> · Tasa:{' '}
                {(simulacion.tasa_bps / 100).toFixed(2)}%
              </div>
            )}
          </form>

          <div className="space-y-3">
            {planes.map((pl) => (
              <div
                key={pl.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-neutral-200 bg-white p-5 shadow-xs dark:border-white/12 dark:bg-brand-900"
              >
                <div>
                  <p className="font-bold text-neutral-900 dark:text-white">
                    {pl.codigo} · v{pl.version} ({pl.estado})
                  </p>
                  <p className="text-xs text-neutral-500">
                    Método: {pl.metodo} · Cuotas {pl.cuotas_min} a {pl.cuotas_max} · Tramos:{' '}
                    {pl.tramos
                      .map((t) => `${t.cuotas_desde}-${t.cuotas_hasta}: ${t.tasa_bps / 100}%`)
                      .join(' | ')}
                  </p>
                </div>
                {puedeEditarPlanes && pl.estado === 'aprobado' && (
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => exec(() => clonarPlanPendienteAction(pl.id))}
                    className="rounded-xl border border-brand-300 px-3 py-1.5 text-xs font-bold text-brand-800 hover:bg-brand-50 dark:border-brand-700 dark:text-brand-200"
                  >
                    Clonar versión pendiente
                  </button>
                )}
              </div>
            ))}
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
        <div className="grid gap-6 lg:grid-cols-2">
          <form
            action={(fd) => exec(() => proponerPlantillaAction(fd))}
            className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-xs space-y-4 dark:border-white/12 dark:bg-brand-900"
          >
            <input type="hidden" name="tipo" value="autorizacion_descuento" />
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-bold">Editor de documentos legales (E3-F)</h2>
              <select
                name="codigo"
                value={plantillaSelCodigo}
                onChange={(e) => {
                  const cod = e.target.value;
                  setPlantillaSelCodigo(cod);
                  setCuerpoPlantilla(plantillas.find((p) => p.codigo === cod)?.cuerpo ?? '');
                }}
                className="h-9 rounded-xl border border-neutral-300 px-3 text-xs font-bold dark:border-white/15 dark:bg-brand-950"
              >
                <option value="autorizacion_compra">autorizacion_compra</option>
                <option value="mutuo_asociado">mutuo_asociado</option>
                <option value="debito_empresa">debito_empresa</option>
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
            <h3 className="text-sm font-bold">Vista previa con datos de ejemplo</h3>
            <pre className="max-h-[460px] overflow-auto whitespace-pre-wrap rounded-xl bg-neutral-50 p-4 font-sans text-xs leading-relaxed text-neutral-800 dark:bg-brand-950 dark:text-neutral-200">
              {renderizarVistaPreviaPlantilla(cuerpoPlantilla) ||
                'Seleccioná una plantilla para previsualizar.'}
            </pre>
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
