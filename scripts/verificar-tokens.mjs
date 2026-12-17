import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';

const globalsCss = readFileSync(path.join(process.cwd(), 'src/app/globals.css'), 'utf8');
const temasDefinidos = new Set();
const temaMatch = globalsCss.match(/@theme\s*\{([\s\S]*?)\}/);
if (temaMatch?.[1]) {
  for (const m of temaMatch[1].matchAll(/--color-([a-z0-9-]+)\s*:/g)) {
    if (m[1]) temasDefinidos.add(m[1]);
  }
}

function recolectarTsx(dir) {
  const salida = [];
  for (const entry of readdirSync(dir)) {
    const full = path.join(dir, entry);
    if (statSync(full).isDirectory()) {
      salida.push(...recolectarTsx(full));
    } else if (full.endsWith('.tsx') || full.endsWith('.ts')) {
      salida.push(full);
    }
  }
  return salida;
}

const errores = [];
const archivos = recolectarTsx(path.join(process.cwd(), 'src'));

for (const archivo of archivos) {
  const contenido = readFileSync(archivo, 'utf8');
  for (const match of contenido.matchAll(
    /\b(?:bg|text|border|ring|from|via|to)-(brand-\d{2,3}|accent-\d{2,3})\b/g,
  )) {
    const token = match[1];
    if (token && !temasDefinidos.has(token)) {
      errores.push(
        `${path.relative(process.cwd(), archivo)}: token no registrado --color-${token}`,
      );
    }
  }
}

if (errores.length > 0) {
  console.error('Errores de tokens:');
  for (const e of errores) console.error(' -', e);
  process.exit(1);
}

console.log(
  `Verificación de tokens aprobada (${temasDefinidos.size} tokens en @theme, ${archivos.length} archivos revisados).`,
);
