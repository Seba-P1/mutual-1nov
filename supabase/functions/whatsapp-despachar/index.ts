import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

import { jsonRespuesta, tiempoConstanteIgual } from '../_shared/cors.ts';
import { crearProveedorWhatsapp } from '../_shared/whatsapp.ts';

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

  const { data: pendientes, error } = await admin.rpc('fn_whatsapp_pendientes', { p_limite: 25 });
  if (error) {
    return jsonRespuesta(500, { ok: false, error: error.message });
  }

  const wa = crearProveedorWhatsapp();
  let enviadas = 0;
  let fallidas = 0;

  for (const row of (pendientes ?? []) as Array<{
    id: string;
    telefono: string;
    tipo: string;
    titulo: string;
    cuerpo: string | null;
  }>) {
    const res = await wa.enviar({
      tipo: row.tipo,
      telefono: row.telefono,
      texto: row.cuerpo ? `${row.titulo}: ${row.cuerpo}` : row.titulo,
    });

    await admin.rpc('fn_whatsapp_marcar', {
      p_id: row.id,
      p_ok: res.ok,
      p_error: res.ok ? null : res.error ?? 'Error al despachar',
    });

    if (res.ok) enviadas++;
    else fallidas++;
  }

  return jsonRespuesta(200, {
    ok: true,
    procesadas: (pendientes ?? []).length,
    enviadas,
    fallidas,
  });
});
