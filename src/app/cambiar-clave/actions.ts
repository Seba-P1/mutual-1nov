'use server';

import { redirect } from 'next/navigation';
import { z } from 'zod';

import { sincronizarRolesAuth } from '@/lib/auth/activacion';
import { obtenerZonaDefaultPorRoles, RUTA_LOGIN } from '@/lib/config';
import { crearClienteServidor } from '@/lib/supabase/server';

const schemaCambioClave = z
  .object({
    password: z
      .string()
      .min(8, 'La contraseña nueva debe tener al menos 8 caracteres.')
      .max(72, 'La contraseña es demasiado larga.')
      .regex(/[A-Za-z]/, 'Incluí al menos una letra.')
      .regex(/[0-9]/, 'Incluí al menos un número.'),
    confirmarPassword: z.string(),
  })
  .refine((datos) => datos.password === datos.confirmarPassword, {
    message: 'Las contraseñas no coinciden.',
    path: ['confirmarPassword'],
  });

export type EstadoCambioClave = {
  error?: string;
};

export async function cambiarClaveAction(
  _estadoPrevio: EstadoCambioClave,
  formData: FormData,
): Promise<EstadoCambioClave> {
  const supabase = await crearClienteServidor();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(RUTA_LOGIN);
  }

  const parse = schemaCambioClave.safeParse({
    password: formData.get('password'),
    confirmarPassword: formData.get('confirmarPassword'),
  });

  if (!parse.success) {
    return { error: parse.error.issues[0]?.message ?? 'Revisá los datos ingresados.' };
  }

  const { error: updateError } = await supabase.auth.updateUser({
    password: parse.data.password,
  });

  if (updateError) {
    return { error: 'No pudimos actualizar tu contraseña. Intentá con otra clave.' };
  }

  let roles: string[] = [];
  try {
    roles = await sincronizarRolesAuth(user.id, { debeCambiarClave: false });
    await supabase.auth.refreshSession();
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Error actualizando el estado de tu cuenta.';
    return { error: msg };
  }

  redirect(obtenerZonaDefaultPorRoles(roles));
}
