'use server';

import { revalidatePath } from 'next/cache';
import { readSheet } from 'read-excel-file/node';

import { requireCapacidad } from '@/lib/auth/guardas';
import { parsearCsvAMatriz, type CeldaImportacion } from '@/lib/importador/padron';
import { rpcAgregarAliasEmpresa } from '@/lib/rpc/empresas';
import { crearClienteServidor } from '@/lib/supabase/server';

export async function guardarEmpresaAction(formData: FormData): Promise<{
  ok: boolean;
  mensaje: string;
}> {
  const usuario = await requireCapacidad('config.calendario.editar');
  const id = String(formData.get('id') ?? '').trim();
  const nombre = String(formData.get('nombre') ?? '').trim();
  const razon_social = String(formData.get('razon_social') ?? '').trim() || null;
  const cuit = String(formData.get('cuit') ?? '').trim() || null;
  const domicilio = String(formData.get('domicilio') ?? '').trim() || null;
  const localidad = String(formData.get('localidad') ?? '').trim() || null;
  const cierre_dia = Number.parseInt(String(formData.get('cierre_dia') ?? '20'), 10);
  const deposito_raw = String(formData.get('deposito_dia') ?? '').trim();
  const deposito_dia = deposito_raw ? Number.parseInt(deposito_raw, 10) : null;
  const cierreAConfirmar =
    formData.get('cierre_a_confirmar') === 'on' || formData.get('cierre_a_confirmar') === 'true';
  const contacto_nombre = String(formData.get('contacto_nombre') ?? '').trim() || null;
  const contacto_email = String(formData.get('contacto_email') ?? '').trim() || null;
  const contacto_telefono = String(formData.get('contacto_telefono') ?? '').trim() || null;
  const convenio_descuento =
    formData.get('convenio_descuento') === 'on' || formData.get('convenio_descuento') === 'true';
  const activa = formData.get('activa') === 'on' || formData.get('activa') === 'true';

  if (nombre.length < 2) {
    return { ok: false, mensaje: 'El nombre corto de la empresa es obligatorio.' };
  }
  if (Number.isNaN(cierre_dia) || cierre_dia < 1 || cierre_dia > 28) {
    return { ok: false, mensaje: 'El día de cierre debe estar entre 1 y 28.' };
  }
  if (
    deposito_dia !== null &&
    (Number.isNaN(deposito_dia) || deposito_dia < 1 || deposito_dia > 28)
  ) {
    return { ok: false, mensaje: 'El día de depósito debe estar entre 1 y 28.' };
  }

  const supabase = await crearClienteServidor();
  const payload = {
    nombre,
    razon_social,
    cuit,
    domicilio,
    localidad,
    cierre_dia,
    deposito_dia,
    contacto_nombre,
    contacto_email,
    contacto_telefono,
    convenio_descuento,
    activa,
    formato_planilla: { cierre_a_confirmar: cierreAConfirmar },
  };

  if (id) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error } = await (supabase.from('empresas') as any).update(payload).eq('id', id);
    if (error) return { ok: false, mensaje: error.message };

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (supabase.from('auditoria') as any).insert({
      actor_id: usuario.id,
      accion: 'EMPRESA_ACTUALIZAR',
      entidad: 'empresas',
      entidad_id: id,
      despues: payload,
    });
  } else {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data: inserted, error } = await (supabase.from('empresas') as any)
      .insert(payload)
      .select('id')
      .single();
    if (error) return { ok: false, mensaje: error.message };

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (supabase.from('auditoria') as any).insert({
      actor_id: usuario.id,
      accion: 'EMPRESA_CREAR',
      entidad: 'empresas',
      entidad_id: (inserted as { id: string }).id,
      despues: payload,
    });
  }

  revalidatePath('/panel/empresas');
  revalidatePath('/panel/afiliados');
  return { ok: true, mensaje: `Empresa «${nombre}» guardada correctamente.` };
}

export async function agregarAliasEmpresaAction(formData: FormData): Promise<{
  ok: boolean;
  mensaje: string;
}> {
  await requireCapacidad('afiliados.editar');
  const empresaId = String(formData.get('empresaId') ?? '').trim();
  const alias = String(formData.get('alias') ?? '').trim();

  if (!empresaId || alias.length < 2) {
    return { ok: false, mensaje: 'Ingresá la empresa y el alias a asociar.' };
  }

  const res = await rpcAgregarAliasEmpresa({ p_empresa: empresaId, p_alias: alias });
  if (!res.ok) return { ok: false, mensaje: res.mensaje };

  revalidatePath('/panel/empresas');
  return { ok: true, mensaje: `Alias «${alias}» agregado.` };
}

