import 'server-only';

import { z } from 'zod';

import type { Resultado, ResultadoControl, ResultadoSimulacion } from '@/types/dominio';
import { callRpc, callRpcVoid, jsonSchema } from './base';

// ---------------------------------------------------------------------------
// Schemas
// ---------------------------------------------------------------------------

const uuidSchema = z.string().uuid();

const identificacionSchema = z.object({
  encontrado: z.boolean().optional(),
  afiliado_id: z.string().uuid().optional(),
  id: z.string().uuid().optional(),
  nombre: z.string().optional(),
  apellido: z.string().optional(),
  foto_path: z.string().nullable().optional(),
  estado: z.string(),
  empresa: z.string().nullable().optional(),
  descuento_contado_bps: z.number().optional(),
  descuento_contado_detalle: z.string().nullable().optional(),
});

const simulacionSchema: z.ZodType<ResultadoSimulacion> = z.object({
  metodo: z.string(),
  tasa_bps: z.number(),
  cuotas_n: z.number(),
  precio_lista_centavos: z.number(),
  anticipo_centavos: z.number(),
  monto_financiado_centavos: z.number(),
  cargos_centavos: z.number(),
  total_a_pagar_centavos: z.number(),
  cuota_estandar_centavos: z.number(),
  cuotas_centavos: z.array(z.number()),
  cft_tea: z.number(),
});

const contraofertaRespuestaSchema = z.object({
  ok: z.boolean().optional(),
  motivo: z.string().optional(),
  autorizacion_id: z.string().uuid().optional(),
  estado: z.string().optional(),
});

const identidadSchema = z.object({
  nombre: z.string(),
  apellido: z.string(),
  foto_path: z.string().nullable(),
  estado: z.string(),
});

const entregaSchema = z.object({
  ok: z.boolean().optional(),
  motivo: z.string().optional(),
  factura_estado: z.string().optional(),
  diferencia_centavos: z.number().optional(),
  pago_id: z.string().uuid().nullable().optional(),
});

// ---------------------------------------------------------------------------
// RPC wrappers: Operations flow
// ---------------------------------------------------------------------------

export async function rpcIdentificarAfiliado(params: {
  p_dni?: string;
  p_afiliado?: string;
  p_sucursal?: string;
}): Promise<Resultado<z.infer<typeof identificacionSchema>>> {
  return callRpc('rpc_identificar_afiliado', params, identificacionSchema);
}

export async function rpcCrearOperacion(params: {
  p_afiliado: string;
  p_sucursal: string;
  p_items: Array<{ descripcion: string; cantidad: number; precio_unitario_centavos: number }>;
}): Promise<Resultado<string>> {
  return callRpc('rpc_crear_operacion', params, uuidSchema);
}

export async function rpcPlanesDisponibles(params: {
  p_operacion: string;
}): Promise<Resultado<unknown>> {
  return callRpc('rpc_planes_disponibles', params, jsonSchema);
}

export async function rpcSimular(params: {
  p_operacion: string;
  p_plan: string;
  p_cuotas: number;
  p_anticipo?: number;
  p_promo?: string | null;
}): Promise<Resultado<ResultadoSimulacion>> {
  return callRpc('rpc_simular', params, simulacionSchema);
}

export async function rpcSolicitar(params: {
  p_operacion: string;
  p_plan: string;
  p_cuotas: number;
  p_anticipo?: number;
  p_promo?: string | null;
}): Promise<Resultado<unknown>> {
  return callRpc('rpc_solicitar', params, jsonSchema);
}

export async function rpcSolicitarEnComercio(params: {
  p_operacion: string;
  p_plan: string;
  p_cuotas: number;
  p_anticipo?: number;
  p_promo?: string | null;
}): Promise<Resultado<unknown>> {
  return callRpc('rpc_solicitar_en_comercio', params, jsonSchema);
}

export async function rpcPreevaluar(params: {
  p_operacion: string;
}): Promise<Resultado<ResultadoControl>> {
  return callRpc('rpc_preevaluar', params, jsonSchema as z.ZodType<ResultadoControl>);
}

export async function rpcSugerirContraoferta(params: {
  p_operacion: string;
}): Promise<Resultado<unknown>> {
  return callRpc('rpc_sugerir_contraoferta', params, jsonSchema);
}

