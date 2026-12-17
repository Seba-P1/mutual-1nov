#!/usr/bin/env node
/**
 * Extrae el bloque SQL de los documentos .md de la mutual y lo guarda como archivo .sql listo para pegar
 * en el SQL Editor de Supabase (o para guardar en supabase/migrations).
 *
 * Uso (desde la carpeta donde descargaste los documentos):
 *   node 37a_extraer_sql.mjs                       extrae TODOS los archivos *_SQL_*.md y 18c_*.md
 *   node 37a_extraer_sql.mjs 28_SQL_10_ETAPA_2.md  extrae solo ese archivo
 *
 * Crea los .sql en la carpeta "sql_listos" (no pisa nada). Funciona en Windows, macOS y Linux.
 */
import { readFileSync, writeFileSync, mkdirSync, readdirSync, existsSync } from 'node:fs';
import { join, basename } from 'node:path';

const carpetaSalida = 'sql_listos';
const argumentos = process.argv.slice(2);
const archivos = argumentos.length
  ? argumentos
  : readdirSync('.').filter((f) => /_SQL_.*\.md$/i.test(f)).sort();

if (archivos.length === 0) {
  console.log('No encontré documentos *_SQL_*.md en esta carpeta.');
  process.exit(1);
}
mkdirSync(carpetaSalida, { recursive: true });

for (const f of archivos) {
  if (!existsSync(f)) { console.log(`No existe: ${f}`); continue; }
  const texto = readFileSync(f, 'utf8');
  const inicio = texto.indexOf('```sql');
  const fin = texto.lastIndexOf('```');
  if (inicio < 0 || fin <= inicio) { console.log(`Sin bloque SQL: ${f}`); continue; }
  const sql = texto.slice(texto.indexOf('\n', inicio) + 1, fin).trimEnd() + '\n';
  const salida = join(carpetaSalida, basename(f).replace(/\.md$/i, '.sql'));
  writeFileSync(salida, sql, 'utf8');
  console.log(`OK  ${salida}  (${sql.split('\n').length - 1} líneas)`);
}
