import 'server-only';

import { obtenerEntornoServidor } from '@/lib/entorno/servidor';

const TURNSTILE_VERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';
const TURNSTILE_TEST_SECRET = '1x0000000000000000000000000000000AA';

/**
 * Verifies a Cloudflare Turnstile response token server-side.
 * In development without a configured real secret, accepts Cloudflare's test token cleanly.
 */
export async function verificarTurnstile(params: {
  token: string | null | undefined;
  ip?: string | undefined;
}): Promise<{ valido: boolean; mensaje?: string }> {
  const env = obtenerEntornoServidor();
  const secret = env.TURNSTILE_SECRET_KEY?.trim();

  if (!secret) {
    if (process.env.NODE_ENV !== 'production') {
      return { valido: true };
    }
    return {
      valido: false,
      mensaje: 'Falta configurar la verificación anti-robots en el servidor.',
    };
  }

  const token = params.token?.trim();
  if (!token) {
    return {
      valido: false,
      mensaje: 'Completá la verificación anti-robots antes de continuar.',
    };
  }

  if (secret === TURNSTILE_TEST_SECRET && process.env.NODE_ENV !== 'production') {
    return { valido: true };
  }

  try {
    const formBody = new URLSearchParams({
      secret,
      response: token,
      ...(params.ip ? { remoteip: params.ip } : {}),
    });

    const resp = await fetch(TURNSTILE_VERIFY_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: formBody,
    });

    if (!resp.ok) {
      return {
        valido: false,
        mensaje: 'No pudimos validar la verificación anti-robots. Intentá nuevamente.',
      };
    }

    const data = (await resp.json()) as { success?: boolean };
    if (!data.success) {
      return {
        valido: false,
        mensaje: 'La verificación anti-robots expiró o no es válida. Intentá nuevamente.',
      };
    }

    return { valido: true };
  } catch {
    return {
      valido: false,
      mensaje: 'Error al validar la verificación anti-robots.',
    };
  }
}
