'use server';

import { revalidatePath } from 'next/cache';

import { requireCapacidad } from '@/lib/auth/guardas';
import { crearClienteServidor } from '@/lib/supabase/server';

function generarSlug(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export async function crearRubroAction(formData: FormData): Promise<{
  ok: boolean;
  mensaje: string;
}> {
  const usuario = await requireCapacidad('contenido.editar');
  const nombre = String(formData.get('nombre') ?? '').trim();
  const slugInput = String(formData.get('slug') ?? '').trim();
  const orden = Number.parseInt(String(formData.get('orden') ?? '0'), 10) || 0;

  if (nombre.length < 2) {
    return { ok: false, mensaje: 'El nombre del rubro debe tener al menos 2 caracteres.' };
  }

  const slug = generarSlug(slugInput || nombre);
  if (!slug) {
    return { ok: false, mensaje: 'No se pudo generar un identificador (slug) válido.' };
  }

  const supabase = await crearClienteServidor();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data, error } = await (supabase.from('rubros') as any)
    .insert({ nombre, slug, orden, activo: true })
    .select('id')
    .single();

  if (error || !data) {
    return { ok: false, mensaje: error?.message ?? 'No se pudo crear el rubro.' };
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  await (supabase.from('auditoria') as any).insert({
    actor_id: usuario.id,
    accion: 'RUBRO_CREAR',
    entidad: 'rubros',
    entidad_id: (data as { id: string }).id,
    despues: { nombre, slug, orden },
  });

  revalidatePath('/panel/rubros');
  revalidatePath('/directorio');
  revalidatePath('/');
  return { ok: true, mensaje: `Rubro «${nombre}» creado.` };
}

export async function actualizarRubroAction(formData: FormData): Promise<{
  ok: boolean;
  mensaje: string;
}> {
  const usuario = await requireCapacidad('contenido.editar');
  const id = String(formData.get('id') ?? '').trim();
  const nombre = String(formData.get('nombre') ?? '').trim();
  const orden = Number.parseInt(String(formData.get('orden') ?? '0'), 10) || 0;
  const activo = formData.get('activo') === 'true' || formData.get('activo') === 'on';

  if (!id || nombre.length < 2) {
    return { ok: false, mensaje: 'Datos inválidos para actualizar el rubro.' };
  }

  const supabase = await crearClienteServidor();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (supabase.from('rubros') as any)
    .update({ nombre, orden, activo })
    .eq('id', id);

  if (error) {
    return { ok: false, mensaje: error.message };
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  await (supabase.from('auditoria') as any).insert({
    actor_id: usuario.id,
    accion: 'RUBRO_ACTUALIZAR',
    entidad: 'rubros',
    entidad_id: id,
    despues: { nombre, orden, activo },
  });

  revalidatePath('/panel/rubros');
  revalidatePath('/directorio');
  revalidatePath('/');
  return { ok: true, mensaje: `Rubro «${nombre}» actualizado.` };
}

export async function eliminarRubroAction(id: string): Promise<{
  ok: boolean;
  mensaje: string;
}> {
  const usuario = await requireCapacidad('contenido.editar');
  if (!id) return { ok: false, mensaje: 'Rubro inválido.' };

  const supabase = await crearClienteServidor();
  // Check associated merchants first
  const { count } = await supabase
    .from('comercios')
    .select('id', { count: 'exact', head: true })
    .eq('rubro_id', id);

  if ((count ?? 0) > 0) {
    return {
      ok: false,
      mensaje: `No se puede eliminar porque tiene ${count} comercio(s) asociado(s). Podés desactivarlo.`,
    };
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (supabase.from('rubros') as any).delete().eq('id', id);
  if (error) {
    return { ok: false, mensaje: error.message };
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  await (supabase.from('auditoria') as any).insert({
    actor_id: usuario.id,
    accion: 'RUBRO_ELIMINAR',
    entidad: 'rubros',
    entidad_id: id,
  });

  revalidatePath('/panel/rubros');
  revalidatePath('/directorio');
  revalidatePath('/');
  return { ok: true, mensaje: 'Rubro eliminado correctamente.' };
}
