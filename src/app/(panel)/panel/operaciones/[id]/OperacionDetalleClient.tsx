'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';

import { pesos } from '@/lib/formato';

import {
  anularOperacionPanelAction,
  generarDocumentosOperacionAction,
  registrarFirmaPapelAction,
  registrarPagoOperacionAction,
  resolverFacturaOperacionAction,
  responderContraofertaOficinaAction,
} from './actions';

export interface OperacionDetalleProps {
  operacion: {
    id: string;
    numero: number;
    estado: string;
    tipo: string;
    origen: string;
    precio_lista_centavos: number;
    monto_financiado_centavos: number | null;
    total_a_pagar_centavos: number | null;
    cuotas_n: number | null;
    cuota_estandar_centavos: number | null;
    monto_utilizado_centavos: number | null;
    created_at: string;
  };
  afiliado: { nombre: string; apellido: string; dni: string; empresaNombre: string | null };
  comercio: { nombre: string; sucursal: string };
  items: Array<{ descripcion: string; cantidad: number; precio_unitario_centavos: number }>;
  cuotas: Array<{
    id: string;
    nro: number;
    mes_liquidacion: string;
    monto_centavos: number;
    estado: string;
  }>;
  historial: Array<{
    id: number;
    desde: string | null;
    hacia: string;
    created_at: string;
  }>;
  documentos: Array<{
    id: string;
    codigo: string;
    contenido: string;
    created_at: string;
  }>;
  presupuestoUrl: string | null;
  facturaUrl: string | null;
  autorizacionUrl: string | null;
  capacidades: string[];
}

