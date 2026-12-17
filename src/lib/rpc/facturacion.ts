import 'server-only';

import { z } from 'zod';

import type { Resultado } from '@/types/dominio';
import { callRpc } from './base';

const resumenFacturacionComercioSchema = z.object({
  comercio_id: z.string().uuid(),
  comercio: z.string(),
  operaciones_entregadas: z.number(),
  financiado_centavos: z.number(),
  facturas: z.number(),
  facturado_centavos: z.number(),
  sin_factura: z.number(),
  conformes: z.number(),
  con_diferencia: z.number(),
  diferencia_centavos: z.number(),
});

const detalleFacturacionComercioSchema = z.object({
  operacion_numero: z.number(),
  entregada_en: z.string(),
  sucursal: z.string(),
  direccion: z.string().nullable(),
  afiliado: z.string(),
  financiado_centavos: z.number(),
  factura_numero: z.string().nullable(),
  factura_fecha: z.string().nullable(),
  factura_importe_centavos: z.number().nullable(),
  factura_estado: z.string().nullable(),
  diferencia_centavos: z.number(),
  sin_factura: z.boolean(),
});

export type FacturacionComercioResumen = z.infer<typeof resumenFacturacionComercioSchema>;
export type FacturacionOperacionDetalle = z.infer<typeof detalleFacturacionComercioSchema>;

export async function rpcFacturacionComercios(params: {
  p_desde: string;
  p_hasta: string;
}): Promise<Resultado<FacturacionComercioResumen[]>> {
  return callRpc('rpc_facturacion_comercios', params, z.array(resumenFacturacionComercioSchema));
}

export async function rpcFacturacionDetalle(params: {
  p_comercio: string;
  p_desde: string;
  p_hasta: string;
}): Promise<Resultado<FacturacionOperacionDetalle[]>> {
  return callRpc('rpc_facturacion_detalle', params, z.array(detalleFacturacionComercioSchema));
}
