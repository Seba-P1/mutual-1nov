import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { createClient } from '@supabase/supabase-js';

function cargarEnvLocal() {
  const rutaEnv = join(process.cwd(), '.env.local');
  if (!existsSync(rutaEnv)) return;

  const contenido = readFileSync(rutaEnv, 'utf8');
  for (const linea of contenido.split(/\r?\n/)) {
    const limpia = linea.trim();
    if (!limpia || limpia.startsWith('#')) continue;
    const idx = limpia.indexOf('=');
    if (idx <= 0) continue;
    const clave = limpia.slice(0, idx).trim();
    let valor = limpia.slice(idx + 1).trim();
    if (
      (valor.startsWith('"') && valor.endsWith('"')) ||
      (valor.startsWith("'") && valor.endsWith("'"))
    ) {
      valor = valor.slice(1, -1);
    }
    if (!process.env[clave]) {
      process.env[clave] = valor;
    }
  }
}

function listarArchivosWebp(dir) {
  const resultado = [];
  if (!existsSync(dir)) return resultado;
  for (const entrada of readdirSync(dir)) {
    const ruta = join(dir, entrada);
    const st = statSync(ruta);
    if (st.isDirectory()) {
      resultado.push(...listarArchivosWebp(ruta));
    } else if (entrada.toLowerCase().endsWith('.webp')) {
      resultado.push(ruta);
    }
  }
  return resultado;
}

cargarEnvLocal();

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceRoleKey) {
  console.error('Faltan NEXT_PUBLIC_SUPABASE_URL o SUPABASE_SERVICE_ROLE_KEY en .env.local.');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const BUCKET = 'logos-comercios';
const CARPETA_LOCAL = join(process.cwd(), 'public', 'imagenes', 'comercios');

async function main() {
  const { data: bucket, error: bucketError } = await supabase.storage.getBucket(BUCKET);
  if (bucketError || !bucket) {
    console.error(`No se encontró el bucket ${BUCKET}:`, bucketError?.message);
    process.exit(1);
  }

  const archivos = listarArchivosWebp(CARPETA_LOCAL);
  if (archivos.length === 0) {
    console.log('No se encontraron archivos .webp locales para subir.');
    return;
  }

  let subidos = 0;
  let omitidos = 0;
  let errores = 0;

  for (const archivo of archivos) {
    const destino = relative(CARPETA_LOCAL, archivo).replace(/\\/g, '/');
    const carpeta = destino.includes('/') ? destino.slice(0, destino.lastIndexOf('/')) : '';
    const nombreArchivo = destino.includes('/')
      ? destino.slice(destino.lastIndexOf('/') + 1)
      : destino;

    const { data: existentes } = await supabase.storage.from(BUCKET).list(carpeta, {
      search: nombreArchivo,
      limit: 10,
    });

    if (existentes?.some((o) => o.name === nombreArchivo)) {
      omitidos += 1;
      continue;
    }

    const buffer = readFileSync(archivo);
    const { error: uploadError } = await supabase.storage.from(BUCKET).upload(destino, buffer, {
      contentType: 'image/webp',
      cacheControl: '31536000',
      upsert: true,
    });

    if (uploadError) {
      console.error(`Error subiendo ${destino}:`, uploadError.message);
      errores += 1;
    } else {
      subidos += 1;
    }
  }

  console.log(
    `Resumen Storage (${BUCKET}): encontrados=${archivos.length} | subidos=${subidos} | ya_existian=${omitidos} | errores=${errores}`,
  );
  if (errores > 0) {
    process.exitCode = 1;
  }
}

await main();
