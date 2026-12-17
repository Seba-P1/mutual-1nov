'use server';

import { randomUUID } from 'node:crypto';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';

import { activarCuentaAfiliado, type ResultadoActivacionAcceso } from '@/lib/auth/activacion';
import { requireCapacidad, requireUsuario } from '@/lib/auth/guardas';
import { BUCKETS } from '@/lib/config';
import type {
  FilaPadronImportar as FilaPadronImportarBase,
  ResultadoAnalisisPadron,
} from '@/lib/importador/padron';
import { analizarArchivoPadronServidor } from '@/lib/importador/padron-servidor';
import { consultarDnisExistentes, consultarEmpresas } from '@/lib/queries/panel';
import { rpcAgregarAliasEmpresa } from '@/lib/rpc/empresas';
import { firmarObjetoPrivado } from '@/lib/storage/firmas';
import { crearClienteAdmin } from '@/lib/supabase/admin';
import { crearClienteServidor } from '@/lib/supabase/server';
import type { Database } from '@/types/db.types';

type EstadoAfiliado = Database['public']['Enums']['estado_afiliado'];

const schemaAltaAfiliado = z.object({
  dni: z
    .string()
    .trim()
    .regex(/^\d{6,9}$/, 'El DNI debe tener entre 6 y 9 dígitos numéricos.'),
  nombre: z
    .string()
    .trim()
    .min(2, 'El nombre debe tener al menos 2 caracteres.')
    .max(100, 'El nombre es demasiado largo.'),
  apellido: z
    .string()
    .trim()
    .min(2, 'El apellido debe tener al menos 2 caracteres.')
    .max(100, 'El apellido es demasiado largo.'),
  telefono_whatsapp: z
    .string()
    .trim()
    .transform((val) => val.replace(/\D/g, ''))
    .optional()
    .nullable(),
  email: z
    .string()
    .trim()
    .email('El formato del correo electrónico no es válido.')
    .optional()
    .nullable()
    .or(z.literal('')),
  empresa_id: z.string().uuid('Identificador de empresa inválido.').optional().nullable(),
  nro_afiliado: z.string().trim().max(50).optional().nullable(),
  fecha_nacimiento: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Formato de fecha inválido (AAAA-MM-DD).')
    .optional()
    .nullable()
    .or(z.literal('')),
  fecha_alta: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Formato de fecha de alta inválido (AAAA-MM-DD).')
    .optional()
    .nullable()
    .or(z.literal('')),
  estado: z.enum(['activo', 'suspendido', 'baja']).default('activo'),
});

const schemaActualizarAfiliado = z.object({
  id: z.string().uuid(),
  nombre: z.string().trim().min(2).max(100),
  apellido: z.string().trim().min(2).max(100),
  cuil: z
    .string()
    .trim()
    .transform((v) => v.replace(/\D/g, ''))
    .refine((v) => v === '' || /^\d{11}$/.test(v), 'El CUIL debe tener 11 dígitos.')
    .optional()
    .nullable(),
  domicilio: z.string().trim().max(200).optional().nullable(),
  localidad: z.string().trim().max(100).optional().nullable(),
  telefono_whatsapp: z.string().trim().optional().nullable(),
  email: z.string().trim().email().optional().nullable().or(z.literal('')),
  empresa_id: z.string().uuid().optional().nullable(),
  nro_afiliado: z.string().trim().max(50).optional().nullable(),
  estado: z.enum(['activo', 'suspendido', 'baja']),
});

export type ResultadoAccion = {
  ok: boolean;
  mensaje: string;
  errores?: Record<string, string[]>;
};

/**
 * Creates an affiliate manually from the staff panel.
 */
