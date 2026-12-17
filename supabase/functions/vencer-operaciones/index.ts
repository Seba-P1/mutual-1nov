import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

import { jsonRespuesta, tiempoConstanteIgual } from '../_shared/cors.ts';

Deno.serve(async (req) => {
  if (req.method !== 'POST') {
    return jsonRespuesta(405, { ok: false, error: 'Método no permitido.' });
  }

  const cronSecret = Deno.env.get('CRON_SECRET') ?? '';
  const recibido = req.headers.get('x-cron-secret') ?? '';
  if (!cronSecret || !tiempoConstanteIgual(recibido, cronSecret)) {
    return jsonRespuesta(401, { ok: false, error: 'No autorizado.' });
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
  const admin = createClient(supabaseUrl, serviceKey);

  const { data, error } = await admin.rpc('fn_vencer_operaciones');
  if (error) {
    return jsonRespuesta(500, { ok: false, error: error.message });
  }

  return jsonRespuesta(200, { ok: true, vencidas: data ?? 0 });
});
