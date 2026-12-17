import type { EstadoAfiliado } from '@/types/db.types';

export type CeldaImportacion = string | number | boolean | Date | null | undefined;

export interface EmpresaCatalogo {
  id: string;
  nombre: string;
  aliases?: string[] | undefined;
}

export interface FilaPadronImportar {
  dni: string;
  nombre: string;
  apellido: string;
  empresa_id?: string | null | undefined;
  telefono_whatsapp?: string | null | undefined;
  email?: string | null | undefined;
  nro_afiliado?: string | null | undefined;
  estado?: EstadoAfiliado | undefined;
  fecha_alta?: string | null | undefined;
  fecha_baja?: string | null | undefined;
  cuil?: string | null | undefined;
  domicilio?: string | null | undefined;
  localidad?: string | null | undefined;
}

export interface FilaPadronAnalizada extends FilaPadronImportar {
  idFila: number;
  esValida: boolean;
  esDuplicadoArchivo: boolean;
  existeEnBase: boolean;
  nombreCompuestoDudoso?: boolean | undefined;
  empresaNombreArchivo?: string | undefined;
  empresaNombreResuelta?: string | undefined;
  fechaAltaOriginal?: string | undefined;
  motivoError?: string | undefined;
  advertencias: string[];
}

export interface ColumnaDetectada {
  indice: number;
  encabezadoOriginal: string;
  campoDestino: string | null;
  estadoMapeo: 'mapeada' | 'ignorada_etapa3' | 'no_reconocida';
}

export interface ResultadoAnalisisPadron {
  nombreArchivo: string;
  hojasDisponibles?: string[] | undefined;
  hojaSeleccionada?: string | undefined;
  totalFilas: number;
  validas: number;
  conErrores: number;
  duplicadas: number;
  nuevas: number;
  actualizaciones: number;
  conAdvertencias: number;
  desvinculados: number;
  enEspera: number;
  empresasSinCoincidencia: string[];
  columnas: ColumnaDetectada[];
  filas: FilaPadronAnalizada[];
}

export interface OpcionesAnalisisPadron {
  empresas: EmpresaCatalogo[];
  dnisExistentes?: Iterable<string>;
  usarFechaHoySinFecha?: boolean;
  hoyIso?: string;
  mesesGracia?: number;
  empresasResueltasPorNombre?: Record<
    string,
    { empresa_id: string | null; empresa: string | null }
  >;
}

