'use server';

import { z } from 'zod';
import { crearSolicitudAfiliacion } from '@/lib/rpc/solicitudes';
import { obtenerIpCliente } from '@/lib/seguridad/rate-limit';
import { verificarYRegistrarRateLimitPersistente } from '@/lib/seguridad/rate-limit-persistente';
import { verificarTurnstile } from '@/lib/seguridad/turnstile';

const CONFIG_RATE_LIMIT_FORM = {
  maxIntentos: 5,
  ventanaSegundos: 10 * 60, // 10 minutos
};

const afiliacionSchema = z.object({
  nombre: z.string().trim().min(2, 'Ingresá tu nombre.').max(100),
  apellido: z.string().trim().min(2, 'Ingresá tu apellido.').max(100),
  dni: z
    .string()
    .trim()
    .regex(/^[0-9]{6,9}$/, 'Ingresá un DNI válido (6 a 9 números, sin puntos).'),
  telefono: z
    .string()
    .trim()
    .regex(
      /^[0-9+ ()-]{8,20}$/,
      'Ingresá un número de teléfono/WhatsApp válido con código de área.',
    ),
  email: z
    .string()
    .trim()
    .email('Ingresá una dirección de correo electrónico válida.')
    .optional()
    .or(z.literal('')),
  empresaTexto: z.string().trim().max(150).optional().or(z.literal('')),
  consentimiento: z.literal('on', {
    message: 'Debés aceptar la política de privacidad para continuar.',
  }),
});

export interface EstadoFormAfiliacion {
  ok?: boolean;
  mensaje?: string;
  errores?: Record<string, string>;
}

export async function registrarSolicitudAfiliacion(
  _prevState: EstadoFormAfiliacion,
  formData: FormData,
): Promise<EstadoFormAfiliacion> {
  const ip = await obtenerIpCliente();
  const rl = await verificarYRegistrarRateLimitPersistente(
    `solicitud_afiliado:${ip}`,
    CONFIG_RATE_LIMIT_FORM,
  );
  if (!rl.permitido) {
    const minutos = Math.max(1, Math.ceil(rl.reintentarEnSegundos / 60));
    return {
      ok: false,
      mensaje: `Demasiadas solicitudes enviadas desde esta conexión. Por favor, aguardá ${minutos} minuto${minutos !== 1 ? 's' : ''}.`,
    };
  }

  const captcha = await verificarTurnstile({
    token: formData.get('cf-turnstile-response')?.toString(),
    ip,
  });
  if (!captcha.valido) {
    return {
      ok: false,
      mensaje: captcha.mensaje ?? 'Completá la verificación anti-robots antes de continuar.',
    };
  }
  const datosCrudos = {
    nombre: formData.get('nombre'),
    apellido: formData.get('apellido'),
    dni: formData.get('dni'),
    telefono: formData.get('telefono'),
    email: formData.get('email'),
    empresaTexto: formData.get('empresaTexto'),
    consentimiento: formData.get('consentimiento'),
  };

  const validacion = afiliacionSchema.safeParse(datosCrudos);

  if (!validacion.success) {
    const errores: Record<string, string> = {};
    for (const issue of validacion.error.issues) {
      const campo = issue.path[0]?.toString();
      if (campo && !errores[campo]) {
        errores[campo] = issue.message;
      }
    }
    return { ok: false, errores };
  }

  const { nombre, apellido, dni, telefono, email, empresaTexto } = validacion.data;

  const resultado = await crearSolicitudAfiliacion({
    nombre,
    apellido,
    dni,
    telefono,
    email: email && email.length > 0 ? email : null,
    empresaTexto: empresaTexto && empresaTexto.length > 0 ? empresaTexto : null,
    politicaVersion: 'v1',
  });

  if (!resultado.ok) {
    return {
      ok: false,
      mensaje:
        resultado.mensaje ||
        'Ocurrió un error al procesar tu solicitud. Por favor intentá nuevamente.',
    };
  }

  return {
    ok: true,
    mensaje:
      '¡Recibimos tu solicitud correctamente! La secretaría de la Mutual se pondrá en contacto por WhatsApp para verificar tus datos y completar tu alta como afiliado.',
  };
}
