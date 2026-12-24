import { readFileSync } from 'node:fs';
import path from 'node:path';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));

const mockRpc = vi.fn();
vi.mock('@/lib/supabase/server', () => ({
  crearClienteServidor: async () => ({
    rpc: mockRpc,
  }),
}));

const mockSincronizarRoles = vi.fn().mockResolvedValue(['empresa']);
vi.mock('@/lib/auth/activacion', () => ({
  sincronizarRolesAuth: (...args: unknown[]) => mockSincronizarRoles(...args),
}));

import { mensajesMutual } from '@/messages/es-AR';
import { rpcSimularPlan } from '@/lib/rpc/configuracion';
import { rpcImportarCompromisosPrevios } from '@/lib/rpc/compromisos';
import { rpcGenerarCuotasSociales, rpcDistribucionCuotaSocial } from '@/lib/rpc/cuotaSocial';
import { rpcGenerarDocumentos } from '@/lib/rpc/documentos';
import {
  rpcAgregarAliasEmpresa,
  rpcEmpresaConvenios,
  rpcEmpresaLiquidacionDetalle,
  rpcEmpresaLiquidaciones,
  rpcResolverEmpresas,
} from '@/lib/rpc/empresas';
import { rpcFacturacionComercios, rpcFacturacionDetalle } from '@/lib/rpc/facturacion';
import { rpcCrearOrdenConsumo, rpcRegistrarUsoOrden } from '@/lib/rpc/ordenes';
import { rpcAsignarRolEmpresa } from '@/lib/rpc/usuarios';

describe('Diccionario MUTUAL_* cubre docs 03, 24 y 36', () => {
  it('tiene mensaje amigable para todos los códigos documentados en Etapa 2 y Etapa 3', () => {
    const doc24 = readFileSync(
      path.join(process.cwd(), 'docs/24_ETAPA_2_ESPECIFICACION_FUNCIONAL.md'),
      'utf8',
    );
    const doc36 = readFileSync(
      path.join(process.cwd(), 'docs/36_ETAPA_3_PROMPTS_ANTIGRAVITY.md'),
      'utf8',
    );

    const codigos = new Set([
      ...(doc24.match(/MUTUAL_[A-Z_]+/g) ?? []),
      ...(doc36.match(/MUTUAL_[A-Z_]+/g) ?? []),
    ]);

    expect(codigos.size).toBeGreaterThan(10);
    for (const codigo of codigos) {
      expect(Object.hasOwn(mensajesMutual, codigo), `Falta mensaje para ${codigo}`).toBe(true);
    }
  });
});

