import 'server-only';

import readXlsxFile from 'read-excel-file/node';

import {
  analizarMatrizPadron,
  parsearCsvAMatriz,
  type CeldaImportacion,
  type EmpresaCatalogo,
  type ResultadoAnalisisPadron,
} from '@/lib/importador/padron';
import { rpcResolverEmpresas } from '@/lib/rpc/empresas';
import { crearClienteServidor } from '@/lib/supabase/server';

const MAX_BYTES_PADRON = 10 * 1024 * 1024; // 10 MB

export async function analizarArchivoPadronServidor(params: {
  archivo: File;
  empresas: EmpresaCatalogo[];
  usarFechaHoySinFecha: boolean;
  hojaNombre?: string | undefined;
}): Promise<ResultadoAnalisisPadron> {
  const { archivo, empresas, usarFechaHoySinFecha, hojaNombre } = params;

  if (archivo.size === 0) {
    throw new Error('El archivo seleccionado está vacío.');
  }
  if (archivo.size > MAX_BYTES_PADRON) {
    throw new Error('El archivo supera el límite máximo permitido (10 MB).');
  }

  const nombreLower = archivo.name.toLowerCase();
  let matriz: CeldaImportacion[][];
  let hojasDisponibles: string[] | undefined;
  let hojaSeleccionada: string | undefined;

  if (nombreLower.endsWith('.xlsx')) {
    const buffer = Buffer.from(await archivo.arrayBuffer());
    const hojas = await readXlsxFile(buffer);
    hojasDisponibles = hojas.map((h) => h.sheet);
    const preferida =
      hojas.find((h) => h.sheet === hojaNombre) ??
      hojas.find((h) => h.sheet.toUpperCase() === 'BALANCE 2025') ??
      hojas[0];

    hojaSeleccionada = preferida?.sheet;
    matriz = (preferida?.data ?? []) as unknown as CeldaImportacion[][];
  } else if (nombreLower.endsWith('.csv') || nombreLower.endsWith('.txt')) {
    const contenido = await archivo.text();
    matriz = parsearCsvAMatriz(contenido);
  } else {
    throw new Error('Formato no admitido. Subí un archivo .xlsx, .csv o .txt.');
  }

  // Gather candidate DNIs & distinct company names from first pass
  const dnisCandidatos = new Set<string>();
  const nombresEmpresas = new Set<string>();
  const header = (matriz[0] ?? []).map((h) =>
    String(h ?? '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim(),
  );
  const idxEmpCol = header.findIndex((h) => h.includes('empresa') || h.includes('empleador'));

  for (let i = 1; i < matriz.length; i++) {
    const row = matriz[i] ?? [];
    for (const celda of row) {
      const texto = String(celda ?? '').replace(/\D/g, '');
      if (/^\d{6,9}$/.test(texto)) {
        dnisCandidatos.add(texto);
      }
    }
    if (idxEmpCol !== -1) {
      const empTxt = String(row[idxEmpCol] ?? '').trim();
      if (empTxt) nombresEmpresas.add(empTxt);
    }
  }

  const supabase = await crearClienteServidor();
  const dnisLista = Array.from(dnisCandidatos);
  const dnisExistentes = new Set<string>();

  for (let i = 0; i < dnisLista.length; i += 200) {
    const bloque = dnisLista.slice(i, i + 200);
    const { data } = await supabase.from('afiliados').select('dni').in('dni', bloque);
    for (const row of (data ?? []) as Array<{ dni: string }>) {
      dnisExistentes.add(row.dni);
    }
  }

  // Load aliases + meses_gracia parameter in parallel with rpc_resolver_empresas
  const [aliasRes, paramRes, rpcEmpRes] = await Promise.all([
    supabase.from('empresa_alias').select('empresa_id, alias'),
    supabase
      .from('parametros_valor')
      .select('valor')
      .eq('clave', 'afiliado.meses_gracia')
      .eq('estado', 'aprobado')
      .is('vigente_hasta', null)
      .order('vigente_desde', { ascending: false })
      .limit(1)
      .maybeSingle(),
    nombresEmpresas.size > 0
      ? rpcResolverEmpresas({ p_nombres: Array.from(nombresEmpresas) })
      : Promise.resolve({ ok: true as const, dato: [] }),
  ]);

  const aliasMap = new Map<string, string[]>();
  for (const row of (aliasRes.data ?? []) as Array<{ empresa_id: string; alias: string }>) {
    const list = aliasMap.get(row.empresa_id) ?? [];
    list.push(row.alias);
    aliasMap.set(row.empresa_id, list);
  }

  const empresasEnriquecidas: EmpresaCatalogo[] = empresas.map((e) => ({
    ...e,
    aliases: [...(e.aliases ?? []), ...(aliasMap.get(e.id) ?? [])],
  }));

  const empresasResueltasPorNombre: Record<
    string,
    { empresa_id: string | null; empresa: string | null }
  > = {};
  if (rpcEmpRes.ok) {
    for (const item of rpcEmpRes.dato) {
      empresasResueltasPorNombre[item.nombre] = {
        empresa_id: item.empresa_id,
        empresa: item.empresa,
      };
    }
  }

  const valorGracia = (paramRes.data as { valor?: unknown } | null)?.valor;
  const mesesGracia =
    typeof valorGracia === 'number'
      ? valorGracia
      : Number.parseInt(String(valorGracia ?? '0'), 10) || 0;

  const resultado = analizarMatrizPadron(archivo.name, matriz, {
    empresas: empresasEnriquecidas,
    dnisExistentes,
    usarFechaHoySinFecha,
    mesesGracia,
    empresasResueltasPorNombre,
  });

  return {
    ...resultado,
    ...(hojasDisponibles ? { hojasDisponibles } : {}),
    ...(hojaSeleccionada ? { hojaSeleccionada } : {}),
  };
}