export async function eliminarFeriadoAction(fecha: string): Promise<{
  ok: boolean;
  mensaje: string;
}> {
  await requireCapacidad('config.calendario.editar');
  const supabase = await crearClienteServidor();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (supabase.from('feriados') as any).delete().eq('fecha', fecha);
  if (error) return { ok: false, mensaje: error.message };

  revalidatePath('/panel/empresas');
  return { ok: true, mensaje: `Feriado ${fecha} eliminado.` };
}

export async function agregarFeriadoAction(formData: FormData): Promise<{
  ok: boolean;
  mensaje: string;
}> {
  await requireCapacidad('config.calendario.editar');
  const fecha = String(formData.get('fecha') ?? '').trim();
  const descripcion = String(formData.get('descripcion') ?? '').trim() || 'Feriado nacional';

  if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) {
    return { ok: false, mensaje: 'Indicá una fecha válida (AAAA-MM-DD).' };
  }

  const supabase = await crearClienteServidor();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (supabase.from('feriados') as any).upsert(
    { fecha, descripcion },
    { onConflict: 'fecha' },
  );
  if (error) return { ok: false, mensaje: error.message };

  revalidatePath('/panel/empresas');
  return { ok: true, mensaje: `Feriado ${fecha} guardado.` };
}

function textoCelda(c: CeldaImportacion): string {
  return c === null || c === undefined ? '' : String(c).trim();
}

export async function importarEmpresasAction(formData: FormData): Promise<{
  ok: boolean;
  mensaje: string;
}> {
  const usuario = await requireCapacidad('config.calendario.editar');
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
    return { ok: false, mensaje: 'Formato no admitido. Usá .xlsx o .csv.' };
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

  const findIdx = (keys: string[]) => headers.findIndex((h) => keys.some((k) => h.includes(k)));
  const idxNombre = findIdx(['nombre', 'empresa']);
  const idxRazon = findIdx(['razon']);
  const idxCuit = findIdx(['cuit']);
  const idxDom = findIdx(['domicilio', 'direccion']);
  const idxLoc = findIdx(['localidad', 'ciudad']);
  const idxCierre = findIdx(['cierre']);
  const idxDep = findIdx(['deposito']);

  if (idxNombre === -1) {
    return { ok: false, mensaje: 'Falta columna "Nombre" o "Empresa" en el encabezado.' };
  }

  const supabase = await crearClienteServidor();
  const { data: existentesRaw } = await supabase.from('empresas').select('id, nombre');
  const porNombre = new Map<string, string>();
  for (const e of (existentesRaw ?? []) as Array<{ id: string; nombre: string }>) {
    porNombre.set(e.nombre.trim().toLowerCase(), e.id);
  }

  let procesadas = 0;
  for (let i = 1; i < matriz.length; i++) {
    const row = matriz[i] ?? [];
    const nombre = textoCelda(row[idxNombre]);
    if (!nombre) continue;

    const cierreNum = idxCierre !== -1 ? Number.parseInt(textoCelda(row[idxCierre]), 10) : 20;
    const cierre_dia =
      !Number.isNaN(cierreNum) && cierreNum >= 1 && cierreNum <= 28 ? cierreNum : 20;
    const depNum = idxDep !== -1 ? Number.parseInt(textoCelda(row[idxDep]), 10) : NaN;
    const deposito_dia = !Number.isNaN(depNum) && depNum >= 1 && depNum <= 28 ? depNum : null;

    const payload = {
      nombre,
      razon_social: idxRazon !== -1 ? textoCelda(row[idxRazon]) || null : null,
      cuit: idxCuit !== -1 ? textoCelda(row[idxCuit]) || null : null,
      domicilio: idxDom !== -1 ? textoCelda(row[idxDom]) || null : null,
      localidad: idxLoc !== -1 ? textoCelda(row[idxLoc]) || null : null,
      cierre_dia,
      deposito_dia,
      convenio_descuento: true,
      activa: true,
    };

    const existingId = porNombre.get(nombre.toLowerCase());
    if (existingId) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      await (supabase.from('empresas') as any).update(payload).eq('id', existingId);
    } else {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      await (supabase.from('empresas') as any).insert(payload);
    }
    procesadas++;
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  await (supabase.from('auditoria') as any).insert({
    actor_id: usuario.id,
    accion: 'EMPRESAS_IMPORTAR',
    entidad: 'empresas',
    despues: { procesadas },
  });

  revalidatePath('/panel/empresas');
  return { ok: true, mensaje: `Se procesaron ${procesadas} empresa(s) desde el archivo.` };
}
