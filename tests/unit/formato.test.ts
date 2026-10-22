import { describe, expect, it } from 'vitest';

import {
  fechaCorta,
  mes,
  normalizarRutaImagenAfiliado,
  normalizarRutaImagenComercio,
  pesos,
} from '@/lib/formato';

describe('pesos', () => {
  it('formats cents as Argentine pesos without changing the amount', () => {
    expect(pesos(123456n)).toBe('$ 1.234,56');
    expect(pesos(0)).toBe('$ 0,00');
    expect(pesos(-99)).toBe('-$ 0,99');
  });

  it('rejects values that are not safe integer cents', () => {
    expect(() => pesos(1.5)).toThrow('centavos enteros seguros');
  });
});

describe('date formatting', () => {
  const fecha = new Date('2026-10-19T12:00:00.000Z');

  it('formats a short date in es-AR', () => {
    expect(fechaCorta(fecha)).toBe('19/10/2026');
  });

  it('formats the month in es-AR', () => {
    expect(mes(fecha)).toBe('10/2026');
  });
});

describe('normalizarRutaImagenComercio', () => {
  it('returns null for null, undefined, or empty path', () => {
    expect(normalizarRutaImagenComercio(null)).toBeNull();
    expect(normalizarRutaImagenComercio(undefined)).toBeNull();
    expect(normalizarRutaImagenComercio('')).toBeNull();
    expect(normalizarRutaImagenComercio('   ')).toBeNull();
  });

  it('prepends /imagenes/comercios/ when given a relative path without leading slash', () => {
    expect(normalizarRutaImagenComercio('agape/principal.webp')).toBe(
      '/imagenes/comercios/agape/principal.webp',
    );
  });

  it('preserves absolute URLs or already prefixed paths', () => {
    expect(normalizarRutaImagenComercio('https://example.com/logo.png')).toBe(
      'https://example.com/logo.png',
    );
    expect(normalizarRutaImagenComercio('/imagenes/comercios/castor/foto.webp')).toBe(
      '/imagenes/comercios/castor/foto.webp',
    );
    expect(normalizarRutaImagenComercio('/logo.png')).toBe('/logo.png');
  });
});

describe('normalizarRutaImagenAfiliado', () => {
  it('returns null for null, undefined, or empty path', () => {
    expect(normalizarRutaImagenAfiliado(null)).toBeNull();
    expect(normalizarRutaImagenAfiliado(undefined)).toBeNull();
    expect(normalizarRutaImagenAfiliado('')).toBeNull();
    expect(normalizarRutaImagenAfiliado('   ')).toBeNull();
  });

  it('prepends /imagenes/afiliados/ when given a relative path without leading slash', () => {
    expect(normalizarRutaImagenAfiliado('12345.webp')).toBe('/imagenes/afiliados/12345.webp');
  });

  it('preserves absolute URLs or paths with leading slash', () => {
    expect(normalizarRutaImagenAfiliado('https://example.com/avatar.jpg')).toBe(
      'https://example.com/avatar.jpg',
    );
    expect(normalizarRutaImagenAfiliado('/avatar.jpg')).toBe('/avatar.jpg');
  });
});