export function OperacionDetalleClient({
  operacion,
  afiliado,
  comercio,
  items,
  cuotas,
  historial,
  documentos,
  presupuestoUrl,
  facturaUrl,
  autorizacionUrl,
  capacidades,
}: OperacionDetalleProps) {
  const router = useRouter();
  const [motivoFactura, setMotivoFactura] = useState('');
  const [motivoAnulacion, setMotivoAnulacion] = useState('');
  const [isPending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<{ tipo: 'ok' | 'error'; texto: string } | null>(null);

  function exec(fn: () => Promise<{ ok: boolean; mensaje: string }>) {
    setFeedback(null);
    startTransition(async () => {
      const res = await fn();
      setFeedback({ tipo: res.ok ? 'ok' : 'error', texto: res.mensaje });
      if (res.ok) router.refresh();
    });
  }

  const puedeDoc =
    capacidades.includes('documentos.generar') &&
    ['aprobada', 'autorizada', 'entregada', 'pagada'].includes(operacion.estado) &&
    operacion.tipo !== 'cuota_social' &&
    operacion.origen !== 'migracion';

  return (
    <div className="space-y-6">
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

      {/* Resumen general */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-neutral-200 bg-white p-4 dark:border-white/12 dark:bg-brand-900">
          <span className="text-xs text-neutral-500">Afiliado</span>
          <p className="mt-1 text-sm font-bold">
            {afiliado.apellido}, {afiliado.nombre}
          </p>
          <p className="text-xs text-neutral-500">
            DNI {afiliado.dni} · {afiliado.empresaNombre ?? 'Sin empresa'}
          </p>
        </div>
        <div className="rounded-2xl border border-neutral-200 bg-white p-4 dark:border-white/12 dark:bg-brand-900">
          <span className="text-xs text-neutral-500">Comercio</span>
          <p className="mt-1 text-sm font-bold">{comercio.nombre}</p>
          <p className="text-xs text-neutral-500">{comercio.sucursal}</p>
        </div>
        <div className="rounded-2xl border border-neutral-200 bg-white p-4 dark:border-white/12 dark:bg-brand-900">
          <span className="text-xs text-neutral-500">Financiación</span>
          <p className="mt-1 text-sm font-bold">
            {operacion.cuotas_n ?? '-'} cuotas de{' '}
            {operacion.cuota_estandar_centavos !== null
              ? pesos(operacion.cuota_estandar_centavos)
              : '—'}
          </p>
          <p className="text-xs text-neutral-500">
            Total:{' '}
            {operacion.total_a_pagar_centavos !== null
              ? pesos(operacion.total_a_pagar_centavos)
              : pesos(operacion.precio_lista_centavos)}
          </p>
        </div>
        <div className="rounded-2xl border border-neutral-200 bg-white p-4 dark:border-white/12 dark:bg-brand-900">
          <span className="text-xs text-neutral-500">Estado</span>
          <p className="mt-1 text-lg font-extrabold uppercase text-brand-800 dark:text-brand-200">
            {operacion.estado}
          </p>
          <p className="text-xs text-neutral-500">
            {operacion.tipo} · {operacion.origen}
          </p>
        </div>
      </div>

      {/* Documentación adjunta (enlaces firmados 60s) */}
      {(presupuestoUrl || facturaUrl || autorizacionUrl) && (
        <div className="flex flex-wrap gap-3 rounded-2xl border border-neutral-200 bg-white p-4 text-xs dark:border-white/12 dark:bg-brand-900">
          {presupuestoUrl && (
            <a
              href={presupuestoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-lg border border-brand-300 px-3 py-1.5 font-bold text-brand-800"
            >
              Ver presupuesto (60s) ↗
            </a>
          )}
          {autorizacionUrl && (
            <a
              href={autorizacionUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-lg border border-brand-300 px-3 py-1.5 font-bold text-brand-800"
            >
              Ver autorización firmada (60s) ↗
            </a>
          )}
          {facturaUrl && (
            <a
              href={facturaUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-lg border border-brand-300 px-3 py-1.5 font-bold text-brand-800"
            >
              Ver factura comercio (60s) ↗
            </a>
          )}
        </div>
      )}

      {/* Acciones de Estado */}
      <div className="grid gap-4 lg:grid-cols-2">
        {operacion.estado === 'contraoferta' && capacidades.includes('operaciones.crear') && (
          <div className="rounded-2xl border border-amber-300 bg-amber-50 p-5 space-y-3 dark:border-amber-700/40 dark:bg-amber-950/20">
            <h2 className="text-sm font-bold">Responder contraoferta en oficina</h2>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={isPending}
                onClick={() => exec(() => responderContraofertaOficinaAction(operacion.id, true))}
                className="rounded-xl bg-emerald-700 px-4 py-2 text-xs font-bold text-white"
              >
                El afiliado acepta
              </button>
              <button
                type="button"
                disabled={isPending}
                onClick={() => exec(() => responderContraofertaOficinaAction(operacion.id, false))}
                className="rounded-xl border border-red-300 px-4 py-2 text-xs font-bold text-red-700"
              >
                El afiliado rechaza
              </button>
            </div>
          </div>
        )}

        {operacion.estado === 'aprobada' && capacidades.includes('operaciones.aprobar') && (
          <form
            action={(fd) => exec(() => registrarFirmaPapelAction(fd))}
            className="rounded-2xl border border-neutral-200 bg-white p-5 space-y-3 dark:border-white/12 dark:bg-brand-900"
          >
            <input type="hidden" name="operacionId" value={operacion.id} />
            <h2 className="text-sm font-bold">Registrar autorización firmada en papel</h2>
            <input
              type="file"
              name="archivo"
              required
              accept="image/jpeg,image/png,image/webp,application/pdf"
              className="block w-full text-xs text-neutral-600 dark:text-neutral-300"
            />
            <button
              type="submit"
              disabled={isPending}
              className="h-9 rounded-xl bg-brand-800 px-4 text-xs font-bold text-white"
            >
              Subir escaneo firmado y autorizar retiro
            </button>
          </form>
        )}

        {capacidades.includes('pagos.registrar') && (
          <div className="rounded-2xl border border-neutral-200 bg-white p-5 space-y-4 dark:border-white/12 dark:bg-brand-900">
            <h2 className="text-sm font-bold">Tesorería · Factura y Pago al Comercio</h2>
            <div className="flex gap-2">
              <input
                value={motivoFactura}
                onChange={(e) => setMotivoFactura(e.target.value)}
                placeholder="Motivo para resolver factura observada..."
                className="h-9 flex-1 rounded-xl border border-neutral-300 px-3 text-xs dark:border-white/15 dark:bg-brand-950"
              />
              <button
                type="button"
                disabled={isPending}
                onClick={() =>
                  exec(() => resolverFacturaOperacionAction(operacion.id, motivoFactura))
                }
                className="h-9 rounded-xl border border-brand-300 px-3 text-xs font-bold text-brand-800 dark:border-brand-700 dark:text-brand-200"
              >
                Resolver factura
              </button>
            </div>
            <form
              action={(fd) => exec(() => registrarPagoOperacionAction(fd))}
              className="flex flex-wrap items-center gap-2"
            >
              <input type="hidden" name="operacionId" value={operacion.id} />
              <input
                type="file"
                name="archivo"
                accept="image/jpeg,image/png,image/webp,application/pdf"
                className="flex-1 text-xs text-neutral-600 dark:text-neutral-300"
              />
              <button
                type="submit"
                disabled={isPending}
                className="h-9 rounded-xl bg-emerald-700 px-4 text-xs font-bold text-white"
              >
                Registrar pago al comercio
              </button>
            </form>
          </div>
        )}

        {capacidades.includes('operaciones.anular') && operacion.estado !== 'anulada' && (
          <div className="rounded-2xl border border-red-200 bg-white p-5 space-y-3 dark:border-red-900/40 dark:bg-brand-900">
            <h2 className="text-sm font-bold text-red-700 dark:text-red-300">Anular operación</h2>
            <div className="flex gap-2">
              <input
                value={motivoAnulacion}
                onChange={(e) => setMotivoAnulacion(e.target.value)}
                placeholder="Motivo obligatorio..."
                className="h-9 flex-1 rounded-xl border border-neutral-300 px-3 text-xs dark:border-white/15 dark:bg-brand-950"
              />
              <button
                type="button"
                disabled={isPending}
                onClick={() =>
                  exec(() => anularOperacionPanelAction(operacion.id, motivoAnulacion))
                }
                className="h-9 rounded-xl bg-red-700 px-4 text-xs font-bold text-white hover:bg-red-800"
              >
                Anular
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Documentos Legales (E3-F) */}
      <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-xs space-y-4 dark:border-white/12 dark:bg-brand-900">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold">Documentos legales de la operación</h2>
            <p className="text-xs text-neutral-500">
              Autorización de compra, Mutuo con el asociado y Autorización de débito a la empresa.
            </p>
          </div>
          <div className="flex gap-2">
            {puedeDoc && (
              <button
                type="button"
                disabled={isPending}
                onClick={() => exec(() => generarDocumentosOperacionAction(operacion.id))}
                className="h-9 rounded-xl bg-brand-800 px-4 text-xs font-bold text-white hover:bg-brand-900"
              >
                Generar / Actualizar Documentos
              </button>
            )}
            {documentos.length > 0 && (
              <a
                href={`/api/operaciones/${operacion.id}/documentos-pdf`}
                className="inline-flex h-9 items-center rounded-xl border border-brand-300 px-4 text-xs font-bold text-brand-800 hover:bg-brand-50 dark:border-brand-700 dark:text-brand-200"
              >
                Descargar 3 en 1 PDF ↓
              </a>
            )}
          </div>
        </div>

        {documentos.length > 0 && (
          <div className="grid gap-3 sm:grid-cols-3">
            {documentos.map((d) => {
              const titulo =
                d.codigo === 'autorizacion_compra'
                  ? 'Autorización de compra'
                  : d.codigo === 'mutuo_asociado'
                    ? 'Mutuo con el asociado'
                    : d.codigo === 'debito_empresa'
                      ? 'Débito a la empresa'
                      : d.codigo;

              return (
                <div
                  key={d.id}
                  className="space-y-2 rounded-xl border border-neutral-200 bg-neutral-50 p-3 text-xs dark:border-white/10 dark:bg-brand-950"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-neutral-900 dark:text-white">{titulo}</span>
                    <a
                      href={`/api/operaciones/${operacion.id}/documentos-pdf?doc=${encodeURIComponent(d.codigo)}`}
                      className="shrink-0 rounded-lg border border-neutral-300 bg-white px-2.5 py-1 text-[11px] font-bold text-neutral-800 hover:bg-neutral-100 dark:border-white/15 dark:bg-brand-900 dark:text-neutral-200 dark:hover:bg-brand-800"
                    >
                      PDF ↓
                    </a>
                  </div>
                  <details>
                    <summary className="cursor-pointer text-[11px] font-medium text-neutral-500 hover:text-neutral-800 dark:text-neutral-400 dark:hover:text-neutral-200">
                      Ver texto completo
                    </summary>
                    <pre className="mt-2 max-h-64 overflow-auto whitespace-pre-wrap font-sans text-[11px] leading-relaxed text-neutral-700 dark:text-neutral-300">
                      {d.contenido}
                    </pre>
                  </details>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Items, Cuotas e Historial */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-neutral-200 bg-white p-5 dark:border-white/12 dark:bg-brand-900">
          <h3 className="text-sm font-bold mb-3">Detalle y Plan de Cuotas ({cuotas.length})</h3>
          {items.length > 0 && (
            <ul className="mb-4 list-disc pl-5 text-xs space-y-1">
              {items.map((it, idx) => (
                <li key={idx}>
                  {it.cantidad} x {it.descripcion} ({pesos(it.precio_unitario_centavos)})
                </li>
              ))}
            </ul>
          )}
          <div className="overflow-x-auto">
            <table className="min-w-full text-xs">
              <thead>
                <tr className="border-b text-left text-neutral-500">
                  <th className="py-2">Cuota</th>
                  <th className="py-2">Mes</th>
                  <th className="py-2 text-right">Importe</th>
                  <th className="py-2 text-right">Estado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100 dark:divide-white/10">
                {cuotas.map((c) => (
                  <tr key={c.id}>
                    <td className="py-2 font-mono">#{c.nro}</td>
                    <td className="py-2">{c.mes_liquidacion.slice(0, 7)}</td>
                    <td className="py-2 text-right font-semibold">{pesos(c.monto_centavos)}</td>
                    <td className="py-2 text-right">{c.estado}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="rounded-2xl border border-neutral-200 bg-white p-5 dark:border-white/12 dark:bg-brand-900">
          <h3 className="text-sm font-bold mb-3">Historial de Estados</h3>
          <ul className="space-y-2 text-xs">
            {historial.map((h) => (
              <li key={h.id} className="flex justify-between border-b pb-2 dark:border-white/10">
                <span>
                  {h.desde ?? 'Inicio'} → <strong>{h.hacia}</strong>
                </span>
                <span className="text-neutral-500">
                  {new Date(h.created_at).toLocaleString('es-AR')}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
