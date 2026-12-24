import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

import { ROLES_POR_ZONA, obtenerZonaDefaultPorRoles, requiereMfaPorRoles } from '@/lib/config';

describe('ROLES_POR_ZONA y matriz de capacidades (Etapas 1, 2 y 3)', () => {
  it('coincide con los 11 roles definidos en 001_base.sql + 009_etapa3.sql', () => {
    const sqlBase = readFileSync(join(process.cwd(), 'supabase/migrations/001_base.sql'), 'utf8');
    const sqlEtapa3 = readFileSync(
      join(process.cwd(), 'supabase/migrations/009_etapa3.sql'),
      'utf8',
    );

    const rolesEnSql = new Set<string>();
    const insertRolesRegex = /insert into roles\s*\([^)]+\)\s*values([\s\S]*?);/gi;
    const tupleRegex = /\('([a-z_]+)',\s*'[^']+',\s*'[^']+'\)/g;
    for (const sql of [sqlBase, sqlEtapa3]) {
      for (const block of sql.matchAll(insertRolesRegex)) {
        for (const m of (block[1] ?? '').matchAll(tupleRegex)) {
          if (m[1]) rolesEnSql.add(m[1]);
        }
      }
    }

    const rolesEnApp = new Set([
      ...ROLES_POR_ZONA.afiliado,
      ...ROLES_POR_ZONA.comercio,
      ...ROLES_POR_ZONA.empresa,
      ...ROLES_POR_ZONA.panel,
    ]);

    expect(rolesEnSql.size).toBe(11);
    expect(rolesEnApp.size).toBe(11);

    for (const rolApp of rolesEnApp) {
      expect(rolesEnSql.has(rolApp), `Rol inexistente en BD: ${rolApp}`).toBe(true);
    }

    expect(rolesEnApp.has('empresa')).toBe(true);
    expect(rolesEnApp.has('comision')).toBe(true);
    expect(rolesEnApp.has('gestor_comercios')).toBe(true);
    expect(rolesEnApp.has('contador')).toBe(true);
  });

  it('asigna zona por defecto y exigencia de MFA por rol según docs 24 y 36', () => {
    expect(obtenerZonaDefaultPorRoles(['afiliado'])).toBe('/afiliado');
    expect(obtenerZonaDefaultPorRoles(['vendedor'])).toBe('/comercio');
    expect(obtenerZonaDefaultPorRoles(['admin_comercio'])).toBe('/comercio');
    expect(obtenerZonaDefaultPorRoles(['empresa'])).toBe('/empresa');
    expect(obtenerZonaDefaultPorRoles(['comision'])).toBe('/panel');
    expect(obtenerZonaDefaultPorRoles(['gestor_comercios'])).toBe('/panel');
    expect(obtenerZonaDefaultPorRoles(['super_admin'])).toBe('/panel');

    const prevMfaEmpresa = process.env.MFA_EMPRESA_OBLIGATORIO;
    delete process.env.MFA_EMPRESA_OBLIGATORIO;

    expect(requiereMfaPorRoles(['afiliado'])).toBe(false);
    expect(requiereMfaPorRoles(['vendedor'])).toBe(false);
    expect(requiereMfaPorRoles(['admin_comercio'])).toBe(false);
    expect(requiereMfaPorRoles(['empresa'])).toBe(false);
    expect(requiereMfaPorRoles(['comision'])).toBe(true);
    expect(requiereMfaPorRoles(['gestor_comercios'])).toBe(true);
    expect(requiereMfaPorRoles(['secretaria'])).toBe(true);

    process.env.MFA_EMPRESA_OBLIGATORIO = 'true';
    expect(requiereMfaPorRoles(['empresa'])).toBe(true);
    expect(requiereMfaPorRoles(['afiliado'])).toBe(false);
    expect(requiereMfaPorRoles(['vendedor'])).toBe(false);
    expect(requiereMfaPorRoles(['admin_comercio'])).toBe(false);

    if (prevMfaEmpresa === undefined) {
      delete process.env.MFA_EMPRESA_OBLIGATORIO;
    } else {
      process.env.MFA_EMPRESA_OBLIGATORIO = prevMfaEmpresa;
    }
  });

  it('verifica la separación de capacidades de Etapa 3 para comision, gestor_comercios, empresa y admin_plataforma', () => {
    const sqlBase = readFileSync(join(process.cwd(), 'supabase/migrations/001_base.sql'), 'utf8');
    const sqlEtapa3 = readFileSync(
      join(process.cwd(), 'supabase/migrations/009_etapa3.sql'),
      'utf8',
    );

    const pares = new Map<string, Set<string>>();
    const capRegex = /\('([a-z_]+)',\s*'([a-z_.]+)'\)/g;
    for (const sql of [sqlBase, sqlEtapa3]) {
      for (const m of sql.matchAll(capRegex)) {
        const rol = m[1];
        const cap = m[2];
        if (!rol || !cap) continue;
        const set = pares.get(rol) ?? new Set<string>();
        set.add(cap);
        pares.set(rol, set);
      }
    }

    const comision = pares.get('comision');
    expect(comision?.has('config.cambios.aprobar')).toBe(true);
    expect(comision?.has('cuota_social.ver')).toBe(true);
    expect(comision?.has('facturacion.ver')).toBe(true);
    expect(comision?.has('recibos.ver')).toBe(false);
    expect(comision?.has('datos.sueldo.ver')).toBe(false);

    const gestor = pares.get('gestor_comercios');
    expect(gestor?.has('comercios.editar')).toBe(true);
    expect(gestor?.has('solicitudes.comercio.gestionar')).toBe(true);
    expect(gestor?.has('facturacion.ver')).toBe(true);
    expect(gestor?.has('solicitudes.afiliacion.gestionar')).toBe(false);

    const empresa = pares.get('empresa');
    expect(empresa?.has('empresa.liquidaciones.ver')).toBe(true);
    expect(empresa?.has('liquidaciones.ver')).toBe(false);

    const adminPlat = pares.get('admin_plataforma');
    expect(adminPlat?.has('comercios.editar')).toBe(true);
    expect(adminPlat?.has('recibos.ver')).toBe(false);
    expect(adminPlat?.has('datos.sueldo.ver')).toBe(false);
    expect(adminPlat?.has('solicitudes.afiliacion.gestionar')).toBe(false);
  });
});
