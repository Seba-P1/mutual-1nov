'use server';

import { revalidatePath } from 'next/cache';

import { requireUsuario } from '@/lib/auth/guardas';
import { BUCKETS } from '@/lib/config';
import { consultarAfiliadoPorPerfilId } from '@/lib/queries/afiliados';
import { rpcHabilitarFamiliar } from '@/lib/rpc/seguridad';
import { crearClienteServidor } from '@/lib/supabase/server';

export async function toggleFamiliarRetiroAction(
  familiarId: string,
  puedeRetirar: boolean,
): Promise<{ ok: boolean; mensaje: string }> {
  await requireUsuario();

  if (!/^[0-9a-f-]{36}$/i.test(familiarId)) {
    return { ok: false, mensaje: 'Identificador de familiar inválido.' };
  }

  const res = await rpcHabilitarFamiliar({
    p_familiar: familiarId,
    p_puede: puedeRetirar,
  });

  if (!res.ok) {
    return { ok: false, mensaje: res.mensaje };
  }

  revalidatePath('/afiliado/perfil');
  return {
    ok: true,
    mensaje: puedeRetirar
      ? 'Familiar habilitado para retirar compras.'
      : 'Se quitó la habilitación de retiro del familiar.',
  };
}

export async function subirReciboSueldoAction(formData: FormData): Promise<{
  ok: boolean;
  mensaje: string;
}> {
  const usuario = await requireUsuario();
  const afiliado = await consultarAfiliadoPorPerfilId(usuario.id);

  if (!afiliado) {
    return { ok: false, mensaje: 'No encontramos tu ficha de afiliado.' };
  }

  const periodoRaw = String(formData.get('periodo') ?? '').trim();
  const archivo = formData.get('archivo');

  if (!/^\d{4}-\d{2}-01$/.test(periodoRaw)) {
    return { ok: false, mensaje: 'Seleccioná un mes válido.' };
  }

  if (!(archivo instanceof File) || archivo.size === 0) {
    return { ok: false, mensaje: 'Seleccioná una imagen o PDF del recibo.' };
  }

  if (archivo.size > 10 * 1024 * 1024) {
    return { ok: false, mensaje: 'El archivo no puede superar los 10 MB.' };
  }

  const mimePermitidos = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];
  if (!mimePermitidos.includes(archivo.type)) {
    return { ok: false, mensaje: 'Formato inválido. Usá JPG, PNG, WebP o PDF.' };
  }

  const ext =
    archivo.type === 'application/pdf'
      ? 'pdf'
      : archivo.type === 'image/png'
        ? 'png'
        : archivo.type === 'image/webp'
          ? 'webp'
          : 'jpg';
  const ruta = `${afiliado.id}/${periodoRaw.slice(0, 7)}-${Date.now()}.${ext}`;

  const supabase = await crearClienteServidor();
  const { error: uploadErr } = await supabase.storage.from(BUCKETS.recibos).upload(ruta, archivo, {
    contentType: archivo.type,
    upsert: false,
  });

  if (uploadErr) {
    return {
      ok: false,
      mensaje: 'No pudimos subir el archivo del recibo. Verificá tu conexión e intentá nuevamente.',
    };
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error: insertErr } = await (supabase.from('recibos_sueldo') as any).insert({
    afiliado_id: afiliado.id,
    periodo: periodoRaw,
    archivo_path: ruta,
    estado: 'pendiente',
  });

  if (insertErr) {
    return {
      ok: false,
      mensaje: 'No pudimos registrar el recibo. Verificá que no haya sido enviado ya.',
    };
  }

  revalidatePath('/afiliado/perfil');
  return {
    ok: true,
    mensaje: 'Recibo enviado. Quedó en revisión por la secretaría de la mutual.',
  };
}
