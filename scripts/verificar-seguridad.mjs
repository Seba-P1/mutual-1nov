import { readdir, readFile } from 'node:fs/promises';
import { execFile as ejecutarArchivo } from 'node:child_process';
import { extname, join, relative } from 'node:path';
import { promisify } from 'node:util';

const directorioRaiz = process.cwd();
const directoriosExcluidos = new Set([
  '.git',
  '.next',
  '.tools',
  'coverage',
  'docs',
  'node_modules',
]);
const extensionesRevisadas = new Set([
  '.cjs',
  '.cts',
  '.env',
  '.js',
  '.json',
  '.mjs',
  '.mts',
  '.sql',
  '.toml',
  '.ts',
  '.tsx',
  '.yaml',
  '.yml',
]);

const patronesSecretos = [
  /(?:ghp|gho)_[A-Za-z0-9_]{20,}/,
  /github_pat_[A-Za-z0-9_]{20,}/,
  /sbp_[A-Za-z0-9._-]{20,}/,
  /eyJhbGciOi[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+/,
];
const variablePublicaProhibida = ['NEXT', 'PUBLIC', 'SUPABASE', 'SERVICE', 'ROLE', 'KEY'].join('_');
const ejecutarArchivoAsync = promisify(ejecutarArchivo);

async function listarArchivos(directorio) {
  const entradas = await readdir(directorio, { withFileTypes: true });
  const archivos = [];

  for (const entrada of entradas) {
    if (directoriosExcluidos.has(entrada.name)) {
      continue;
    }

    const rutaAbsoluta = join(directorio, entrada.name);
    if (entrada.isDirectory()) {
      archivos.push(...(await listarArchivos(rutaAbsoluta)));
    } else if (entrada.isFile()) {
      archivos.push(rutaAbsoluta);
    }
  }

  return archivos;
}

function esArchivoRevisable(rutaRelativa) {
  const nombre = rutaRelativa.split(/[\\/]/).at(-1) ?? '';
  return nombre.startsWith('.env') || extensionesRevisadas.has(extname(nombre));
}

function tieneValorDeEntorno(codigo, variable) {
  const expresion = new RegExp(`^${variable}[\\t ]*=[\\t ]*(?:["'])?([^\\s#"'\\r\\n]+)`, 'm');
  return expresion.test(codigo);
}

async function listarArchivosVersionados() {
  const { stdout } = await ejecutarArchivoAsync('git', ['ls-files', '-z'], {
    cwd: directorioRaiz,
  });

  return stdout.split('\0').filter(Boolean);
}

const errores = [];
const archivos = await listarArchivos(directorioRaiz);

for (const archivo of archivos) {
  const rutaRelativa = relative(directorioRaiz, archivo);
  if (!esArchivoRevisable(rutaRelativa)) {
    continue;
  }

  if (rutaRelativa !== '.env.example' && rutaRelativa.split(/[\\/]/).at(-1)?.startsWith('.env')) {
    continue;
  }

  const contenido = await readFile(archivo, 'utf8');

  if (patronesSecretos.some((patron) => patron.test(contenido))) {
    errores.push(`${rutaRelativa}: se detectó un patrón de secreto.`);
  }

  if (tieneValorDeEntorno(contenido, 'SUPABASE_SERVICE_ROLE_KEY')) {
    errores.push(`${rutaRelativa}: SUPABASE_SERVICE_ROLE_KEY no puede tener un valor versionado.`);
  }

  if (contenido.includes(variablePublicaProhibida)) {
    errores.push(`${rutaRelativa}: nunca se permite exponer service_role con NEXT_PUBLIC_.`);
  }

  if (
    rutaRelativa.startsWith('src/') &&
    contenido.includes('SUPABASE_SERVICE_ROLE_KEY') &&
    !contenido.includes("import 'server-only'")
  ) {
    errores.push(`${rutaRelativa}: el acceso a service_role debe estar protegido por server-only.`);
  }
}

for (const archivo of await listarArchivosVersionados()) {
  const nombre = archivo.split(/[\\/]/).at(-1) ?? '';
  if (nombre.startsWith('.env') && archivo !== '.env.example') {
    errores.push(`${archivo}: no se permiten archivos .env versionados.`);
  }
}

if (errores.length > 0) {
  console.error('Falló la verificación de secretos:');
  for (const error of errores) {
    console.error(`- ${error}`);
  }
  process.exitCode = 1;
} else {
  console.log('Verificación de secretos aprobada.');
}
