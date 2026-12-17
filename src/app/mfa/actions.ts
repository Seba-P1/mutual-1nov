'use server';

import { redirect } from 'next/navigation';
import { z } from 'zod';

import {
  emitirYGuardarCodigosRecuperacion,
  consumirCodigoRecuperacionYReiniciarTotp,
} from '@/lib/auth/mfa';
import { obtenerZonaDefaultPorRoles, RUTA_LOGIN } from '@/lib/config';
import { obtenerIpCliente } from '@/lib/seguridad/rate-limit';
import {
  consultarRateLimitPersistente,
  registrarEventoRateLimitPersistente,
} from '@/lib/seguridad/rate-limit-persistente';
import { crearClienteServidor } from '@/lib/supabase/server';

export type EstadoMfa = {
  error?: string;
  codigosRecuperacion?: string[];
};

const CONFIG_RL_MFA = {
  maxIntentos: 8,
  ventanaSegundos: 15 * 60,
};

const totpSchema = z.object({
  factorId: z.string().uuid('Factor MFA inválido.'),
  code: z
    .string()
    .trim()
    .regex(/^[0-9]{6}$/, 'Ingresá el código de 6 dígitos de tu aplicación autenticadora.'),
  esEnrolamiento: z.enum(['0', '1']),
});

const recoverySchema = z.object({
  codigo: z.string().trim().min(6, 'Ingresá un código de recuperación válido.').max(32),
});

export async function verificarTotpAction(
  _prev: EstadoMfa,
  formData: FormData,
): Promise<EstadoMfa> {
  const supabase = await crearClienteServidor();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(RUTA_LOGIN);
  }

  const ip = await obtenerIpCliente();
  const claveRl = `mfa:${ip}:${user.id}`;
  const rlActual = await consultarRateLimitPersistente(claveRl, CONFIG_RL_MFA);
  if (!rlActual.permitido) {
    const min = Math.max(1, Math.ceil(rlActual.reintentarEnSegundos / 60));
    return {
      error: `Demasiados intentos de verificación. Esperá ${min} minuto${min !== 1 ? 's' : ''} antes de reintentar.`,
    };
  }

  const parsed = totpSchema.safeParse({
    factorId: formData.get('factorId'),
    code: formData.get('code'),
    esEnrolamiento: formData.get('esEnrolamiento') === '1' ? '1' : '0',
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? 'Código inválido.' };
  }

  const { error } = await supabase.auth.mfa.challengeAndVerify({
    factorId: parsed.data.factorId,
    code: parsed.data.code,
  });

  if (error) {
    await registrarEventoRateLimitPersistente(claveRl, CONFIG_RL_MFA);
    return {
      error:
        'Código TOTP incorrecto o expirado. Verificá la hora de tu dispositivo e intentá de nuevo.',
    };
  }

  if (parsed.data.esEnrolamiento === '1') {
    const codigosRecuperacion = await emitirYGuardarCodigosRecuperacion(user.id);
    return { codigosRecuperacion };
  }

  const roles = (user.app_metadata?.roles as string[] | undefined) ?? [];
  redirect(obtenerZonaDefaultPorRoles(roles));
}

export async function usarCodigoRecuperacionAction(
  _prev: EstadoMfa,
  formData: FormData,
): Promise<EstadoMfa> {
  const supabase = await crearClienteServidor();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(RUTA_LOGIN);
  }

  const ip = await obtenerIpCliente();
  const claveRl = `mfa_recovery:${ip}:${user.id}`;
  const rlActual = await consultarRateLimitPersistente(claveRl, {
    maxIntentos: 5,
    ventanaSegundos: 15 * 60,
  });
  if (!rlActual.permitido) {
    const min = Math.max(1, Math.ceil(rlActual.reintentarEnSegundos / 60));
    return {
      error: `Demasiados intentos con códigos de recuperación. Esperá ${min} minuto${min !== 1 ? 's' : ''}.`,
    };
  }

  const parsed = recoverySchema.safeParse({
    codigo: formData.get('codigoRecuperacion'),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? 'Código de recuperación inválido.' };
  }

  const res = await consumirCodigoRecuperacionYReiniciarTotp({
    userId: user.id,
    codigo: parsed.data.codigo,
  });

  if (!res.ok) {
    await registrarEventoRateLimitPersistente(claveRl, {
      maxIntentos: 5,
      ventanaSegundos: 15 * 60,
    });
    return { error: res.error ?? 'Código de recuperación inválido.' };
  }

  await supabase.auth.signOut();
  redirect(`${RUTA_LOGIN}?motivo=mfa_reiniciado`);
}
