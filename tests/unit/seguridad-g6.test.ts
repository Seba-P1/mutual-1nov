import { readFileSync } from 'node:fs';
import path from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));

import {
  consumirHashCodigoRecuperacion,
  generarCodigosRecuperacion,
  hashearCodigoRecuperacion,
  normalizarCodigoRecuperacion,
} from '@/lib/auth/mfa-codigos';

describe('MFA recovery codes (G6)', () => {
  it('genera 8 códigos únicos con formato XXXX-XXXX y los valida en un solo uso', () => {
    const codigos = generarCodigosRecuperacion(8);
    expect(codigos).toHaveLength(8);
    expect(new Set(codigos).size).toBe(8);
    for (const c of codigos) {
      expect(c).toMatch(/^[A-Z2-9]{4}-[A-Z2-9]{4}$/);
    }

    const hashes = codigos.map((c) => hashearCodigoRecuperacion(c));
    expect(hashes.every((h) => /^[a-f0-9]{64}$/.test(h))).toBe(true);

    const elegido = codigos[2]!;
    const sinGuionMinuscula = elegido.replace('-', '').toLowerCase();
    expect(normalizarCodigoRecuperacion(` ${sinGuionMinuscula} `)).toBe(elegido.replace('-', ''));

    // First consumption succeeds and removes hash
    const res1 = consumirHashCodigoRecuperacion(sinGuionMinuscula, hashes);
    expect(res1.valido).toBe(true);
    expect(res1.hashesRestantes).toHaveLength(7);

    // Reusing the same code fails
    const res2 = consumirHashCodigoRecuperacion(elegido, res1.hashesRestantes);
    expect(res2.valido).toBe(false);
    expect(res2.hashesRestantes).toHaveLength(7);
  });

  it('rechaza códigos inválidos o demasiado cortos sin alterar los hashes', () => {
    const hashes = generarCodigosRecuperacion(3).map((c) => hashearCodigoRecuperacion(c));
    const res = consumirHashCodigoRecuperacion('NO-EXISTE', hashes);
    expect(res.valido).toBe(false);
    expect(res.hashesRestantes).toHaveLength(3);

    const corto = consumirHashCodigoRecuperacion('123', hashes);
    expect(corto.valido).toBe(false);
    expect(corto.hashesRestantes).toHaveLength(3);
  });
});

describe('Turnstile verification (G6)', () => {
  const envOriginal = { ...process.env };

  afterEach(() => {
    process.env = { ...envOriginal };
    vi.unstubAllGlobals();
    vi.resetModules();
  });

  it('rechaza token vacío en producción cuando hay secret configurado', async () => {
    vi.stubEnv('NODE_ENV', 'production');
    vi.stubEnv('TURNSTILE_SECRET_KEY', 'secret-real-produccion');
    const { verificarTurnstile } = await import('@/lib/seguridad/turnstile');

    const res = await verificarTurnstile({ token: '', ip: '1.2.3.4' });
    expect(res.valido).toBe(false);
    expect(res.mensaje).toBeTruthy();
  });

  it('valida token contra Cloudflare siteverify y acepta respuesta success=true', async () => {
    vi.stubEnv('NODE_ENV', 'production');
    vi.stubEnv('TURNSTILE_SECRET_KEY', 'secret-real-produccion');
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ success: true }),
    });
    vi.stubGlobal('fetch', fetchMock);

    const { verificarTurnstile } = await import('@/lib/seguridad/turnstile');
    const res = await verificarTurnstile({ token: 'tok_123', ip: '190.1.2.3' });

    expect(res.valido).toBe(true);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0]?.[0]).toContain('challenges.cloudflare.com/turnstile');
  });
});

describe('Rate limit persistente y separación DNI/email (G6)', () => {
  it('mantiene claves separadas entre login_dni y login_email y bloquea al alcanzar maxIntentos', async () => {
    vi.resetModules();
    const eventos: Array<{ clave: string; created_at: string }> = [];

    const mockChain = (tabla: string) => {
      let filtroClave = '';
      return {
        select: () => ({
          eq: (_col: string, val: string) => {
            filtroClave = val;
            return {
              gte: () => ({
                order: async () => ({
                  data: eventos
                    .filter((e) => tabla === 'rate_limit_eventos' && e.clave === filtroClave)
                    .map((e) => ({ created_at: e.created_at })),
                  error: null,
                }),
              }),
            };
          },
        }),
        insert: async (row: { clave: string }) => {
          eventos.push({ clave: row.clave, created_at: new Date().toISOString() });
          return { error: null };
        },
        delete: () => ({ lt: async () => ({ error: null }) }),
      };
    };

    vi.doMock('@/lib/supabase/admin', () => ({
      crearClienteAdmin: () => ({
        from: (tabla: string) => mockChain(tabla),
      }),
    }));

    const { consultarRateLimitPersistente, registrarEventoRateLimitPersistente } =
      await import('@/lib/seguridad/rate-limit-persistente');

    const cfg = { maxIntentos: 5, ventanaSegundos: 900 };
    const inicial = await consultarRateLimitPersistente('login_dni:10.0.0.1', cfg);
    expect(inicial.permitido).toBe(true);
    expect(inicial.intentosActuales).toBe(0);

    for (let i = 0; i < 5; i += 1) {
      await registrarEventoRateLimitPersistente('login_dni:10.0.0.1', cfg);
    }

    const bloqueadoDni = await consultarRateLimitPersistente('login_dni:10.0.0.1', cfg);
    const libreEmail = await consultarRateLimitPersistente('login_email:10.0.0.1', cfg);

    expect(bloqueadoDni.permitido).toBe(false);
    expect(bloqueadoDni.intentosActuales).toBe(5);
    expect(libreEmail.permitido).toBe(true);
    expect(libreEmail.intentosActuales).toBe(0);

    vi.doUnmock('@/lib/supabase/admin');
  });
});

describe('CSP con nonce y MFA en middleware (G6)', () => {
  it('incluye nonce, strict-dynamic, Turnstile y excluye wildcard https: en img-src', () => {
    const mw = readFileSync(path.join(process.cwd(), 'src/middleware.ts'), 'utf8');
    expect(mw).toContain("script-src 'self' 'nonce-");
    expect(mw).toContain("'strict-dynamic'");
    expect(mw).toContain('https://challenges.cloudflare.com');
    expect(mw).toContain(
      "img-src 'self' data: blob: https://*.supabase.co https://challenges.cloudflare.com",
    );
    expect(mw).not.toContain("img-src 'self' data: blob: https:;");
    expect(mw).toContain('getAuthenticatorAssuranceLevel');
    expect(mw).toContain('RUTA_MFA');
  });
});
