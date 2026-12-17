'use server';

import { revalidatePath } from 'next/cache';

import { requireCapacidad } from '@/lib/auth/guardas';
import { parsearPesosACentavos } from '@/lib/formato';
import {
  rpcCrearOperacion,
  rpcPlanesDisponibles,
  rpcSimular,
  rpcSolicitarEnComercio,
} from '@/lib/rpc/operaciones';
import { crearClienteServidor } from '@/lib/supabase/server';
import type { ResultadoSimulacion } from '@/types/dominio';

export async function crearBorradorOperacionAction(params: {
  afiliadoId: string;
  sucursalId: string;
  items: Array<{ descripcion: string; cantidad: number; precioPesos: string }>;
}): Promise<{ ok: boolean; operacionId?: string; mensaje?: string }> {
  await requireCapacidad('comercio.cotizar');

  try {
    const itemsValidos = params.items
      .filter((i) => i.descripcion.trim() !== '')
      .map((i) => ({
        descripcion: i.descripcion.trim(),
        cantidad: Math.max(1, Math.trunc(i.cantidad || 1)),
        precio_unitario_centavos: parsearPesosACentavos(i.precioPesos),
      }));

    if (itemsValidos.length === 0) {
      return { ok: false, mensaje: 'Agregá al menos un producto con importe válido.' };
    }

    const res = await rpcCrearOperacion({
      p_afiliado: params.afiliadoId,
      p_sucursal: params.sucursalId,
      p_items: itemsValidos,
    });

    if (!res.ok) {
      return { ok: false, mensaje: res.mensaje };
    }

    return { ok: true, operacionId: res.dato };
  } catch (err: unknown) {
    return {
      ok: false,
      mensaje: err instanceof Error ? err.message : 'Revisá los importes ingresados.',
    };
  }
}

export async function obtenerPlanesOperacionAction(operacionId: string): Promise<{
  ok: boolean;
  planes?: Array<{
    id: string;
    codigo: string;
    nombre?: string;
    cuotas_min: number;
    cuotas_max: number;
  }>;
  mensaje?: string;
}> {
  await requireCapacidad('comercio.cotizar');
  const res = await rpcPlanesDisponibles({ p_operacion: operacionId });
  if (!res.ok) {
    return { ok: false, mensaje: res.mensaje };
  }
  const lista = Array.isArray(res.dato)
    ? (res.dato as Array<{
        id: string;
        codigo: string;
        nombre?: string;
        cuotas_min: number;
        cuotas_max: number;
      }>)
    : [];
  return { ok: true, planes: lista };
}

export async function simularCuotasComercioAction(params: {
  operacionId: string;
  planId: string;
  cuotas: number;
  anticipoPesos?: string | undefined;
}): Promise<{ ok: boolean; simulacion?: ResultadoSimulacion; mensaje?: string }> {
  await requireCapacidad('comercio.cotizar');

  let anticipoCentavos = 0;
  if (params.anticipoPesos && params.anticipoPesos.trim() !== '') {
    try {
      anticipoCentavos = parsearPesosACentavos(params.anticipoPesos);
    } catch (err: unknown) {
      return { ok: false, mensaje: err instanceof Error ? err.message : 'Anticipo inválido.' };
    }
  }

  const res = await rpcSimular({
    p_operacion: params.operacionId,
    p_plan: params.planId,
    p_cuotas: params.cuotas,
    p_anticipo: anticipoCentavos,
  });

  if (!res.ok) {
    return { ok: false, mensaje: res.mensaje };
  }

  return { ok: true, simulacion: res.dato };
}

export async function solicitarEnComercioAction(params: {
  operacionId: string;
  planId: string;
  cuotas: number;
  anticipoPesos?: string | undefined;
}): Promise<{ ok: boolean; estado?: string; mensaje?: string }> {
  await requireCapacidad('comercio.cotizar');

  let anticipoCentavos = 0;
  if (params.anticipoPesos && params.anticipoPesos.trim() !== '') {
    try {
      anticipoCentavos = parsearPesosACentavos(params.anticipoPesos);
    } catch (err: unknown) {
      return { ok: false, mensaje: err instanceof Error ? err.message : 'Anticipo inválido.' };
    }
  }

  const res = await rpcSolicitarEnComercio({
    p_operacion: params.operacionId,
    p_plan: params.planId,
    p_cuotas: params.cuotas,
    p_anticipo: anticipoCentavos,
  });

  if (!res.ok) {
    return { ok: false, mensaje: res.mensaje };
  }

  revalidatePath('/comercio');
  revalidatePath('/comercio/cotizar');
  return {
    ok: true,
    estado: 'solicitada',
    mensaje: 'Solicitud enviada a la mutual para su evaluación.',
  };
}

export async function consultarEstadoOperacionComercioAction(
  operacionId: string,
): Promise<{ ok: boolean; estado?: string }> {
  await requireCapacidad('comercio.cotizar');
  const supabase = await crearClienteServidor();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data } = await (supabase.from('operaciones') as any)
    .select('estado')
    .eq('id', operacionId)
    .maybeSingle();

  if (!data) return { ok: false };
  return { ok: true, estado: String((data as { estado: string }).estado) };
}
