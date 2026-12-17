'use server';

import { requireCapacidad } from '@/lib/auth/guardas';
import { rpcFacturacionDetalle, type FacturacionOperacionDetalle } from '@/lib/rpc/facturacion';

export async function obtenerDetalleFacturacionComercioAction(
  comercioId: string,
  desde: string,
  hasta: string,
): Promise<{ ok: boolean; mensaje?: string; datos?: FacturacionOperacionDetalle[] }> {
  await requireCapacidad('facturacion.ver');
  const res = await rpcFacturacionDetalle({
    p_comercio: comercioId,
    p_desde: desde,
    p_hasta: hasta,
  });
  if (!res.ok) return { ok: false, mensaje: res.mensaje };
  return { ok: true, datos: res.dato };
}
