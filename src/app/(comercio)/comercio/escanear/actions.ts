'use server';

import { verificarTokenQr } from '@/lib/credencial/token';
import { identificarAfiliado, type ResultadoIdentificacion } from '@/lib/rpc/credencial';

export type ResultadoEscaneo =
  { ok: true; datos: ResultadoIdentificacion } | { ok: false; mensaje: string };

/**
 * Server action that verifies a scanned QR token and retrieves the affiliate's commercial discount.
 */
export async function verificarCredencialQrAction(
  token: string,
  sucursalId?: string | undefined,
): Promise<ResultadoEscaneo> {
  if (!token || typeof token !== 'string') {
    return { ok: false, mensaje: 'Código QR no reconocido.' };
  }

  // Verificar firma criptográfica y expiración del QR
  const verificacion = await verificarTokenQr(token);

  if (!verificacion.valido) {
    if (verificacion.motivo === 'vencido') {
      return {
        ok: false,
        mensaje: 'El código QR ha vencido. Solicitá al afiliado que actualice su pantalla.',
      };
    }
    return {
      ok: false,
      mensaje: 'El código QR no es válido o fue alterado.',
    };
  }

  // Llamar al RPC identificar_afiliado para obtener identidad, foto y descuento acordado
  const resRpc = await identificarAfiliado({
    afiliadoId: verificacion.afiliadoId,
    sucursalId,
  });

  if (!resRpc.ok) {
    return { ok: false, mensaje: resRpc.mensaje };
  }

  return { ok: true, datos: resRpc.dato };
}

/**
 * Fallback server action to identify an affiliate by DNI manually.
 */
export async function identificarPorDniAction(
  dni: string,
  sucursalId?: string | undefined,
): Promise<ResultadoEscaneo> {
  const dniLimpio = dni.replace(/\D/g, '');

  if (dniLimpio.length < 6 || dniLimpio.length > 9) {
    return {
      ok: false,
      mensaje: 'Ingresá un número de DNI válido (entre 6 y 9 dígitos).',
    };
  }

  const resRpc = await identificarAfiliado({
    dni: dniLimpio,
    sucursalId,
  });

  if (!resRpc.ok) {
    return { ok: false, mensaje: resRpc.mensaje };
  }

  return { ok: true, datos: resRpc.dato };
}
