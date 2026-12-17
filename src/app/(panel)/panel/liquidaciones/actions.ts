'use server';

import { randomUUID } from 'node:crypto';
import { revalidatePath } from 'next/cache';

import { requireCapacidad } from '@/lib/auth/guardas';
import { BUCKETS } from '@/lib/config';
import { parsearPesosACentavos } from '@/lib/formato';
import {
  rpcConciliarLiquidacion,
  rpcEnviarLiquidacion,
  rpcGenerarLiquidacion,
  rpcRegistrarDeposito,
} from '@/lib/rpc/liquidaciones';
import { crearClienteAdmin } from '@/lib/supabase/admin';

export async function generarLiquidacionAction(formData: FormData): Promise<{
  ok: boolean;
  mensaje: string;
  liquidacionId?: string;
}> {
  await requireCapacidad('liquidaciones.generar');
  const empresaId = String(formData.get('empresaId') ?? '').trim();
  const mesRaw = String(formData.get('mes') ?? '').trim();
  const pMes = /^\d{4}-\d{2}$/.test(mesRaw) ? `${mesRaw}-01` : mesRaw;

  if (!empresaId || !/^\d{4}-\d{2}-\d{2}$/.test(pMes)) {
    return { ok: false, mensaje: 'Seleccioná empresa y mes válidos.' };
  }

  const res = await rpcGenerarLiquidacion({ p_empresa: empresaId, p_mes: pMes });
  if (!res.ok) return { ok: false, mensaje: res.mensaje };

  revalidatePath('/panel/liquidaciones');
  return {
    ok: true,
    mensaje: 'Planilla generada en borrador.',
    liquidacionId: res.dato,
  };
}

export async function enviarLiquidacionAction(liquidacionId: string): Promise<{
  ok: boolean;
  mensaje: string;
}> {
  await requireCapacidad('liquidaciones.generar');
  const res = await rpcEnviarLiquidacion({ p_liquidacion: liquidacionId });
  if (!res.ok) return { ok: false, mensaje: res.mensaje };

  revalidatePath('/panel/liquidaciones');
  revalidatePath('/empresa');
  return { ok: true, mensaje: 'Liquidación marcada como enviada y visible para la empresa.' };
}

export async function registrarDepositoAction(formData: FormData): Promise<{
  ok: boolean;
  mensaje: string;
}> {
  await requireCapacidad('liquidaciones.conciliar');
  const liquidacionId = String(formData.get('liquidacionId') ?? '').trim();
  const fecha = String(formData.get('fecha') ?? '').trim();
  const montoCentavos = parsearPesosACentavos(String(formData.get('monto') ?? '0'));
  const archivo = formData.get('archivo');

  if (!liquidacionId || !/^\d{4}-\d{2}-\d{2}$/.test(fecha) || montoCentavos <= 0) {
    return { ok: false, mensaje: 'Ingresá fecha válida y monto mayor a $0.' };
  }

  let comprobantePath: string | null = null;
  if (archivo instanceof File && archivo.size > 0) {
    const ext = archivo.name.split('.').pop()?.toLowerCase() || 'pdf';
    comprobantePath = `${liquidacionId}/${randomUUID()}.${ext}`;
    const admin = crearClienteAdmin();
    const { error } = await admin.storage
      .from(BUCKETS.comprobantes)
      .upload(comprobantePath, Buffer.from(await archivo.arrayBuffer()), {
        contentType: archivo.type || 'application/octet-stream',
        upsert: false,
      });
    if (error) return { ok: false, mensaje: `Error subiendo comprobante: ${error.message}` };
  }

  const res = await rpcRegistrarDeposito({
    p_liquidacion: liquidacionId,
    p_fecha: fecha,
    p_monto_centavos: montoCentavos,
    p_comprobante_path: comprobantePath,
  });

  if (!res.ok) return { ok: false, mensaje: res.mensaje };
  revalidatePath('/panel/liquidaciones');
  return { ok: true, mensaje: 'Depósito registrado correctamente.' };
}

export async function conciliarLiquidacionAction(
  liquidacionId: string,
  lineas: Array<{ afiliado_id: string; depositado_centavos: number; motivo: string }>,
): Promise<{ ok: boolean; mensaje: string }> {
  await requireCapacidad('liquidaciones.conciliar');
  const res = await rpcConciliarLiquidacion({
    p_liquidacion: liquidacionId,
    p_lineas: lineas,
  });
  if (!res.ok) return { ok: false, mensaje: res.mensaje };
  revalidatePath('/panel/liquidaciones');
  return { ok: true, mensaje: 'Liquidación conciliada correctamente.' };
}
