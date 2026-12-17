import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

function listarArchivosPublicos(dir: string): string[] {
  const resultado: string[] = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) {
      resultado.push(...listarArchivosPublicos(full));
    } else if (full.endsWith('.tsx') || full.endsWith('.ts')) {
      resultado.push(full);
    }
  }
  return resultado;
}

describe('textos públicos permitidos en Etapa 1 (G5)', () => {
  it('no menciona financiación, créditos, cuotas, intereses, promociones ni OFF en src/app/(publico)', () => {
    const archivos = listarArchivosPublicos(join(process.cwd(), 'src/app/(publico)'));

    const prohibidas = [
      /financiaci[oó]n/i,
      /\bcr[eé]ditos?\b/i,
      /\bcuotas?\b/i,
      /\bpromoci[oó]n(?:es)?\b/i,
      /\bOFF\b/,
      /\bsin inter[eé]s\b/i,
    ];

    for (const archivo of archivos) {
      const contenido = readFileSync(archivo, 'utf8');
      // Ignorar comentarios y la frase legal "interés legítimo" de la Ley 25.326
      const limpio = contenido
        .replace(/\/\*[\s\S]*?\*\//g, '')
        .replace(/\/\/.*$/gm, '')
        .replace(/inter[eé]s leg[ií]timo/gi, '');

      for (const regex of prohibidas) {
        const match = limpio.match(regex);
        expect(
          match,
          `Palabra prohibida (${regex}) encontrada en ${archivo}: "${match?.[0] ?? ''}"`,
        ).toBeNull();
      }
    }
  });
});
