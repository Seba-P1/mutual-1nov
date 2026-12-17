import 'server-only';

import {
  verificarRateLimit,
  type RateLimitConfig,
  type RateLimitResultado,
} from '@/lib/seguridad/rate-limit';
import { crearClienteAdmin } from '@/lib/supabase/admin';

function esTablaFaltante(error: { code?: string; message?: string } | null): boolean {
  if (!error) return false;
  return (
    error.code === '42P01' ||
    error.code === 'PGRST205' ||
    Boolean(error.message?.includes('rate_limit_eventos'))
  );
}

/**
 * Checks the current number of recorded events within the sliding window WITHOUT recording a new attempt.
 * Useful for login (where only failed attempts are recorded) and progressive CAPTCHA thresholds.
 */
export async function consultarRateLimitPersistente(
  clave: string,
  config: RateLimitConfig,
): Promise<RateLimitResultado & { intentosActuales: number }> {
  const ahora = Date.now();
  const ventanaMs = config.ventanaSegundos * 1000;
  const desdeIso = new Date(ahora - ventanaMs).toISOString();

  try {
    const admin = crearClienteAdmin();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await (admin.from('rate_limit_eventos') as any)
      .select('created_at')
      .eq('clave', clave)
      .gte('created_at', desdeIso)
      .order('created_at', { ascending: true });

    if (error) {
      if (process.env.NODE_ENV !== 'production' && esTablaFaltante(error)) {
        return {
          permitido: true,
          restante: config.maxIntentos,
          reintentarEnSegundos: 0,
          intentosActuales: 0,
        };
      }
      throw new Error(error.message);
    }

    const eventos = (data ?? []) as Array<{ created_at: string }>;
    const intentosActuales = eventos.length;

    if (intentosActuales >= config.maxIntentos) {
      const masViejoMs = new Date(eventos[0]?.created_at ?? ahora).getTime();
      const reintentarEnSegundos = Math.max(1, Math.ceil((masViejoMs + ventanaMs - ahora) / 1000));
      return {
        permitido: false,
        restante: 0,
        reintentarEnSegundos,
        intentosActuales,
      };
    }

    return {
      permitido: true,
      restante: config.maxIntentos - intentosActuales,
      reintentarEnSegundos: 0,
      intentosActuales,
    };
  } catch (err) {
    if (process.env.NODE_ENV !== 'production') {
      return {
        permitido: true,
        restante: config.maxIntentos,
        reintentarEnSegundos: 0,
        intentosActuales: 0,
      };
    }
    console.error('Error consultando rate limit persistente:', err);
    return {
      permitido: false,
      restante: 0,
      reintentarEnSegundos: 60,
      intentosActuales: config.maxIntentos,
    };
  }
}

/**
 * Persists an event (failed login or public submission) in Postgres and returns the updated count.
 */
export async function registrarEventoRateLimitPersistente(
  clave: string,
  config: RateLimitConfig,
): Promise<RateLimitResultado & { intentosActuales: number }> {
  const ahora = Date.now();
  const ventanaMs = config.ventanaSegundos * 1000;
  const desdeIso = new Date(ahora - ventanaMs).toISOString();

  try {
    const admin = crearClienteAdmin();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error: errInsert } = await (admin.from('rate_limit_eventos') as any).insert({
      clave,
    });

    if (errInsert) {
      if (process.env.NODE_ENV !== 'production' && esTablaFaltante(errInsert)) {
        const mem = verificarRateLimit(clave, config);
        return { ...mem, intentosActuales: config.maxIntentos - mem.restante };
      }
      throw new Error(errInsert.message);
    }

    // Opportunistic cleanup of old events for this key
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (admin.from('rate_limit_eventos') as any)
      .delete()
      .eq('clave', clave)
      .lt('created_at', desdeIso);

    return consultarRateLimitPersistente(clave, config);
  } catch (err) {
    if (process.env.NODE_ENV !== 'production') {
      const mem = verificarRateLimit(clave, config);
      return { ...mem, intentosActuales: config.maxIntentos - mem.restante };
    }
    console.error('Error registrando rate limit persistente:', err);
    return {
      permitido: false,
      restante: 0,
      reintentarEnSegundos: 60,
      intentosActuales: config.maxIntentos,
    };
  }
}

/**
 * Checks and records an attempt in one step (for public forms where every submission counts).
 */
export async function verificarYRegistrarRateLimitPersistente(
  clave: string,
  config: RateLimitConfig,
): Promise<RateLimitResultado> {
  const estado = await consultarRateLimitPersistente(clave, config);
  if (!estado.permitido) {
    return estado;
  }

  try {
    const admin = crearClienteAdmin();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error } = await (admin.from('rate_limit_eventos') as any).insert({ clave });
    if (error) {
      if (process.env.NODE_ENV !== 'production' && esTablaFaltante(error)) {
        return verificarRateLimit(clave, config);
      }
      throw new Error(error.message);
    }
    return {
      permitido: true,
      restante: Math.max(0, estado.restante - 1),
      reintentarEnSegundos: 0,
    };
  } catch (err) {
    if (process.env.NODE_ENV !== 'production') {
      return verificarRateLimit(clave, config);
    }
    console.error('Error en rate limit persistente:', err);
    return { permitido: false, restante: 0, reintentarEnSegundos: 60 };
  }
}
