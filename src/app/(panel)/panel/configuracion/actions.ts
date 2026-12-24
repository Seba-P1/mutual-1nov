'use server';

import { revalidatePath } from 'next/cache';

import { requireCapacidad } from '@/lib/auth/guardas';
import { ETIQUETAS_PARAMETROS } from '@/lib/configuracion/etiquetas';
import { detectarVariablesNoPermitidas } from '@/lib/documentos/plantillas';
import { parsearPesosACentavos } from '@/lib/formato';
import {
  rpcAprobarCambio,
  rpcProponerParametro,
  rpcRechazarCambio,
  rpcSimularPlan,
} from '@/lib/rpc/configuracion';
import { crearClienteServidor } from '@/lib/supabase/server';
import type { ResultadoSimulacion } from '@/types/dominio';

export async function proponerParametroAction(formData: FormData): Promise<{
  ok: boolean;
  mensaje: string;
}> {
  await requireCapacidad('config.parametros.editar');

  const clave = String(formData.get('clave') ?? '').trim();
  const tipo = String(formData.get('tipo') ?? '').trim();
  const rawValor = String(formData.get('valor') ?? '').trim();
  const motivo = String(formData.get('motivo') ?? '').trim();
  const vigenteDesde = String(formData.get('vigenteDesde') ?? '').trim();

  if (!clave) return { ok: false, mensaje: 'Parámetro inválido.' };

  let valorTipado: unknown = rawValor;
  if (tipo === 'booleano') {
    valorTipado = rawValor === 'true' || rawValor === 'on';
  } else if (tipo === 'entero' || tipo === 'porcentaje') {
    const n = Number.parseFloat(rawValor.replace(',', '.'));
    if (Number.isNaN(n)) return { ok: false, mensaje: 'Ingresá un valor numérico válido.' };
    valorTipado = tipo === 'entero' ? Math.trunc(n) : n;
  } else if (tipo === 'dinero') {
    valorTipado = parsearPesosACentavos(rawValor);
  }

  const res = await rpcProponerParametro({
    p_clave: clave,
    p_valor: valorTipado,
    ...(vigenteDesde ? { p_vigente_desde: new Date(vigenteDesde).toISOString() } : {}),
    ...(motivo ? { p_motivo: motivo } : {}),
  });

  if (!res.ok) return { ok: false, mensaje: res.mensaje };
  revalidatePath('/panel/configuracion');
  const nombreLegible = ETIQUETAS_PARAMETROS[clave]?.titulo ?? clave;
  return {
    ok: true,
    mensaje: `Propuesta creada para «${nombreLegible}». Queda pendiente de aprobación.`,
  };
}

export async function aprobarCambioConfigAction(
  tabla: string,
  id: string,
): Promise<{ ok: boolean; mensaje: string }> {
  await requireCapacidad('config.cambios.aprobar');
  const res = await rpcAprobarCambio({ p_tabla: tabla, p_id: id });
  if (!res.ok) return { ok: false, mensaje: res.mensaje };
  revalidatePath('/panel/configuracion');
  return { ok: true, mensaje: 'Cambio aprobado y vigente.' };
}

export async function rechazarCambioConfigAction(
  tabla: string,
  id: string,
  motivo: string,
): Promise<{ ok: boolean; mensaje: string }> {
  await requireCapacidad('config.cambios.aprobar');
  if (!motivo.trim()) return { ok: false, mensaje: 'Ingresá el motivo de rechazo.' };
  const res = await rpcRechazarCambio({ p_tabla: tabla, p_id: id, p_motivo: motivo.trim() });
  if (!res.ok) return { ok: false, mensaje: res.mensaje };
  revalidatePath('/panel/configuracion');
  return { ok: true, mensaje: 'Cambio rechazado.' };
}

export async function simularPlanConfigAction(formData: FormData): Promise<{
  ok: boolean;
  mensaje?: string;
  resultado?: ResultadoSimulacion;
}> {
  await requireCapacidad('config.ver');
  const planId = String(formData.get('plan') ?? '').trim();
  const cuotas = Number.parseInt(String(formData.get('cuotas') ?? '1'), 10);
  const precioCentavos = parsearPesosACentavos(String(formData.get('precio') ?? '0'));
  const anticipoCentavos = parsearPesosACentavos(String(formData.get('anticipo') ?? '0'));

  if (!planId || precioCentavos <= 0 || Number.isNaN(cuotas) || cuotas < 1) {
    return { ok: false, mensaje: 'Completá plan, precio mayor a 0 y cantidad de cuotas.' };
  }

  const res = await rpcSimularPlan({
    p_plan: planId,
    p_precio_centavos: precioCentavos,
    p_cuotas: cuotas,
    p_anticipo: anticipoCentavos,
  });

  if (!res.ok) return { ok: false, mensaje: res.mensaje };
  return { ok: true, resultado: res.dato };
}

