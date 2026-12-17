import { describe, expect, it } from 'vitest';

import {
  analizarMatrizPadron,
  generarInformeImportacionCsv,
  parsearCsvAMatriz,
  parsearFechaAlta,
  type CeldaImportacion,
} from '@/lib/importador/padron';

describe('importador de padrón (G2)', () => {
  const empresas = [
    { id: '11111111-1111-4111-8111-111111111111', nombre: 'Bahía Ambiental SAPEM' },
    { id: '22222222-2222-4222-8222-222222222222', nombre: 'Municipalidad de Bahía Blanca' },
  ];

  it('acepta fechas DD/MM/AAAA, AAAA-MM-DD y Date, y rechaza texto inválido', () => {
    expect(parsearFechaAlta('15/03/2021')).toBe('2021-03-15');
    expect(parsearFechaAlta('2022-11-01')).toBe('2022-11-01');
    expect(parsearFechaAlta(new Date(Date.UTC(2020, 4, 20)))).toBe('2020-05-20');
    expect(parsearFechaAlta('31/02/2024')).toBeNull();
    expect(parsearFechaAlta('sin fecha')).toBeNull();
  });

  it('rechaza filas sin fecha_alta por defecto y las habilita con advertencia cuando se confirma usar fecha de hoy', () => {
    const csv = [
      'N° de Afiliado;Fecha de ingreso;CUIT;Apellido y Nombre;DNI;Empresa;Condición',
      '1001;10/02/2020;20301112223;GARCIA, JUAN;30111222;Bahía Ambiental;activo',
      '1002;;27302223334;PEREZ, MARIA;30222333;Bahía Ambiental;activo',
      '1003;01/05/2023;20303334445;LOPEZ, CARLOS;30333444;Bahía Ambiental;inactivo',
    ].join('\n');

    const matriz = parsearCsvAMatriz(csv);

    const estricto = analizarMatrizPadron('padron.csv', matriz, {
      empresas,
      hoyIso: '2026-12-16',
      usarFechaHoySinFecha: false,
    });

    expect(estricto.validas).toBe(1);
    expect(estricto.conErrores).toBe(2);
    expect(estricto.filas[0]?.fecha_alta).toBe('2020-02-10');
    expect(estricto.filas[0]?.cuil).toBe('20301112223');
    expect(estricto.filas[1]?.motivoError).toContain('Falta fecha de alta');
    expect(estricto.filas[2]?.motivoError).toContain('Estado no permitido');

    const conFallback = analizarMatrizPadron('padron.csv', matriz, {
      empresas,
      hoyIso: '2026-12-16',
      usarFechaHoySinFecha: true,
    });

    expect(conFallback.validas).toBe(2);
    expect(conFallback.filas[1]?.fecha_alta).toBe('2026-12-16');
    expect(conFallback.filas[1]?.advertencias.join(' ')).toContain('3 meses');

    const csvInforme = generarInformeImportacionCsv(conFallback.filas);
    expect(csvInforme).toContain('Valida');
    expect(csvInforme).toContain('Estado no permitido');
  });

  it('interpreta columnas reales de BALANCE 2025: DESVINCULADO, apellido compuesto dudoso y período de espera', () => {
    const csv = [
      'N° de Afiliado;Fecha de ingreso;CUIT;Apellido y Nombre;DNI;Empresa;Condición;Fecha desvinculación;Cuota (INAES);TOTAL',
      '10;01/11/2026;20311112223;DE LA CRUZ JUAN PABLO;31111222;Bahía Ambiental;ACTIVO;;3000;6000',
      '11;10/01/2020;27322223334;GOMEZ ANA;32222333;;DESVINCULADO;15/10/2025;3000;6000',
    ].join('\n');

    const res = analizarMatrizPadron('balance-2025.csv', parsearCsvAMatriz(csv), {
      empresas,
      hoyIso: '2026-12-16',
      mesesGracia: 3,
      usarFechaHoySinFecha: false,
    });

    expect(res.validas).toBe(2);
    expect(res.desvinculados).toBe(1);
    expect(res.enEspera).toBe(1);
    expect(res.filas[0]?.nombreCompuestoDudoso).toBe(true);
    expect(res.filas[1]?.estado).toBe('baja');
    expect(res.filas[1]?.fecha_baja).toBe('2025-10-15');
  });

  it('procesa un archivo de 800 filas con errores mezclados y totales al pie', () => {
    const matriz: CeldaImportacion[][] = [
      ['DNI', 'Apellido y Nombre', 'Fecha de ingreso', 'Empresa', 'Estado', 'Domicilio', 'TOTAL'],
    ];

    for (let i = 1; i <= 800; i++) {
      const dniBase = String(20000000 + i);
      if (i % 60 === 0) {
        // DNI inválido
        matriz.push([
          '123',
          `Apellido${i}, Nombre${i}`,
          '01/03/2022',
          'Bahía Ambiental',
          'activo',
          'Calle 1',
          '6000',
        ]);
      } else if (i % 50 === 0) {
        // Sin fecha de alta
        matriz.push([
          dniBase,
          `Apellido${i}, Nombre${i}`,
          '',
          'Bahía Ambiental',
          'activo',
          'Calle 2',
          '6000',
        ]);
      } else if (i % 45 === 0) {
        // Estado inactivo prohibido
        matriz.push([
          dniBase,
          `Apellido${i}, Nombre${i}`,
          '15/06/2021',
          'Bahía Ambiental',
          'inactivo',
          'Calle 3',
          '6000',
        ]);
      } else {
        matriz.push([
          dniBase,
          `Apellido${i}, Nombre${i}`,
          '15/06/2021',
          'Bahía Ambiental SAPEM',
          i % 15 === 0 ? 'suspendido' : 'activo',
          `Av. Colón ${i}`,
          '6000',
        ]);
      }
    }
    matriz.push(['', 'TOTALES', '', '', '', '', '4800000']);

    const res = analizarMatrizPadron('padron_800.xlsx', matriz, {
      empresas,
      hoyIso: '2026-12-16',
      usarFechaHoySinFecha: false,
    });

    expect(res.totalFilas).toBe(800);
    expect(res.conErrores).toBeGreaterThan(0);
    expect(res.validas + res.conErrores + res.duplicadas).toBe(800);
    expect(res.columnas.some((c) => c.campoDestino === 'domicilio')).toBe(true);
    expect(res.columnas.some((c) => c.estadoMapeo === 'ignorada_etapa3')).toBe(true);
  });
});
