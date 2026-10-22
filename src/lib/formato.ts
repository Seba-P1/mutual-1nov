const separadorMiles = new Intl.NumberFormat('es-AR', {
  maximumFractionDigits: 0,
  useGrouping: true,
});

const fechaCortaFormatter = new Intl.DateTimeFormat('es-AR', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  timeZone: 'America/Argentina/Buenos_Aires',
});

const mesFormatter = new Intl.DateTimeFormat('es-AR', {
  month: '2-digit',
  year: 'numeric',
  timeZone: 'America/Argentina/Buenos_Aires',
});

type Centavos = bigint | number;

function aCentavosEnteros(valor: Centavos): bigint {
  if (typeof valor === 'bigint') {
    return valor;
  }

  if (!Number.isSafeInteger(valor)) {
    throw new TypeError('El importe debe estar expresado en centavos enteros seguros.');
  }

  return BigInt(valor);
}

/**
 * Muestra un importe guardado en centavos. No calcula intereses, cuotas ni totales.
 */
export function pesos(centavos: Centavos): string {
  const importe = aCentavosEnteros(centavos);
  const negativo = importe < 0n;
  const absoluto = negativo ? -importe : importe;
  const parteEntera = absoluto / 100n;
  const parteDecimal = (absoluto % 100n).toString().padStart(2, '0');
  const signo = negativo ? '-' : '';

  return `${signo}$ ${separadorMiles.format(parteEntera)},${parteDecimal}`;
}

export function fechaCorta(fecha: Date): string {
  return fechaCortaFormatter.format(fecha);
}

export function mes(fecha: Date): string {
  return mesFormatter.format(fecha);
}

/**
 * Normaliza la ruta de imagen de un comercio para su uso en Next Image.
 * Garantiza que rutas relativas como 'agape/principal.webp' comiencen con '/imagenes/comercios/'.
 */
export function normalizarRutaImagenComercio(path: string | null | undefined): string | null {
  if (!path) return null;
  const trimmed = path.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) return trimmed;
  if (trimmed.startsWith('/imagenes/comercios/')) return trimmed;
  if (trimmed.startsWith('/')) return trimmed;
  return `/imagenes/comercios/${trimmed}`;
}

/**
 * Normaliza la ruta de imagen de un afiliado para su uso en Next Image.
 * Garantiza que rutas relativas comiencen con '/' o '/imagenes/afiliados/'.
 */
export function normalizarRutaImagenAfiliado(path: string | null | undefined): string | null {
  if (!path) return null;
  const trimmed = path.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) return trimmed;
  if (trimmed.startsWith('/')) return trimmed;
  return `/imagenes/afiliados/${trimmed}`;
}
