import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

function listarArchivosTs(dir: string): string[] {
  const resultado: string[] = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) {
      resultado.push(...listarArchivosTs(full));
    } else if (full.endsWith('.ts') || full.endsWith('.tsx')) {
      resultado.push(full);
    }
  }
  return resultado;
}

describe("archivos 'use server'", () => {
  it('solo exportan tipos/interfaces o funciones async', () => {
    const archivos = listarArchivosTs(join(process.cwd(), 'src'));
    const archivosUseServer = archivos.filter((a) => {
      const content = readFileSync(a, 'utf8');
      return /^['"]use server['"];?/m.test(content);
    });

    expect(archivosUseServer.length).toBeGreaterThan(0);

    for (const archivo of archivosUseServer) {
      const content = readFileSync(archivo, 'utf8');
      const exportLines = content
        .split(/\r?\n/)
        .filter((l) => /^\s*export\s+/.test(l))
        .map((l) => l.trim());

      for (const line of exportLines) {
        const esValido =
          /^export\s+(type|interface)\s+/.test(line) || /^export\s+async\s+function\s+/.test(line);
        expect(esValido, `Export no permitido en 'use server' (${archivo}): ${line}`).toBe(true);
      }
    }
  });
});
