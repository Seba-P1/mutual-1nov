'use server';

import { z } from 'zod';
import { crearSolicitudComercio } from '@/lib/rpc/solicitudes';
import { obtenerIpCliente } from '@/lib/seguridad/rate-limit';
import { verificarYRegistrarRateLimitPersistente } from '@/lib/seguridad/rate-limit-persistente';
import { verificarTurnstile } from '@/lib/seguridad/turnstile';

const CONFIG_RATE_LIMIT_FORM = {
  maxIntentos: 5,
  ventanaSegundos: 10 * 60, // 10 minutos
};

const comercioSchema = z.object({
  razonSocial: z.string().trim().min(2, 'Ingresá la razón social.').max(200),
  nombreFantasia: z.string().trim().min(2, 'Ingresá el nombre comercial o de fantasía.').max(200),
  cuit: z
    .string()
    .trim()
    .regex(/^[0-9]{11}$/, 'Ingresá un CUIT válido de 11 dígitos sin guiones.')
    .optional()
    .or(z.literal('')),
  rubroId: z.string().uuid('Seleccioná un rubro válido.').optional().or(z.literal('')),
  rubroTexto: z.string().trim().max(100).optional().or(z.literal('')),
  direccion: z.string().trim().max(250).optional().or(z.literal('')),
  localidad: z.string().trim().max(100).optional().or(z.literal('')),
  telefono: z.string().trim().max(30).optional().or(z.literal('')),
  whatsapp: z.string().trim().max(30).optional().or(z.literal('')),
  email: z.string().trim().email('Ingresá un email válido.').optional().or(z.literal('')),
  web: z.string().trim().url('Ingresá una URL válida (con https://).').optional().or(z.literal('')),
  instagram: z.string().trim().max(100).optional().or(z.literal('')),
  facebook: z.string().trim().max(100).optional().or(z.literal('')),
  contactoNombre: z.string().trim().min(2, 'Ingresá el nombre del titular o responsable.').max(100),
  contactoApellido: z
    .string()
    .trim()
    .min(2, 'Ingresá el apellido del titular o responsable.')
    .max(100),
  contactoDni: z
    .string()
    .trim()
    .regex(/^[0-9]{6,9}$/, 'Ingresá un DNI válido de 6 a 9 dígitos numéricos.'),
  contactoTelefono: z
    .string()
    .trim()
    .regex(/^[0-9+ ()-]{8,20}$/, 'Ingresá un teléfono de contacto válido con código de área.'),
  consentimiento: z.literal('on', {
    message: 'Debés aceptar la política de privacidad para continuar.',
  }),
});

export interface EstadoFormComercio {
  ok?: boolean;
  mensaje?: string;
  errores?: Record<string, string>;
}

export async function registrarSolicitudComercioAction(
  _prevState: EstadoFormComercio,
  formData: FormData,
): Promise<EstadoFormComercio> {
  const ip = await obtenerIpCliente();
  const rl = await verificarYRegistrarRateLimitPersistente(
    `solicitud_comercio:${ip}`,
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
    razonSocial: formData.get('razonSocial'),
    nombreFantasia: formData.get('nombreFantasia'),
    cuit: formData.get('cuit'),
    rubroId: formData.get('rubroId'),
    rubroTexto: formData.get('rubroTexto'),
    direccion: formData.get('direccion'),
    localidad: formData.get('localidad'),
    telefono: formData.get('telefono'),
    whatsapp: formData.get('whatsapp'),
    email: formData.get('email'),
    web: formData.get('web'),
    instagram: formData.get('instagram'),
    facebook: formData.get('facebook'),
    contactoNombre: formData.get('contactoNombre'),
    contactoApellido: formData.get('contactoApellido'),
    contactoDni: formData.get('contactoDni'),
    contactoTelefono: formData.get('contactoTelefono'),
    consentimiento: formData.get('consentimiento'),
  };

  const validacion = comercioSchema.safeParse(datosCrudos);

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

  const {
    razonSocial,
    nombreFantasia,
    cuit,
    rubroId,
    rubroTexto,
    direccion,
    localidad,
    telefono,
    whatsapp,
    email,
    web,
    instagram,
    facebook,
    contactoNombre,
    contactoApellido,
    contactoDni,
    contactoTelefono,
  } = validacion.data;

  const resultado = await crearSolicitudComercio({
    razonSocial,
    nombreFantasia,
    cuit: cuit && cuit.length > 0 ? cuit : null,
    rubroId: rubroId && rubroId.length > 0 ? rubroId : null,
    rubroTexto: rubroTexto && rubroTexto.length > 0 ? rubroTexto : null,
    direccion: direccion && direccion.length > 0 ? direccion : null,
    localidad: localidad && localidad.length > 0 ? localidad : 'Bahía Blanca',
    telefono: telefono && telefono.length > 0 ? telefono : null,
    whatsapp: whatsapp && whatsapp.length > 0 ? whatsapp : null,
    email: email && email.length > 0 ? email : null,
    web: web && web.length > 0 ? web : null,
    instagram: instagram && instagram.length > 0 ? instagram : null,
    facebook: facebook && facebook.length > 0 ? facebook : null,
    contactoNombre,
    contactoApellido,
    contactoDni,
    contactoTelefono,
    politicaVersion: 'v1',
  });

  if (!resultado.ok) {
    return {
      ok: false,
      mensaje:
        resultado.mensaje ||
        'Ocurrió un error al registrar la solicitud. Por favor intentá nuevamente.',
    };
  }

  return {
    ok: true,
    mensaje:
      '¡Recibimos la solicitud de tu comercio con éxito! Nuestro equipo comercial y secretaría revisarán los datos y se pondrán en contacto con el responsable para coordinar la adhesión y publicación en el directorio.',
  };
}