export async function crearAfiliadoManualAction(
  _prevState: unknown,
  formData: FormData,
): Promise<ResultadoAccion> {
  await requireCapacidad('afiliados.editar');
  const usuario = await requireUsuario();

  const datosCrudos = {
    dni: formData.get('dni'),
    nombre: formData.get('nombre'),
    apellido: formData.get('apellido'),
    telefono_whatsapp: formData.get('telefono_whatsapp') || null,
    email: formData.get('email') || null,
    empresa_id: formData.get('empresa_id') || null,
    nro_afiliado: formData.get('nro_afiliado') || null,
    fecha_nacimiento: formData.get('fecha_nacimiento') || null,
    fecha_alta: formData.get('fecha_alta') || null,
    estado: formData.get('estado') || 'activo',
  };

  const parse = schemaAltaAfiliado.safeParse(datosCrudos);
  if (!parse.success) {
    return {
      ok: false,
      mensaje: 'Revisá los datos ingresados en el formulario.',
      errores: parse.error.flatten().fieldErrors,
    };
  }

  const {
    dni,
    nombre,
    apellido,
    telefono_whatsapp,
    email,
    empresa_id,
    nro_afiliado,
    fecha_nacimiento,
    fecha_alta,
    estado,
  } = parse.data;

  // Verify unique DNI
  const [existente] = await consultarDnisExistentes([dni]);
  if (existente) {
    return {
      ok: false,
      mensaje: `Ya existe un afiliado registrado con el DNI ${dni}.`,
    };
  }

  const supabase = await crearClienteServidor();

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: nuevo, error: errorInsert } = await (supabase.from('afiliados') as any)
    .insert({
      dni,
      nombre,
      apellido,
      telefono_whatsapp: telefono_whatsapp || null,
      email: email || null,
      empresa_id: empresa_id || null,
      nro_afiliado: nro_afiliado || null,
      fecha_nacimiento: fecha_nacimiento || null,
      estado: estado as EstadoAfiliado,
      fecha_alta: fecha_alta || new Date().toISOString().split('T')[0],
    })
    .select('id')
    .single();

  if (errorInsert || !nuevo) {
    console.error('Error insertando afiliado:', errorInsert?.message);
    return {
      ok: false,
      mensaje: 'No se pudo guardar el afiliado en la base de datos.',
    };
  }

  // Record audit
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  await (supabase.from('auditoria') as any).insert({
    actor_id: usuario.id,
    accion: 'ALTA_AFILIADO_MANUAL',
    entidad: 'afiliados',
    entidad_id: (nuevo as { id: string }).id,
    despues: {
      dni,
      nombre,
      apellido,
      empresa_id,
      estado,
    },
  });

  revalidatePath('/panel/afiliados');
  revalidatePath('/panel');

  return {
    ok: true,
    mensaje: `Afiliado ${nombre} ${apellido} registrado correctamente.`,
  };
}

/**
 * Updates an affiliate's profile, company or status.
 */
export async function actualizarAfiliadoAction(
  _prevState: unknown,
  formData: FormData,
): Promise<ResultadoAccion> {
  await requireCapacidad('afiliados.editar');
  const usuario = await requireUsuario();

  const datosCrudos = {
    id: formData.get('id'),
    nombre: formData.get('nombre'),
    apellido: formData.get('apellido'),
    cuil: formData.get('cuil') || null,
    domicilio: formData.get('domicilio') || null,
    localidad: formData.get('localidad') || null,
    telefono_whatsapp: formData.get('telefono_whatsapp') || null,
    email: formData.get('email') || null,
    empresa_id: formData.get('empresa_id') || null,
    nro_afiliado: formData.get('nro_afiliado') || null,
    estado: formData.get('estado'),
  };

  const parse = schemaActualizarAfiliado.safeParse(datosCrudos);
  if (!parse.success) {
    return {
      ok: false,
      mensaje: 'Datos inválidos para actualizar el afiliado.',
      errores: parse.error.flatten().fieldErrors,
    };
  }

  const {
    id,
    nombre,
    apellido,
    cuil,
    domicilio,
    localidad,
    telefono_whatsapp,
    email,
    empresa_id,
    nro_afiliado,
    estado,
  } = parse.data;

  const supabase = await crearClienteServidor();

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error: errorUpdate } = await (supabase.from('afiliados') as any)
    .update({
      nombre,
      apellido,
      cuil: cuil || null,
      domicilio: domicilio || null,
      localidad: localidad || null,
      telefono_whatsapp: telefono_whatsapp || null,
      email: email || null,
      empresa_id: empresa_id || null,
      nro_afiliado: nro_afiliado || null,
      estado: estado as EstadoAfiliado,
    })
    .eq('id', id);

  if (errorUpdate) {
    console.error('Error actualizando afiliado:', errorUpdate.message);
    return {
      ok: false,
      mensaje: 'No se pudieron guardar los cambios del afiliado.',
    };
  }

  // Audit
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  await (supabase.from('auditoria') as any).insert({
    actor_id: usuario.id,
    accion: 'MODIFICACION_AFILIADO',
    entidad: 'afiliados',
    entidad_id: id,
    despues: {
      nombre,
      apellido,
      empresa_id,
      estado,
    },
  });

  revalidatePath('/panel/afiliados');
  revalidatePath('/panel');

  return {
    ok: true,
    mensaje: `Datos de ${nombre} ${apellido} actualizados correctamente.`,
  };
}

