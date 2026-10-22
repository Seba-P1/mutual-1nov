import 'server-only';

import { z } from 'zod';

import type { Resultado } from '@/types/dominio';
import { callRpc, callRpcVoid, uuidSchema } from './base';
import { crearClienteAdmin } from '@/lib/supabase/admin';
import { traducirError } from '@/lib/errores';
import { registrarErrorTecnico } from '@/lib/errores-servidor';

// ---------------------------------------------------------------------------
// Schemas for RPC Responses
// ---------------------------------------------------------------------------

const aprobacionAfiliacionSchema = z.object({
  afiliado_id: z.string().uuid(),
  ya_existia: z.boolean(),
  tiene_cuenta: z.boolean(),
});

const aprobacionComercioSchema = z.object({
  comercio_id: z.string().uuid(),
  sucursal_id: z.string().uuid(),
  contacto_dni: z.string(),
  contacto_nombre: z.string(),
  contacto_apellido: z.string(),
});

export type ResultadoAprobacionAfiliacion = z.infer<typeof aprobacionAfiliacionSchema>;
export type ResultadoAprobacionComercio = z.infer<typeof aprobacionComercioSchema>;

// ---------------------------------------------------------------------------
// Public Submission (Service Role execution, anti-robot safe)
// ---------------------------------------------------------------------------

export interface SolicitudAfiliacionInput {
  nombre: string;
  apellido: string;
  dni: string;
  telefono: string;
  email?: string | null | undefined;
  empresaTexto?: string | null | undefined;
  politicaVersion?: string | undefined;
}

/**
 * Creates a public membership application.
 * Uses the admin client to call the security-definer function fn_crear_solicitud_afiliacion.
 * If an application with this DNI is already pending, it returns safely without revealing existence.
 */
export async function crearSolicitudAfiliacion(
  input: SolicitudAfiliacionInput,
): Promise<Resultado<string>> {
  try {
    const admin = crearClienteAdmin();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any -- rpc dispatch
    const { data, error } = await (admin.rpc as any)('fn_crear_solicitud_afiliacion', {
      p_nombre: input.nombre,
      p_apellido: input.apellido,
      p_dni: input.dni,
      p_telefono: input.telefono,
      p_email: input.email ?? null,
      p_empresa_texto: input.empresaTexto ?? null,
      p_politica_version: input.politicaVersion ?? 'v1',
    });

    if (error) {
      const mensaje = traducirError(error, {
        origen: 'rpc:fn_crear_solicitud_afiliacion',
        registrarDetalle: registrarErrorTecnico,
      });
      return { ok: false, codigo: 'RPC_ERROR', mensaje };
    }

    const parse = uuidSchema.safeParse(data);
    if (!parse.success) {
      return {
        ok: false,
        codigo: 'VALIDACION_RESPUESTA',
        mensaje: 'Identificador de solicitud inválido.',
      };
    }

    return { ok: true, dato: parse.data };
  } catch {
    registrarErrorTecnico({
      categoria: 'desconocido',
      codigo: 'ERROR_CREAR_SOLICITUD_AFILIACION',
      origen: 'crearSolicitudAfiliacion',
    });
    return {
      ok: false,
      codigo: 'ERROR_INTERNO',
      mensaje: 'No pudimos registrar tu solicitud. Por favor intentá nuevamente más tarde.',
    };
  }
}

export interface SolicitudComercioInput {
  razonSocial: string;
  nombreFantasia: string;
  cuit?: string | null | undefined;
  rubroId?: string | null | undefined;
  rubroTexto?: string | null | undefined;
  direccion?: string | null | undefined;
  localidad?: string | null | undefined;
  telefono?: string | null | undefined;
  whatsapp?: string | null | undefined;
  email?: string | null | undefined;
  web?: string | null | undefined;
  instagram?: string | null | undefined;
  facebook?: string | null | undefined;
  contactoNombre: string;
  contactoApellido: string;
  contactoDni: string;
  contactoTelefono: string;
  politicaVersion?: string | undefined;
}

