import 'server-only';

import {
  consumirHashCodigoRecuperacion,
  generarCodigosRecuperacion,
  hashearCodigoRecuperacion,
} from '@/lib/auth/mfa-codigos';
import { crearClienteAdmin } from '@/lib/supabase/admin';
import { crearClienteServidor } from '@/lib/supabase/server';

const KEY_RECOVERY_HASHES = 'mfa_recovery_hashes';

export async function verificarNivelAal2(): Promise<{
  aal2: boolean;
  currentLevel: string | null;
  nextLevel: string | null;
}> {
  const supabase = await crearClienteServidor();
  const { data, error } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
  if (error || !data) {
    return { aal2: false, currentLevel: null, nextLevel: null };
  }
  return {
    aal2: data.currentLevel === 'aal2',
    currentLevel: data.currentLevel,
    nextLevel: data.nextLevel,
  };
}

/**
 * Generates and persists fresh SHA-256 recovery code hashes in `app_metadata`.
 * Returns plaintext codes ONLY once for immediate display to the user.
 */
export async function emitirYGuardarCodigosRecuperacion(userId: string): Promise<string[]> {
  const codigos = generarCodigosRecuperacion(8);
  const hashes = codigos.map((c) => hashearCodigoRecuperacion(c));

  const admin = crearClienteAdmin();
  const { data: userData, error: getErr } = await admin.auth.admin.getUserById(userId);
  if (getErr || !userData.user) {
    throw new Error('No pudimos leer el usuario para guardar códigos de recuperación.');
  }

  const metaActual = (userData.user.app_metadata ?? {}) as Record<string, unknown>;
  const { error: updErr } = await admin.auth.admin.updateUserById(userId, {
    app_metadata: {
      ...metaActual,
      [KEY_RECOVERY_HASHES]: hashes,
    },
  });

  if (updErr) {
    throw new Error(`No pudimos guardar los códigos de recuperación: ${updErr.message}`);
  }

  return codigos;
}

/**
 * Consumes one single-use recovery code, deletes verified TOTP factors via Admin API,
 * and returns remaining recovery codes count.
 */
export async function consumirCodigoRecuperacionYReiniciarTotp(params: {
  userId: string;
  codigo: string;
}): Promise<{ ok: boolean; error?: string; restantes?: number }> {
  const admin = crearClienteAdmin();
  const { data: userData, error: getErr } = await admin.auth.admin.getUserById(params.userId);
  if (getErr || !userData.user) {
    return { ok: false, error: 'No pudimos verificar tu cuenta en este momento.' };
  }

  const metaActual = (userData.user.app_metadata ?? {}) as Record<string, unknown>;
  const rawHashes = Array.isArray(metaActual[KEY_RECOVERY_HASHES])
    ? (metaActual[KEY_RECOVERY_HASHES] as unknown[]).filter(
        (h): h is string => typeof h === 'string',
      )
    : [];

  if (rawHashes.length === 0) {
    return {
      ok: false,
      error:
        'No tenés códigos de recuperación disponibles. Solicitá a Super Admin el reinicio de MFA.',
    };
  }

  const resultado = consumirHashCodigoRecuperacion(params.codigo, rawHashes);
  if (!resultado.valido) {
    return { ok: false, error: 'Código de recuperación inválido o ya utilizado.' };
  }

  const { error: updErr } = await admin.auth.admin.updateUserById(params.userId, {
    app_metadata: {
      ...metaActual,
      [KEY_RECOVERY_HASHES]: resultado.hashesRestantes,
    },
  });

  if (updErr) {
    return { ok: false, error: 'No pudimos registrar el uso del código de recuperación.' };
  }

  const { data: factorsData } = await admin.auth.admin.mfa.listFactors({ userId: params.userId });
  for (const factor of factorsData?.factors ?? []) {
    await admin.auth.admin.mfa.deleteFactor({
      id: factor.id,
      userId: params.userId,
    });
  }

  return { ok: true, restantes: resultado.hashesRestantes.length };
}
