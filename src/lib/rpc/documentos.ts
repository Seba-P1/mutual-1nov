import 'server-only';

import { z } from 'zod';

import type { Resultado } from '@/types/dominio';
import { callRpc } from './base';

const generarDocumentosSchema = z.object({
  operacion_id: z.string().uuid(),
  generados: z.array(z.string()),
  faltantes: z.array(z.string()),
});

export type ResultadoGenerarDocumentos = z.infer<typeof generarDocumentosSchema>;

export async function rpcGenerarDocumentos(params: {
  p_operacion: string;
}): Promise<Resultado<ResultadoGenerarDocumentos>> {
  return callRpc('rpc_generar_documentos', params, generarDocumentosSchema);
}