describe('Wrappers RPC de Etapa 2 y Etapa 3', () => {
  beforeEach(() => {
    mockRpc.mockReset();
    mockSincronizarRoles.mockClear();
  });

  it('valida rpcCrearOrdenConsumo y rpcRegistrarUsoOrden', async () => {
    const opId = '11111111-1111-4111-8111-111111111111';
    mockRpc.mockResolvedValueOnce({ data: opId, error: null });

    const r1 = await rpcCrearOrdenConsumo({
      p_afiliado: '22222222-2222-4222-8222-222222222222',
      p_sucursal: '33333333-3333-4333-8333-333333333333',
      p_monto_centavos: 1000000,
    });
    expect(r1).toEqual({ ok: true, dato: opId });

    mockRpc.mockResolvedValueOnce({
      data: {
        operacion_id: opId,
        monto_autorizado_centavos: 1000000,
        monto_utilizado_centavos: 800000,
        cuotas_recalculadas: true,
        cuotas_actualizadas: 3,
      },
      error: null,
    });
    const r2 = await rpcRegistrarUsoOrden({
      p_operacion: opId,
      p_monto_final_centavos: 800000,
      p_ticket_numero: 'TK-1',
    });
    expect(r2.ok).toBe(true);
  });

  it('valida rpcImportarCompromisosPrevios y rpcSimularPlan', async () => {
    mockRpc.mockResolvedValueOnce({
      data: { total: 1, ya_importadas: 0, errores: [], validas: 1, aplicadas: 0 },
      error: null,
    });
    const r1 = await rpcImportarCompromisosPrevios({
      p_filas: [
        {
          referencia: 'MIG-1',
          dni: '30123456',
          descripcion: 'Heladera',
          monto_cuota_centavos: 2500000,
          cuotas_restantes: 3,
          mes_proxima_cuota: '2027-01-01',
        },
      ],
      p_confirmar: false,
    });
    expect(r1.ok).toBe(true);

    mockRpc.mockResolvedValueOnce({
      data: {
        plan: 'GENERAL',
        version: 1,
        estado: 'aprobado',
        metodo: 'simple_sobre_lista',
        tasa_mensual_bps: 300,
        cuotas_n: 4,
        precio_lista: 1000000,
        anticipo: 0,
        monto_financiado: 1000000,
        cargos: 0,
        total_a_pagar: 1120000,
        cuota: 280000,
        cuotas: [280000, 280000, 280000, 280000],
        cft_tea: 0.42,
      },
      error: null,
    });
    const r2 = await rpcSimularPlan({
      p_plan: '11111111-1111-4111-8111-111111111111',
      p_precio_centavos: 1000000,
      p_cuotas: 4,
    });
    expect(r2.ok).toBe(true);
    if (r2.ok) {
      expect(r2.dato.tasa_bps).toBe(300);
      expect(r2.dato.total_a_pagar_centavos).toBe(1120000);
      expect(r2.dato.cuota_estandar_centavos).toBe(280000);
    }
  });

  it('valida wrappers de Etapa 3 (cuota social, empresas, documentos, facturación y rol empresa)', async () => {
    const uuid = '11111111-1111-4111-8111-111111111111';

    mockRpc.mockResolvedValueOnce({ data: 12, error: null });
    expect((await rpcGenerarCuotasSociales({ p_empresa: uuid, p_mes: '2027-01-01' })).ok).toBe(
      true,
    );

    mockRpc.mockResolvedValueOnce({ data: [], error: null });
    expect(
      (await rpcDistribucionCuotaSocial({ p_desde: '2027-01-01', p_hasta: '2027-03-01' })).ok,
    ).toBe(true);

    mockRpc.mockResolvedValueOnce({ data: [], error: null });
    expect((await rpcEmpresaLiquidaciones()).ok).toBe(true);

    mockRpc.mockResolvedValueOnce({
      data: {
        liquidacion_id: uuid,
        mes: '2027-01-01',
        estado: 'enviada',
        total_esperado_centavos: 600000,
        lineas: [],
      },
      error: null,
    });
    expect((await rpcEmpresaLiquidacionDetalle({ p_liquidacion: uuid })).ok).toBe(true);

    mockRpc.mockResolvedValueOnce({ data: [], error: null });
    expect((await rpcEmpresaConvenios({ p_liquidacion: uuid })).ok).toBe(true);

    mockRpc.mockResolvedValueOnce({
      data: [{ nombre: 'Suterh', empresa_id: uuid, empresa: 'SUTERH' }],
      error: null,
    });
    expect((await rpcResolverEmpresas({ p_nombres: ['Suterh'] })).ok).toBe(true);

    mockRpc.mockResolvedValueOnce({ data: uuid, error: null });
    expect((await rpcAgregarAliasEmpresa({ p_empresa: uuid, p_alias: 'Suterh' })).ok).toBe(true);

    mockRpc.mockResolvedValueOnce({
      data: { operacion_id: uuid, generados: ['autorizacion_compra'], faltantes: [] },
      error: null,
    });
    expect((await rpcGenerarDocumentos({ p_operacion: uuid })).ok).toBe(true);

    mockRpc.mockResolvedValueOnce({ data: [], error: null });
    expect(
      (await rpcFacturacionComercios({ p_desde: '2027-01-01', p_hasta: '2027-01-31' })).ok,
    ).toBe(true);

    mockRpc.mockResolvedValueOnce({ data: [], error: null });
    expect(
      (
        await rpcFacturacionDetalle({
          p_comercio: uuid,
          p_desde: '2027-01-01',
          p_hasta: '2027-01-31',
        })
      ).ok,
    ).toBe(true);

    mockRpc.mockResolvedValueOnce({ data: uuid, error: null });
    const rRol = await rpcAsignarRolEmpresa({ p_usuario: uuid, p_empresa: uuid });
    expect(rRol).toEqual({ ok: true, dato: uuid });
    expect(mockSincronizarRoles).toHaveBeenCalledWith(uuid);
  });
});
