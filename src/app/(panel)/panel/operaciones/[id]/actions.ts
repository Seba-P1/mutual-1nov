'use server';

import { randomUUID } from 'node:crypto';
import { revalidatePath } from 'next/cache';

import { requireCapacidad } from '@/lib/auth/guardas';
import { BUCKETS } from '@/lib/config';
import { rpcGenerarDocumentos } from '@/lib/rpc/documentos';
import {
  rpcAnularOperacion,
  rpcRegistrarFirmaPapel,
  rpcRegistrarPago,
  rpcResolverFactura,
  rpcResponderContraofertaEnOficina,
} from '@/lib/rpc/operaciones';
import { crearClienteAdmin } from '@/lib/supabase/admin';

export async function generarDocumentosOperacionAction(operacionId: string): Promise<{
  ok: boolean;
  mensaje: string;
}> {
  await requireCapacidad('documentos.generar');
  const res = await rpcGenerarDocumentos({ p_operacion: operacionId });
  if (!res.ok) return { ok: false, mensaje: res.mensaje };

  const generados = res.dato.generados ?? [];
  const faltantes = res.dato.faltantes ?? [];
  revalidatePath(`/panel/operaciones/${operacionId}`);

  if (faltantes.length > 0) {
    return {
      ok: true,
      mensaje: `Generados: ${generados.join(', ') || 'ninguno'}. Faltan plantillas aprobadas: ${faltantes.join(', ')}.`,
    };
  }
  return {
    ok: true,
    mensaje: `Documentos generados correctamente: ${generados.join(', ')}.`,
  };
}

export async function registrarFirmaPapelAction(formData: FormData): Promise<{
  ok: boolean;
  mensaje: string;
}> {
  await requireCapacidad('operaciones.aprobar');
  const operacionId = String(formData.get('operacionId') ?? '').trim();
  const archivo = formData.get('archivo');

  if (!operacionId || !(archivo instanceof File) || archivo.size === 0) {
    return { ok: false, mensaje: 'Subí el archivo firmado (PDF o imagen).' };
  }
  if (archivo.size > 10 * 1024 * 1024) {
    return { ok: false, mensaje: 'El archivo supera el límite de 10 MB.' };
  }

  const ext = archivo.name.split('.').pop()?.toLowerCase() || 'pdf';
  const objectPath = `${operacionId}/${randomUUID()}.${ext}`;
  const admin = crearClienteAdmin();
  const { error } = await admin.storage
    .from(BUCKETS.autorizaciones)
    .upload(objectPath, Buffer.from(await archivo.arrayBuffer()), {
      contentType: archivo.type || 'application/octet-stream',
      upsert: false,
    });

  if (error) return { ok: false, mensaje: `Error subiendo documento: ${error.message}` };

  const res = await rpcRegistrarFirmaPapel({
    p_operacion: operacionId,
    p_documento_path: objectPath,
  });

  if (!res.ok) return { ok: false, mensaje: res.mensaje };
  revalidatePath(`/panel/operaciones/${operacionId}`);
  return { ok: true, mensaje: 'Autorización firmada en papel registrada.' };
}

export async function responderContraofertaOficinaAction(
  operacionId: string,
  acepta: boolean,
): Promise<{ ok: boolean; mensaje: string }> {
  await requireCapacidad('operaciones.crear');
  const res = await rpcResponderContraofertaEnOficina({
    p_operacion: operacionId,
    p_acepta: acepta,
  });
  if (!res.ok) return { ok: false, mensaje: res.mensaje };
  revalidatePath(`/panel/operaciones/${operacionId}`);
  return {
    ok: true,
    mensaje: acepta
      ? 'Contraoferta aceptada por el afiliado en oficina.'
      : 'Contraoferta rechazada por el afiliado.',
  };
}

export async function resolverFacturaOperacionAction(
  operacionId: string,
  motivo: string,
): Promise<{ ok: boolean; mensaje: string }> {
  await requireCapacidad('pagos.registrar');
  if (!motivo.trim()) return { ok: false, mensaje: 'Indicá el motivo de resolución.' };
  const res = await rpcResolverFactura({ p_operacion: operacionId, p_motivo: motivo.trim() });
  if (!res.ok) return { ok: false, mensaje: res.mensaje };
  revalidatePath(`/panel/operaciones/${operacionId}`);
  return { ok: true, mensaje: 'Observación de factura resuelta.' };
}

export async function registrarPagoOperacionAction(formData: FormData): Promise<{
  ok: boolean;
  mensaje: string;
}> {
  await requireCapacidad('pagos.registrar');
  const operacionId = String(formData.get('operacionId') ?? '').trim();
  const archivo = formData.get('archivo');
  let comprobantePath: string | undefined;

  if (archivo instanceof File && archivo.size > 0) {
    const ext = archivo.name.split('.').pop()?.toLowerCase() || 'pdf';
    comprobantePath = `pagos/${operacionId}/${randomUUID()}.${ext}`;
    const admin = crearClienteAdmin();
    const { error } = await admin.storage
      .from(BUCKETS.facturas)
      .upload(comprobantePath, Buffer.from(await archivo.arrayBuffer()), {
        contentType: archivo.type || 'application/octet-stream',
        upsert: false,
      });
    if (error) return { ok: false, mensaje: `Error subiendo comprobante: ${error.message}` };
  }

  const res = await rpcRegistrarPago({
    p_operacion: operacionId,
    ...(comprobantePath ? { p_comprobante_path: comprobantePath } : {}),
  });
  if (!res.ok) return { ok: false, mensaje: res.mensaje };
  revalidatePath(`/panel/operaciones/${operacionId}`);
  return { ok: true, mensaje: 'Pago al comercio registrado.' };
}

export async function anularOperacionPanelAction(
  operacionId: string,
  motivo: string,
): Promise<{ ok: boolean; mensaje: string }> {
  await requireCapacidad('operaciones.anular');
  if (!motivo.trim()) return { ok: false, mensaje: 'Ingresá el motivo de anulación.' };
  const res = await rpcAnularOperacion({ p_operacion: operacionId, p_motivo: motivo.trim() });
  if (!res.ok) return { ok: false, mensaje: res.mensaje };
  revalidatePath(`/panel/operaciones/${operacionId}`);
  revalidatePath('/panel/operaciones');
  return { ok: true, mensaje: 'Operación anulada correctamente.' };
}
