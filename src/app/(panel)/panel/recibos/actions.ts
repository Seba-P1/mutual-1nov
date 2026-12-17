'use server';

import { revalidatePath } from 'next/cache';

import { requireCapacidad } from '@/lib/auth/guardas';
import { parsearPesosACentavos } from '@/lib/formato';
import { rpcRechazarRecibo, rpcVerificarRecibo } from '@/lib/rpc/liquidaciones';

export async function verificarReciboPanelAction(formData: FormData): Promise<{
  ok: boolean;
  mensaje: string;
}> {
  await requireCapacidad('recibos.verificar');
  const reciboId = String(formData.get('reciboId') ?? '').trim();
  const sueldoPesos = String(formData.get('sueldoNeto') ?? '0').trim();
  const otrosPesos = String(formData.get('otrosDescuentos') ?? '0').trim();

  const sueldoCentavos = parsearPesosACentavos(sueldoPesos);
  const otrosCentavos = parsearPesosACentavos(otrosPesos);

  if (!reciboId || sueldoCentavos <= 0) {
    return { ok: false, mensaje: 'Ingresá un sueldo neto válido mayor a $0.' };
  }

  const res = await rpcVerificarRecibo({
    p_recibo: reciboId,
    p_sueldo_neto_centavos: sueldoCentavos,
    p_otros_descuentos_centavos: Math.max(0, otrosCentavos),
  });

  if (!res.ok) return { ok: false, mensaje: res.mensaje };
  revalidatePath('/panel/recibos');
  return { ok: true, mensaje: 'Recibo verificado y capacidad mensual actualizada.' };
}

export async function rechazarReciboPanelAction(
  reciboId: string,
  motivo: string,
): Promise<{ ok: boolean; mensaje: string }> {
  await requireCapacidad('recibos.verificar');
  if (!reciboId || !motivo.trim()) {
    return { ok: false, mensaje: 'Indicá el motivo de rechazo para notificar al afiliado.' };
  }

  const res = await rpcRechazarRecibo({
    p_recibo: reciboId,
    p_motivo: motivo.trim(),
  });

  if (!res.ok) return { ok: false, mensaje: res.mensaje };
  revalidatePath('/panel/recibos');
  return { ok: true, mensaje: 'Recibo rechazado.' };
}
