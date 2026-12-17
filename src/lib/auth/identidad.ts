const DOMINIO_INTERNO_DNI = 'interno.mutual.local';

/**
 * Strips non-digit characters from a DNI string.
 */
export function normalizarDni(dni: string): string {
  return dni.replace(/\D/g, '');
}

/**
 * Builds the canonical synthetic internal email for DNI-based accounts
 * (affiliates, merchant admins, and sellers).
 * Never build this email manually outside this module.
 */
export function emailSinteticoPorDni(dni: string): string {
  const dniLimpio = normalizarDni(dni);
  if (!/^\d{6,9}$/.test(dniLimpio)) {
    throw new Error('DNI inválido para generar correo interno.');
  }
  return `${dniLimpio}@${DOMINIO_INTERNO_DNI}`;
}

/**
 * Generates an 8-hex-character temporary password prefixed with a fixed complexity pattern.
 * Never log the returned value.
 */
export function generarClaveTemporal(): string {
  const bytes = new Uint8Array(4);
  globalThis.crypto.getRandomValues(bytes);
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  return `Mut1N@${hex}`;
}

/**
 * Normalizes an Argentine phone number for WhatsApp `wa.me` links.
 */
export function normalizarTelefonoParaWa(telefono: string): string {
  const digitos = telefono.replace(/\D/g, '');
  if (digitos.startsWith('549')) return digitos;
  if (digitos.startsWith('54')) return `549${digitos.slice(2)}`;
  if (digitos.startsWith('0')) return `549${digitos.slice(1)}`;
  return `549${digitos}`;
}

/**
 * Builds the standard WhatsApp welcome message and link with temporary credentials.
 */
export function construirEnlaceWhatsappActivacion(params: {
  tipo: 'afiliado' | 'comercio';
  nombre: string;
  dni: string;
  telefono: string;
  claveTemporal: string;
  urlIngreso?: string;
}): { mensajeTexto: string; whatsappUrl: string } {
  const urlIngreso = params.urlIngreso ?? 'https://ascmutualunidad1nov.com.ar/ingresar';
  const waNum = normalizarTelefonoParaWa(params.telefono);
  const dniLimpio = normalizarDni(params.dni);

  const mensajeTexto =
    params.tipo === 'afiliado'
      ? `¡Hola ${params.nombre}! Te damos la bienvenida a la Asociación Mutual Unidad 1° de Noviembre.\n\nTu acceso ya se encuentra habilitado para visualizar tu credencial digital y consultar comercios con descuento.\n\nAcceso: ${urlIngreso}\nUsuario (DNI): ${dniLimpio}\nClave temporal: ${params.claveTemporal}\n\nEn tu primer ingreso el sistema te pedirá cambiar la contraseña por seguridad.`
      : `¡Hola ${params.nombre}! Tu comercio ha sido adherido a la red de beneficios de la Asociación Mutual Unidad 1° de Noviembre.\n\nYa podés ingresar a tu portal para validar credenciales de afiliados en mostrador:\n\nAcceso: ${urlIngreso}\nUsuario (DNI): ${dniLimpio}\nClave temporal: ${params.claveTemporal}\n\nEn tu primer ingreso el sistema te pedirá cambiar la contraseña por seguridad.`;

  const whatsappUrl = `https://wa.me/${waNum}?text=${encodeURIComponent(mensajeTexto)}`;
  return { mensajeTexto, whatsappUrl };
}
