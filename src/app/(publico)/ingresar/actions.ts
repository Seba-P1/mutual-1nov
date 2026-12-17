'use server';

import { redirect } from 'next/navigation';

import { emailSinteticoPorDni } from '@/lib/auth/identidad';
import { obtenerZonaDefaultPorRoles, RUTA_CAMBIAR_CLAVE } from '@/lib/config';
import {
  CONFIG_RATE_LIMIT_LOGIN,
  obtenerIpCliente,
  UMBRAL_CAPTCHA_LOGIN,
} from '@/lib/seguridad/rate-limit';
import {
  consultarRateLimitPersistente,
  registrarEventoRateLimitPersistente,
} from '@/lib/seguridad/rate-limit-persistente';
import { verificarTurnstile } from '@/lib/seguridad/turnstile';
import { crearClienteServidor } from '@/lib/supabase/server';
import { loginDniSchema, loginEmailSchema } from '@/lib/validacion/schemas';

// ---------------------------------------------------------------------------
// Login actions
// ---------------------------------------------------------------------------

export type EstadoLogin = {
  error?: string;
  requiereCaptcha?: boolean;
};

function mensajeBloqueo(reintentarEnSegundos: number): string {
  const minutos = Math.max(1, Math.ceil(reintentarEnSegundos / 60));
  return `Demasiados intentos fallidos. Por favor, esperá ${minutos} minuto${minutos !== 1 ? 's' : ''} antes de reintentar.`;
}

function resolverDestinoPostLogin(appMetadata?: Record<string, unknown>): string {
  if (appMetadata?.debe_cambiar_clave === true) {
    return RUTA_CAMBIAR_CLAVE;
  }

  const roles = (appMetadata?.roles as string[]) ?? [];
  return obtenerZonaDefaultPorRoles(roles);
}

/**
 * Login for affiliates and merchant users: DNI + password.
 * Only failed login attempts count toward the persistent rate limit (`login_dni:${ip}`).
 */
export async function loginConDni(
  _estadoPrevio: EstadoLogin,
  formData: FormData,
): Promise<EstadoLogin> {
  const ip = await obtenerIpCliente();
  const claveRl = `login_dni:${ip}`;
  const rlActual = await consultarRateLimitPersistente(claveRl, CONFIG_RATE_LIMIT_LOGIN);

  if (!rlActual.permitido) {
    return {
      error: mensajeBloqueo(rlActual.reintentarEnSegundos),
      requiereCaptcha: true,
    };
  }

  const requiereCaptcha = rlActual.intentosActuales >= UMBRAL_CAPTCHA_LOGIN;
  if (requiereCaptcha) {
    const captcha = await verificarTurnstile({
      token: formData.get('cf-turnstile-response')?.toString(),
      ip,
    });
    if (!captcha.valido) {
      return {
        error: captcha.mensaje ?? 'Completá la verificación anti-robots.',
        requiereCaptcha: true,
      };
    }
  }

  const datos = loginDniSchema.safeParse({
    dni: formData.get('dni'),
    password: formData.get('password'),
  });

  if (!datos.success) {
    return {
      error: datos.error.issues[0]?.message ?? 'Datos inválidos.',
      requiereCaptcha,
    };
  }

  const supabase = await crearClienteServidor();

  const { error } = await supabase.auth.signInWithPassword({
    email: emailSinteticoPorDni(datos.data.dni),
    password: datos.data.password,
  });

  if (error) {
    const registro = await registrarEventoRateLimitPersistente(claveRl, CONFIG_RATE_LIMIT_LOGIN);
    if (!registro.permitido) {
      return {
        error: mensajeBloqueo(registro.reintentarEnSegundos),
        requiereCaptcha: true,
      };
    }
    return {
      error: 'DNI o contraseña incorrectos.',
      requiereCaptcha: registro.intentosActuales >= UMBRAL_CAPTCHA_LOGIN,
    };
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  redirect(resolverDestinoPostLogin(user?.app_metadata));
}

/**
 * Login for staff and institutional users: email + password.
 * Only failed login attempts count toward `login_email:${ip}`.
 */
export async function loginConEmail(
  _estadoPrevio: EstadoLogin,
  formData: FormData,
): Promise<EstadoLogin> {
  const ip = await obtenerIpCliente();
  const claveRl = `login_email:${ip}`;
  const rlActual = await consultarRateLimitPersistente(claveRl, CONFIG_RATE_LIMIT_LOGIN);

  if (!rlActual.permitido) {
    return {
      error: mensajeBloqueo(rlActual.reintentarEnSegundos),
      requiereCaptcha: true,
    };
  }

  const requiereCaptcha = rlActual.intentosActuales >= UMBRAL_CAPTCHA_LOGIN;
  if (requiereCaptcha) {
    const captcha = await verificarTurnstile({
      token: formData.get('cf-turnstile-response')?.toString(),
      ip,
    });
    if (!captcha.valido) {
      return {
        error: captcha.mensaje ?? 'Completá la verificación anti-robots.',
        requiereCaptcha: true,
      };
    }
  }

  const datos = loginEmailSchema.safeParse({
    email: formData.get('email'),
    password: formData.get('password'),
  });

  if (!datos.success) {
    return {
      error: datos.error.issues[0]?.message ?? 'Datos inválidos.',
      requiereCaptcha,
    };
  }

  const supabase = await crearClienteServidor();

  const { error } = await supabase.auth.signInWithPassword({
    email: datos.data.email,
    password: datos.data.password,
  });

  if (error) {
    const registro = await registrarEventoRateLimitPersistente(claveRl, CONFIG_RATE_LIMIT_LOGIN);
    if (!registro.permitido) {
      return {
        error: mensajeBloqueo(registro.reintentarEnSegundos),
        requiereCaptcha: true,
      };
    }
    return {
      error: 'Email o contraseña incorrectos.',
      requiereCaptcha: registro.intentosActuales >= UMBRAL_CAPTCHA_LOGIN,
    };
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  redirect(resolverDestinoPostLogin(user?.app_metadata));
}

/**
 * Sign out: clears the Supabase session and redirects to login.
 */
export async function cerrarSesion(): Promise<never> {
  const supabase = await crearClienteServidor();
  await supabase.auth.signOut();
  redirect('/ingresar');
}
