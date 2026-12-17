import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

import { corsHeaders, jsonRespuesta } from '../_shared/cors.ts';
import { verificarTokenOrdenQr } from '../_shared/qr.ts';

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

  if (!authHeader.startsWith('Bearer ') || !supabaseUrl || !anonKey) {
    return jsonRespuesta(401, { ok: false, error: 'No autorizado.' }, origin);
  }

  const clienteUsuario = createClient(supabaseUrl, anonKey, {
    global: { headers: { Authorization: authHeader } },
  });
  const { data: userData } = await clienteUsuario.auth.getUser();
  if (!userData?.user) {
    return jsonRespuesta(401, { ok: false, error: 'Sesión inválida.' }, origin);
  }

  const { data: puedeRetiro } = await clienteUsuario.rpc('fn_tiene_capacidad', {
    p_capacidad: 'comercio.retiro',
  });
  if (!puedeRetiro) {
    return jsonRespuesta(403, { ok: false, error: 'Sin permiso para verificar retiros.' }, origin);
  }

  const body = (await req.json().catch(() => ({}))) as { token?: string };
  if (!body.token) {
    return jsonRespuesta(400, { ok: false, error: 'Falta token.' }, origin);
  }

  const res = await verificarTokenOrdenQr(body.token);
  if (!res.valido) {
    return jsonRespuesta(400, { ok: false, error: res.motivo }, origin);
  }

  return jsonRespuesta(200, { ok: true, operacionId: res.operacionId }, origin);
});
