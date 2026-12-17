import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { PDFDocument, StandardFonts } from 'https://esm.sh/pdf-lib@1.17.1';

import { corsHeaders, jsonRespuesta } from '../_shared/cors.ts';

Deno.serve(async (req) => {
  const origin = req.headers.get('origin');
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: corsHeaders(origin) });
  }
  if (req.method !== 'POST') {
    return jsonRespuesta(405, { ok: false, error: 'Método no permitido.' }, origin);
  }

  const authHeader = req.headers.get('authorization') ?? '';
  const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
  const anonKey = Deno.env.get('SUPABASE_ANON_KEY') ?? '';
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';

  if (!authHeader.startsWith('Bearer ') || !supabaseUrl || !anonKey || !serviceKey) {
    return jsonRespuesta(401, { ok: false, error: 'No autorizado.' }, origin);
  }

  const clienteUsuario = createClient(supabaseUrl, anonKey, {
    global: { headers: { Authorization: authHeader } },
  });
  const { data: userData } = await clienteUsuario.auth.getUser();
  if (!userData?.user) {
    return jsonRespuesta(401, { ok: false, error: 'Sesión inválida.' }, origin);
  }

  const body = (await req.json().catch(() => ({}))) as { operacionId?: string };
  const operacionId = body.operacionId?.trim();
  if (!operacionId) {
    return jsonRespuesta(400, { ok: false, error: 'Falta operacionId.' }, origin);
  }

  const admin = createClient(supabaseUrl, serviceKey);
  const { data: opRow } = await admin
    .from('operaciones')
    .select('id, numero, afiliado_id, afiliados!inner(perfil_id, nombre, apellido, dni)')
    .eq('id', operacionId)
    .maybeSingle();

  const op = opRow as {
    id: string;
    numero: number;
    afiliado_id: string;
    afiliados: { perfil_id: string | null; nombre: string; apellido: string; dni: string };
  } | null;

  if (!op) {
    return jsonRespuesta(404, { ok: false, error: 'Operación inexistente.' }, origin);
  }

  // Verify affiliate owner OR staff capacity via fn_tiene_capacidad
  const esDueno = op.afiliados.perfil_id === userData.user.id;
  if (!esDueno) {
    const { data: puede } = await clienteUsuario.rpc('fn_tiene_capacidad', {
      p_capacidad: 'documentos.generar',
    });
    if (!puede) {
      return jsonRespuesta(403, { ok: false, error: 'Sin permiso.' }, origin);
    }
  }

  const { data: plantilla } = await admin
    .from('plantillas')
    .select('cuerpo')
    .eq('tipo', 'autorizacion_descuento')
    .eq('codigo', 'autorizacion_compra')
    .eq('estado', 'aprobado')
    .is('vigente_hasta', null)
    .order('vigente_desde', { ascending: false })
    .limit(1)
    .maybeSingle();

  const texto =
    (plantilla as { cuerpo?: string } | null)?.cuerpo ??
    `Autorización de compra · Operación #${op.numero} · ${op.afiliados.apellido}, ${op.afiliados.nombre}`;

  const pdf = await PDFDocument.create();
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const page = pdf.addPage([595, 842]);
  let y = 790;
  for (const linea of texto.split('\n').slice(0, 42)) {
    page.drawText(linea.slice(0, 90), { x: 45, y, size: 10, font });
    y -= 16;
  }

  const bytes = await pdf.save();
  const objectPath = `${op.afiliado_id}/${op.id}.pdf`;
  const { error: uploadErr } = await admin.storage
    .from('autorizaciones')
    .upload(objectPath, bytes, { contentType: 'application/pdf', upsert: true });

  if (uploadErr) {
    return jsonRespuesta(500, { ok: false, error: uploadErr.message }, origin);
  }

  return jsonRespuesta(200, { ok: true, path: objectPath }, origin);
});
