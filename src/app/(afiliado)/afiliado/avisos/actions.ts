'use server';

import { revalidatePath } from 'next/cache';

import { requireUsuario } from '@/lib/auth/guardas';
import { crearClienteServidor } from '@/lib/supabase/server';

export async function marcarAvisoLeidoAction(id: string): Promise<{ ok: boolean }> {
  const usuario = await requireUsuario();
  const supabase = await crearClienteServidor();

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (supabase.from('notificaciones') as any)
    .update({ leida: true })
    .eq('id', id)
    .eq('destinatario_id', usuario.id);

  if (error) {
    return { ok: false };
  }

  revalidatePath('/afiliado/avisos');
  return { ok: true };
}

export async function marcarTodosAvisosLeidosAction(): Promise<{ ok: boolean }> {
  const usuario = await requireUsuario();
  const supabase = await crearClienteServidor();

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (supabase.from('notificaciones') as any)
    .update({ leida: true })
    .eq('destinatario_id', usuario.id)
    .eq('leida', false);

  if (error) {
    return { ok: false };
  }

  revalidatePath('/afiliado/avisos');
  return { ok: true };
}