function normalizarCabecera(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/["']/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function celdaAString(valor: CeldaImportacion): string {
  if (valor === null || valor === undefined) return '';
  if (valor instanceof Date) {
    if (Number.isNaN(valor.getTime())) return '';
    const y = valor.getUTCFullYear();
    const m = String(valor.getUTCMonth() + 1).padStart(2, '0');
    const d = String(valor.getUTCDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }
  return String(valor).trim();
}

/**
 * Parses a date cell accepting `AAAA-MM-DD`, `DD/MM/AAAA`, `DD-MM-AAAA`, or `Date`.
 * Returns ISO `AAAA-MM-DD` if valid, or `null` if invalid/empty.
 */
export function parsearFechaAlta(valor: CeldaImportacion): string | null {
  if (valor === null || valor === undefined) return null;

  if (valor instanceof Date) {
    if (Number.isNaN(valor.getTime())) return null;
    const y = valor.getUTCFullYear();
    const m = valor.getUTCMonth() + 1;
    const d = valor.getUTCDate();
    if (y < 1950 || y > 2100) return null;
    return `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  }

  const texto = String(valor).trim();
  if (!texto) return null;

  let anio: number;
  let mes: number;
  let dia: number;

  const isoMatch = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(texto);
  if (isoMatch) {
    anio = Number(isoMatch[1]);
    mes = Number(isoMatch[2]);
    dia = Number(isoMatch[3]);
  } else {
    const latamMatch = /^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/.exec(texto);
    if (!latamMatch) return null;
    dia = Number(latamMatch[1]);
    mes = Number(latamMatch[2]);
    anio = Number(latamMatch[3]);
  }

  if (anio < 1950 || anio > 2100 || mes < 1 || mes > 12 || dia < 1 || dia > 31) {
    return null;
  }

  const fecha = new Date(Date.UTC(anio, mes - 1, dia));
  if (
    fecha.getUTCFullYear() !== anio ||
    fecha.getUTCMonth() !== mes - 1 ||
    fecha.getUTCDate() !== dia
  ) {
    return null;
  }

  return `${anio}-${String(mes).padStart(2, '0')}-${String(dia).padStart(2, '0')}`;
}

export function normalizarEstadoAfiliado(raw: string): {
  estado: EstadoAfiliado | null;
  error?: string;
} {
  const limpio = normalizarCabecera(raw);
  if (!limpio) return { estado: 'activo' };
  if (limpio === 'activo' || limpio === 'activa' || limpio === 'a') return { estado: 'activo' };
  if (limpio === 'suspendido' || limpio === 'suspendida' || limpio === 's') {
    return { estado: 'suspendido' };
  }
  if (
    limpio === 'baja' ||
    limpio === 'dado de baja' ||
    limpio === 'b' ||
    limpio === 'desvinculado' ||
    limpio === 'desvinculada'
  ) {
    return { estado: 'baja' };
  }
  return {
    estado: null,
    error: `Estado no permitido: "${raw}". Valores válidos: activo, suspendido o baja.`,
  };
}

function dividirApellidoYNombre(texto: string): { apellido: string; nombre: string } {
  const limpio = texto.trim();
  if (!limpio) return { apellido: '', nombre: '' };

  if (limpio.includes(',')) {
    const [ape, ...rest] = limpio.split(',');
    return { apellido: (ape ?? '').trim(), nombre: rest.join(',').trim() };
  }

  const partes = limpio.split(/\s+/);
  if (partes.length === 1) {
    return { apellido: partes[0] ?? '', nombre: '' };
  }

  return {
    apellido: partes[0] ?? '',
    nombre: partes.slice(1).join(' '),
  };
}

export function parsearCsvAMatriz(contenido: string): string[][] {
  const sinBom = contenido.replace(/^\uFEFF/, '');
  const lineas = sinBom
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  if (lineas.length === 0) return [];

  const primeraLinea = lineas[0] ?? '';
  const separador = primeraLinea.includes(';') ? ';' : primeraLinea.includes('\t') ? '\t' : ',';

  return lineas.map((linea) => {
    const celdas: string[] = [];
    let actual = '';
    let enComillas = false;

    for (let i = 0; i < linea.length; i++) {
      const ch = linea[i];
      if (ch === '"') {
        if (enComillas && linea[i + 1] === '"') {
          actual += '"';
          i++;
        } else {
          enComillas = !enComillas;
        }
      } else if (ch === separador && !enComillas) {
        celdas.push(actual.trim());
        actual = '';
      } else {
        actual += ch;
      }
    }
    celdas.push(actual.trim());
    return celdas;
  });
}

function detectarColumna(headerNorm: string): {
  campoDestino: string | null;
  estadoMapeo: ColumnaDetectada['estadoMapeo'];
} {
  if (headerNorm === 'dni' || headerNorm.includes('documento') || headerNorm.includes('cedula')) {
    return { campoDestino: 'dni', estadoMapeo: 'mapeada' };
  }
  if (
    headerNorm === 'fecha_alta' ||
    headerNorm === 'fecha alta' ||
    headerNorm === 'alta' ||
    headerNorm === 'ingreso' ||
    headerNorm.includes('fecha de ingreso') ||
    headerNorm.includes('fecha ingreso') ||
    headerNorm.includes('fecha_ingreso')
  ) {
    return { campoDestino: 'fecha_alta', estadoMapeo: 'mapeada' };
  }
  if (headerNorm.includes('apellido') && headerNorm.includes('nombre')) {
    return { campoDestino: 'apellido_y_nombre', estadoMapeo: 'mapeada' };
  }
  if (headerNorm.includes('apellido')) {
    return { campoDestino: 'apellido', estadoMapeo: 'mapeada' };
  }
  if (headerNorm.includes('nombre')) {
    return { campoDestino: 'nombre', estadoMapeo: 'mapeada' };
  }
  if (headerNorm.includes('empresa') || headerNorm.includes('empleador')) {
    return { campoDestino: 'empresa', estadoMapeo: 'mapeada' };
  }
  if (headerNorm.includes('tel') || headerNorm.includes('cel') || headerNorm.includes('whatsapp')) {
    return { campoDestino: 'telefono_whatsapp', estadoMapeo: 'mapeada' };
  }
  if (headerNorm.includes('mail') || headerNorm.includes('correo')) {
    return { campoDestino: 'email', estadoMapeo: 'mapeada' };
  }
  if (
    headerNorm.includes('nro') ||
    headerNorm.includes('numero') ||
    headerNorm.includes('legajo') ||
    headerNorm === 'n° de afiliado' ||
    headerNorm === 'n de afiliado' ||
    headerNorm.includes('afiliado')
  ) {
    return { campoDestino: 'nro_afiliado', estadoMapeo: 'mapeada' };
  }
  if (headerNorm === 'estado' || headerNorm === 'condicion') {
    return { campoDestino: 'estado', estadoMapeo: 'mapeada' };
  }
  if (headerNorm.includes('cuil') || headerNorm.includes('cuit')) {
    return { campoDestino: 'cuil', estadoMapeo: 'mapeada' };
  }
  if (headerNorm.includes('domicilio') || headerNorm.includes('direccion')) {
    return { campoDestino: 'domicilio', estadoMapeo: 'mapeada' };
  }
  if (headerNorm.includes('localidad') || headerNorm.includes('ciudad')) {
    return { campoDestino: 'localidad', estadoMapeo: 'mapeada' };
  }
  if (
    headerNorm.includes('desvinculacion') ||
    headerNorm === 'fecha_baja' ||
    headerNorm === 'fecha baja' ||
    headerNorm.includes('fecha de baja')
  ) {
    return { campoDestino: 'fecha_baja', estadoMapeo: 'mapeada' };
  }
  if (
    headerNorm.includes('cuota') ||
    headerNorm.includes('prestaciones') ||
    headerNorm === 'total' ||
    /^(ene|feb|mar|abr|may|jun|jul|ago|sep|oct|nov|dic)\b/.test(headerNorm)
  ) {
    return { campoDestino: `${headerNorm} (ignorada)`, estadoMapeo: 'ignorada_etapa3' };
  }

  return { campoDestino: null, estadoMapeo: 'no_reconocida' };
}

function resolverEmpresa(
  empresaTxt: string,
  empresas: EmpresaCatalogo[],
  resueltasRpc?: Record<string, { empresa_id: string | null; empresa: string | null }>,
): EmpresaCatalogo | undefined {
  if (!empresaTxt) return undefined;
  const matchRpc = resueltasRpc?.[empresaTxt];
  if (matchRpc?.empresa_id && matchRpc.empresa) {
    return { id: matchRpc.empresa_id, nombre: matchRpc.empresa };
  }

  const buscado = normalizarCabecera(empresaTxt);
  if (!buscado) return undefined;

  const exacta = empresas.find((e) => normalizarCabecera(e.nombre) === buscado);
  if (exacta) return exacta;

  const aliasMatch = empresas.find((e) =>
    (e.aliases ?? []).some((a) => normalizarCabecera(a) === buscado),
  );
  if (aliasMatch) return aliasMatch;

  return empresas.find((e) => {
    const nom = normalizarCabecera(e.nombre);
    return nom.includes(buscado) || buscado.includes(nom);
  });
}

function esFilaDeTotales(celdas: CeldaImportacion[], rawDni: string): boolean {
  const textoCompleto = celdas.map((c) => normalizarCabecera(celdaAString(c))).join(' ');
  if (!rawDni && (textoCompleto.startsWith('total') || textoCompleto.includes('totales'))) {
    return true;
  }
  return celdas.every((c) => !celdaAString(c));
}

export function analizarMatrizPadron(
  nombreArchivo: string,
  matriz: CeldaImportacion[][],
  opciones: OpcionesAnalisisPadron,
): ResultadoAnalisisPadron {
  const hoyIso = opciones.hoyIso ?? new Date().toISOString().slice(0, 10);
  const usarFechaHoySinFecha = Boolean(opciones.usarFechaHoySinFecha);
  const mesesGracia = Math.max(0, opciones.mesesGracia ?? 0);
  const dnisExistentes = new Set(opciones.dnisExistentes ?? []);

  if (matriz.length === 0) {
    return {
      nombreArchivo,
      totalFilas: 0,
      validas: 0,
      conErrores: 0,
      duplicadas: 0,
      nuevas: 0,
      actualizaciones: 0,
      conAdvertencias: 0,
      desvinculados: 0,
      enEspera: 0,
      empresasSinCoincidencia: [],
      columnas: [],
      filas: [],
    };
  }

  const headerRow = matriz[0] ?? [];
  const columnas: ColumnaDetectada[] = headerRow.map((h, indice) => {
    const original = celdaAString(h);
    const det = detectarColumna(normalizarCabecera(original));
    return {
      indice,
      encabezadoOriginal: original || `Columna ${indice + 1}`,
      campoDestino: det.campoDestino,
      estadoMapeo: det.estadoMapeo,
    };
  });

  const idx = (campo: string) => columnas.find((c) => c.campoDestino === campo)?.indice ?? -1;

  const idxDni = idx('dni');
  const idxFechaAlta = idx('fecha_alta');
  const idxApellidoNombre = idx('apellido_y_nombre');
  const idxNombre = idx('nombre');
  const idxApellido = idx('apellido');
  const idxEmpresa = idx('empresa');
  const idxTel = idx('telefono_whatsapp');
  const idxEmail = idx('email');
  const idxNro = idx('nro_afiliado');
  const idxEstado = idx('estado');
  const idxCuil = idx('cuil');
  const idxDomicilio = idx('domicilio');
  const idxLocalidad = idx('localidad');
  const idxFechaBaja = idx('fecha_baja');

  const filas: FilaPadronAnalizada[] = [];
  const dnisVistos = new Set<string>();
  const empresasNoResueltas = new Set<string>();

  for (let i = 1; i < matriz.length; i++) {
    const row = matriz[i] ?? [];
    const rawDni = celdaAString(idxDni !== -1 ? row[idxDni] : row[0]);
    if (esFilaDeTotales(row, rawDni)) {
      continue;
    }

    const dniLimpio = rawDni.replace(/\D/g, '');
    let nombre = '';
    let apellido = '';
    let nombreCompuestoDudoso = false;

    if (idxApellidoNombre !== -1) {
      const textoAyN = celdaAString(row[idxApellidoNombre]);
      const dividido = dividirApellidoYNombre(textoAyN);
      apellido = dividido.apellido;
      nombre = dividido.nombre;
      if (!textoAyN.includes(',') && textoAyN.trim().split(/\s+/).length >= 3) {
        nombreCompuestoDudoso = true;
      }
    } else if (idxNombre !== -1 && idxApellido !== -1) {
      nombre = celdaAString(row[idxNombre]);
      apellido = celdaAString(row[idxApellido]);
    } else if (idxNombre !== -1) {
      const dividido = dividirApellidoYNombre(celdaAString(row[idxNombre]));
      apellido = dividido.apellido;
      nombre = dividido.nombre;
    } else {
      apellido = celdaAString(row[1]);
      nombre = celdaAString(row[2]);
    }

    const empresaTxt = idxEmpresa !== -1 ? celdaAString(row[idxEmpresa]) : '';
    const empresaResuelta = resolverEmpresa(
      empresaTxt,
      opciones.empresas,
      opciones.empresasResueltasPorNombre,
    );
    const tel = idxTel !== -1 ? celdaAString(row[idxTel]).replace(/\D/g, '') : '';
    const email = idxEmail !== -1 ? celdaAString(row[idxEmail]) : '';
    const nroAfiliado = idxNro !== -1 ? celdaAString(row[idxNro]) : '';
    const rawEstado = idxEstado !== -1 ? celdaAString(row[idxEstado]) : '';
    const estadoRes = normalizarEstadoAfiliado(rawEstado);
    const cuilRaw = idxCuil !== -1 ? celdaAString(row[idxCuil]).replace(/\D/g, '') : '';
    const cuil = /^\d{11}$/.test(cuilRaw) ? cuilRaw : '';
    const domicilio = idxDomicilio !== -1 ? celdaAString(row[idxDomicilio]) : '';
    const localidad = idxLocalidad !== -1 ? celdaAString(row[idxLocalidad]) : '';
    const fechaBaja = idxFechaBaja !== -1 ? parsearFechaAlta(row[idxFechaBaja]) : null;

    const rawFechaAlta = idxFechaAlta !== -1 ? row[idxFechaAlta] : null;
    const fechaAltaOriginal = celdaAString(rawFechaAlta);
    const fechaAltaParseada = parsearFechaAlta(rawFechaAlta);

    const advertencias: string[] = [];
    let esValida = true;
    let esDuplicado = false;
    let motivoError: string | undefined;

    const existeEnBase = /^\d{6,9}$/.test(dniLimpio) && dnisExistentes.has(dniLimpio);

    let fechaAltaFinal: string | null = fechaAltaParseada;

    if (!/^\d{6,9}$/.test(dniLimpio)) {
      esValida = false;
      motivoError = `DNI inválido: "${rawDni}". Debe tener entre 6 y 9 dígitos.`;
    } else if (!nombre.trim() || !apellido.trim()) {
      esValida = false;
      motivoError = 'Nombre y apellido son obligatorios.';
    } else if (!estadoRes.estado) {
      esValida = false;
      motivoError = estadoRes.error;
    } else if (dnisVistos.has(dniLimpio)) {
      esValida = false;
      esDuplicado = true;
      motivoError = 'DNI duplicado dentro del mismo archivo.';
    } else {
      dnisVistos.add(dniLimpio);
    }

    if (esValida && !fechaAltaParseada) {
      if (fechaAltaOriginal) {
        if (usarFechaHoySinFecha) {
          fechaAltaFinal = hoyIso;
          advertencias.push(
            `Fecha inválida ("${fechaAltaOriginal}"): usará fecha de hoy (${hoyIso}) y quedará en espera de 3 meses.`,
          );
        } else {
          esValida = false;
          motivoError = `Fecha de alta inválida: "${fechaAltaOriginal}". Usá DD/MM/AAAA o AAAA-MM-DD.`;
        }
      } else if (existeEnBase) {
        // Updates preserve existing fecha_alta in DB when file omits it
        advertencias.push('Sin fecha de alta en archivo: se conservará la existente en el padrón.');
      } else if (usarFechaHoySinFecha) {
        fechaAltaFinal = hoyIso;
        advertencias.push(
          `Sin fecha de alta: usará la fecha de hoy (${hoyIso}) y quedará en período de espera de 3 meses.`,
        );
      } else {
        esValida = false;
        motivoError =
          'Falta fecha de alta. Activá la opción explícita solo si corresponde asignar fecha de hoy (espera 3 meses).';
      }
    }

    const esBaja = estadoRes.estado === 'baja' || Boolean(fechaBaja);
    if (empresaTxt && !empresaResuelta && !esBaja) {
      empresasNoResueltas.add(empresaTxt);
      advertencias.push(
        `Empresa "${empresaTxt}" sin coincidencia; podés vincularla o crear alias.`,
      );
    }
    if (nombreCompuestoDudoso) {
      advertencias.push(
        'Apellido y Nombre con 3+ palabras: verificá la separación antes de confirmar.',
      );
    }
    if (cuilRaw && !cuil) {
      advertencias.push(`CUIL "${cuilRaw}" inválido (debe tener 11 dígitos); se omitirá.`);
    }

    filas.push({
      idFila: i + 1,
      dni: dniLimpio,
      nombre: nombre.trim(),
      apellido: apellido.trim(),
      empresa_id: empresaResuelta?.id ?? null,
      telefono_whatsapp: tel || null,
      email: email.trim() || null,
      nro_afiliado: nroAfiliado.trim() || null,
      estado: estadoRes.estado ?? (fechaBaja ? 'baja' : 'activo'),
      fecha_alta: fechaAltaFinal,
      fecha_baja: fechaBaja,
      cuil: cuil || null,
      domicilio: domicilio.trim() || null,
      localidad: localidad.trim() || null,
      esValida,
      esDuplicadoArchivo: esDuplicado,
      existeEnBase,
      ...(nombreCompuestoDudoso ? { nombreCompuestoDudoso: true } : {}),
      ...(empresaTxt ? { empresaNombreArchivo: empresaTxt } : {}),
      ...(empresaResuelta ? { empresaNombreResuelta: empresaResuelta.nombre } : {}),
      ...(fechaAltaOriginal ? { fechaAltaOriginal } : {}),
      ...(motivoError ? { motivoError } : {}),
      advertencias,
    });
  }

  const validas = filas.filter((f) => f.esValida && !f.esDuplicadoArchivo).length;
  const duplicadas = filas.filter((f) => f.esDuplicadoArchivo).length;
  const conErrores = filas.filter((f) => !f.esValida && !f.esDuplicadoArchivo).length;
  const nuevas = filas.filter((f) => f.esValida && !f.existeEnBase).length;
  const actualizaciones = filas.filter((f) => f.esValida && f.existeEnBase).length;
  const conAdvertencias = filas.filter((f) => f.advertencias.length > 0).length;
  const desvinculados = filas.filter((f) => f.esValida && f.estado === 'baja').length;

  const corteEspera = new Date(`${hoyIso}T00:00:00Z`);
  corteEspera.setUTCMonth(corteEspera.getUTCMonth() - mesesGracia);
  const corteIso = corteEspera.toISOString().slice(0, 10);
  const enEspera =
    mesesGracia > 0
      ? filas.filter(
          (f) => f.esValida && f.estado === 'activo' && f.fecha_alta && f.fecha_alta > corteIso,
        ).length
      : 0;

  return {
    nombreArchivo,
    totalFilas: filas.length,
    validas,
    conErrores,
    duplicadas,
    nuevas,
    actualizaciones,
    conAdvertencias,
    desvinculados,
    enEspera,
    empresasSinCoincidencia: Array.from(empresasNoResueltas).sort(),
    columnas,
    filas,
  };
}

export function generarInformeImportacionCsv(filas: FilaPadronAnalizada[]): string {
  const escapar = (v: string) => `"${v.replace(/"/g, '""')}"`;
  const encabezados = [
    'Fila',
    'Estado_Validacion',
    'Accion',
    'DNI',
    'Apellido',
    'Nombre',
    'Fecha_Alta',
    'Estado_Afiliado',
    'Empresa',
    'Error',
    'Advertencias',
  ];

  const lineas = [encabezados.join(';')];
  for (const f of filas) {
    lineas.push(
      [
        String(f.idFila),
        f.esValida ? 'Valida' : f.esDuplicadoArchivo ? 'Duplicada' : 'Error',
        f.esValida ? (f.existeEnBase ? 'Actualizar' : 'Alta') : 'Omitida',
        escapar(f.dni),
        escapar(f.apellido),
        escapar(f.nombre),
        escapar(f.fecha_alta ?? ''),
        escapar(f.estado ?? ''),
        escapar(f.empresaNombreResuelta ?? f.empresaNombreArchivo ?? ''),
        escapar(f.motivoError ?? ''),
        escapar(f.advertencias.join(' | ')),
      ].join(';'),
    );
  }

  return `\uFEFF${lineas.join('\r\n')}`;
}
