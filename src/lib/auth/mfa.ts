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

/**
 * Pure helper to determine whether the given user has an active `super_admin` role.
 */
export function esSuperAdminActivo(
  roles: ReadonlyArray<{ rol: string; activo: boolean }>,
): boolean {
  return roles.some((r) => r.rol === 'super_admin' && r.activo);
}

/**
 * Removes all MFA factors and recovery code hashes for a target user via service_role
 * and records an immutable entry in `public.auditoria`.
 * Caller MUST verify `super_admin` role before invoking this function.
 */
export async function restablecerMfaDeUsuario(params: {
  targetUserId: string;
  actorId: string;
}): Promise<{ ok: boolean; mensaje: string; factoresEliminados?: number }> {
  const admin = crearClienteAdmin();

  const { data: userData, error: getErr } = await admin.auth.admin.getUserById(params.targetUserId);
  if (getErr || !userData?.user) {
    return { ok: false, mensaje: 'No se encontró el usuario en el sistema de autenticación.' };
  }

  const { data: factorsData, error: listErr } = await admin.auth.admin.mfa.listFactors({
    userId: params.targetUserId,
  });
  if (listErr) {
    return {
      ok: false,
      mensaje: `No se pudieron consultar los factores de doble factor: ${listErr.message}`,
    };
  }

  const factores = factorsData?.factors ?? [];
  const tipos = factores.map((f) => f.factor_type);
  let eliminados = 0;

  for (const factor of factores) {
    const { error: delErr } = await admin.auth.admin.mfa.deleteFactor({
      id: factor.id,
      userId: params.targetUserId,
    });
    if (delErr) {
      return {
        ok: false,
        mensaje: `No se pudo eliminar un factor MFA (${factor.id}): ${delErr.message}`,
      };
    }
    eliminados += 1;
  }

  const metaActual = (userData.user.app_metadata ?? {}) as Record<string, unknown>;
  const { error: updErr } = await admin.auth.admin.updateUserById(params.targetUserId, {
    app_metadata: {
      ...metaActual,
      [KEY_RECOVERY_HASHES]: [],
    },
  });

  if (updErr) {
    return {
      ok: false,
      mensaje: `Se quitaron los factores, pero no se pudieron limpiar los códigos de recuperación: ${updErr.message}`,
    };
  }

  // Record immutable audit event
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error: auditErr } = await (admin.from('auditoria') as any).insert({
    actor_id: params.actorId,
    accion: 'MFA_RESTABLECER',
    entidad: 'auth.users',
    entidad_id: params.targetUserId,
    antes: {
      factores_eliminados: eliminados,
      tipos,
    },
    despues: {
      factores_activos: 0,
      codigos_recuperacion: 0,
    },
    origen: 'panel/usuarios',
  });

  if (auditErr) {
    return {
      ok: false,
      mensaje: `Se restableció el doble factor, pero falló el registro de auditoría: ${auditErr.message}`,
    };
  }

  return {
    ok: true,
    factoresEliminados: eliminados,
    mensaje:
      eliminados > 0
        ? `Segundo factor restablecido (${eliminados} ${eliminados === 1 ? 'dispositivo eliminado' : 'dispositivos eliminados'}). En su próximo ingreso deberá configurarlo nuevamente.`
        : 'El usuario no tenía factores activos; se limpiaron los códigos de recuperación.',
  };
}
