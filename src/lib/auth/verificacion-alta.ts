export function normalizarTextoComparacion(valor: string | null | undefined): string {
  return (valor ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

export function ultimosDigitosTelefono(
  valor: string | null | undefined,
  cantidad = 7,
): string | null {
  const digitos = (valor ?? '').replace(/\D/g, '');
  if (digitos.length < cantidad) return null;
  return digitos.slice(-cantidad);
}

export function normalizarEmailComparacion(valor: string | null | undefined): string | null {
  const limpio = (valor ?? '').trim().toLowerCase();
  return limpio.includes('@') ? limpio : null;
}

export function telefonosCoinciden(
  a: string | null | undefined,
  b: string | null | undefined,
): boolean {
  const da = ultimosDigitosTelefono(a, 7);
  const db = ultimosDigitosTelefono(b, 7);
  return Boolean(da && db && da === db);
}

export function emailsCoinciden(
  a: string | null | undefined,
  b: string | null | undefined,
): boolean {
  const ea = normalizarEmailComparacion(a);
  const eb = normalizarEmailComparacion(b);
  return Boolean(ea && eb && ea === eb);
}

/**
 * Checks whether a self-registered affiliate matches an unlinked `afiliados` row
 * closely enough for automatic activation:
 * - Same last name (normalized exact match)
 * - Matching first name token
 * - AND matching phone (last 7 digits) OR exact email on file
 */
export function coincideAfiliadoParaAutoAprobacion(params: {
  input: {
    nombre: string;
    apellido: string;
    telefono: string;
    emailContacto?: string | undefined;
  };
  registro: {
    perfil_id: string | null;
    nombre: string;
    apellido: string;
    telefono_whatsapp: string | null;
    email: string | null;
  };
}): boolean {
  if (params.registro.perfil_id !== null) return false;

  const apellidoInput = normalizarTextoComparacion(params.input.apellido);
  const apellidoDb = normalizarTextoComparacion(params.registro.apellido);
  if (!apellidoInput || !apellidoDb || apellidoInput !== apellidoDb) return false;

  const primerNombreInput = normalizarTextoComparacion(params.input.nombre).split(' ')[0] ?? '';
  const primerNombreDb = normalizarTextoComparacion(params.registro.nombre).split(' ')[0] ?? '';
  if (!primerNombreInput || !primerNombreDb || primerNombreInput !== primerNombreDb) return false;

  const coincideTel = telefonosCoinciden(params.input.telefono, params.registro.telefono_whatsapp);
  const coincideMail = emailsCoinciden(params.input.emailContacto, params.registro.email);

  return coincideTel || coincideMail;
}

/**
 * Checks whether a self-registered merchant owner (`comercio_admin`) matches
 * the official contact details stored on the merchant or any of its branches.
 * Requires that the merchant has no active admin yet.
 */
export function coincideComercioAdminParaAutoAprobacion(params: {
  yaTieneAdminActivo: boolean;
  input: {
    telefono: string;
    emailContacto?: string | undefined;
  };
  comercio: {
    telefono: string | null;
    whatsapp: string | null;
    email: string | null;
  };
  sucursales: Array<{
    telefono: string | null;
    whatsapp: string | null;
  }>;
}): boolean {
  if (params.yaTieneAdminActivo) return false;

  const telefonosComercio = [
    params.comercio.telefono,
    params.comercio.whatsapp,
    ...params.sucursales.flatMap((s) => [s.telefono, s.whatsapp]),
  ];

  const coincideTel = telefonosComercio.some((t) => telefonosCoinciden(params.input.telefono, t));
  const coincideMail = emailsCoinciden(params.input.emailContacto, params.comercio.email);

  return coincideTel || coincideMail;
}
