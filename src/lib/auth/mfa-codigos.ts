import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';

const ALFABETO_CODIGO = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

/**
 * Generates single-use human-readable recovery codes (format XXXX-XXXX).
 */
export function generarCodigosRecuperacion(cantidad = 8): string[] {
  const codigos: string[] = [];

  for (let i = 0; i < cantidad; i += 1) {
    const bytes = randomBytes(8);
    let limpio = '';
    for (let j = 0; j < 8; j += 1) {
      limpio += ALFABETO_CODIGO[(bytes[j] ?? 0) % ALFABETO_CODIGO.length];
    }
    codigos.push(`${limpio.slice(0, 4)}-${limpio.slice(4, 8)}`);
  }

  return codigos;
}

/**
 * Normalizes a user-submitted recovery code (uppercase, strips spaces/hyphens).
 */
export function normalizarCodigoRecuperacion(codigo: string): string {
  return codigo
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '');
}

/**
 * Computes the SHA-256 hex digest of a normalized recovery code.
 */
export function hashearCodigoRecuperacion(codigo: string): string {
  const normalizado = normalizarCodigoRecuperacion(codigo);
  return createHash('sha256').update(normalizado, 'utf8').digest('hex');
}

/**
 * Constant-time lookup and single-use consumption of a recovery code against stored SHA-256 hashes.
 */
export function consumirHashCodigoRecuperacion(
  codigoIngresado: string,
  hashesGuardados: readonly string[],
): { valido: boolean; hashesRestantes: string[] } {
  const normalizado = normalizarCodigoRecuperacion(codigoIngresado);
  if (normalizado.length < 6) {
    return { valido: false, hashesRestantes: [...hashesGuardados] };
  }

  const hashBuscadoBuf = Buffer.from(hashearCodigoRecuperacion(normalizado), 'hex');
  let indiceEncontrado = -1;

  for (let i = 0; i < hashesGuardados.length; i += 1) {
    const actual = hashesGuardados[i];
    if (!actual || actual.length !== 64) continue;
    try {
      const actualBuf = Buffer.from(actual, 'hex');
      if (
        actualBuf.length === hashBuscadoBuf.length &&
        timingSafeEqual(actualBuf, hashBuscadoBuf)
      ) {
        indiceEncontrado = i;
        break;
      }
    } catch {
      // Ignore malformed hash entry
    }
  }

  if (indiceEncontrado === -1) {
    return { valido: false, hashesRestantes: [...hashesGuardados] };
  }

  const hashesRestantes = hashesGuardados.filter((_, idx) => idx !== indiceEncontrado);
  return { valido: true, hashesRestantes };
}
