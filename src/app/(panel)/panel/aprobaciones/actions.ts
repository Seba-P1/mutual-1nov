'use server';

import { revalidatePath } from 'next/cache';

import { requireCapacidad } from '@/lib/auth/guardas';
import { parsearPesosACentavos } from '@/lib/formato';
import { rpcGenerarDocumentos } from '@/lib/rpc/documentos';
import {
  rpcAprobar,
  rpcPreevaluar,
  rpcProponerContraoferta,
  rpcRechazar,
  rpcSugerirContraoferta,
} from '@/lib/rpc/operaciones';

export async function preevaluarOperacionAction(operacionId: string): Promise<{
  ok: boolean;
  mensaje?: string;
  evaluacion?: Record<string, unknown>;
  sugerencia?: unknown;
}> {
  await requireCapacidad('operaciones.ver_todas');
  const [preRes, sugRes] = await Promise.all([
    rpcPreevaluar({ p_operacion: operacionId }),
    rpcSugerirContraoferta({ p_operacion: operacionId }),
  ]);

  if (!preRes.ok) {
    return { ok: false, mensaje: preRes.mensaje };
  }

  return {
    ok: true,
    evaluacion: preRes.dato as unknown as Record<string, unknown>,
    sugerencia: sugRes.ok ? sugRes.dato : null,
  };
}

export async function aprobarOperacionPanelAction(
  operacionId: string,
  motivo?: string,
): Promise<{ ok: boolean; mensaje: string }> {
  await requireCapacidad('operaciones.aprobar');
  const res = await rpcAprobar({
    p_operacion: operacionId,
    ...(motivo?.trim() ? { p_motivo: motivo.trim() } : {}),
  });
  if (!res.ok) return { ok: false, mensaje: res.mensaje };

  // Auto-generate the 3 legal documents right after approval when templates are active
  let avisoDocs = '';
  const docsRes = await rpcGenerarDocumentos({ p_operacion: operacionId });
  if (docsRes.ok) {
    const faltantes = docsRes.dato.faltantes ?? [];
    if (faltantes.length === 0) {
      avisoDocs = ' Documentos PDF listos para descargar e imprimir.';
    } else {
      avisoDocs = ' Aprobá las plantillas en Configuración para generar los PDFs automáticamente.';
    }
  }

  revalidatePath('/panel/aprobaciones');
  revalidatePath('/panel/operaciones');
  revalidatePath(`/panel/operaciones/${operacionId}`);
  return { ok: true, mensaje: `Operación aprobada correctamente.${avisoDocs}` };
}

export async function rechazarOperacionPanelAction(
  operacionId: string,
  motivo: string,
): Promise<{ ok: boolean; mensaje: string }> {
  await requireCapacidad('operaciones.aprobar');
  if (!motivo.trim()) return { ok: false, mensaje: 'Ingresá un motivo de rechazo.' };
  const res = await rpcRechazar({ p_operacion: operacionId, p_motivo: motivo.trim() });
  if (!res.ok) return { ok: false, mensaje: res.mensaje };
  revalidatePath('/panel/aprobaciones');
  revalidatePath('/panel/operaciones');
  return { ok: true, mensaje: 'Operación rechazada.' };
}

export async function contraofertarOperacionPanelAction(formData: FormData): Promise<{
  ok: boolean;
  mensaje: string;
}> {
  await requireCapacidad('operaciones.contraoferta');
  const operacionId = String(formData.get('operacionId') ?? '').trim();
  const plan = String(formData.get('plan') ?? '').trim();
  const cuotas = Number.parseInt(String(formData.get('cuotas') ?? '1'), 10);
  const anticipo = parsearPesosACentavos(String(formData.get('anticipo') ?? '0'));
  const motivo = String(formData.get('motivo') ?? '').trim();

  if (!operacionId || !plan || Number.isNaN(cuotas) || cuotas < 1) {
    return { ok: false, mensaje: 'Completá plan y cantidad de cuotas.' };
  }

  const res = await rpcProponerContraoferta({
    p_operacion: operacionId,
    p_plan: plan,
    p_cuotas: cuotas,
    p_anticipo: Math.max(0, anticipo),
    ...(motivo ? { p_motivo: motivo } : {}),
  });

  if (!res.ok) return { ok: false, mensaje: res.mensaje };
  revalidatePath('/panel/aprobaciones');
  revalidatePath('/panel/operaciones');
  return { ok: true, mensaje: 'Contraoferta enviada.' };
}
