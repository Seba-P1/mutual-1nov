import 'server-only';

import { z } from 'zod';

import type { Resultado } from '@/types/dominio';
import { callRpc } from './base';

export interface FilaCompromisoInput {
  referencia: string;
  dni: string;
  descripcion: string;
  monto_cuota_centavos: number;
  cuotas_restantes: number;
  mes_proxima_cuota: string;
}

const errorCompromisoSchema = z.object({
  fila: z.number(),
  referencia: z.string().nullable().optional(),
  motivo: z.string(),
});

const resultadoCompromisosSchema = z.object({
  total: z.number(),
  ya_importadas: z.number(),
  errores: z.array(errorCompromisoSchema),
  validas: z.number(),
  aplicadas: z.number(),
});

export type ResultadoCompromisos = z.infer<typeof resultadoCompromisosSchema>;

export async function rpcImportarCompromisosPrevios(params: {
  p_filas: FilaCompromisoInput[];
  p_confirmar: boolean;
}): Promise<Resultado<ResultadoCompromisos>> {
  return callRpc('rpc_importar_compromisos_previos', params, resultadoCompromisosSchema);
}
