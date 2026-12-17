'use server';

import { revalidatePath } from 'next/cache';

import { requireCapacidad } from '@/lib/auth/guardas';
import { rpcGenerarCuotasSociales } from '@/lib/rpc/cuotaSocial';

export async function generarCuotasSocialesMesAction(formData: FormData): Promise<{
  ok: boolean;
  mensaje: string;
}> {
  await requireCapacidad('cuota_social.gestionar');
  const empresaId = String(formData.get('empresaId') ?? '').trim();
  const mesRaw = String(formData.get('mes') ?? '').trim();
  const pMes = /^\d{4}-\d{2}$/.test(mesRaw) ? `${mesRaw}-01` : mesRaw;

  if (!empresaId || !/^\d{4}-\d{2}-\d{2}$/.test(pMes)) {
    return { ok: false, mensaje: 'Seleccioná empresa y mes válidos.' };
  }

  const res = await rpcGenerarCuotasSociales({ p_empresa: empresaId, p_mes: pMes });
  if (!res.ok) return { ok: false, mensaje: res.mensaje };

  revalidatePath('/panel/cuota-social');
  revalidatePath('/panel/liquidaciones');
  return {
    ok: true,
    mensaje: `Se generaron o actualizaron ${res.dato} cuota(s) social(es) para el mes seleccionado.`,
  };
}
