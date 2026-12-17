import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

import { corsHeaders, jsonRespuesta } from '../_shared/cors.ts';
import { emitirTokenOrdenQr } from '../_shared/qr.ts';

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
    .select('id, estado, afiliados!inner(perfil_id)')
    .eq('id', operacionId)
    .maybeSingle();

  const op = opRow as {
    id: string;
    estado: string;
    afiliados: { perfil_id: string | null };
  } | null;

  if (!op || op.afiliados.perfil_id !== userData.user.id || op.estado !== 'autorizada') {
    return jsonRespuesta(403, { ok: false, error: 'No podés emitir QR para esta orden.' }, origin);
  }

  const token = await emitirTokenOrdenQr(op.id, 300);
  return jsonRespuesta(200, { ok: true, token }, origin);
});
