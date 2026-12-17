import { describe, expect, it } from 'vitest';

import {
  construirEnlaceWhatsappActivacion,
  emailSinteticoPorDni,
  generarClaveTemporal,
  normalizarDni,
  normalizarTelefonoParaWa,
} from '@/lib/auth/identidad';

describe('identidad auth helpers', () => {
  it('genera correo sintético único @interno.mutual.local para cualquier DNI válido', () => {
    expect(emailSinteticoPorDni('32.456.789')).toBe('32456789@interno.mutual.local');
    expect(emailSinteticoPorDni(' 1234567 ')).toBe('1234567@interno.mutual.local');
  });

  it('rechaza DNIs inválidos al generar correo sintético', () => {
    expect(() => emailSinteticoPorDni('123')).toThrow();
    expect(() => emailSinteticoPorDni('abc')).toThrow();
  });

  it('normaliza DNI y teléfono argentino para WhatsApp', () => {
    expect(normalizarDni('30.111.222')).toBe('30111222');
    expect(normalizarTelefonoParaWa('2914123456')).toBe('5492914123456');
    expect(normalizarTelefonoParaWa('0291 412-3456')).toBe('5492914123456');
    expect(normalizarTelefonoParaWa('+54 9 291 4123456')).toBe('5492914123456');
  });

  it('genera clave temporal con formato esperado y arma enlace WhatsApp', () => {
    const clave = generarClaveTemporal();
    expect(clave).toMatch(/^Mut1N@[0-9a-f]{8}$/);

    const { mensajeTexto, whatsappUrl } = construirEnlaceWhatsappActivacion({
      tipo: 'afiliado',
      nombre: 'María',
      dni: '30111222',
      telefono: '2914123456',
      claveTemporal: clave,
    });
    expect(mensajeTexto).toContain('30111222');
    expect(mensajeTexto).toContain(clave);
    expect(whatsappUrl).toContain('https://wa.me/5492914123456?text=');
  });
});
