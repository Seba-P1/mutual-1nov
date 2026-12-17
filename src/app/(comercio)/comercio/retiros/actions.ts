'use server';

import { revalidatePath } from 'next/cache';

import { requireCapacidad } from '@/lib/auth/guardas';
import { BUCKETS } from '@/lib/config';
import { parsearPesosACentavos } from '@/lib/formato';
import {
  rpcConfirmarEntrega,
  rpcPendientesRetiro,
  rpcValidarRetiro,
  rpcVerIdentidad,
} from '@/lib/rpc/operaciones';
import { rpcRegistrarUsoOrden } from '@/lib/rpc/ordenes';
import { firmarFotoAfiliado } from '@/lib/storage/firmas';
import { crearClienteServidor } from '@/lib/supabase/server';

export async function listarPendientesRetiroAction(): Promise<{
  ok: boolean;
  items?: unknown[];
  mensaje?: string;
}> {
  await requireCapacidad('comercio.retiro');
  const res = await rpcPendientesRetiro({});
  if (!res.ok) return { ok: false, mensaje: res.mensaje };
  return { ok: true, items: Array.isArray(res.dato) ? res.dato : [] };
}

export async function obtenerIdentidadRetiroAction(operacionId: string): Promise<{
  ok: boolean;
  nombre?: string;
  apellido?: string;
  estado?: string;
  fotoUrl?: string | null;
  mensaje?: string;
}> {
  await requireCapacidad('comercio.retiro');
  const res = await rpcVerIdentidad({ p_operacion: operacionId });
  if (!res.ok) {
    return { ok: false, mensaje: res.mensaje };
  }

  const fotoUrl = res.dato.foto_path ? await firmarFotoAfiliado(res.dato.foto_path) : null;
  return {
    ok: true,
    nombre: res.dato.nombre,
    apellido: res.dato.apellido,
    estado: res.dato.estado,
    fotoUrl,
  };
}

export async function validarIdentidadRetiroAction(params: {
  operacionId: string;
  dni: string;
  familiarId?: string | undefined;
}): Promise<{ ok: boolean; resultado?: string; mensaje?: string }> {
  await requireCapacidad('comercio.retiro');
  const dniLimpio = params.dni.replace(/\D/g, '');
  if (dniLimpio.length < 6 || dniLimpio.length > 9) {
    return { ok: false, mensaje: 'Ingresá un DNI válido (6 a 9 dígitos).' };
  }

  const res = await rpcValidarRetiro({
    p_operacion: params.operacionId,
    p_dni: dniLimpio,
    ...(params.familiarId ? { p_familiar: params.familiarId } : {}),
  });

  if (!res.ok) {
    return { ok: false, mensaje: res.mensaje };
  }

  const dato = (res.dato ?? {}) as { ok?: boolean; codigo?: string; intentos?: number };
  if (dato.ok === false) {
    return {
      ok: false,
      resultado: dato.codigo ?? 'DNI_NO_COINCIDE',
      mensaje:
        dato.codigo === 'BLOQUEADO_TEMPORALMENTE'
          ? 'Superaste los 5 intentos permitidos. Esperá antes de reintentar.'
          : 'El DNI ingresado no coincide con el titular ni un familiar habilitado.',
    };
  }

  return { ok: true, mensaje: 'Identidad validada. Ya podés adjuntar el comprobante y entregar.' };
}

async function subirArchivoComercio(bucket: string, operacionId: string, file: File) {
  if (file.size === 0 || file.size > 10 * 1024 * 1024) {
    throw new Error('El archivo debe pesar entre 1 byte y 10 MB.');
  }
  const mimePermitidos = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];
  if (!mimePermitidos.includes(file.type)) {
    throw new Error('Formato inválido. Usá JPG, PNG, WebP o PDF.');
  }
  const ext =
    file.type === 'application/pdf'
      ? 'pdf'
      : file.type === 'image/png'
        ? 'png'
        : file.type === 'image/webp'
          ? 'webp'
          : 'jpg';
  const ruta = `${operacionId}/${Date.now()}.${ext}`;
  const supabase = await crearClienteServidor();
  const { error } = await supabase.storage.from(bucket).upload(ruta, file, {
    contentType: file.type,
    upsert: true,
  });
  if (error) {
    throw new Error('No pudimos subir el comprobante al almacenamiento.');
  }
  return ruta;
}

export async function confirmarEntregaOperacionAction(formData: FormData): Promise<{
  ok: boolean;
  mensaje: string;
}> {
  await requireCapacidad('comercio.retiro');

  try {
    const operacionId = String(formData.get('operacionId') ?? '').trim();
    const tipo = String(formData.get('tipo') ?? 'financiada');
    const facturaNumero = String(formData.get('facturaNumero') ?? '').trim() || null;
    const facturaFecha = String(formData.get('facturaFecha') ?? '').trim() || null;
    const facturaImporteRaw = String(formData.get('facturaImportePesos') ?? '').trim();
    const facturaFile = formData.get('facturaArchivo');

    let facturaImporte: number | null = null;
    if (facturaImporteRaw) {
      facturaImporte = parsearPesosACentavos(facturaImporteRaw);
    }

    let facturaPath: string | null = null;
    if (facturaFile instanceof File && facturaFile.size > 0) {
      facturaPath = await subirArchivoComercio(BUCKETS.facturas, operacionId, facturaFile);
    }

    if (tipo === 'orden_consumo') {
      const montoFinalRaw = String(formData.get('montoFinalPesos') ?? '').trim();
      const ticketNumero = String(formData.get('ticketNumero') ?? '').trim() || null;
      const ticketFile = formData.get('ticketArchivo');

      const montoFinalCentavos = parsearPesosACentavos(montoFinalRaw);
      let ticketPath: string | null = null;
      if (ticketFile instanceof File && ticketFile.size > 0) {
        ticketPath = await subirArchivoComercio(BUCKETS.tickets_contado, operacionId, ticketFile);
      }

      const resOrden = await rpcRegistrarUsoOrden({
        p_operacion: operacionId,
        p_monto_final_centavos: montoFinalCentavos,
        p_ticket_numero: ticketNumero,
        p_ticket_path: ticketPath,
        p_factura_numero: facturaNumero,
        p_factura_fecha: facturaFecha,
        p_factura_importe: facturaImporte,
        p_archivo_path: facturaPath,
      });

      if (!resOrden.ok) {
        return { ok: false, mensaje: resOrden.mensaje };
      }

      revalidatePath('/comercio/retiros');
      return {
        ok: true,
        mensaje: resOrden.dato.cuotas_recalculadas
          ? `Orden registrada y cuotas recalculadas (${resOrden.dato.cuotas_actualizadas} cuotas).`
          : 'Orden registrada y entrega confirmada.',
      };
    }

    const res = await rpcConfirmarEntrega({
      p_operacion: operacionId,
      p_factura_numero: facturaNumero,
      p_factura_fecha: facturaFecha,
      p_factura_importe: facturaImporte,
      p_archivo_path: facturaPath,
    });

    if (!res.ok) {
      return { ok: false, mensaje: res.mensaje };
    }

    revalidatePath('/comercio/retiros');
    const facEstado = res.dato.factura_estado;
    return {
      ok: true,
      mensaje:
        facEstado === 'con_diferencia'
          ? 'Entrega registrada. Atención: la factura quedó observada con diferencia respecto al monto autorizado.'
          : 'Entrega confirmada con factura conforme.',
    };
  } catch (err: unknown) {
    return {
      ok: false,
      mensaje: err instanceof Error ? err.message : 'No pudimos confirmar la entrega.',
    };
  }
}
