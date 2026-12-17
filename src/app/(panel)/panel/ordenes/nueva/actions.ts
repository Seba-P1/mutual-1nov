'use server';

import { revalidatePath } from 'next/cache';

import { requireCapacidad } from '@/lib/auth/guardas';
import { parsearPesosACentavos } from '@/lib/formato';
import { rpcPlanesDisponibles, rpcSimular, rpcSolicitarEnOficina } from '@/lib/rpc/operaciones';
import { rpcCrearOrdenConsumo } from '@/lib/rpc/ordenes';

export async function crearOrdenConsumoAction(formData: FormData): Promise<{
  ok: boolean;
  mensaje: string;
  operacionId?: string;
  planes?: Array<{ plan_id: string; codigo: string; nombre: string }>;
}> {
  await requireCapacidad('operaciones.crear');
  const afiliadoId = String(formData.get('afiliadoId') ?? '').trim();
  const sucursalId = String(formData.get('sucursalId') ?? '').trim();
  const montoCentavos = parsearPesosACentavos(String(formData.get('monto') ?? '0'));

  if (!afiliadoId || !sucursalId || montoCentavos <= 0) {
    return { ok: false, mensaje: 'Seleccioná afiliado, sucursal y monto mayor a $0.' };
  }

  const crearRes = await rpcCrearOrdenConsumo({
    p_afiliado: afiliadoId,
    p_sucursal: sucursalId,
    p_monto_centavos: montoCentavos,
  });

  if (!crearRes.ok) return { ok: false, mensaje: crearRes.mensaje };

  const planesRes = await rpcPlanesDisponibles({ p_operacion: crearRes.dato });
  const planesRaw = planesRes.ok && Array.isArray(planesRes.dato) ? planesRes.dato : [];
  const planes = planesRaw.map((p: Record<string, unknown>) => ({
    plan_id: String(p.plan_id ?? ''),
    codigo: String(p.codigo ?? p.plan_codigo ?? ''),
    nombre: String(p.nombre ?? p.codigo ?? 'Plan'),
  }));

  return {
    ok: true,
    mensaje: 'Orden de compra creada en borrador. Elegí plan y cuotas para enviarla a aprobación.',
    operacionId: crearRes.dato,
    planes,
  };
}

export async function simularOrdenConsumoAction(
  operacionId: string,
  planId: string,
  cuotas: number,
) {
  await requireCapacidad('operaciones.crear');
  return rpcSimular({ p_operacion: operacionId, p_plan: planId, p_cuotas: cuotas, p_anticipo: 0 });
}

export async function solicitarOrdenConsumoAction(
  operacionId: string,
  planId: string,
  cuotas: number,
): Promise<{ ok: boolean; mensaje: string }> {
  await requireCapacidad('operaciones.crear');
  const res = await rpcSolicitarEnOficina({
    p_operacion: operacionId,
    p_plan: planId,
    p_cuotas: cuotas,
    p_anticipo: 0,
  });
  if (!res.ok) return { ok: false, mensaje: res.mensaje };
  revalidatePath('/panel/aprobaciones');
  revalidatePath('/panel/operaciones');
  return { ok: true, mensaje: 'Orden enviada a aprobación.' };
}
