import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import { requireUsuario } from '@/lib/auth/guardas';
import { BUCKETS } from '@/lib/config';
import { pesos } from '@/lib/formato';
import { rpcEmpresaConvenios, rpcEmpresaLiquidacionDetalle } from '@/lib/rpc/empresas';
import { firmarObjetoPrivado } from '@/lib/storage/firmas';

export const metadata: Metadata = {
  title: 'Detalle de Planilla — Portal de Empresas',
};

export default async function EmpresaLiquidacionDetallePage({
  params,
}: {
  params: Promise<{ liquidacionId: string }>;
}) {
  await requireUsuario();
  const { liquidacionId } = await params;

  const [detalleRes, conveniosRes] = await Promise.all([
    rpcEmpresaLiquidacionDetalle({ p_liquidacion: liquidacionId }),
    rpcEmpresaConvenios({ p_liquidacion: liquidacionId }),
  ]);

  if (!detalleRes.ok) {
    notFound();
  }

  const detalle = detalleRes.dato;
  const conveniosRaw = conveniosRes.ok ? conveniosRes.dato : [];
  const convenios = await Promise.all(
    conveniosRaw.map(async (c) => ({
      ...c,
      urlFirmada: await firmarObjetoPrivado(BUCKETS.autorizaciones, c.documento_path, 60),
    })),
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link
            href="/empresa"
            className="text-xs font-semibold text-neutral-500 hover:text-brand-700 dark:text-neutral-400"
          >
            ← Volver a Mis planillas
          </Link>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-neutral-900 dark:text-white">
            Planilla período {detalle.mes.slice(0, 7)}
          </h1>
          <p className="text-sm text-neutral-600 font-tabular dark:text-neutral-400">
            Estado: {detalle.estado} · Total esperado: {pesos(detalle.total_esperado_centavos)}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <a
            href={`/api/empresa/liquidaciones/${liquidacionId}/export?formato=xlsx`}
            className="inline-flex h-12 items-center justify-center rounded-xl bg-emerald-600 px-5 text-xs font-bold text-white hover:bg-emerald-700"
          >
            Descargar Excel
          </a>
          <a
            href={`/api/empresa/liquidaciones/${liquidacionId}/export?formato=pdf`}
            className="inline-flex h-12 items-center justify-center rounded-xl bg-brand-700 px-5 text-xs font-bold text-white hover:bg-brand-800"
          >
            Descargar PDF
          </a>
        </div>
      </div>

      {/* Tabla por afiliado: Cuota (INAES), Prestaciones, Órdenes de compra, Arrastre y Total */}
      <div className="overflow-x-auto rounded-2xl border border-neutral-200 bg-white dark:border-white/12 dark:bg-brand-900">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-neutral-200 bg-neutral-50 text-[11px] font-bold uppercase tracking-wider text-neutral-600 dark:border-white/10 dark:bg-brand-950 dark:text-neutral-300">
            <tr>
              <th className="px-4 py-3">N.º</th>
              <th className="px-4 py-3">Apellido y Nombre</th>
              <th className="px-4 py-3">DNI / CUIL</th>
              <th className="px-4 py-3 text-right">Cuota</th>
              <th className="px-4 py-3 text-right">Prestaciones</th>
              <th className="px-4 py-3 text-right">Órdenes compra</th>
              <th className="px-4 py-3 text-right">Arrastre</th>
              <th className="px-4 py-3 text-right">Total</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100 dark:divide-white/10">
            {detalle.lineas.map((l) => (
              <tr key={l.dni}>
                <td className="px-4 py-3 font-tabular text-neutral-600 dark:text-neutral-300">
                  {l.nro_afiliado ?? '-'}
                </td>
                <td className="px-4 py-3 font-semibold text-neutral-900 dark:text-white">
                  {l.apellido}, {l.nombre}
                  <div className="mt-0.5 text-[11px] font-normal text-neutral-500 dark:text-neutral-400">
                    {l.detalle
                      .map((d) =>
                        d.cuota && d.de ? `${d.concepto} (${d.cuota} de ${d.de})` : d.concepto,
                      )
                      .join(' · ')}
                  </div>
                </td>
                <td className="px-4 py-3 font-tabular text-neutral-600 dark:text-neutral-300">
                  {l.dni}
                  {l.cuil ? ` / ${l.cuil}` : ''}
                </td>
                <td className="px-4 py-3 text-right font-tabular">
                  {pesos(l.cuota_social_cuota_centavos)}
                </td>
                <td className="px-4 py-3 text-right font-tabular">
                  {pesos(l.cuota_social_prestaciones_centavos)}
                </td>
                <td className="px-4 py-3 text-right font-tabular">
                  {pesos(l.ordenes_compra_centavos)}
                </td>
                <td className="px-4 py-3 text-right font-tabular">{pesos(l.arrastre_centavos)}</td>
                <td className="px-4 py-3 text-right font-bold text-neutral-900 font-tabular dark:text-white">
                  {pesos(l.total_centavos)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Convenios firmados de respaldo (URL firmada de 60 segundos) */}
      <section className="rounded-2xl border border-neutral-200 bg-white p-6 space-y-4 dark:border-white/12 dark:bg-brand-900">
        <div>
          <h2 className="text-lg font-bold text-neutral-900 dark:text-white">
            Convenios de respaldo ({convenios.length})
          </h2>
          <p className="text-xs text-neutral-600 dark:text-neutral-400">
            Autorizaciones de descuento firmadas por cada empleado (enlace temporal de 60 segundos).
          </p>
        </div>

        {convenios.length === 0 ? (
          <p className="text-xs text-neutral-500 dark:text-neutral-400">
            No hay convenios con archivo digital adjunto para esta liquidación.
          </p>
        ) : (
          <div className="divide-y divide-neutral-100 dark:divide-white/10">
            {convenios.map((conv) => (
              <div
                key={conv.operacion_numero}
                className="flex flex-col justify-between gap-2 py-3 sm:flex-row sm:items-center text-xs"
              >
                <div>
                  <span className="font-bold text-brand-700 font-tabular dark:text-accent-400">
                    Op. #{conv.operacion_numero}
                  </span>{' '}
                  · <span className="font-semibold">{conv.afiliado}</span> (DNI {conv.afiliado_dni})
                </div>
                {conv.urlFirmada ? (
                  <a
                    href={conv.urlFirmada}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-10 items-center rounded-xl border border-brand-300 px-3.5 font-semibold text-brand-700 hover:bg-brand-50 dark:border-brand-700 dark:text-accent-400"
                  >
                    Abrir convenio (60s)
                  </a>
                ) : (
                  <span className="text-neutral-400">Archivo no disponible</span>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
