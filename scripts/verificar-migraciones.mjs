import { readFile } from 'node:fs/promises';

const archivos = [
  ['docs/05_SQL_01_BASE.md', 'supabase/migrations/001_base.sql'],
  ['docs/06_SQL_02_CONFIGURACION.md', 'supabase/migrations/002_configuracion.sql'],
  ['docs/07_SQL_03_OPERACIONES.md', 'supabase/migrations/003_operaciones.sql'],
  ['docs/08_SQL_04_MOTOR.md', 'supabase/migrations/004_motor.sql'],
  ['docs/09_SQL_05_FLUJO_RPC.md', 'supabase/migrations/005_flujo_rpc.sql'],
  ['docs/10_SQL_06_SEGURIDAD.md', 'supabase/migrations/006_seguridad.sql'],
  ['docs/11_SQL_07_MODULOS.md', 'supabase/migrations/007_modulos.sql'],
  ['docs/12_SQL_08_DEMO.md', 'supabase/demo/008_demo.sql'],
  ['docs/13_SQL_09_PRUEBAS.md', 'supabase/demo/009_pruebas.sql'],
  ['docs/28_SQL_10_ETAPA_2.md', 'supabase/migrations/008_etapa2.sql'],
  ['docs/33_SQL_13_ETAPA_3.md', 'supabase/migrations/009_etapa3.sql'],
  ['docs/32_SQL_12_CONFIGURACION_INICIAL.md', 'supabase/seed/012_config_inicial.sql'],
  ['docs/38_SQL_15_DATOS_DE_LA_MUTUAL.md', 'supabase/seed/015_datos_mutual.sql'],
  ['docs/29_SQL_11_PRUEBAS_ETAPA_2.md', 'supabase/demo/011_pruebas_etapa2.sql'],
  ['docs/34_SQL_14_PRUEBAS_ETAPA_3.md', 'supabase/demo/014_pruebas_etapa3.sql'],
];

function extraerSql(documento, origen) {
  const coincidencia = documento.match(/```sql\r?\n([\s\S]*?)```/);
  if (coincidencia === null) {
    throw new Error(`${origen}: no se encontró un bloque SQL.`);
  }

  return coincidencia[1];
}

const diferencias = [];

for (const [origen, destino] of archivos) {
  const [documento, migracion] = await Promise.all([
    readFile(origen, 'utf8'),
    readFile(destino, 'utf8'),
  ]);
  if (extraerSql(documento, origen) !== migracion) {
    diferencias.push(`${destino} no coincide exactamente con ${origen}.`);
  }
}

if (diferencias.length > 0) {
  console.error('Falló la verificación de migraciones:');
  for (const diferencia of diferencias) {
    console.error(`- ${diferencia}`);
  }
  process.exitCode = 1;
} else {
  console.log('Verificación de migraciones aprobada.');
}
