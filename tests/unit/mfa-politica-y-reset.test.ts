import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { esMfaEmpresaObligatorio, obtenerHorasSesionPersonal } from '@/lib/config';

const mockGetUserById = vi.fn();
const mockListFactors = vi.fn();
const mockDeleteFactor = vi.fn();
const mockUpdateUserById = vi.fn();
const mockAuditInsert = vi.fn();
const mockRequireCapacidad = vi.fn();

vi.mock('server-only', () => ({}));
vi.mock('next/cache', () => ({ revalidatePath: vi.fn() }));
vi.mock('@/lib/supabase/server', () => ({ crearClienteServidor: vi.fn() }));
vi.mock('@/lib/supabase/admin', () => ({
  crearClienteAdmin: () => ({
    auth: {
      admin: {
        getUserById: mockGetUserById,
        updateUserById: mockUpdateUserById,
        mfa: {
          listFactors: mockListFactors,
          deleteFactor: mockDeleteFactor,
        },
      },
    },
    from: (tabla: string) => ({
      insert: (payload: unknown) => {
        if (tabla === 'auditoria') return mockAuditInsert(payload);
        return Promise.resolve({ error: null });
      },
    }),
  }),
}));
vi.mock('@/lib/auth/guardas', () => ({
  requireCapacidad: (...args: unknown[]) => mockRequireCapacidad(...args),
}));

import { esSuperAdminActivo, restablecerMfaDeUsuario } from '@/lib/auth/mfa';
import { restablecerMfaUsuarioAction } from '@/app/(panel)/panel/usuarios/actions';

describe('política MFA y restablecimiento por super_admin', () => {
  const prevEnvMfa = process.env.MFA_EMPRESA_OBLIGATORIO;
  const prevEnvHoras = process.env.SESION_PERSONAL_HORAS;

  beforeEach(() => {
    vi.clearAllMocks();
    delete process.env.MFA_EMPRESA_OBLIGATORIO;
    delete process.env.SESION_PERSONAL_HORAS;
  });

  afterEach(() => {
    if (prevEnvMfa === undefined) delete process.env.MFA_EMPRESA_OBLIGATORIO;
    else process.env.MFA_EMPRESA_OBLIGATORIO = prevEnvMfa;

    if (prevEnvHoras === undefined) delete process.env.SESION_PERSONAL_HORAS;
    else process.env.SESION_PERSONAL_HORAS = prevEnvHoras;
  });

  it('MFA_EMPRESA_OBLIGATORIO es false por defecto y SESION_PERSONAL_HORAS es 12 por defecto', () => {
    expect(esMfaEmpresaObligatorio()).toBe(false);
    process.env.MFA_EMPRESA_OBLIGATORIO = 'true';
    expect(esMfaEmpresaObligatorio()).toBe(true);

    expect(obtenerHorasSesionPersonal()).toBe(12);
    process.env.SESION_PERSONAL_HORAS = '6';
    expect(obtenerHorasSesionPersonal()).toBe(6);
    process.env.SESION_PERSONAL_HORAS = 'invalido';
    expect(obtenerHorasSesionPersonal()).toBe(12);
    process.env.SESION_PERSONAL_HORAS = '-4';
    expect(obtenerHorasSesionPersonal()).toBe(12);
  });

  it('solo reconoce super_admin activo', () => {
    expect(esSuperAdminActivo([{ rol: 'admin_plataforma', activo: true }])).toBe(false);
    expect(esSuperAdminActivo([{ rol: 'super_admin', activo: false }])).toBe(false);
    expect(esSuperAdminActivo([{ rol: 'super_admin', activo: true }])).toBe(true);
  });

  it('bloquea restablecerMfaUsuarioAction para roles que no sean super_admin', async () => {
    mockRequireCapacidad.mockResolvedValue({
      id: '11111111-1111-1111-1111-111111111111',
      roles: [{ rol: 'admin_plataforma', activo: true }],
      capacidades: ['usuarios.gestionar'],
    });

    const res = await restablecerMfaUsuarioAction('22222222-2222-2222-2222-222222222222');
    expect(res.ok).toBe(false);
    expect(res.mensaje).toMatch(/Super Admin/i);
    expect(mockDeleteFactor).not.toHaveBeenCalled();
    expect(mockAuditInsert).not.toHaveBeenCalled();
  });

  it('elimina factores, limpia códigos de recuperación y registra auditoría', async () => {
    const actorId = '11111111-1111-1111-1111-111111111111';
    const targetId = '22222222-2222-2222-2222-222222222222';

    mockGetUserById.mockResolvedValue({
      data: {
        user: {
          id: targetId,
          app_metadata: { roles: ['secretaria'], mfa_recovery_hashes: ['abc', 'def'] },
        },
      },
      error: null,
    });
    mockListFactors.mockResolvedValue({
      data: {
        factors: [
          { id: 'f-1', factor_type: 'totp' },
          { id: 'f-2', factor_type: 'totp' },
        ],
      },
      error: null,
    });
    mockDeleteFactor.mockResolvedValue({ error: null });
    mockUpdateUserById.mockResolvedValue({ error: null });
    mockAuditInsert.mockResolvedValue({ error: null });

    const res = await restablecerMfaDeUsuario({ targetUserId: targetId, actorId });

    expect(res.ok).toBe(true);
    expect(res.factoresEliminados).toBe(2);
    expect(mockDeleteFactor).toHaveBeenCalledTimes(2);
    expect(mockUpdateUserById).toHaveBeenCalledWith(targetId, {
      app_metadata: {
        roles: ['secretaria'],
        mfa_recovery_hashes: [],
      },
    });
    expect(mockAuditInsert).toHaveBeenCalledWith({
      actor_id: actorId,
      accion: 'MFA_RESTABLECER',
      entidad: 'auth.users',
      entidad_id: targetId,
      antes: { factores_eliminados: 2, tipos: ['totp', 'totp'] },
      despues: { factores_activos: 0, codigos_recuperacion: 0 },
      origen: 'panel/usuarios',
    });
  });

  it('permite ejecutar la Server Action a un super_admin activo', async () => {
    const actorId = '11111111-1111-1111-1111-111111111111';
    const targetId = '22222222-2222-2222-2222-222222222222';

    mockRequireCapacidad.mockResolvedValue({
      id: actorId,
      roles: [{ rol: 'super_admin', activo: true }],
      capacidades: ['usuarios.gestionar'],
    });
    mockGetUserById.mockResolvedValue({
      data: { user: { id: targetId, app_metadata: { roles: ['comision'] } } },
      error: null,
    });
    mockListFactors.mockResolvedValue({
      data: { factors: [{ id: 'f-9', factor_type: 'totp' }] },
      error: null,
    });
    mockDeleteFactor.mockResolvedValue({ error: null });
    mockUpdateUserById.mockResolvedValue({ error: null });
    mockAuditInsert.mockResolvedValue({ error: null });

    const res = await restablecerMfaUsuarioAction(targetId);
    expect(res.ok).toBe(true);
    expect(mockDeleteFactor).toHaveBeenCalledWith({ id: 'f-9', userId: targetId });
    expect(mockAuditInsert).toHaveBeenCalledTimes(1);
  });
});
