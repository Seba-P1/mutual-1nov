'use server';

import { randomUUID } from 'node:crypto';
import { revalidatePath } from 'next/cache';

import { requireCapacidad } from '@/lib/auth/guardas';
import { BUCKETS } from '@/lib/config';
import { parsearPesosACentavos } from '@/lib/formato';
import {
  rpcCrearOperacionMutual,
  rpcPlanesDisponibles,
  rpcSimular,
  rpcSolicitarEnOficina,
} from '@/lib/rpc/operaciones';
import { crearClienteAdmin } from '@/lib/supabase/admin';

export async function crearPresupuestoOficinaAction(formData: FormData): Promise<{
  ok: boolean;
  mensaje: string;
  operacionId?: string;
  planes?: Array<{
    plan_id: string;
    codigo: string;
    nombre: string;
    cuotas_min: number;
    cuotas_max: number;
  }>;
}> {
  await requireCapacidad('operaciones.crear');

  const afiliadoId = String(formData.get('afiliadoId') ?? '').trim();
  const sucursalId = String(formData.get('sucursalId') ?? '').trim();
  const descripcion = String(formData.get('descripcion') ?? '').trim();
  const cantidad = Number.parseInt(String(formData.get('cantidad') ?? '1'), 10) || 1;
  const precioCentavos = parsearPesosACentavos(String(formData.get('precio') ?? '0'));
  const archivo = formData.get('archivo');

  if (!afiliadoId || !sucursalId || !descripcion || precioCentavos <= 0) {
    return {
      ok: false,
      mensaje: 'Completá afiliado, sucursal, descripción y precio mayor a $0.',
    };
  }

  let presupuestoPath: string | null = null;
  if (archivo instanceof File && archivo.size > 0) {
    const ext = archivo.name.split('.').pop()?.toLowerCase() || 'pdf';
    presupuestoPath = `oficina/${afiliadoId}/${randomUUID()}.${ext}`;
    const admin = crearClienteAdmin();
    const { error } = await admin.storage
      .from(BUCKETS.presupuestos)
      .upload(presupuestoPath, Buffer.from(await archivo.arrayBuffer()), {
        contentType: archivo.type || 'application/octet-stream',
        upsert: false,
      });
    if (error) {
      return { ok: false, mensaje: `Error subiendo presupuesto: ${error.message}` };
    }
  }

  const crearRes = await rpcCrearOperacionMutual({
    p_afiliado: afiliadoId,
    p_sucursal: sucursalId,
    p_items: [
      {
        descripcion,
        cantidad: Math.max(1, cantidad),
        precio_unitario_centavos: precioCentavos,
      },
    ],
    p_presupuesto_path: presupuestoPath,
  });

  if (!crearRes.ok) return { ok: false, mensaje: crearRes.mensaje };

  const planesRes = await rpcPlanesDisponibles({ p_operacion: crearRes.dato });
  const planesRaw = planesRes.ok && Array.isArray(planesRes.dato) ? planesRes.dato : [];
  const planes = planesRaw.map((p: Record<string, unknown>) => ({
    plan_id: String(p.plan_id ?? ''),
    codigo: String(p.codigo ?? p.plan_codigo ?? ''),
    nombre: String(p.nombre ?? p.codigo ?? 'Plan'),
    cuotas_min: Number(p.cuotas_min ?? 1),
    cuotas_max: Number(p.cuotas_max ?? 12),
  }));

  return {
    ok: true,
    mensaje: 'Presupuesto guardado en borrador. Elegí el plan y enviá a aprobación.',
    operacionId: crearRes.dato,
    planes,
  };
}

export async function simularPresupuestoOficinaAction(
  operacionId: string,
  planId: string,
  cuotas: number,
  anticipoPesos: string,
) {
  await requireCapacidad('operaciones.crear');
  return rpcSimular({
    p_operacion: operacionId,
    p_plan: planId,
    p_cuotas: cuotas,
    p_anticipo: Math.max(0, parsearPesosACentavos(anticipoPesos)),
  });
}

export async function solicitarPresupuestoOficinaAction(
  operacionId: string,
  planId: string,
  cuotas: number,
  anticipoPesos: string,
): Promise<{ ok: boolean; mensaje: string }> {
  await requireCapacidad('operaciones.crear');
  const res = await rpcSolicitarEnOficina({
    p_operacion: operacionId,
    p_plan: planId,
    p_cuotas: cuotas,
    p_anticipo: Math.max(0, parsearPesosACentavos(anticipoPesos)),
  });
  if (!res.ok) return { ok: false, mensaje: res.mensaje };
  revalidatePath('/panel/aprobaciones');
  revalidatePath('/panel/operaciones');
  return { ok: true, mensaje: 'Solicitud enviada a aprobación correctamente.' };
}