export async function rpcAprobar(params: {
  p_operacion: string;
  p_motivo?: string;
}): Promise<Resultado<unknown>> {
  return callRpc('rpc_aprobar', params, jsonSchema);
}

export async function rpcRechazar(params: {
  p_operacion: string;
  p_motivo: string;
}): Promise<Resultado<null>> {
  return callRpcVoid('rpc_rechazar', params);
}

export async function rpcProponerContraoferta(params: {
  p_operacion: string;
  p_plan: string;
  p_cuotas: number;
  p_anticipo?: number;
  p_promo?: string | null;
  p_motivo?: string;
}): Promise<Resultado<unknown>> {
  return callRpc('rpc_proponer_contraoferta', params, jsonSchema);
}

export async function rpcResponderContraoferta(params: {
  p_operacion: string;
  p_acepta: boolean;
}): Promise<Resultado<z.infer<typeof contraofertaRespuestaSchema>>> {
  return callRpc('rpc_responder_contraoferta', params, contraofertaRespuestaSchema);
}

export async function rpcResponderContraofertaEnOficina(params: {
  p_operacion: string;
  p_acepta: boolean;
}): Promise<Resultado<z.infer<typeof contraofertaRespuestaSchema>>> {
  return callRpc('rpc_responder_contraoferta_en_oficina', params, contraofertaRespuestaSchema);
}

export async function rpcFirmarAutorizacion(params: {
  p_operacion: string;
  p_codigo: string;
  p_evidencia?: unknown;
}): Promise<Resultado<unknown>> {
  return callRpc('rpc_firmar_autorizacion', params, jsonSchema);
}

export async function rpcRegistrarFirmaPapel(params: {
  p_operacion: string;
  p_documento_path: string;
}): Promise<Resultado<null>> {
  return callRpcVoid('rpc_registrar_firma_papel', params);
}

export async function rpcVerIdentidad(params: {
  p_operacion: string;
}): Promise<Resultado<z.infer<typeof identidadSchema>>> {
  return callRpc('rpc_ver_identidad', params, identidadSchema);
}

export async function rpcValidarRetiro(params: {
  p_operacion: string;
  p_dni: string;
  p_familiar?: string | null;
}): Promise<Resultado<unknown>> {
  return callRpc('rpc_validar_retiro', params, jsonSchema);
}

export async function rpcConfirmarEntrega(params: {
  p_operacion: string;
  p_factura_numero?: string | null;
  p_factura_fecha?: string | null;
  p_factura_importe?: number | null;
  p_archivo_path?: string | null;
}): Promise<Resultado<z.infer<typeof entregaSchema>>> {
  return callRpc('rpc_confirmar_entrega', params, entregaSchema);
}

export async function rpcResolverFactura(params: {
  p_operacion: string;
  p_motivo: string;
}): Promise<Resultado<null>> {
  return callRpcVoid('rpc_resolver_factura', params);
}

export async function rpcRegistrarPago(params: {
  p_operacion: string;
  p_comprobante_path?: string;
}): Promise<Resultado<null>> {
  return callRpcVoid('rpc_registrar_pago', params);
}

export async function rpcAnularOperacion(params: {
  p_operacion: string;
  p_motivo: string;
}): Promise<Resultado<null>> {
  return callRpcVoid('rpc_anular_operacion', params);
}

export async function rpcPendientesRetiro(params: {
  p_afiliado?: string;
}): Promise<Resultado<unknown>> {
  return callRpc('rpc_pendientes_retiro', params, jsonSchema);
}

// ---------------------------------------------------------------------------
// Mutual-initiated operations
// ---------------------------------------------------------------------------

export async function rpcCrearOperacionMutual(params: {
  p_afiliado: string;
  p_sucursal: string;
  p_items: Array<{ descripcion: string; cantidad: number; precio_unitario_centavos: number }>;
  p_presupuesto_path?: string | null;
}): Promise<Resultado<string>> {
  return callRpc('rpc_crear_operacion_mutual', params, uuidSchema);
}

export async function rpcSolicitarEnOficina(params: {
  p_operacion: string;
  p_plan: string;
  p_cuotas: number;
  p_anticipo?: number;
  p_promo?: string | null;
}): Promise<Resultado<unknown>> {
  return callRpc('rpc_solicitar_en_oficina', params, jsonSchema);
}
