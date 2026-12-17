import { headers } from 'next/headers';

interface RateLimitRegistro {
  intentos: number[];
}

// In-memory sliding window store
const almacenRateLimit = new Map<string, RateLimitRegistro>();

// Periodic garbage collection every 5 minutes to prevent memory leak
const INTERVALO_LIMPIEZA_MS = 5 * 60 * 1000;
let ultimaLimpieza = Date.now();

function limpiarRegistrosExpirados(ahora: number, ventanaMs: number) {
  if (ahora - ultimaLimpieza < INTERVALO_LIMPIEZA_MS) return;
  ultimaLimpieza = ahora;

  const limiteExpiracion = ahora - ventanaMs;
  for (const [clave, registro] of almacenRateLimit.entries()) {
    const validos = registro.intentos.filter((t) => t > limiteExpiracion);
    if (validos.length === 0) {
      almacenRateLimit.delete(clave);
    } else {
      registro.intentos = validos;
    }
  }
}

export interface RateLimitConfig {
  /** Maximum number of allowed attempts in the window */
  maxIntentos: number;
  /** Window duration in seconds */
  ventanaSegundos: number;
}

export interface RateLimitResultado {
  permitido: boolean;
  restante: number;
  reintentarEnSegundos: number;
}

/**
 * Checks and records an attempt for a given identifier key using a sliding window algorithm.
 */
export function verificarRateLimit(clave: string, config: RateLimitConfig): RateLimitResultado {
  const ahora = Date.now();
  const ventanaMs = config.ventanaSegundos * 1000;
  const ventanaInicio = ahora - ventanaMs;

  limpiarRegistrosExpirados(ahora, ventanaMs);

  let registro = almacenRateLimit.get(clave);
  if (!registro) {
    registro = { intentos: [] };
    almacenRateLimit.set(clave, registro);
  }

  // Filter timestamps within the current window
  registro.intentos = registro.intentos.filter((t) => t > ventanaInicio);

  if (registro.intentos.length >= config.maxIntentos) {
    const intentoMasViejo = registro.intentos[0] ?? ahora;
    const reintentarEnMs = intentoMasViejo + ventanaMs - ahora;
    const reintentarEnSegundos = Math.max(1, Math.ceil(reintentarEnMs / 1000));

    return {
      permitido: false,
      restante: 0,
      reintentarEnSegundos,
    };
  }

  // Record this attempt
  registro.intentos.push(ahora);

  return {
    permitido: true,
    restante: config.maxIntentos - registro.intentos.length,
    reintentarEnSegundos: 0,
  };
}

/**
 * Extracts client IP address safely from request headers.
 */
export async function obtenerIpCliente(): Promise<string> {
  try {
    const headersList = await headers();
    const forwardedFor = headersList.get('x-forwarded-for');
    if (forwardedFor) {
      const primeraIp = forwardedFor.split(',')[0]?.trim();
      if (primeraIp) return primeraIp;
    }

    const realIp = headersList.get('x-real-ip');
    if (realIp) return realIp.trim();

    const cfIp = headersList.get('cf-connecting-ip');
    if (cfIp) return cfIp.trim();
  } catch {
    // If called outside Next.js request context (e.g. testing)
  }

  return '127.0.0.1';
}

export const CONFIG_RATE_LIMIT_LOGIN: RateLimitConfig = {
  maxIntentos: 5,
  ventanaSegundos: 15 * 60, // 15 minutos
};

export const UMBRAL_CAPTCHA_LOGIN = 3;

/**
 * Reset memory store (useful for test isolation).
 */
export function _limpiarAlmacenParaPruebas(): void {
  almacenRateLimit.clear();
}
