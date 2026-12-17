import 'server-only';

import { z } from 'zod';

import type { Resultado } from '@/types/dominio';
import { callRpc } from './base';

const uuidSchema = z.string().uuid();

const liquidacionEmpresaSchema = z.object({
  liquidacion_id: z.string().uuid(),
  empresa_id: z.string().uuid(),
  empresa: z.string(),
  mes: z.string(),
  estado: z.string(),
  total_esperado_centavos: z.number(),
  enviada_en: z.string().nullable(),
});

const detalleConceptoSchema = z.object({
  concepto: z.string(),
  cuota: z.number().nullable(),
  de: z.number().nullable(),
  mes: z.string(),
  monto_centavos: z.number(),
});

const lineaEmpresaDetalleSchema = z.object({
  apellido: z.string(),
  nombre: z.string(),
  dni: z.string(),
  cuil: z.string().nullable(),
  nro_afiliado: z.string().nullable(),
  cuota_social_centavos: z.number(),
  cuota_social_cuota_centavos: z.number(),
  cuota_social_prestaciones_centavos: z.number(),
  ordenes_compra_centavos: z.number(),
  arrastre_centavos: z.number(),
  total_centavos: z.number(),
  detalle: z.array(detalleConceptoSchema),
});

const liquidacionDetalleEmpresaSchema = z.object({
  liquidacion_id: z.string().uuid(),
  mes: z.string(),
  estado: z.string(),
  total_esperado_centavos: z.number(),
  lineas: z.array(lineaEmpresaDetalleSchema),
});

const convenioEmpresaSchema = z.object({
  operacion_numero: z.number(),
  afiliado_dni: z.string(),
  afiliado: z.string(),
  documento_path: z.string(),
});

const empresaResueltaSchema = z.object({
  nombre: z.string(),
  empresa_id: z.string().uuid().nullable(),
  empresa: z.string().nullable(),
});

export type LiquidacionEmpresaResumen = z.infer<typeof liquidacionEmpresaSchema>;
export type LiquidacionEmpresaDetalle = z.infer<typeof liquidacionDetalleEmpresaSchema>;
export type ConvenioEmpresa = z.infer<typeof convenioEmpresaSchema>;
export type EmpresaResuelta = z.infer<typeof empresaResueltaSchema>;

export async function rpcEmpresaLiquidaciones(): Promise<Resultado<LiquidacionEmpresaResumen[]>> {
  return callRpc('rpc_empresa_liquidaciones', {}, z.array(liquidacionEmpresaSchema));
}

export async function rpcEmpresaLiquidacionDetalle(params: {
  p_liquidacion: string;
}): Promise<Resultado<LiquidacionEmpresaDetalle>> {
  return callRpc('rpc_empresa_liquidacion_detalle', params, liquidacionDetalleEmpresaSchema);
}

export async function rpcEmpresaConvenios(params: {
  p_liquidacion: string;
}): Promise<Resultado<ConvenioEmpresa[]>> {
  return callRpc('rpc_empresa_convenios', params, z.array(convenioEmpresaSchema));
}

export async function rpcResolverEmpresas(params: {
  p_nombres: string[];
}): Promise<Resultado<EmpresaResuelta[]>> {
  return callRpc('rpc_resolver_empresas', params, z.array(empresaResueltaSchema));
}

export async function rpcAgregarAliasEmpresa(params: {
  p_empresa: string;
  p_alias: string;
}): Promise<Resultado<string>> {
  return callRpc('rpc_agregar_alias_empresa', params, uuidSchema);
}
