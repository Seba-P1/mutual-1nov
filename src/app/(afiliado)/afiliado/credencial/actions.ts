'use server';

import { requireUsuario } from '@/lib/auth/guardas';
import { consultarAfiliadoPorPerfilId } from '@/lib/queries/afiliados';
import { firmarTokenQr } from '@/lib/credencial/token';

export type ResultadoTokenQr =
  { ok: true; token: string; expiraEnMs: number } | { ok: false; error: string };

/**
 * Server action that generates a signed, time-limited QR token for the authenticated affiliate.
 */
export async function renovarTokenQr(): Promise<ResultadoTokenQr> {
  const usuario = await requireUsuario();
  const afiliado = await consultarAfiliadoPorPerfilId(usuario.id);

  if (!afiliado) {
    return {
      ok: false,
      error: 'No se encontró un registro de afiliado vinculado a tu cuenta.',
    };
  }

  if (afiliado.estado !== 'activo') {
    return {
      ok: false,
      error: 'Tu credencial no se encuentra activa en este momento.',
    };
  }

  const { token, expiraEnMs } = await firmarTokenQr(afiliado.id, 120);

  return {
    ok: true,
    token,
    expiraEnMs,
  };
}
