import { describe, expect, it, vi, beforeEach } from 'vitest';
import { firmarTokenQr, verificarTokenQr, obtenerSecretoQr } from '@/lib/credencial/token';
import { verificarCredencialQrAction } from '@/app/(comercio)/comercio/escanear/actions';

// Mock server-only
vi.mock('server-only', () => ({}));

// Mock auth guards
const mockRequireCapacidad = vi.fn().mockResolvedValue({
  id: '00000000-0000-4000-a000-000000000001',
  nombre: 'Vendedor',
  apellido: 'Demo',
  dni: '20111222',
  activo: true,
  roles: [],
  capacidades: ['comercio.cotizar'],
});
vi.mock('@/lib/auth/guardas', () => ({
  requireCapacidad: (...args: unknown[]) => mockRequireCapacidad(...args),
}));

// Mock rpc and supabase clients for action test
const mockIdentificarAfiliado = vi.fn();
vi.mock('@/lib/rpc/credencial', () => ({
  identificarAfiliado: (...args: unknown[]) => mockIdentificarAfiliado(...args),
}));

const mockInsertUsoCredencial = vi.fn().mockResolvedValue({ error: null });
const mockInsertAuditoria = vi.fn().mockResolvedValue({ error: null });

vi.mock('@/lib/supabase/server', () => ({
  crearClienteServidor: vi.fn().mockResolvedValue({
    auth: {
      getUser: vi.fn().mockResolvedValue({
        data: {
          user: { id: '00000000-0000-4000-a000-000000000001', email: 'vendedor@demo.local' },
        },
      }),
    },
    from: vi.fn().mockReturnValue({
      select: vi.fn().mockReturnValue({
        eq: vi.fn().mockReturnValue({
          maybeSingle: vi.fn().mockResolvedValue({
            data: {
              comercio_id: '00000000-0000-4000-a000-000000000002',
              sucursal_id: '00000000-0000-4000-a000-000000000003',
            },
          }),
          not: vi.fn().mockReturnValue({
            maybeSingle: vi.fn().mockResolvedValue({
              data: {
                comercio_id: '00000000-0000-4000-a000-000000000002',
                sucursal_id: '00000000-0000-4000-a000-000000000003',
              },
            }),
          }),
        }),
      }),
    }),
  }),
}));

vi.mock('@/lib/supabase/admin', () => ({
  crearClienteAdmin: vi.fn().mockReturnValue({
    from: vi.fn((tabla: string) => {
      if (tabla === 'uso_credencial') {
        return { insert: mockInsertUsoCredencial };
      }
      return { insert: mockInsertAuditoria };
    }),
  }),
}));

