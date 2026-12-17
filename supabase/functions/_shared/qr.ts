import { tiempoConstanteIgual } from './cors.ts';

const CONTEXTO_ORDEN = 'ORD-v1';

function toBase64Url(bytes: Uint8Array): string {
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

async function firmarMensaje(secreto: string, payload: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(secreto),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(`${CONTEXTO_ORDEN}:${payload}`));
  return toBase64Url(new Uint8Array(sig));
}

export async function emitirTokenOrdenQr(operacionId: string, ttlSegundos = 300): Promise<string> {
  const secreto = Deno.env.get('QR_SIGNING_SECRET') ?? '';
  if (!secreto || secreto === Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')) {
    throw new Error('QR_SIGNING_SECRET no configurado o inválido.');
  }
  const exp = Math.floor(Date.now() / 1000) + ttlSegundos;
  const payload = `${CONTEXTO_ORDEN}.${operacionId}.${exp}`;
  const sig = await firmarMensaje(secreto, payload);
  return `${payload}.${sig}`;
}

export async function verificarTokenOrdenQr(
  token: string,
): Promise<{ valido: true; operacionId: string } | { valido: false; motivo: string }> {
  const secreto = Deno.env.get('QR_SIGNING_SECRET') ?? '';
  if (!secreto || secreto === Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')) {
    return { valido: false, motivo: 'Configuración de firma inválida.' };
  }

  const partes = token.trim().split('.');
  if (partes.length !== 4 || partes[0] !== CONTEXTO_ORDEN) {
    return { valido: false, motivo: 'Formato de QR inválido.' };
  }

  const [, operacionId, expStr, sig] = partes;
  const exp = Number.parseInt(expStr ?? '', 10);
  if (!operacionId || Number.isNaN(exp) || !sig) {
    return { valido: false, motivo: 'Token incompleto.' };
  }

  const payload = `${CONTEXTO_ORDEN}.${operacionId}.${exp}`;
  const esperada = await firmarMensaje(secreto, payload);
  if (!tiempoConstanteIgual(sig, esperada)) {
    return { valido: false, motivo: 'Firma inválida.' };
  }

  if (Math.floor(Date.now() / 1000) > exp) {
    return { valido: false, motivo: 'El código QR venció.' };
  }

  return { valido: true, operacionId };
}
