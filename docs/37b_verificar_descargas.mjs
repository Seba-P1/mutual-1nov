#!/usr/bin/env node
/**
 * Compara los archivos de TU carpeta con el manifiesto (manifiesto.json) y dice cuáles están al día,
 * cuáles están desactualizados y cuáles faltan. No modifica nada.
 *
 * Uso (en la carpeta donde guardaste los documentos, junto con manifiesto.json):
 *   node 37b_verificar_descargas.mjs
 *   node 37b_verificar_descargas.mjs ruta/a/la/carpeta
 *
 * Funciona en Windows, macOS y Linux, sin instalar nada.
 */
import { readFileSync, existsSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';

const carpeta = process.argv[2] || '.';
const rutaManifiesto = join(carpeta, 'manifiesto.json');
if (!existsSync(rutaManifiesto)) {
  console.log('No encuentro manifiesto.json en la carpeta "' + carpeta + '". Descargalo junto con los demás archivos.');
  process.exit(1);
}
const manifiesto = JSON.parse(readFileSync(rutaManifiesto, 'utf8'));
const huella = (ruta) => createHash('md5').update(readFileSync(ruta)).digest('hex');

let alDia = 0;
const desactualizados = [];
const faltan = [];
for (const [nombre, info] of Object.entries(manifiesto.archivos)) {
  const ruta = join(carpeta, nombre);
  if (!existsSync(ruta) || !statSync(ruta).isFile()) { faltan.push(nombre); console.log(`FALTA            ${nombre}`); continue; }
  if (huella(ruta) === info.md5) { alDia++; console.log(`al día           ${nombre}`); }
  else { desactualizados.push(nombre); console.log(`DESACTUALIZADO   ${nombre}`); }
}
console.log('\n--- Resumen (manifiesto del ' + manifiesto.generado + ') ---');
console.log(`Al día: ${alDia} | Desactualizados: ${desactualizados.length} | Faltan: ${faltan.length}`);
if (desactualizados.length + faltan.length > 0) {
  console.log('\nDescargá de nuevo estos archivos:');
  for (const n of [...desactualizados, ...faltan]) console.log('  - ' + n);
} else {
  console.log('Tenés todo al día.');
}
