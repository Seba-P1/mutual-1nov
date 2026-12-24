'use server';

import { z } from 'zod';

import { emailSinteticoPorDni, normalizarDni } from '@/lib/auth/identidad';
import { aprobarSolicitudAcceso } from '@/lib/auth/solicitudes-acceso';
import {
  coincideAfiliadoParaAutoAprobacion,
  coincideComercioAdminParaAutoAprobacion,
} from '@/lib/auth/verificacion-alta';
import { obtenerIpCliente } from '@/lib/seguridad/rate-limit';
import { registrarEventoRateLimitPersistente } from '@/lib/seguridad/rate-limit-persistente';
import { verificarTurnstile } from '@/lib/seguridad/turnstile';
import { crearClienteAdmin } from '@/lib/supabase/admin';

const CONFIG_RATE_LIMIT_ACTIVAR = {
  maxIntentos: 8,
  ventanaSegundos: 15 * 60,
};

const baseSchema = z
  .object({
    tipo: z.enum(['afiliado', 'comercio_admin', 'comercio_vendedor', 'empresa']),
    dni: z
      .string()
      .transform((v) => normalizarDni(v))
      .refine((v) => /^\d{6,9}$/.test(v), 'Ingresá un DNI válido (6 a 9 dígitos, sin puntos).'),
    nombre: z.string().trim().min(2, 'Ingresá tu nombre.').max(80),
    apellido: z.string().trim().min(2, 'Ingresá tu apellido.').max(80),
    telefono: z.string().trim().min(7, 'Ingresá un teléfono o WhatsApp de contacto.').max(30),
    emailContacto: z
      .string()
      .trim()
      .optional()
      .transform((v) => (v && v.length > 0 ? v : undefined))
      .refine((v) => !v || z.string().email().safeParse(v).success, 'Ingresá un correo válido.'),
    cargo: z.string().trim().max(80).optional(),
    empresaId: z.string().uuid().optional(),
    comercioId: z.string().uuid().optional(),
    sucursalId: z.string().uuid().optional(),
    direccionSucursal: z.string().trim().max(160).optional(),
    password: z
      .string()
      .min(8, 'La contraseña debe tener al menos 8 caracteres.')
      .max(72, 'La contraseña es demasiado larga.')
      .regex(/[A-Za-z]/, 'Incluí al menos una letra en tu contraseña.')
      .regex(/[0-9]/, 'Incluí al menos un número en tu contraseña.'),
    confirmarPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmarPassword, {
    message: 'Las contraseñas no coinciden.',
    path: ['confirmarPassword'],
  })
  .superRefine((d, ctx) => {
    if ((d.tipo === 'comercio_admin' || d.tipo === 'comercio_vendedor') && !d.comercioId) {
      ctx.addIssue({
        code: 'custom',
        path: ['comercioId'],
        message: 'Seleccioná el comercio al que pertenecés.',
      });
    }
    if (
      (d.tipo === 'comercio_admin' || d.tipo === 'comercio_vendedor') &&
      !d.sucursalId &&
      (!d.direccionSucursal || d.direccionSucursal.length < 4)
    ) {
      ctx.addIssue({
        code: 'custom',
        path: ['direccionSucursal'],
        message: 'Elegí tu sucursal o escribí la dirección donde trabajás.',
      });
    }
    if (d.tipo === 'empresa' && !d.empresaId) {
      ctx.addIssue({
        code: 'custom',
        path: ['empresaId'],
        message: 'Seleccioná tu empresa.',
      });
    }
    if (d.tipo === 'empresa' && !d.emailContacto) {
      ctx.addIssue({
        code: 'custom',
        path: ['emailContacto'],
        message: 'Ingresá un correo laboral de contacto para la empresa.',
      });
    }
  });

export type EstadoActivarAcceso = {
  error?: string;
  ok?: string;
};

/**
 * Self-service first-time registration for affiliates, merchant owners/workers,
 * and company contacts. Creates an Auth account with ZERO roles until approved
 * by Mutual staff (or the verified merchant admin for sellers).
 */
export async function crearSolicitudAccesoAction(
  _prev: EstadoActivarAcceso,
  formData: FormData,
): Promise<EstadoActivarAcceso> {
  const ip = await obtenerIpCliente();
  const rl = await registrarEventoRateLimitPersistente(
    `activar_acceso:${ip}`,
    CONFIG_RATE_LIMIT_ACTIVAR,
  );
  if (!rl.permitido) {
    const mins = Math.max(1, Math.ceil(rl.reintentarEnSegundos / 60));
    return {
      error: `Demasiados intentos seguidos. Esperá ${mins} minuto${mins !== 1 ? 's' : ''} antes de reintentar.`,
    };
  }

  const captcha = await verificarTurnstile({
    token: formData.get('cf-turnstile-response')?.toString(),
    ip,
  });
  if (!captcha.valido) {
    return { error: captcha.mensaje ?? 'Completá la verificación anti-robots.' };
  }

  const rawUuid = (v: FormDataEntryValue | null) => {
    const s = v?.toString().trim() ?? '';
    return s.length > 0 ? s : undefined;
  };

  const parsed = baseSchema.safeParse({
    tipo: formData.get('tipo')?.toString() ?? '',
    dni: formData.get('dni')?.toString() ?? '',
    nombre: formData.get('nombre')?.toString() ?? '',
    apellido: formData.get('apellido')?.toString() ?? '',
    telefono: formData.get('telefono')?.toString() ?? '',
    emailContacto: formData.get('emailContacto')?.toString() ?? '',
    cargo: formData.get('cargo')?.toString() ?? undefined,
    empresaId: rawUuid(formData.get('empresaId')),
    comercioId: rawUuid(formData.get('comercioId')),
    sucursalId: rawUuid(formData.get('sucursalId')),
    direccionSucursal: formData.get('direccionSucursal')?.toString() ?? undefined,
    password: formData.get('password')?.toString() ?? '',
    confirmarPassword: formData.get('confirmarPassword')?.toString() ?? '',
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? 'Revisá los datos ingresados.' };
  }

  const datos = parsed.data;
  const admin = crearClienteAdmin();
  const syntheticEmail = emailSinteticoPorDni(datos.dni);

  // 1. Prevent hijacking an existing active profile or duplicating a pending request
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: perfilExistente } = await (admin.from('perfiles') as any)
    .select('id')
    .eq('dni', datos.dni)
    .maybeSingle();

  if (perfilExistente?.id) {
    return {
      error:
        'Ya existe una cuenta registrada para ese DNI. Ingresá desde «Iniciar sesión» o pedí un blanqueo en la oficina de la Mutual.',
    };
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: solicitudPendiente } = await (admin.from('solicitudes_acceso') as any)
    .select('id')
    .eq('dni', datos.dni)
    .eq('tipo', datos.tipo)
    .eq('estado', 'pendiente')
    .maybeSingle();

  if (solicitudPendiente?.id) {
    return {
      error:
        'Ya enviaste una solicitud pendiente con ese DNI. Aguardá la verificación de la Mutual.',
    };
  }

  // 2. Create Auth user with the user's own chosen password and ZERO roles
  const { data: created, error: createErr } = await admin.auth.admin.createUser({
    email: syntheticEmail,
    password: datos.password,
    email_confirm: true,
    user_metadata: {
      nombre: datos.nombre,
      apellido: datos.apellido,
      dni: datos.dni,
      tipo_solicitud: datos.tipo,
    },
    app_metadata: {
      roles: [],
      estado_acceso: 'pendiente',
      debe_cambiar_clave: false,
    },
  });

  if (createErr || !created?.user) {
    const msg = createErr?.message?.toLowerCase() ?? '';
    if (msg.includes('already') || msg.includes('exists') || msg.includes('registered')) {
      return {
        error:
          'Ya existe una solicitud o cuenta para ese DNI. Si olvidaste tu clave, comunicate con la oficina de la Mutual.',
      };
    }
    return {
      error:
        'No pudimos registrar tu solicitud en este momento. Intentá nuevamente en unos minutos.',
    };
  }

  const userId = created.user.id;

  // 3. Persist pending request row (rolls back Auth user on failure)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const tablaSolicitudes = admin.from('solicitudes_acceso') as any;
  const { data: solicitudCreada, error: insertErr } = await tablaSolicitudes
    .insert({
      usuario_id: userId,
      tipo: datos.tipo,
      estado: 'pendiente',
      dni: datos.dni,
      nombre: datos.nombre,
      apellido: datos.apellido,
      telefono: datos.telefono,
      email_contacto: datos.emailContacto ?? null,
      cargo: datos.cargo?.trim() || null,
      empresa_id: datos.tipo === 'empresa' ? (datos.empresaId ?? null) : null,
      comercio_id:
        datos.tipo === 'comercio_admin' || datos.tipo === 'comercio_vendedor'
          ? (datos.comercioId ?? null)
          : null,
      sucursal_id:
        datos.tipo === 'comercio_admin' || datos.tipo === 'comercio_vendedor'
          ? (datos.sucursalId ?? null)
          : null,
      direccion_sucursal:
        datos.tipo === 'comercio_admin' || datos.tipo === 'comercio_vendedor'
          ? datos.direccionSucursal?.trim() || null
          : null,
    })
    .select('id')
    .single();

  if (insertErr || !solicitudCreada?.id) {
    await admin.auth.admin.deleteUser(userId).catch(() => {});
    return {
      error: 'No pudimos guardar tu solicitud. Verificá los datos e intentá nuevamente.',
    };
  }

  // 4. Auto-approve when submitted data matches verified records on file.
  //    Companies (`empresa`) ALWAYS remain pending for manual Mutual review.
  let puedeAutoAprobar = false;

  if (datos.tipo === 'afiliado') {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data: afi } = await (admin.from('afiliados') as any)
      .select('perfil_id, nombre, apellido, telefono_whatsapp, email')
      .eq('dni', datos.dni)
      .maybeSingle();

    if (afi) {
      puedeAutoAprobar = coincideAfiliadoParaAutoAprobacion({
        input: {
          nombre: datos.nombre,
          apellido: datos.apellido,
          telefono: datos.telefono,
          emailContacto: datos.emailContacto,
        },
        registro: afi,
      });
    }
  } else if (datos.tipo === 'comercio_admin' && datos.comercioId) {
    const [comRes, sucRes, adminRes] = await Promise.all([
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (admin.from('comercios') as any)
        .select('telefono, whatsapp, email')
        .eq('id', datos.comercioId)
        .maybeSingle(),
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (admin.from('sucursales') as any)
        .select('telefono, whatsapp')
        .eq('comercio_id', datos.comercioId)
        .eq('activa', true),
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (admin.from('usuario_rol') as any)
        .select('id')
        .eq('comercio_id', datos.comercioId)
        .eq('rol', 'admin_comercio')
        .eq('activo', true)
        .limit(1),
    ]);

    if (comRes.data) {
      puedeAutoAprobar = coincideComercioAdminParaAutoAprobacion({
        yaTieneAdminActivo: Array.isArray(adminRes.data) && adminRes.data.length > 0,
        input: {
          telefono: datos.telefono,
          emailContacto: datos.emailContacto,
        },
        comercio: comRes.data,
        sucursales: (sucRes.data ?? []) as Array<{
          telefono: string | null;
          whatsapp: string | null;
        }>,
      });
    }
  }

  if (puedeAutoAprobar) {
    const autoRes = await aprobarSolicitudAcceso({
      solicitudId: solicitudCreada.id as string,
      revisorId: null,
    });
    if (autoRes.ok) {
      return {
        ok: '¡Datos verificados automáticamente! Tu cuenta ya está activa: ya podés ingresar con tu DNI y la contraseña que elegiste.',
      };
    }
  }

  return {
    ok:
      datos.tipo === 'comercio_vendedor'
        ? '¡Solicitud registrada! Tu cuenta ya quedó creada con tu contraseña. Apenas el responsable del comercio te habilite en su equipo vas a poder ingresar con tu DNI.'
        : datos.tipo === 'empresa'
          ? '¡Solicitud registrada! Por seguridad, los accesos de empresas se revisan manualmente en la Mutual. Apenas la aprueben vas a poder ingresar con tu DNI.'
          : '¡Solicitud registrada! Como algún dato no coincidió automáticamente con el padrón, la dejamos en revisión rápida para no bloquear tu alta.',
  };
}
