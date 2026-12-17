import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

import {
  VARIABLES_AUTORIZACION_PERMITIDAS,
  detectarVariablesNoPermitidas,
  renderizarVistaPreviaPlantilla,
} from '@/lib/documentos/plantillas';

describe('Plantillas y lista cerrada de variables (E3-F)', () => {
  it('mantiene sincronizada la lista permitida con fn_variables_autorizacion() de 009_etapa3.sql', () => {
    const sql = readFileSync(join(process.cwd(), 'supabase/migrations/009_etapa3.sql'), 'utf8');
    const match = sql.match(/fn_variables_autorizacion\(\)[\s\S]*?select array\[([\s\S]*?)\];/);
    expect(match).not.toBeNull();

    const varsSql = Array.from(match?.[1]?.matchAll(/'([a-z0-9_]+)'/g) ?? []).map((m) => m[1]);
    expect(varsSql.length).toBeGreaterThan(35);

    const setApp = new Set<string>(VARIABLES_AUTORIZACION_PERMITIDAS);
    for (const v of varsSql) {
      expect(setApp.has(v!), `Falta variable SQL en la app: ${v}`).toBe(true);
    }
    expect(setApp.size).toBe(varsSql.length);
  });

  it('detecta variables fuera de catálogo y renderiza vista previa con ejemplos', () => {
    const valida =
      'El asociado {{afiliado_nombre}} DNI {{afiliado_dni_puntos}} paga {{total_a_pagar}}.';
    expect(detectarVariablesNoPermitidas(valida)).toEqual([]);
    const preview = renderizarVistaPreviaPlantilla(valida);
    expect(preview).toContain('GARCÍA, JUAN CARLOS');
    expect(preview).not.toContain('{{afiliado_nombre}}');

    const invalida = 'Texto con {{variable_inventada}} y {{afiliado_dni}}.';
    expect(detectarVariablesNoPermitidas(invalida)).toEqual(['variable_inventada']);
  });
});