export type FilaPadronImportar = FilaPadronImportarBase;

export interface ResultadoImportacionLote {
  ok: boolean;
  mensaje: string;
  insertados: number;
  actualizados: number;
  errores: string[];
}

export type ResultadoAnalisisArchivoAction =
  { ok: true; datos: ResultadoAnalisisPadron } | { ok: false; mensaje: string };

/**
 * Parses and validates an uploaded roster file (.xlsx, .csv, .txt) server-side.
 */
export async function analizarArchivoPadronAction(
  formData: FormData,
): Promise<ResultadoAnalisisArchivoAction> {
  await requireCapacidad('afiliados.editar');

  const archivo = formData.get('archivo');
  const usarFechaHoySinFecha = formData.get('usarFechaHoySinFecha') === 'true';
  const hojaNombre = String(formData.get('hojaNombre') ?? '').trim() || undefined;

  if (!(archivo instanceof File)) {
    return { ok: false, mensaje: 'Seleccioná un archivo válido.' };
  }

  try {
    const empresas = await consultarEmpresas();
    const datos = await analizarArchivoPadronServidor({
      archivo,
      empresas,
      usarFechaHoySinFecha,
      hojaNombre,
    });
    return { ok: true, datos };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'No pudimos leer el archivo de padrón.';
    return { ok: false, mensaje: msg };
  }
}

/**
 * Bulk imports affiliates from a validated CSV or Excel sheet.
 * Enforces G2 safety rules:
 * - New affiliates require a valid `fecha_alta` unless `usarFechaHoySinFecha` is explicitly confirmed.
 * - Existing affiliates keep their original `fecha_alta` unless `actualizarFechaAltaExistentes` is confirmed.
 */
