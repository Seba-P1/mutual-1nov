import { execFile } from 'node:child_process';
import { mkdir, rename, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { promisify } from 'node:util';

const ejecutarArchivo = promisify(execFile);
const projectRef = process.env.SUPABASE_PROJECT_REF;
const archivoDestino = join(process.cwd(), 'src', 'lib', 'db.types.ts');
const archivoTemporal = `${archivoDestino}.tmp`;
const archivoReexportado = join(process.cwd(), 'src', 'types', 'db.types.ts');

if (projectRef === undefined || !/^[a-z0-9]{8,64}$/.test(projectRef)) {
  throw new Error(
    'Definí SUPABASE_PROJECT_REF con el identificador del proyecto. No guardes credenciales en archivos versionados.',
  );
}

const comando = process.platform === 'win32' ? 'pnpm.cmd' : 'pnpm';
const { stdout } = await ejecutarArchivo(
  comando,
  ['supabase', 'gen', 'types', 'typescript', '--project-id', projectRef, '--schema', 'public'],
  {
    cwd: process.cwd(),
    encoding: 'utf8',
    maxBuffer: 10 * 1024 * 1024,
    windowsHide: true,
  },
);

if (!stdout.includes('export type Database')) {
  throw new Error(
    'Supabase no devolvió tipos de base válidos. Revisá el acceso al proyecto y volvé a intentar.',
  );
}

await writeFile(archivoTemporal, stdout, 'utf8');
await rename(archivoTemporal, archivoDestino);
await mkdir(join(process.cwd(), 'src', 'types'), { recursive: true });
await writeFile(
  archivoReexportado,
  "export type { Database, Json } from '@/lib/db.types';\n",
  'utf8',
);

console.log('Tipos de Supabase generados en src/lib/db.types.ts.');