export async function clonarPlanPendienteAction(planId: string): Promise<{
  ok: boolean;
  mensaje: string;
}> {
  const usuario = await requireCapacidad('config.planes.editar');
  const supabase = await crearClienteServidor();

  const [planRes, tramosRes] = await Promise.all([
    supabase.from('planes').select('*').eq('id', planId).maybeSingle(),
    supabase
      .from('plan_tramos')
      .select('cuotas_desde, cuotas_hasta, tasa_bps')
      .eq('plan_id', planId),
  ]);

  const origen = planRes.data as Record<string, unknown> | null;
  if (!origen) return { ok: false, mensaje: 'No encontramos el plan de origen.' };

  const codigo = String(origen.codigo);
  // Find max version for this plan family
  const { data: versRows } = await supabase
    .from('planes')
    .select('version')
    .eq('codigo', codigo)
    .order('version', { ascending: false })
    .limit(1);

  const maxVer = ((versRows ?? []) as Array<{ version: number }>)[0]?.version ?? 0;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: nuevoPlan, error: errPlan } = await (supabase.from('planes') as any)
    .insert({
      codigo,
      version: maxVer + 1,
      metodo: origen.metodo,
      redondeo: origen.redondeo,
      monto_min_centavos: origen.monto_min_centavos,
      monto_max_centavos: origen.monto_max_centavos,
      cuotas_min: origen.cuotas_min,
      cuotas_max: origen.cuotas_max,
      anticipo_permitido: origen.anticipo_permitido,
      anticipo_min_bps: origen.anticipo_min_bps,
      cargo_fijo_centavos: origen.cargo_fijo_centavos,
      cargo_pct_bps: origen.cargo_pct_bps,
      estado: 'pendiente',
      motivo: `Clonado de versión ${String(origen.version)}`,
      creado_por: usuario.id,
    })
    .select('id')
    .single();

  if (errPlan || !nuevoPlan) {
    return { ok: false, mensaje: errPlan?.message ?? 'No se pudo clonar el plan.' };
  }

  const tramos = (tramosRes.data ?? []) as Array<{
    cuotas_desde: number;
    cuotas_hasta: number;
    tasa_bps: number;
  }>;

  if (tramos.length > 0) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (supabase.from('plan_tramos') as any).insert(
      tramos.map((t) => ({
        plan_id: (nuevoPlan as { id: string }).id,
        cuotas_desde: t.cuotas_desde,
        cuotas_hasta: t.cuotas_hasta,
        tasa_bps: t.tasa_bps,
      })),
    );
  }

  revalidatePath('/panel/configuracion');
  return {
    ok: true,
    mensaje: `Plan ${codigo} v${maxVer + 1} creado en estado pendiente de aprobación.`,
  };
}

export async function actualizarTramoPlanAction(formData: FormData): Promise<{
  ok: boolean;
  mensaje: string;
}> {
  await requireCapacidad('config.planes.editar');
  const planId = String(formData.get('planId') ?? '').trim();
  const cuotasDesde = Number.parseInt(String(formData.get('cuotasDesde') ?? '0'), 10);
  const cuotasHasta = Number.parseInt(String(formData.get('cuotasHasta') ?? '0'), 10);
  const tasaPctRaw = String(formData.get('tasaPct') ?? '0')
    .trim()
    .replace(',', '.');
  const tasaPct = Number.parseFloat(tasaPctRaw);

  if (
    !planId ||
    Number.isNaN(cuotasDesde) ||
    Number.isNaN(cuotasHasta) ||
    cuotasDesde < 1 ||
    cuotasHasta < cuotasDesde ||
    Number.isNaN(tasaPct) ||
    tasaPct < 0 ||
    tasaPct > 100
  ) {
    return { ok: false, mensaje: 'Ingresá un porcentaje mensual válido entre 0% y 100%.' };
  }

  const tasaBps = Math.round(tasaPct * 100);
  const supabase = await crearClienteServidor();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (supabase.from('plan_tramos') as any)
    .update({ tasa_bps: tasaBps })
    .eq('plan_id', planId)
    .eq('cuotas_desde', cuotasDesde)
    .eq('cuotas_hasta', cuotasHasta);

  if (error) return { ok: false, mensaje: error.message };
  revalidatePath('/panel/configuracion');
  return {
    ok: true,
    mensaje: `Tasa actualizada para ${cuotasDesde} a ${cuotasHasta} cuotas: ${tasaPct}% mensual.`,
  };
}