export async function importarPadronLoteAction(
  filas: FilaPadronImportar[],
  modo: 'solo_nuevos' | 'actualizar_existentes' = 'actualizar_existentes',
  opciones?: {
    usarFechaHoySinFecha?: boolean;
    actualizarFechaAltaExistentes?: boolean;
  },
): Promise<ResultadoImportacionLote> {
  await requireCapacidad('afiliados.editar');
  const usuario = await requireUsuario();

  if (!filas || filas.length === 0) {
    return {
      ok: false,
      mensaje: 'No hay filas para importar.',
      insertados: 0,
      actualizados: 0,
      errores: ['Lista vacía'],
    };
  }

  const usarFechaHoySinFecha = Boolean(opciones?.usarFechaHoySinFecha);
  const actualizarFechaAltaExistentes = Boolean(opciones?.actualizarFechaAltaExistentes);
  const hoyIso = new Date().toISOString().slice(0, 10);

  const supabase = await crearClienteServidor();

  // 1. Gather all unique DNIs in this batch
  const dnis = Array.from(new Set(filas.map((f) => f.dni.trim()))).filter((d) =>
    /^\d{6,9}$/.test(d),
  );
  const existentesDni = new Set(await consultarDnisExistentes(dnis));

  let insertados = 0;
  let actualizados = 0;
  const errores: string[] = [];

  const paraInsertar: Database['public']['Tables']['afiliados']['Insert'][] = [];
  const paraActualizar: {
    dni: string;
    data: Database['public']['Tables']['afiliados']['Update'];
  }[] = [];

  for (const f of filas) {
    const dni = f.dni.trim();
    if (!/^\d{6,9}$/.test(dni)) {
      errores.push(`DNI inválido: ${dni}`);
      continue;
    }
    if (!f.nombre?.trim() || !f.apellido?.trim()) {
      errores.push(`Fila con DNI ${dni} omitida: falta nombre o apellido.`);
      continue;
    }

    const estadoValido: EstadoAfiliado =
      f.estado === 'suspendido' || f.estado === 'baja' ? f.estado : 'activo';
    const fechaAltaValida =
      f.fecha_alta && /^\d{4}-\d{2}-\d{2}$/.test(f.fecha_alta) ? f.fecha_alta : null;

    if (existentesDni.has(dni)) {
      if (modo === 'actualizar_existentes') {
        const updateData: Database['public']['Tables']['afiliados']['Update'] = {
          nombre: f.nombre.trim(),
          apellido: f.apellido.trim(),
          empresa_id: f.empresa_id || null,
          telefono_whatsapp: f.telefono_whatsapp ? f.telefono_whatsapp.replace(/\D/g, '') : null,
          email: f.email?.trim() || null,
          nro_afiliado: f.nro_afiliado?.trim() || null,
          cuil: f.cuil || null,
          domicilio: f.domicilio?.trim() || null,
          localidad: f.localidad?.trim() || null,
          fecha_baja: f.fecha_baja || null,
          estado: estadoValido,
        };
        if (actualizarFechaAltaExistentes && fechaAltaValida) {
          updateData.fecha_alta = fechaAltaValida;
        }
        paraActualizar.push({
          dni,
          data: updateData,
        });
      }
    } else {
      const fechaParaAlta = fechaAltaValida ?? (usarFechaHoySinFecha ? hoyIso : null);
      if (!fechaParaAlta) {
        errores.push(`DNI ${dni} omitido: falta fecha de alta.`);
        continue;
      }

      paraInsertar.push({
        dni,
        nombre: f.nombre.trim(),
        apellido: f.apellido.trim(),
        empresa_id: f.empresa_id || null,
        telefono_whatsapp: f.telefono_whatsapp ? f.telefono_whatsapp.replace(/\D/g, '') : null,
        email: f.email?.trim() || null,
        nro_afiliado: f.nro_afiliado?.trim() || null,
        cuil: f.cuil || null,
        domicilio: f.domicilio?.trim() || null,
        localidad: f.localidad?.trim() || null,
        fecha_baja: f.fecha_baja || null,
        estado: estadoValido,
        fecha_alta: fechaParaAlta,
      });
      existentesDni.add(dni); // prevent duplicate within same file
    }
  }

  // Batch insert new records (50 at a time)
  const BATCH_SIZE = 50;
  for (let i = 0; i < paraInsertar.length; i += BATCH_SIZE) {
    const batch = paraInsertar.slice(i, i + BATCH_SIZE);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await (supabase.from('afiliados') as any).insert(batch).select('id');
    if (error) {
      console.error('Error insertando lote de afiliados:', error.message);
      errores.push(`Error en lote de inserción (${i + 1}-${i + batch.length}): ${error.message}`);
    } else {
      insertados += (data as { id: string }[])?.length ?? batch.length;
    }
  }

  // Update existing records individually or in small updates
  for (const item of paraActualizar) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error } = await (supabase.from('afiliados') as any)
      .update(item.data)
      .eq('dni', item.dni);
    if (error) {
      errores.push(`Error actualizando DNI ${item.dni}: ${error.message}`);
    } else {
      actualizados++;
    }
  }

  // Audit record
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  await (supabase.from('auditoria') as any).insert({
    actor_id: usuario.id,
    accion: 'IMPORTACION_PADRON_LOTE',
    entidad: 'afiliados',
    despues: {
      total_procesado: filas.length,
      insertados,
      actualizados,
      errores_conteo: errores.length,
      modo,
    },
  });

  revalidatePath('/panel/afiliados');
  revalidatePath('/panel');

  return {
    ok: errores.length === 0 || insertados > 0 || actualizados > 0,
    mensaje: `Importación completada: ${insertados} altas nuevas, ${actualizados} registros actualizados.`,
    insertados,
    actualizados,
    errores,
  };
}