/**
 * Creates a public merchant adhesion request.
 * Uses the admin client to call fn_crear_solicitud_comercio.
 */
export async function crearSolicitudComercio(
  input: SolicitudComercioInput,
): Promise<Resultado<string>> {
  try {
    const admin = crearClienteAdmin();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any -- rpc dispatch
    const { data, error } = await (admin.rpc as any)('fn_crear_solicitud_comercio', {
      p_razon_social: input.razonSocial,
      p_nombre_fantasia: input.nombreFantasia,
      p_cuit: input.cuit ?? null,
      p_rubro_id: input.rubroId ?? null,
      p_rubro_texto: input.rubroTexto ?? null,
      p_direccion: input.direccion ?? null,
      p_localidad: input.localidad ?? 'Bahía Blanca',
      p_telefono: input.telefono ?? null,
      p_whatsapp: input.whatsapp ?? null,
      p_email: input.email ?? null,
      p_web: input.web ?? null,
      p_instagram: input.instagram ?? null,
      p_facebook: input.facebook ?? null,
      p_contacto_nombre: input.contactoNombre,
      p_contacto_apellido: input.contactoApellido,
      p_contacto_dni: input.contactoDni,
      p_contacto_telefono: input.contactoTelefono,
      p_politica_version: input.politicaVersion ?? 'v1',
    });

    if (error) {
      const mensaje = traducirError(error, {
        origen: 'rpc:fn_crear_solicitud_comercio',
        registrarDetalle: registrarErrorTecnico,
      });
      return { ok: false, codigo: 'RPC_ERROR', mensaje };
    }

    const parse = uuidSchema.safeParse(data);
    if (!parse.success) {
      return {
        ok: false,
        codigo: 'VALIDACION_RESPUESTA',
        mensaje: 'Identificador de solicitud inválido.',
      };
    }

    return { ok: true, dato: parse.data };
  } catch {
    registrarErrorTecnico({
      categoria: 'desconocido',
      codigo: 'ERROR_CREAR_SOLICITUD_COMERCIO',
      origen: 'crearSolicitudComercio',
    });
    return {
      ok: false,
      codigo: 'ERROR_INTERNO',
      mensaje: 'No pudimos registrar tu solicitud. Por favor intentá nuevamente más tarde.',
    };
  }
}

// ---------------------------------------------------------------------------
// Panel Management (Authenticated, capacity-protected)
// ---------------------------------------------------------------------------

/**
 * Approves a membership application.
 * Required capacity: 'solicitudes.afiliacion.gestionar'.
 */
export async function aprobarSolicitudAfiliacion(
  solicitudId: string,
  empresaId?: string | null | undefined,
): Promise<Resultado<ResultadoAprobacionAfiliacion>> {
  return callRpc(
    'rpc_aprobar_solicitud_afiliacion',
    {
      p_id: solicitudId,
      p_empresa: empresaId ?? null,
    },
    aprobacionAfiliacionSchema,
  );
}

/**
 * Approves a merchant adhesion request.
 * Required capacity: 'solicitudes.comercio.gestionar'.
 */
export async function aprobarSolicitudComercio(
  solicitudId: string,
  rubroId?: string | null | undefined,
  publicar = false,
): Promise<Resultado<ResultadoAprobacionComercio>> {
  return callRpc(
    'rpc_aprobar_solicitud_comercio',
    {
      p_id: solicitudId,
      p_rubro: rubroId ?? null,
      p_publicar: publicar,
    },
    aprobacionComercioSchema,
  );
}

/**
 * Rejects a membership or merchant adhesion request with a mandatory reason.
 */
export async function rechazarSolicitud(
  tipo: 'afiliacion' | 'comercio',
  solicitudId: string,
  motivo: string,
): Promise<Resultado<null>> {
  return callRpcVoid('rpc_rechazar_solicitud', {
    p_tipo: tipo,
    p_id: solicitudId,
    p_motivo: motivo,
  });
}
