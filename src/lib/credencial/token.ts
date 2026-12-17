import 'server-only';

import { createHmac, timingSafeEqual } from 'node:crypto';
import { obtenerEntornoServidor } from '@/lib/entorno/servidor';

// Duración por defecto del QR: 120 segundos (2 minutos) según doc 18
const ROTACION_SEGUNDOS_DEFAULT = 120;

export interface PayloadQr {
  /** ID del afiliado (UUID) */
  a: string;
  /** Timestamp de emisión (ms) */
  t: number;
  /** Timestamp de expiración (ms) */
  exp: number;
}

/**
 * Obtiene el secreto dedicado para firma del QR.
 * Garantiza estrictamente que no sea la clave service_role.
 */
export function obtenerSecretoQr(): string {
  const env = obtenerEntornoServidor();
  const secret = env.QR_SIGNING_SECRET;

  if (!secret || secret.trim().length === 0) {
    throw new Error('Falta configurar la variable de entorno QR_SIGNING_SECRET.');
  }

  if (secret === env.SUPABASE_SERVICE_ROLE_KEY) {
    throw new Error('El secreto del QR no puede ser la clave service_role.');
  }

  return secret;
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

  const secret = obtenerSecretoQr();
  const hmac = createHmac('sha256', secret);
  hmac.update(payloadB64);
  const signatureBuffer = hmac.digest();
  const signatureB64 = signatureBuffer.toString('base64url');

  const token = `${payloadB64}.${signatureB64}`;

  return { token, expiraEnMs };
}

export type ResultadoVerificacionToken =
  | { valido: true; afiliadoId: string }
  | { valido: false; motivo: 'vencido'; afiliadoId: string }
  | { valido: false; motivo: 'invalido' };

/**
 * Verifica la firma criptográfica y el tiempo de expiración del token QR
 * en el servidor antes de cualquier interacción con la base de datos o RPC.
 *
 * Utiliza comparación en tiempo constante (timingSafeEqual) para mitigar timing attacks.
 */
export async function verificarTokenQr(token: string): Promise<ResultadoVerificacionToken> {
  try {
    if (!token || typeof token !== 'string') {
      return { valido: false, motivo: 'invalido' };
    }

    const partes = token.trim().split('.');
    if (partes.length !== 2 || !partes[0] || !partes[1]) {
      return { valido: false, motivo: 'invalido' };
    }

    const [payloadB64, signatureB64] = partes;
    const secret = obtenerSecretoQr();

    const hmac = createHmac('sha256', secret);
    hmac.update(payloadB64);
    const expectedSignature = hmac.digest();
    const actualSignature = Buffer.from(signatureB64, 'base64url');

    // Comparación en tiempo constante (timingSafeEqual)
    if (
      expectedSignature.length !== actualSignature.length ||
      !timingSafeEqual(expectedSignature, actualSignature)
    ) {
      return { valido: false, motivo: 'invalido' };
    }

    // Firma verificada con éxito: deserializar payload
    const payloadStr = Buffer.from(payloadB64, 'base64url').toString('utf-8');
    const payload = JSON.parse(payloadStr) as Partial<PayloadQr>;

    if (
      !payload.a ||
      typeof payload.a !== 'string' ||
      typeof payload.exp !== 'number' ||
      typeof payload.t !== 'number'
    ) {
      return { valido: false, motivo: 'invalido' };
    }

    // Validar formato UUID del afiliado
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    if (!uuidRegex.test(payload.a)) {
      return { valido: false, motivo: 'invalido' };
    }

    // Verificar vencimiento
    if (Date.now() > payload.exp) {
      return { valido: false, motivo: 'vencido', afiliadoId: payload.a };
    }

    return { valido: true, afiliadoId: payload.a };
  } catch {
    return { valido: false, motivo: 'invalido' };
  }
}
