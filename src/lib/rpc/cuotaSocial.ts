import 'server-only';

import { z } from 'zod';

import type { Resultado } from '@/types/dominio';
import { callRpc } from './base';

const enteroSchema = z.number().int().nonnegative();

const distribucionMesSchema = z.object({
  mes: z.string(),
  cuotas: z.number(),
  devengado_centavos: z.number(),
  inaes_devengado_centavos: z.number(),
  mutual_devengado_centavos: z.number(),
  cobrado_centavos: z.number(),
  inaes_cobrado_centavos: z.number(),
  mutual_cobrado_centavos: z.number(),
});

export type DistribucionCuotaSocialMes = z.infer<typeof distribucionMesSchema>;

const distribucionListaSchema = z.array(distribucionMesSchema);

export async function rpcGenerarCuotasSociales(params: {
  p_empresa: string;
  p_mes: string;
}): Promise<Resultado<number>> {
  return callRpc('rpc_generar_cuotas_sociales', params, enteroSchema);
}

export async function rpcDistribucionCuotaSocial(params: {
  p_desde: string;
  p_hasta: string;
}): Promise<Resultado<DistribucionCuotaSocialMes[]>> {
  return callRpc('rpc_distribucion_cuota_social', params, distribucionListaSchema);
}
