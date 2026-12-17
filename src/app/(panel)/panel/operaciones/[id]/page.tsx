import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import { requireCapacidad } from '@/lib/auth/guardas';
import { BUCKETS } from '@/lib/config';
import { firmarObjetoPrivado } from '@/lib/storage/firmas';
import { crearClienteServidor } from '@/lib/supabase/server';

import { OperacionDetalleClient } from './OperacionDetalleClient';

export const metadata: Metadata = {
  title: 'Ficha de Operación — Panel',
};

export default async function OperacionDetallePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const usuario = await requireCapacidad('operaciones.ver_todas');
  const { id } = await params;
  const supabase = await crearClienteServidor();

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: opRaw } = await (supabase.from('operaciones') as any)
    .select(
      '*, afiliados(nombre, apellido, dni, empresas(nombre)), comercios(nombre_fantasia), sucursales(nombre), operacion_items(descripcion, cantidad, precio_unitario_centavos), cuotas(id, nro, mes_liquidacion, monto_centavos, estado), operacion_historial(id, desde, hacia, created_at), operacion_documentos(id, codigo, contenido, estado, created_at), autorizaciones_descuento(documento_path, estado), facturas_comercio(archivo_path)',
    )
    .eq('id', id)
    .maybeSingle();

  if (!opRaw) notFound();

  const op = opRaw as {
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
    presupuesto_path: string | null;
    created_at: string;
    afiliados: {
      nombre: string;
      apellido: string;
      dni: string;
      empresas: { nombre: string } | null;
    } | null;
    comercios: { nombre_fantasia: string } | null;
    sucursales: { nombre: string } | null;
    operacion_items: Array<{
      descripcion: string;
      cantidad: number;
      precio_unitario_centavos: number;
    }>;
    cuotas: Array<{
      id: string;
      nro: number;
      mes_liquidacion: string;
      monto_centavos: number;
      estado: string;
    }>;
    operacion_historial: Array<{
      id: number;
      desde: string | null;
      hacia: string;
      created_at: string;
    }>;
    operacion_documentos: Array<{
      id: string;
      codigo: string;
      contenido: string;
      estado: string;
      created_at: string;
    }>;
    autorizaciones_descuento: Array<{ documento_path: string | null; estado: string }>;
    facturas_comercio: Array<{ archivo_path: string | null }>;
  };

  const autPath =
    op.autorizaciones_descuento?.find((a) => a.documento_path)?.documento_path ?? null;
  const facPath = op.facturas_comercio?.find((f) => f.archivo_path)?.archivo_path ?? null;

  const [presupuestoUrl, facturaUrl, autorizacionUrl] = await Promise.all([
    firmarObjetoPrivado(BUCKETS.presupuestos, op.presupuesto_path, 60),
    firmarObjetoPrivado(BUCKETS.facturas, facPath, 60),
    firmarObjetoPrivado(BUCKETS.autorizaciones, autPath, 60),
  ]);

  const docsActivos = (op.operacion_documentos ?? []).filter((d) => d.estado === 'generado');
  const cuotasOrdenadas = [...(op.cuotas ?? [])].sort((a, b) => a.nro - b.nro);
  const historialOrdenado = [...(op.operacion_historial ?? [])].sort((a, b) => a.id - b.id);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6">
        <Link
          href="/panel/operaciones"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white"
        >
          ← Volver a Operaciones
        </Link>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-neutral-900 sm:text-3xl dark:text-white">
          Operación #{op.numero}
        </h1>
      </div>

      <OperacionDetalleClient
        operacion={{
          id: op.id,
          numero: op.numero,
          estado: op.estado,
          tipo: op.tipo,
          origen: op.origen,
          precio_lista_centavos: op.precio_lista_centavos,
          monto_financiado_centavos: op.monto_financiado_centavos,
          total_a_pagar_centavos: op.total_a_pagar_centavos,
          cuotas_n: op.cuotas_n,
          cuota_estandar_centavos: op.cuota_estandar_centavos,
          monto_utilizado_centavos: op.monto_utilizado_centavos,
          created_at: op.created_at,
        }}
        afiliado={{
          nombre: op.afiliados?.nombre ?? '',
          apellido: op.afiliados?.apellido ?? '',
          dni: op.afiliados?.dni ?? '—',
          empresaNombre: op.afiliados?.empresas?.nombre ?? null,
        }}
        comercio={{
          nombre: op.comercios?.nombre_fantasia ?? 'Comercio',
          sucursal: op.sucursales?.nombre ?? 'Sucursal',
        }}
        items={op.operacion_items ?? []}
        cuotas={cuotasOrdenadas}
        historial={historialOrdenado}
        documentos={docsActivos}
        presupuestoUrl={presupuestoUrl}
        facturaUrl={facturaUrl}
        autorizacionUrl={autorizacionUrl}
        capacidades={usuario.capacidades}
      />
    </div>
  );
}
