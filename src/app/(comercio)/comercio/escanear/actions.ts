'use server';

import { requireCapacidad } from '@/lib/auth/guardas';
import { verificarTokenQr } from '@/lib/credencial/token';
import { identificarAfiliado, type ResultadoIdentificacion } from '@/lib/rpc/credencial';
import { firmarFotoAfiliado } from '@/lib/storage/firmas';
import { crearClienteAdmin } from '@/lib/supabase/admin';
import { crearClienteServidor } from '@/lib/supabase/server';

export type ResultadoEscaneo =
  { ok: true; datos: ResultadoIdentificacion } | { ok: false; mensaje: string };

/**
 * Registra un escaneo con token QR vencido en uso_credencial y auditoría.
 */
async function registrarEscaneoVencido(params: {
  afiliadoId: string;
  sucursalId?: string | undefined;
}): Promise<void> {
  try {
    const supabase = await crearClienteServidor();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return;

    let comercioId: string | null = null;
    let sucursalId = params.sucursalId ?? null;

    if (sucursalId) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { data: suc } = await (supabase.from('sucursales') as any)
        .select('comercio_id')
        .eq('id', sucursalId)
        .maybeSingle();
      if (suc?.comercio_id) {
        comercioId = suc.comercio_id;
      }
    }

    if (!comercioId) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { data: rol } = await (supabase.from('usuario_rol') as any)
        .select('comercio_id, sucursal_id')
        .eq('usuario_id', user.id)
        .eq('activo', true)
        .not('comercio_id', 'is', null)
        .maybeSingle();

      if (rol?.comercio_id) {
        comercioId = rol.comercio_id;
        if (!sucursalId && rol.sucursal_id) {
          sucursalId = rol.sucursal_id;
        }
      }
    }

    if (comercioId) {
      const admin = crearClienteAdmin();
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      await (admin.from('uso_credencial') as any).insert({
        comercio_id: comercioId,
        sucursal_id: sucursalId,
        vendedor_id: user.id,
        afiliado_id: params.afiliadoId,
        via: 'qr',
        resultado: 'vencida',
      });

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      await (admin.from('auditoria') as any).insert({
        actor_id: user.id,
        accion: 'CONSULTA_AFILIADO_VENCIDA',
        entidad: 'afiliados',
        entidad_id: params.afiliadoId,
        despues: { via: 'qr', resultado: 'vencida' },
        origen: 'web',
      });
    }
  } catch (err) {
    console.error('Error registrando escaneo vencido en uso_credencial:', err);
  }
}

/**
 * Server action that verifies a scanned QR token and retrieves the affiliate's commercial discount.
 * Enforces server-side cryptographic HMAC verification and expiration check with timingSafeEqual
 * BEFORE any database or RPC call.
 */
export async function verificarCredencialQrAction(
  token: string,
  sucursalId?: string | undefined,
): Promise<ResultadoEscaneo> {
  await requireCapacidad('comercio.cotizar');

  if (!token || typeof token !== 'string') {
    return { ok: false, mensaje: 'Código QR no reconocido.' };
  }

  // 1. Verificar firma criptográfica y expiración del QR en el servidor
  const verificacion = await verificarTokenQr(token);

  if (!verificacion.valido) {
    if (verificacion.motivo === 'vencido') {
      // Registrar en uso_credencial con resultado 'vencida'
      await registrarEscaneoVencido({
        afiliadoId: verificacion.afiliadoId,
        sucursalId,
      });

      return {
        ok: false,
        mensaje: 'El código QR ha vencido. Solicitá al afiliado que actualice su pantalla.',
      };
    }

    // Token sin firma, alterado o identificador de afiliado "crudo"
    return {
      ok: false,
      mensaje: 'El código QR no es válido o fue alterado.',
    };
  }

  // 2. Token verificado válidamente: llamar a rpc_identificar_afiliado
  const resRpc = await identificarAfiliado({
    afiliadoId: verificacion.afiliadoId,
    sucursalId,
  });

  if (!resRpc.ok) {
    return { ok: false, mensaje: resRpc.mensaje };
  }

  if (resRpc.dato.encontrado && resRpc.dato.foto_path) {
    const urlFirmada = await firmarFotoAfiliado(resRpc.dato.foto_path);
    return {
      ok: true,
      datos: { ...resRpc.dato, foto_path: urlFirmada },
    };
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
  await requireCapacidad('comercio.cotizar');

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

  if (resRpc.dato.encontrado && resRpc.dato.foto_path) {
    const urlFirmada = await firmarFotoAfiliado(resRpc.dato.foto_path);
    return {
      ok: true,
      datos: { ...resRpc.dato, foto_path: urlFirmada },
    };
  }

  return { ok: true, datos: resRpc.dato };
}
