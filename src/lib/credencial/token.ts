import 'server-only';

import { obtenerEntornoServidor } from '@/lib/entorno/servidor';

// Duración por defecto del QR: 120 segundos (2 minutos) según doc 18
const ROTACION_SEGUNDOS_DEFAULT = 120;

interface PayloadQr {
  /** ID del afiliado (UUID) */
  a: string;
  /** Timestamp de emisión (ms) */
  t: number;
  /** Timestamp de expiración (ms) */
  exp: number;
}

/**
 * Obtiene la clave criptográfica para HMAC-SHA256 usando la Service Role Key o un secreto del entorno.
 */
async function obtenerClaveHmac(): Promise<CryptoKey> {
  const env = obtenerEntornoServidor();
  const secret = env.SUPABASE_SERVICE_ROLE_KEY;
  const encoder = new TextEncoder();
  const keyData = encoder.encode(secret);

  return crypto.subtle.importKey('raw', keyData, { name: 'HMAC', hash: 'SHA-256' }, false, [
    'sign',
    'verify',
  ]);
}

/**
 * Genera un token QR firmado con vencimiento corto (HMAC-SHA256).
 * Formato del token: `base64url(payload).base64url(firma)`
 */
export async function firmarTokenQr(
  afiliadoId: string,
  rotacionSegundos = ROTACION_SEGUNDOS_DEFAULT,
): Promise<{ token: string; expiraEnMs: number }> {
  const ahora = Date.now();
  const expiraEnMs = ahora + rotacionSegundos * 1000;

  const payload: PayloadQr = {
    a: afiliadoId,
    t: ahora,
    exp: expiraEnMs,
  };

  const payloadStr = JSON.stringify(payload);
  const payloadB64 = Buffer.from(payloadStr).toString('base64url');

  const key = await obtenerClaveHmac();
  const signatureBuffer = await crypto.subtle.sign('HMAC', key, Buffer.from(payloadB64));

  const signatureB64 = Buffer.from(signatureBuffer).toString('base64url');
  const token = `${payloadB64}.${signatureB64}`;

  return { token, expiraEnMs };
}

export type ResultadoVerificacionToken =
  { valido: true; afiliadoId: string } | { valido: false; motivo: 'invalido' | 'vencido' };

/**
 * Verifica la firma criptográfica y el tiempo de expiración del token QR.
 */
export async function verificarTokenQr(token: string): Promise<ResultadoVerificacionToken> {
  try {
    const partes = token.split('.');
    if (partes.length !== 2 || !partes[0] || !partes[1]) {
      return { valido: false, motivo: 'invalido' };
    }

    const [payloadB64, signatureB64] = partes;
    const key = await obtenerClaveHmac();
    const signatureBuffer = Buffer.from(signatureB64, 'base64url');

    const signatureOk = await crypto.subtle.verify(
      'HMAC',
      key,
      signatureBuffer,
      Buffer.from(payloadB64),
    );

    if (!signatureOk) {
      return { valido: false, motivo: 'invalido' };
    }

    const payloadStr = Buffer.from(payloadB64, 'base64url').toString('utf-8');
    const payload = JSON.parse(payloadStr) as PayloadQr;

    if (!payload.a || typeof payload.exp !== 'number') {
      return { valido: false, motivo: 'invalido' };
    }

    if (Date.now() > payload.exp) {
      return { valido: false, motivo: 'vencido' };
    }

    return { valido: true, afiliadoId: payload.a };
  } catch {
    return { valido: false, motivo: 'invalido' };
  }
}
