'use server';

import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { z } from 'zod';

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

  const roles = (user?.app_metadata?.roles as string[] | undefined) ?? [];
  const estadoAcceso = user?.app_metadata?.estado_acceso as string | undefined;

  if (roles.length === 0) {
    await supabase.auth.signOut();
    if (estadoAcceso === 'pendiente') {
      return {
        error:
          'Tu solicitud de acceso todavía está pendiente de verificación. Apenas sea aprobada vas a poder ingresar.',
      };
    }
    if (estadoAcceso === 'rechazado') {
      return {
        error:
          'Tu solicitud de acceso fue rechazada. Comunicate con la oficina de la Mutual para regularizarla.',
      };
    }
    return {
      error: 'Tu cuenta todavía no tiene un rol asignado. Comunicate con la Mutual.',
    };
  }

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

export type EstadoRecuperacion = {
  error?: string;
  ok?: string;
};

const emailRecuperacionSchema = z.string().trim().email('Ingresá un correo electrónico válido.');

const CONFIG_RATE_LIMIT_RECUPERACION = {
  maxIntentos: 5,
  ventanaSegundos: 15 * 60,
};

/**
 * Requests a Supabase Auth password recovery email for staff/email accounts.
 * Always returns the same confirmation text when the request succeeds to avoid user enumeration.
 */
export async function solicitarRecuperacionClave(
  _estadoPrevio: EstadoRecuperacion,
  formData: FormData,
): Promise<EstadoRecuperacion> {
  const emailRaw = formData.get('email')?.toString() ?? '';
  const validacion = emailRecuperacionSchema.safeParse(emailRaw);

  if (!validacion.success) {
    return {
      error: validacion.error.issues[0]?.message ?? 'Ingresá un correo electrónico válido.',
    };
  }

  const ip = await obtenerIpCliente();
  const claveRl = `recuperar_clave:${ip}`;
  const rl = await registrarEventoRateLimitPersistente(claveRl, CONFIG_RATE_LIMIT_RECUPERACION);

  if (!rl.permitido) {
    const minutos = Math.max(1, Math.ceil(rl.reintentarEnSegundos / 60));
    return {
      error: `Hiciste varias solicitudes seguidas. Esperá ${minutos} minuto${minutos !== 1 ? 's' : ''} y volvé a intentar.`,
    };
  }

  const hdrs = await headers();
  const host = hdrs.get('x-forwarded-host') ?? hdrs.get('host') ?? 'localhost:3000';
  const proto =
    hdrs.get('x-forwarded-proto') ??
    (host.startsWith('localhost') || host.startsWith('127.0.0.1') ? 'http' : 'https');
  const redirectTo = `${proto}://${host}/api/auth/callback?next=/cambiar-clave`;

  const supabase = await crearClienteServidor();
  const { error } = await supabase.auth.resetPasswordForEmail(validacion.data, { redirectTo });

  if (error) {
    const msg = error.message.toLowerCase();
    if (msg.includes('rate') || error.status === 429) {
      return {
        error:
          'Se alcanzó el límite temporal de envíos de correo. Esperá unos minutos antes de reintentar.',
      };
    }
    return {
      error:
        'No pudimos enviar el correo de recuperación en este momento. Verificá que el correo esté habilitado o pedile ayuda al administrador.',
    };
  }

  return {
    ok: 'Si ese correo está registrado en el sistema, te enviamos un enlace para restablecer tu contraseña. Revisá tu bandeja de entrada y spam.',
  };
}

/**
 * Sign out: clears the Supabase session and redirects to login.
 */
export async function cerrarSesion(): Promise<never> {
  const supabase = await crearClienteServidor();
  await supabase.auth.signOut();
  redirect('/ingresar');
}
