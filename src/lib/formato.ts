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

function urlPublicaStorage(bucket: string, pathRelativo: string): string | null {
  const baseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim().replace(/\/+$/, '');
  if (!baseUrl) return null;
  const limpio = pathRelativo.replace(/^\/+/, '');
  return `${baseUrl}/storage/v1/object/public/${bucket}/${limpio}`;
}

/**
 * Normaliza la ruta de imagen de un comercio para usar Supabase Storage como fuente única.
 * Si NEXT_PUBLIC_SUPABASE_URL está configurada, devuelve la URL pública del bucket `logos-comercios`.
 */
export function normalizarRutaImagenComercio(path: string | null | undefined): string | null {
  if (!path) return null;
  const trimmed = path.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) return trimmed;

  if (trimmed.startsWith('/imagenes/comercios/')) {
    const relativo = trimmed.replace(/^\/imagenes\/comercios\//, '');
    return urlPublicaStorage('logos-comercios', relativo) ?? trimmed;
  }

  if (trimmed.startsWith('/')) return trimmed;

  return urlPublicaStorage('logos-comercios', trimmed) ?? `/imagenes/comercios/${trimmed}`;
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

/**
 * Convierte un importe ingresado en pesos argentinos (coma decimal opcional, puntos o espacios de miles)
 * a centavos enteros seguros sin usar aritmética de punto flotante imprecisa.
 * Ej.: "$ 12.345,67" -> 1234567 · "1000" -> 100000 · "140246,5" -> 14024650.
 */
export function parsearPesosACentavos(entrada: string | number): number {
  if (typeof entrada === 'number') {
    if (!Number.isFinite(entrada) || entrada < 0) {
      throw new TypeError('El importe en pesos no es válido.');
    }
    return Math.round(entrada * 100);
  }

  const texto = entrada.trim().replace(/[$\s]/g, '');
  if (!texto) {
    throw new TypeError('El importe está vacío.');
  }

  let negativo = false;
  let cuerpo = texto;
  if (cuerpo.startsWith('-')) {
    negativo = true;
    cuerpo = cuerpo.slice(1);
  }

  let parteEntera = '';
  let parteDecimal = '00';

  if (cuerpo.includes(',')) {
    const partes = cuerpo.split(',');
    if (partes.length !== 2) {
      throw new TypeError('Formato de importe inválido.');
    }
    parteEntera = (partes[0] ?? '').replace(/\./g, '');
    const decRaw = (partes[1] ?? '').replace(/\D/g, '');
    if (decRaw.length > 2) {
      parteDecimal = decRaw.slice(0, 2);
    } else {
      parteDecimal = decRaw.padEnd(2, '0');
    }
  } else {
    const puntos = cuerpo.split('.');
    if (puntos.length === 2 && (puntos[1]?.length ?? 0) <= 2) {
      parteEntera = puntos[0] ?? '';
      parteDecimal = (puntos[1] ?? '').padEnd(2, '0');
    } else {
      parteEntera = cuerpo.replace(/\./g, '');
    }
  }

  if (!/^\d+$/.test(parteEntera) || !/^\d{2}$/.test(parteDecimal)) {
    throw new TypeError('El importe contiene caracteres inválidos.');
  }

  const centavos = Number(parteEntera) * 100 + Number(parteDecimal);
  if (!Number.isSafeInteger(centavos)) {
    throw new TypeError('El importe supera el límite entero seguro.');
  }

  return negativo ? -centavos : centavos;
}
