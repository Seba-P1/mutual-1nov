import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

import { corsHeaders, jsonRespuesta } from '../_shared/cors.ts';
import { crearProveedorWhatsapp } from '../_shared/whatsapp.ts';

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
  const { data: userData, error: userErr } = await clienteUsuario.auth.getUser();
  if (userErr || !userData?.user) {
    return jsonRespuesta(401, { ok: false, error: 'Sesión inválida.' }, origin);
  }

  const body = (await req.json().catch(() => ({}))) as { operacionId?: string };
  const operacionId = body.operacionId?.trim();
  if (!operacionId) {
    return jsonRespuesta(400, { ok: false, error: 'Falta operacionId.' }, origin);
  }

  const admin = createClient(supabaseUrl, serviceKey);

  // Persistent rate limit by user + IP
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'sin_ip';
  const claveRl = `otp:${userData.user.id}:${ip}`;
  const hace10m = new Date(Date.now() - 10 * 60 * 1000).toISOString();
  const { count: intentos } = await admin
    .from('rate_limit_eventos')
    .select('id', { count: 'exact', head: true })
    .eq('clave', claveRl)
    .gte('created_at', hace10m);

  if ((intentos ?? 0) >= 5) {
    return jsonRespuesta(429, { ok: false, error: 'Demasiados intentos. Esperá unos minutos.' }, origin);
  }
  await admin.from('rate_limit_eventos').insert({ clave: claveRl });

  // Verify caller owns the affiliate linked to this operation
  const { data: opRow } = await admin
    .from('operaciones')
    .select('id, numero, afiliados!inner(perfil_id, telefono_whatsapp)')
    .eq('id', operacionId)
    .maybeSingle();

  const op = opRow as {
    id: string;
    numero: number;
    afiliados: { perfil_id: string | null; telefono_whatsapp: string | null } | null;
  } | null;

  if (!op || op.afiliados?.perfil_id !== userData.user.id) {
    return jsonRespuesta(403, { ok: false, error: 'Sin permiso sobre esta operación.' }, origin);
  }
  if (!op.afiliados?.telefono_whatsapp) {
    return jsonRespuesta(400, { ok: false, error: 'No hay teléfono WhatsApp registrado.' }, origin);
  }

  const { data: otpData, error: otpErr } = await admin.rpc('fn_generar_otp', {
    p_operacion: operacionId,
    p_proposito: 'firma_autorizacion',
  });
  if (otpErr || !otpData?.codigo) {
    return jsonRespuesta(400, { ok: false, error: 'No se pudo generar el código OTP.' }, origin);
  }

  const wa = crearProveedorWhatsapp();
  const envio = await wa.enviar({
    tipo: 'otp_firma',
    telefono: op.afiliados.telefono_whatsapp,
    texto: `Mutual 1° de Noviembre: tu código para confirmar la operación #${op.numero} es ${String(otpData.codigo)}. Válido por unos minutos.`,
  });

  if (!envio.ok) {
    return jsonRespuesta(502, { ok: false, error: 'No pudimos enviar el mensaje de WhatsApp.' }, origin);
  }

  return jsonRespuesta(200, { ok: true }, origin);
});
