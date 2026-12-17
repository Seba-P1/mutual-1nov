import type { Metadata } from 'next';
import Link from 'next/link';

import { requireCapacidad } from '@/lib/auth/guardas';
import { crearClienteServidor } from '@/lib/supabase/server';

import {
  LiquidacionesClient,
  type LineaLiquidacionItem,
  type LiquidacionPanelItem,
} from './LiquidacionesClient';

export const metadata: Metadata = {
  title: 'Liquidaciones por Empresa — Panel',
};

export default async function LiquidacionesPage({
  searchParams,
}: {
  searchParams: Promise<{ id?: string }>;
}) {
  const usuario = await requireCapacidad('liquidaciones.ver');
  const sp = await searchParams;
  const supabase = await crearClienteServidor();

  const [liqRes, empRes] = await Promise.all([
    supabase
      .from('liquidaciones')
      .select(
        'id, empresa_id, mes, estado, total_esperado_centavos, total_depositado_centavos, enviada_en, empresas(nombre)',
      )
      .order('mes', { ascending: false })
      .limit(60),
    supabase.from('empresas').select('id, nombre').eq('activa', true).order('nombre'),
  ]);

  const liquidaciones: LiquidacionPanelItem[] = (
    (liqRes.data ?? []) as Array<{
      id: string;
      empresa_id: string;
      mes: string;
      estado: string;
      total_esperado_centavos: number;
      total_depositado_centavos: number;
      enviada_en: string | null;
      empresas: { nombre: string } | null;
    }>
  ).map((l) => ({
    id: l.id,
    empresa_id: l.empresa_id,
    empresaNombre: l.empresas?.nombre ?? 'Empresa',
    mes: l.mes,
    estado: l.estado,
    total_esperado_centavos: l.total_esperado_centavos,
    total_depositado_centavos: l.total_depositado_centavos,
    enviada_en: l.enviada_en,
  }));

  const seleccionada = liquidaciones.find((l) => l.id === sp.id) ?? liquidaciones[0] ?? null;

  let lineas: LineaLiquidacionItem[] = [];
  if (seleccionada) {
    const [linRes, cuotasRes] = await Promise.all([
      supabase
        .from('liquidacion_lineas')
        .select(
          'afiliado_id, esperado_centavos, depositado_centavos, diferencia_centavos, motivo, afiliados(apellido, nombre, dni, cuil)',
        )
        .eq('liquidacion_id', seleccionada.id),
      supabase
        .from('cuotas')
        .select(
          'afiliado_id, mes_liquidacion, monto_centavos, operaciones(tipo), cuota_social_reparto(base_centavos)',
        )
        .eq('liquidacion_id', seleccionada.id)
        .neq('estado', 'anulada'),
    ]);

    const desglose = new Map<
      string,
      { cuotaInaes: number; prestaciones: number; ordenes: number; arrastre: number }
    >();
    for (const c of (cuotasRes.data ?? []) as Array<{
      afiliado_id: string;
      mes_liquidacion: string;
      monto_centavos: number;
      operaciones: { tipo: string } | null;
      cuota_social_reparto: { base_centavos: number } | null;
    }>) {
      const entry = desglose.get(c.afiliado_id) ?? {
        cuotaInaes: 0,
        prestaciones: 0,
        ordenes: 0,
        arrastre: 0,
      };
      if (c.mes_liquidacion < seleccionada.mes) {
        entry.arrastre += c.monto_centavos;
      } else if (c.operaciones?.tipo === 'cuota_social') {
        const base = c.cuota_social_reparto?.base_centavos ?? c.monto_centavos;
        entry.cuotaInaes += base;
        entry.prestaciones += Math.max(0, c.monto_centavos - base);
      } else {
        entry.ordenes += c.monto_centavos;
      }
      desglose.set(c.afiliado_id, entry);
    }

    lineas = (
      (linRes.data ?? []) as Array<{
        afiliado_id: string;
        esperado_centavos: number;
        depositado_centavos: number;
        diferencia_centavos: number;
        motivo: string | null;
        afiliados: { apellido: string; nombre: string; dni: string; cuil: string | null } | null;
      }>
    )
      .map((l) => {
        const d = desglose.get(l.afiliado_id) ?? {
          cuotaInaes: 0,
          prestaciones: 0,
          ordenes: 0,
          arrastre: 0,
        };
        return {
          afiliado_id: l.afiliado_id,
          apellido: l.afiliados?.apellido ?? '',
          nombre: l.afiliados?.nombre ?? '',
          dni: l.afiliados?.dni ?? '',
          cuil: l.afiliados?.cuil ?? null,
          cuotaInaesCentavos: d.cuotaInaes,
          prestacionesCentavos: d.prestaciones,
          ordenesCentavos: d.ordenes,
          arrastreCentavos: d.arrastre,
          esperado_centavos: l.esperado_centavos,
          depositado_centavos: l.depositado_centavos,
          diferencia_centavos: l.diferencia_centavos,
          motivo: l.motivo,
        };
      })
      .sort((a, b) => a.apellido.localeCompare(b.apellido));
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8">
        <Link
          href="/panel"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white"
        >
          ← Volver al Panel
        </Link>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-neutral-900 sm:text-3xl dark:text-white">
          Liquidaciones por Empresa
        </h1>
        <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
          Generá planillas mensuales, descargalas para RR.HH., registrá depósitos y conciliá.
        </p>
      </div>

      <LiquidacionesClient
        liquidaciones={liquidaciones}
        empresas={(empRes.data ?? []) as Array<{ id: string; nombre: string }>}
        seleccionada={seleccionada}
        lineas={lineas}
        puedeGenerar={usuario.capacidades.includes('liquidaciones.generar')}
        puedeConciliar={usuario.capacidades.includes('liquidaciones.conciliar')}
      />
    </div>
  );
}
