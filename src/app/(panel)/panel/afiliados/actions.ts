'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';

import { requireCapacidad, requireUsuario } from '@/lib/auth/guardas';
import { consultarDnisExistentes } from '@/lib/queries/panel';
import { crearClienteServidor } from '@/lib/supabase/server';
import type { Database } from '@/types/db.types';

type EstadoAfiliado = Database['public']['Enums']['estado_afiliado'];

const schemaAltaAfiliado = z.object({
  dni: z
    .string()
    .trim()
    .regex(/^\d{7,8}$/, 'El DNI debe tener 7 u 8 dígitos numéricos.'),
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
  estado: z.enum(['activo', 'inactivo', 'suspendido', 'baja']).default('activo'),
});

const schemaActualizarAfiliado = z.object({
  id: z.string().uuid(),
  nombre: z.string().trim().min(2).max(100),
  apellido: z.string().trim().min(2).max(100),
  telefono_whatsapp: z.string().trim().optional().nullable(),
  email: z.string().trim().email().optional().nullable().or(z.literal('')),
  empresa_id: z.string().uuid().optional().nullable(),
  nro_afiliado: z.string().trim().max(50).optional().nullable(),
  estado: z.enum(['activo', 'inactivo', 'suspendido', 'baja']),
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
      fecha_alta: new Date().toISOString().split('T')[0],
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

  const { id, nombre, apellido, telefono_whatsapp, email, empresa_id, nro_afiliado, estado } =
    parse.data;

  const supabase = await crearClienteServidor();

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error: errorUpdate } = await (supabase.from('afiliados') as any)
    .update({
      nombre,
      apellido,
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

export interface FilaPadronImportar {
  dni: string;
  nombre: string;
  apellido: string;
  empresa_id?: string | null;
  telefono_whatsapp?: string | null;
  email?: string | null;
  nro_afiliado?: string | null;
  estado?: 'activo' | 'inactivo';
}

export interface ResultadoImportacionLote {
  ok: boolean;
  mensaje: string;
  insertados: number;
  actualizados: number;
  errores: string[];
}

/**
 * Bulk imports affiliates from a validated CSV sheet.
 */
export async function importarPadronLoteAction(
  filas: FilaPadronImportar[],
  modo: 'solo_nuevos' | 'actualizar_existentes' = 'actualizar_existentes',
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

  const supabase = await crearClienteServidor();

  // 1. Gather all unique DNIs in this batch
  const dnis = Array.from(new Set(filas.map((f) => f.dni.trim()))).filter((d) =>
    /^\d{7,8}$/.test(d),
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
    if (!/^\d{7,8}$/.test(dni)) {
      errores.push(`DNI inválido: ${dni}`);
      continue;
    }
    if (!f.nombre?.trim() || !f.apellido?.trim()) {
      errores.push(`Fila con DNI ${dni} omitida: falta nombre o apellido.`);
      continue;
    }

    if (existentesDni.has(dni)) {
      if (modo === 'actualizar_existentes') {
        paraActualizar.push({
          dni,
          data: {
            nombre: f.nombre.trim(),
            apellido: f.apellido.trim(),
            empresa_id: f.empresa_id || null,
            telefono_whatsapp: f.telefono_whatsapp ? f.telefono_whatsapp.replace(/\D/g, '') : null,
            email: f.email?.trim() || null,
            nro_afiliado: f.nro_afiliado?.trim() || null,
            estado: (f.estado as EstadoAfiliado) || 'activo',
          },
        });
      }
    } else {
      paraInsertar.push({
        dni,
        nombre: f.nombre.trim(),
        apellido: f.apellido.trim(),
        empresa_id: f.empresa_id || null,
        telefono_whatsapp: f.telefono_whatsapp ? f.telefono_whatsapp.replace(/\D/g, '') : null,
        email: f.email?.trim() || null,
        nro_afiliado: f.nro_afiliado?.trim() || null,
        estado: (f.estado as EstadoAfiliado) || 'activo',
        fecha_alta: new Date().toISOString().slice(0, 10),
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
