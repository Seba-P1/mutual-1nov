'use server';

import { redirect } from 'next/navigation';

import { crearClienteServidor } from '@/lib/supabase/server';
import { RUTAS_ZONA } from '@/lib/config';
import { loginDniSchema, loginEmailSchema } from '@/lib/validacion/schemas';
import { obtenerIpCliente, verificarRateLimit } from '@/lib/seguridad/rate-limit';

// ---------------------------------------------------------------------------
// Internal email generation for DNI-based login
// ---------------------------------------------------------------------------

/**
 * Generates a synthetic internal email from a DNI. Affiliates and merchant
 * users authenticate with DNI + password, but Supabase Auth requires an
 * email. This email is never displayed, sent, or persisted outside Auth.
 */
function emailSintetico(dni: string): string {
  return `${dni}@interno.mutual.local`;
}

// ---------------------------------------------------------------------------
// Login actions
// ---------------------------------------------------------------------------

export type EstadoLogin = {
  error?: string;
};

const CONFIG_RATE_LIMIT_LOGIN = {
  maxIntentos: 5,
  ventanaSegundos: 15 * 60, // 15 minutos
};

/**
 * Login for affiliates and merchant users: DNI + password.
 * The DNI is converted to a synthetic internal email for Supabase Auth.
 */
export async function loginConDni(
  _estadoPrevio: EstadoLogin,
  formData: FormData,
): Promise<EstadoLogin> {
  const ip = await obtenerIpCliente();
  const rl = verificarRateLimit(`login:${ip}`, CONFIG_RATE_LIMIT_LOGIN);
  if (!rl.permitido) {
    const minutos = Math.ceil(rl.reintentarEnSegundos / 60);
    return {
      error: `Demasiados intentos fallidos. Por favor, esperá ${minutos} minuto${minutos !== 1 ? 's' : ''} antes de reintentar.`,
    };
  }

  const datos = loginDniSchema.safeParse({
    dni: formData.get('dni'),
    password: formData.get('password'),
  });

  if (!datos.success) {
    return { error: datos.error.issues[0]?.message ?? 'Datos inválidos.' };
  }

  const supabase = await crearClienteServidor();

  const { error } = await supabase.auth.signInWithPassword({
    email: emailSintetico(datos.data.dni),
    password: datos.data.password,
  });

  if (error) {
    // Generic message — never reveal if the DNI exists or not
    return { error: 'DNI o contraseña incorrectos.' };
  }

  // Resolve redirect based on user roles
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const roles = (user?.app_metadata?.roles as string[]) ?? [];

  if (roles.some((r) => ['admin_comercio', 'vendedor'].includes(r))) {
    redirect(RUTAS_ZONA.comercio);
  }

  redirect(RUTAS_ZONA.afiliado);
}

/**
 * Login for staff (mutual employees): email + password.
 * Staff accounts require MFA (TOTP) — handled in a follow-up step.
 */
export async function loginConEmail(
  _estadoPrevio: EstadoLogin,
  formData: FormData,
): Promise<EstadoLogin> {
  const ip = await obtenerIpCliente();
  const rl = verificarRateLimit(`login:${ip}`, CONFIG_RATE_LIMIT_LOGIN);
  if (!rl.permitido) {
    const minutos = Math.ceil(rl.reintentarEnSegundos / 60);
    return {
      error: `Demasiados intentos fallidos. Por favor, esperá ${minutos} minuto${minutos !== 1 ? 's' : ''} antes de reintentar.`,
    };
  }

  const datos = loginEmailSchema.safeParse({
    email: formData.get('email'),
    password: formData.get('password'),
  });

  if (!datos.success) {
    return { error: datos.error.issues[0]?.message ?? 'Datos inválidos.' };
  }

  const supabase = await crearClienteServidor();

  const { error } = await supabase.auth.signInWithPassword({
    email: datos.data.email,
    password: datos.data.password,
  });

  if (error) {
    return { error: 'Email o contraseña incorrectos.' };
  }

  redirect(RUTAS_ZONA.panel);
}

/**
 * Sign out: clears the Supabase session and redirects to login.
 */
export async function cerrarSesion(): Promise<never> {
  const supabase = await crearClienteServidor();
  await supabase.auth.signOut();
  redirect('/ingresar');
}