export async function actualizarReglaControlAction(formData: FormData): Promise<{
  ok: boolean;
  mensaje: string;
}> {
  await requireCapacidad('config.reglas.editar');
  const id = String(formData.get('id') ?? '').trim();
  const codigo = String(formData.get('codigo') ?? '').trim();
  const severidad = String(formData.get('severidad') ?? 'bloquea').trim();
  const activa = formData.get('activa') === 'on' || formData.get('activa') === 'true';

  if (codigo === 'capacidad_mensual') {
    return {
      ok: false,
      mensaje: 'La regla de capacidad mensual está protegida y no puede relajarse ni desactivarse.',
    };
  }

  const supabase = await crearClienteServidor();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (supabase.from('reglas_control') as any)
    .update({ severidad, activa })
    .eq('id', id);

  if (error) return { ok: false, mensaje: error.message };
  revalidatePath('/panel/configuracion');
  return { ok: true, mensaje: `Regla «${codigo}» actualizada.` };
}

export async function proponerPlantillaAction(formData: FormData): Promise<{
  ok: boolean;
  mensaje: string;
}> {
  const usuario = await requireCapacidad('config.plantillas.editar');
  const tipo = String(formData.get('tipo') ?? 'autorizacion_descuento').trim();
  const codigo = String(formData.get('codigo') ?? '').trim();
  const cuerpo = String(formData.get('cuerpo') ?? '').trim();
  const motivo = String(formData.get('motivo') ?? '').trim() || 'Actualización de plantilla';

  if (!codigo || !cuerpo) {
    return { ok: false, mensaje: 'Completá el código y el texto de la plantilla.' };
  }

  if (tipo === 'autorizacion_descuento') {
    const invalidas = detectarVariablesNoPermitidas(cuerpo);
    if (invalidas.length > 0) {
      return {
        ok: false,
        mensaje: `Variables no permitidas: ${invalidas.join(', ')}. Usá solo la lista autorizada.`,
      };
    }
  }

  const supabase = await crearClienteServidor();
  const { data: vers } = await supabase
    .from('plantillas')
    .select('version')
    .eq('tipo', tipo)
    .eq('codigo', codigo)
    .order('version', { ascending: false })
    .limit(1);

  const maxVer = ((vers ?? []) as Array<{ version: number }>)[0]?.version ?? 0;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (supabase.from('plantillas') as any).insert({
    tipo,
    codigo,
    version: maxVer + 1,
    cuerpo,
    estado: 'pendiente',
    motivo,
    creado_por: usuario.id,
  });

  if (error) return { ok: false, mensaje: error.message };
  revalidatePath('/panel/configuracion');
  return {
    ok: true,
    mensaje: `Plantilla «${codigo}» v${maxVer + 1} enviada a aprobación.`,
  };
}

export async function guardarMutualDatosAction(formData: FormData): Promise<{
  ok: boolean;
  mensaje: string;
}> {
  await requireCapacidad('mutual.datos.editar');
  const payload = {
    razon_social: String(formData.get('razon_social') ?? '').trim() || null,
    cuit: String(formData.get('cuit') ?? '').trim() || null,
    domicilio: String(formData.get('domicilio') ?? '').trim() || null,
    localidad: String(formData.get('localidad') ?? '').trim() || null,
    matricula_inaes: String(formData.get('matricula_inaes') ?? '').trim() || null,
    telefono: String(formData.get('telefono') ?? '').trim() || null,
    email: String(formData.get('email') ?? '').trim() || null,
    representante_nombre: String(formData.get('representante_nombre') ?? '').trim() || null,
    representante_cargo: String(formData.get('representante_cargo') ?? '').trim() || null,
    representante_dni: String(formData.get('representante_dni') ?? '').trim() || null,
    banco: String(formData.get('banco') ?? '').trim() || null,
    cuenta_corriente: String(formData.get('cuenta_corriente') ?? '').trim() || null,
    cbu: String(formData.get('cbu') ?? '').trim() || null,
    sitio_web: String(formData.get('sitio_web') ?? '').trim() || null,
  };

  const supabase = await crearClienteServidor();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (supabase.from('mutual_datos') as any).update(payload).eq('id', 1);
  if (error) return { ok: false, mensaje: error.message };

  revalidatePath('/panel/configuracion');
  return { ok: true, mensaje: 'Datos institucionales de la Mutual actualizados.' };
}