describe('Auditoría y Seguridad de Credencial QR', () => {
  const afiliadoId = '11111111-2222-4333-8444-555555555555';

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('valida exitosamente un token recién emitido', async () => {
    const { token, expiraEnMs } = await firmarTokenQr(afiliadoId, 120);
    expect(expiraEnMs).toBeGreaterThan(Date.now());

    const res = await verificarTokenQr(token);
    expect(res.valido).toBe(true);
    if (res.valido) {
      expect(res.afiliadoId).toBe(afiliadoId);
    }
  });

  it('falla ante un token con firma falsa o adulterada', async () => {
    const { token } = await firmarTokenQr(afiliadoId, 120);
    const [payloadB64, signatureB64] = token.split('.');

    // Adulterar la firma alterando el primer carácter (los bits altos de base64url siempre afectan al byte 0)
    const primeraLetra = signatureB64.charAt(0);
    const letraReemplazo = primeraLetra === 'A' ? 'B' : 'A';
    const firmaFalsa = letraReemplazo + signatureB64.slice(1);
    const tokenFalso = `${payloadB64}.${firmaFalsa}`;

    const res = await verificarTokenQr(tokenFalso);
    expect(res.valido).toBe(false);
    if (!res.valido) {
      expect(res.motivo).toBe('invalido');
    }
  });

  it('falla ante un token vencido e identifica al afiliado para auditoría', async () => {
    // Generar token expirado (rotación negativa de 10 segundos)
    const { token } = await firmarTokenQr(afiliadoId, -10);

    const res = await verificarTokenQr(token);
    expect(res.valido).toBe(false);
    if (!res.valido) {
      expect(res.motivo).toBe('vencido');
      expect(res.afiliadoId).toBe(afiliadoId);
    }
  });

  it('falla ante un token sin firma', async () => {
    const payload = {
      a: afiliadoId,
      t: Date.now(),
      exp: Date.now() + 120000,
    };
    const payloadB64 = Buffer.from(JSON.stringify(payload)).toString('base64url');

    // Sin delimitador
    const resSinPunto = await verificarTokenQr(payloadB64);
    expect(resSinPunto.valido).toBe(false);
    if (!resSinPunto.valido) {
      expect(resSinPunto.motivo).toBe('invalido');
    }

    // Con delimitador pero firma vacía
    const resFirmaVacia = await verificarTokenQr(`${payloadB64}.`);
    expect(resFirmaVacia.valido).toBe(false);
    if (!resFirmaVacia.valido) {
      expect(resFirmaVacia.motivo).toBe('invalido');
    }
  });

  it('falla ante un identificador de afiliado «crudo» (UUID directo sin envoltorio QR)', async () => {
    const uuidCrudo = '11111111-2222-4333-8444-555555555555';
    const res = await verificarTokenQr(uuidCrudo);
    expect(res.valido).toBe(false);
    if (!res.valido) {
      expect(res.motivo).toBe('invalido');
    }
  });

  it('impide que el secreto del QR sea la clave service_role', async () => {
    const secretoQr = obtenerSecretoQr();
    expect(secretoQr).toBeDefined();
    expect(secretoQr.length).toBeGreaterThanOrEqual(16);

    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (serviceRoleKey) {
      expect(secretoQr).not.toBe(serviceRoleKey);
    }

    const { obtenerEntornoServidor } = await import('@/lib/entorno/servidor');
    expect(() =>
      obtenerEntornoServidor({
        SUPABASE_SERVICE_ROLE_KEY: 'clave-secreta-service-role-12345',
        QR_SIGNING_SECRET: 'clave-secreta-service-role-12345',
      }),
    ).toThrow('El secreto del QR no puede ser la clave service_role.');
  });

  describe('Acción del servidor verificarCredencialQrAction', () => {
    it('exige capacidad comercio.cotizar antes de verificar el token', async () => {
      mockRequireCapacidad.mockRejectedValueOnce(new Error('NEXT_NOT_FOUND'));
      await expect(verificarCredencialQrAction('cualquier-token')).rejects.toThrow(
        'NEXT_NOT_FOUND',
      );
      expect(mockRequireCapacidad).toHaveBeenCalledWith('comercio.cotizar');
      expect(mockIdentificarAfiliado).not.toHaveBeenCalled();
    });

    it('bloquea un identificador crudo sin llamar a rpc_identificar_afiliado', async () => {
      const uuidCrudo = '11111111-2222-4333-8444-555555555555';
      const res = await verificarCredencialQrAction(uuidCrudo);

      expect(res.ok).toBe(false);
      expect(res.mensaje).toBe('El código QR no es válido o fue alterado.');
      expect(mockIdentificarAfiliado).not.toHaveBeenCalled();
    });

    it('registra en uso_credencial con resultado «vencida» y no llama a rpc_identificar_afiliado', async () => {
      const { token } = await firmarTokenQr(afiliadoId, -10); // Vencido
      const res = await verificarCredencialQrAction(token, '00000000-0000-4000-a000-000000000003');

      expect(res.ok).toBe(false);
      expect(res.mensaje).toContain('vencido');
      expect(mockIdentificarAfiliado).not.toHaveBeenCalled();

      // Verifica que se haya registrado en uso_credencial con resultado 'vencida'
      expect(mockInsertUsoCredencial).toHaveBeenCalledWith(
        expect.objectContaining({
          afiliado_id: afiliadoId,
          via: 'qr',
          resultado: 'vencida',
        }),
      );
    });

    it('llama a rpc_identificar_afiliado solo cuando el token es válido y firmado', async () => {
      const { token } = await firmarTokenQr(afiliadoId, 120);
      mockIdentificarAfiliado.mockResolvedValueOnce({
        ok: true,
        dato: {
          encontrado: true,
          nombre: 'Juan',
          apellido: 'Pérez',
          estado: 'activo',
          descuento_contado_bps: 1000,
        },
      });

      const res = await verificarCredencialQrAction(token, '00000000-0000-4000-a000-000000000003');
      expect(res.ok).toBe(true);
      expect(mockIdentificarAfiliado).toHaveBeenCalledWith({
        afiliadoId,
        sucursalId: '00000000-0000-4000-a000-000000000003',
      });
    });

    it('propaga estado en_espera sin datos personales cuando el afiliado está en período de carencia', async () => {
      const { token } = await firmarTokenQr(afiliadoId, 120);
      mockIdentificarAfiliado.mockResolvedValueOnce({
        ok: true,
        dato: {
          encontrado: true,
          estado: 'en_espera',
          habilitado_desde: '2027-03-15',
        },
      });

      const res = await verificarCredencialQrAction(token, '00000000-0000-4000-a000-000000000003');
      expect(res.ok).toBe(true);
      if (res.ok && res.datos.encontrado) {
        expect(res.datos.estado).toBe('en_espera');
        expect(res.datos.habilitado_desde).toBe('2027-03-15');
        expect(res.datos.nombre).toBeUndefined();
        expect(res.datos.apellido).toBeUndefined();
      }
    });
  });
});
