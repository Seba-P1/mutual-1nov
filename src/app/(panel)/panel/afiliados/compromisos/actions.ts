'use server';

import { revalidatePath } from 'next/cache';
import { readSheet } from 'read-excel-file/node';

import { requireCapacidad } from '@/lib/auth/guardas';
import { parsearPesosACentavos } from '@/lib/formato';
import { parsearCsvAMatriz, type CeldaImportacion } from '@/lib/importador/padron';
import {
  rpcImportarCompromisosPrevios,
  type FilaCompromisoInput,
  type ResultadoCompromisos,
} from '@/lib/rpc/compromisos';

function textoCelda(v: CeldaImportacion): string {
  if (v === null || v === undefined) return '';
  if (v instanceof Date) {
    if (Number.isNaN(v.getTime())) return '';
    return v.toISOString().slice(0, 10);
  }
  return String(v).trim();
}

function normalizarMes(raw: string): string {
  const limpio = raw.trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(limpio)) return `${limpio.slice(0, 7)}-01`;
  if (/^\d{4}-\d{2}$/.test(limpio)) return `${limpio}-01`;
  const m = /^(\d{1,2})[/-](\d{4})$/.exec(limpio);
  if (m) return `${m[2]}-${String(Number(m[1])).padStart(2, '0')}-01`;
  const full = /^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/.exec(limpio);
  if (full) return `${full[3]}-${String(Number(full[2])).padStart(2, '0')}-01`;
  return limpio;
}

export async function analizarArchivoCompromisosAction(formData: FormData): Promise<{
  ok: boolean;
  mensaje: string;
  filas?: FilaCompromisoInput[];
  resultado?: ResultadoCompromisos;
}> {
  await requireCapacidad('compromisos.importar');
  const archivo = formData.get('archivo');
  if (!(archivo instanceof File) || archivo.size === 0) {
    return { ok: false, mensaje: 'Seleccioná un archivo .xlsx o .csv.' };
  }

  let matriz: CeldaImportacion[][];
  const lower = archivo.name.toLowerCase();
  if (lower.endsWith('.xlsx')) {
    const buf = Buffer.from(await archivo.arrayBuffer());
    matriz = (await readSheet(buf)) as unknown as CeldaImportacion[][];
  } else if (lower.endsWith('.csv') || lower.endsWith('.txt')) {
    matriz = parsearCsvAMatriz(await archivo.text());
  } else {
    return { ok: false, mensaje: 'Formato no permitido. Subí un archivo .xlsx o .csv.' };
  }

  if (matriz.length < 2) {
    return { ok: false, mensaje: 'El archivo no tiene filas de datos.' };
  }

  const headers = (matriz[0] ?? []).map((h) =>
    textoCelda(h)
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase(),
  );
  const idx = (keys: string[]) => headers.findIndex((h) => keys.some((k) => h.includes(k)));

  const idxRef = idx(['referencia', 'ref', 'comprobante', 'numero']);
  const idxDni = idx(['dni', 'documento']);
  const idxDesc = idx(['descripcion', 'detalle', 'concepto']);
  const idxMonto = idx(['monto', 'cuota', 'importe']);
  const idxRest = idx(['restantes', 'cantidad', 'cuotas_n']);
  const idxMes = idx(['mes', 'proxima', 'inicio']);

  const filas: FilaCompromisoInput[] = [];
  for (let i = 1; i < matriz.length; i++) {
    const row = matriz[i] ?? [];
    if (row.every((c) => !textoCelda(c))) continue;

    const rawMonto = textoCelda(idxMonto !== -1 ? row[idxMonto] : row[3]);
    filas.push({
      referencia: textoCelda(idxRef !== -1 ? row[idxRef] : row[0]),
      dni: textoCelda(idxDni !== -1 ? row[idxDni] : row[1]).replace(/\D/g, ''),
      descripcion: textoCelda(idxDesc !== -1 ? row[idxDesc] : row[2]),
      monto_cuota_centavos: parsearPesosACentavos(rawMonto),
      cuotas_restantes:
        Number.parseInt(textoCelda(idxRest !== -1 ? row[idxRest] : row[4]), 10) || 0,
      mes_proxima_cuota: normalizarMes(textoCelda(idxMes !== -1 ? row[idxMes] : row[5])),
    });
  }

  const val = await rpcImportarCompromisosPrevios({ p_filas: filas, p_confirmar: false });
  if (!val.ok) return { ok: false, mensaje: val.mensaje };

  return {
    ok: true,
    mensaje: `Validación completada: ${val.dato.validas} válidas, ${val.dato.errores.length} con error, ${val.dato.ya_importadas} ya importadas.`,
    filas,
    resultado: val.dato,
  };
}

export async function confirmarImportarCompromisosAction(filas: FilaCompromisoInput[]): Promise<{
  ok: boolean;
  mensaje: string;
  resultado?: ResultadoCompromisos;
}> {
  await requireCapacidad('compromisos.importar');
  const res = await rpcImportarCompromisosPrevios({ p_filas: filas, p_confirmar: true });
  if (!res.ok) return { ok: false, mensaje: res.mensaje };

  revalidatePath('/panel/afiliados/compromisos');
  revalidatePath('/panel/afiliados');
  return {
    ok: true,
    mensaje: `Importación aplicada: ${res.dato.aplicadas} compromiso(s) incorporado(s).`,
    resultado: res.dato,
  };
}
