import { beforeEach, describe, expect, it } from 'vitest';
import { _limpiarAlmacenParaPruebas, verificarRateLimit } from '@/lib/seguridad/rate-limit';

describe('Rate Limiter (Sliding Window)', () => {
  beforeEach(() => {
    _limpiarAlmacenParaPruebas();
  });

  it('permite intentos por debajo del límite máximo', () => {
    const config = { maxIntentos: 3, ventanaSegundos: 60 };
    const res1 = verificarRateLimit('ip:1.1.1.1', config);
    expect(res1.permitido).toBe(true);
    expect(res1.restante).toBe(2);

    const res2 = verificarRateLimit('ip:1.1.1.1', config);
    expect(res2.permitido).toBe(true);
    expect(res2.restante).toBe(1);

    const res3 = verificarRateLimit('ip:1.1.1.1', config);
    expect(res3.permitido).toBe(true);
    expect(res3.restante).toBe(0);
  });

  it('bloquea intentos cuando se supera el límite', () => {
    const config = { maxIntentos: 2, ventanaSegundos: 30 };
    verificarRateLimit('ip:2.2.2.2', config);
    verificarRateLimit('ip:2.2.2.2', config);

    const blocked = verificarRateLimit('ip:2.2.2.2', config);
    expect(blocked.permitido).toBe(false);
    expect(blocked.restante).toBe(0);
    expect(blocked.reintentarEnSegundos).toBeGreaterThan(0);
  });

  it('aísla diferentes claves de forma independiente', () => {
    const config = { maxIntentos: 1, ventanaSegundos: 60 };
    const resA = verificarRateLimit('user:alice', config);
    const resB = verificarRateLimit('user:bob', config);

    expect(resA.permitido).toBe(true);
    expect(resB.permitido).toBe(true);

    const resA2 = verificarRateLimit('user:alice', config);
    expect(resA2.permitido).toBe(false);
  });
});
