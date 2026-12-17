'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';

import { parsearPesosACentavos, pesos } from '@/lib/formato';
import type {
  FacturacionComercioResumen,
  FacturacionOperacionDetalle,
} from '@/lib/rpc/facturacion';

import { obtenerDetalleFacturacionComercioAction } from './actions';

export function FacturacionClient({
  resumen,
  desde,
  hasta,
}: {
  resumen: FacturacionComercioResumen[];
  desde: string;
  hasta: string;
}) {
  const router = useRouter();
  const [fDesde, setFDesde] = useState(desde);
  const [fHasta, setFHasta] = useState(hasta);
  const [globalInformada, setGlobalInformada] = useState<Record<string, string>>({});
  const [detalleComercio, setDetalleComercio] = useState<{
    nombre: string;
    filas: FacturacionOperacionDetalle[];
  } | null>(null);
  const [errorDetalle, setErrorDetalle] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function aplicarRango(e: React.FormEvent) {
    e.preventDefault();
    router.push(`/panel/comercios/facturacion?desde=${fDesde}&hasta=${fHasta}`);
  }

  function verDetalle(comercio: FacturacionComercioResumen) {
    setErrorDetalle(null);
    startTransition(async () => {
      const res = await obtenerDetalleFacturacionComercioAction(comercio.comercio_id, desde, hasta);
      if (!res.ok || !res.datos) {
        setErrorDetalle(res.mensaje ?? 'No se pudo cargar el detalle.');
        return;
      }
      setDetalleComercio({ nombre: comercio.comercio, filas: res.datos });
    });
  }

  return (
    <div className="space-y-6">
      <form
        onSubmit={aplicarRango}
        className="flex flex-wrap items-end justify-between gap-4 rounded-2xl border border-neutral-200 bg-white p-5 shadow-xs dark:border-white/12 dark:bg-brand-900"
      >
        <div className="flex flex-wrap gap-3">
          <div>
            <label className="block text-xs font-bold">Desde</label>
            <input
              type="date"
              value={fDesde}
              onChange={(e) => setFDesde(e.target.value)}
              className="mt-1 h-10 rounded-xl border border-neutral-300 px-3 text-sm dark:border-white/15 dark:bg-brand-950"
            />
          </div>
          <div>
            <label className="block text-xs font-bold">Hasta</label>
            <input
              type="date"
              value={fHasta}
              onChange={(e) => setFHasta(e.target.value)}
              className="mt-1 h-10 rounded-xl border border-neutral-300 px-3 text-sm dark:border-white/15 dark:bg-brand-950"
            />
          </div>
          <button
            type="submit"
            className="mt-5 h-10 rounded-xl bg-brand-800 px-4 text-xs font-bold text-white hover:bg-brand-900 dark:bg-brand-600"
          >
            Consultar período
          </button>
        </div>

        <a
          href={`/api/export/facturacion?desde=${desde}&hasta=${hasta}`}
          className="inline-flex h-10 items-center rounded-xl border border-brand-300 px-4 text-xs font-bold text-brand-800 hover:bg-brand-50 dark:border-brand-700 dark:text-brand-200"
        >
          Exportar Excel (.xlsx) ↓
        </a>
      </form>

      {errorDetalle && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-900">
          {errorDetalle}
        </div>
      )}

      <div className="overflow-x-auto rounded-2xl border border-neutral-200 bg-white shadow-xs dark:border-white/12 dark:bg-brand-900">
        <table className="min-w-full divide-y divide-neutral-200 text-sm dark:divide-white/10">
          <thead className="bg-neutral-50 text-left text-xs font-bold uppercase text-neutral-500 dark:bg-brand-950/60 dark:text-neutral-400">
            <tr>
              <th className="px-4 py-3">Comercio</th>
              <th className="px-4 py-3 text-right">Entregadas</th>
              <th className="px-4 py-3 text-right">Financiado</th>
              <th className="px-4 py-3 text-right">Facturado en app</th>
              <th className="px-4 py-3 text-right">Sin factura</th>
              <th className="px-4 py-3 text-right">Dif. sistema</th>
              <th className="px-4 py-3">Factura global informada</th>
              <th className="px-4 py-3 text-right">Detalle</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100 dark:divide-white/10">
            {resumen.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-4 py-10 text-center text-neutral-500">
                  No hay entregas registradas en el período seleccionado.
                </td>
              </tr>
            ) : (
              resumen.map((r) => {
                const rawGlobal = globalInformada[r.comercio_id] ?? '';
                const centavosGlobal = rawGlobal.trim() ? parsearPesosACentavos(rawGlobal) : null;
                const diffGlobal =
                  centavosGlobal !== null ? centavosGlobal - r.financiado_centavos : null;

                return (
                  <tr key={r.comercio_id}>
                    <td className="px-4 py-3 font-bold text-neutral-900 dark:text-white">
                      {r.comercio}
                    </td>
                    <td className="px-4 py-3 text-right">{r.operaciones_entregadas}</td>
                    <td className="px-4 py-3 text-right font-semibold">
                      {pesos(r.financiado_centavos)}
                    </td>
                    <td className="px-4 py-3 text-right">{pesos(r.facturado_centavos)}</td>
                    <td className="px-4 py-3 text-right">
                      {r.sin_factura > 0 ? (
                        <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-bold text-amber-800">
                          {r.sin_factura}
                        </span>
                      ) : (
                        '0'
                      )}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-xs">
                      {pesos(r.diferencia_centavos)}
                    </td>
                    <td className="px-4 py-3">
                      <input
                        type="text"
                        inputMode="decimal"
                        placeholder="Total $"
                        value={rawGlobal}
                        onChange={(e) =>
                          setGlobalInformada((prev) => ({
                            ...prev,
                            [r.comercio_id]: e.target.value,
                          }))
                        }
                        className="h-8 w-28 rounded-lg border border-neutral-300 px-2 text-xs dark:border-white/15 dark:bg-brand-950"
                      />
                      {diffGlobal !== null && (
                        <span
                          className={`ml-2 text-xs font-bold ${
                            diffGlobal === 0 ? 'text-emerald-700' : 'text-amber-700'
                          }`}
                        >
                          Dif: {pesos(diffGlobal)}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() => verDetalle(r)}
                        className="rounded-lg border border-brand-300 px-3 py-1 text-xs font-bold text-brand-800 hover:bg-brand-50 dark:border-brand-700 dark:text-brand-200"
                      >
                        Ver por sucursal
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {detalleComercio && (
        <div className="rounded-2xl border border-brand-300 bg-white p-6 shadow-sm space-y-4 dark:border-brand-700 dark:bg-brand-900">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-neutral-900 dark:text-white">
              Detalle de facturación · {detalleComercio.nombre}
            </h2>
            <button
              type="button"
              onClick={() => setDetalleComercio(null)}
              className="text-xs font-bold text-neutral-500 hover:text-neutral-900"
            >
              Cerrar ✕
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-neutral-200 text-xs dark:divide-white/10">
              <thead className="bg-neutral-50 text-left font-bold uppercase text-neutral-500 dark:bg-brand-950">
                <tr>
                  <th className="px-3 py-2">Op #</th>
                  <th className="px-3 py-2">Sucursal</th>
                  <th className="px-3 py-2">Afiliado</th>
                  <th className="px-3 py-2 text-right">Financiado</th>
                  <th className="px-3 py-2">Factura</th>
                  <th className="px-3 py-2 text-right">Importe</th>
                  <th className="px-3 py-2 text-right">Diferencia</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100 dark:divide-white/10">
                {detalleComercio.filas.map((f) => (
                  <tr key={f.operacion_numero}>
                    <td className="px-3 py-2 font-mono font-bold">#{f.operacion_numero}</td>
                    <td className="px-3 py-2">
                      {f.sucursal} {f.direccion ? `(${f.direccion})` : ''}
                    </td>
                    <td className="px-3 py-2">{f.afiliado}</td>
                    <td className="px-3 py-2 text-right">{pesos(f.financiado_centavos)}</td>
                    <td className="px-3 py-2">
                      {f.sin_factura ? (
                        <span className="text-amber-700 font-bold">Sin factura</span>
                      ) : (
                        `${f.factura_numero ?? '-'} (${f.factura_estado ?? '-'})`
                      )}
                    </td>
                    <td className="px-3 py-2 text-right">
                      {f.factura_importe_centavos !== null
                        ? pesos(f.factura_importe_centavos)
                        : '—'}
                    </td>
                    <td className="px-3 py-2 text-right">{pesos(f.diferencia_centavos)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