/**
 * Activates or resets portal access for an affiliate directly from the roster panel.
 */
export async function activarAccesoAfiliadoPanelAction(params: {
  afiliadoId: string;
  dni: string;
  nombre: string;
  telefono: string;
  perfilId?: string | null;
}): Promise<ResultadoActivacionAcceso> {
  await requireCapacidad('afiliados.editar');

  if (!params.telefono || params.telefono.replace(/\D/g, '').length < 8) {
    return {
      ok: false,
      mensaje: 'Ingresá un número de teléfono/WhatsApp válido para enviar la clave temporal.',
    };
  }

  const resultado = await activarCuentaAfiliado(params);
  if (resultado.ok) {
    revalidatePath('/panel/afiliados');
  }
  return resultado;
}

/**
 * Associates an unknown company name from an import file as a permanent alias.
 */
export async function asociarAliasEmpresaDesdeImportadorAction(
  empresaId: string,
  alias: string,
): Promise<{ ok: boolean; mensaje: string }> {
  await requireCapacidad('afiliados.editar');
  const res = await rpcAgregarAliasEmpresa({ p_empresa: empresaId, p_alias: alias });
  if (!res.ok) return { ok: false, mensaje: res.mensaje };
  revalidatePath('/panel/afiliados');
  return { ok: true, mensaje: `Alias "${alias}" guardado correctamente.` };
}

/**
 * Uploads the scanned paper affiliation form to private bucket `fichas-afiliacion`.
 */
export async function subirFichaAfiliacionAction(formData: FormData): Promise<{
  ok: boolean;
  mensaje: string;
}> {
  const usuario = await requireCapacidad('afiliados.editar');
  const afiliadoId = String(formData.get('afiliadoId') ?? '').trim();
  const archivo = formData.get('archivo');

  if (!afiliadoId || !(archivo instanceof File) || archivo.size === 0) {
    return { ok: false, mensaje: 'Seleccioná un archivo JPG, PNG, WebP o PDF válido.' };
  }
  if (archivo.size > 10 * 1024 * 1024) {
    return { ok: false, mensaje: 'El archivo supera los 10 MB.' };
  }

  const ext =
    archivo.type === 'application/pdf'
      ? 'pdf'
      : archivo.type === 'image/png'
        ? 'png'
        : archivo.type === 'image/webp'
          ? 'webp'
          : 'jpg';
  const objectPath = `${afiliadoId}/${randomUUID()}.${ext}`;

  const admin = crearClienteAdmin();
  const { error: uploadErr } = await admin.storage
    .from(BUCKETS.fichas_afiliacion)
    .upload(objectPath, Buffer.from(await archivo.arrayBuffer()), {
      contentType: archivo.type || 'application/octet-stream',
      upsert: false,
    });

  if (uploadErr) {
    return { ok: false, mensaje: `No se pudo subir la ficha: ${uploadErr.message}` };
  }

  const supabase = await crearClienteServidor();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error: dbErr } = await (supabase.from('afiliados') as any)
    .update({ ficha_afiliacion_path: objectPath })
    .eq('id', afiliadoId);

  if (dbErr) {
    return { ok: false, mensaje: dbErr.message };
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  await (supabase.from('auditoria') as any).insert({
    actor_id: usuario.id,
    accion: 'AFILIADO_SUBIR_FICHA',
    entidad: 'afiliados',
    entidad_id: afiliadoId,
    despues: { ficha_afiliacion_path: objectPath },
  });

  revalidatePath('/panel/afiliados');
  return { ok: true, mensaje: 'Ficha de afiliación firmada guardada.' };
}

/**
 * Generates a short-lived 60-second signed URL to view a scanned affiliation form.
 */
export async function obtenerUrlFichaAfiliacionAction(path: string): Promise<{
  ok: boolean;
  url?: string;
  mensaje?: string;
}> {
  await requireCapacidad('afiliados.editar');
  const url = await firmarObjetoPrivado(BUCKETS.fichas_afiliacion, path, 60);
  if (!url) return { ok: false, mensaje: 'No se pudo generar el enlace temporal.' };
  return { ok: true, url };
}
