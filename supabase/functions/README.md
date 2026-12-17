# Funciones de borde (Supabase Edge Functions)

Contienen la lógica de servidor que requiere secretos (`QR_SIGNING_SECRET`, `CRON_SECRET`, credenciales de WhatsApp) o ejecución programada sin servidor de app.

## Listado

- `otp-enviar`: recibe `operacionId`, verifica JWT del afiliado dueño, aplica rate limit persistente (`rate_limit_eventos`), pide OTP a `fn_generar_otp` y envía por WhatsApp sin loguear PII.
- `whatsapp-despachar`: cron cada 1 minuto protegido por `x-cron-secret`. Consume `fn_whatsapp_pendientes` y actualiza `fn_whatsapp_marcar`.
- `autorizacion-pdf`: genera el PDF de autorización con `pdf-lib` desde la plantilla vigente y lo guarda en el bucket privado `autorizaciones` (`{afiliado_id}/{operacion_id}.pdf`).
- `vencer-operaciones`: cron horario protegido por `x-cron-secret`. Ejecuta `fn_vencer_operaciones`.
- `orden-qr` / `orden-verificar`: firma y verifica QR específicos de retiro de orden con prefijo `ORD-v1` (aislado del prefijo de credencial).

## Secretos requeridos

```bash
supabase secrets set \
  ALLOWED_ORIGINS="https://tu-dominio.com" \
  QR_SIGNING_SECRET="e0d34d7d2933f4c22e36d1302c078c6f56267a4fadee1780778f620b20fd1cd7c4617428bc83973d232223c3e4b61ec5bf7ce5a77e4c4352cd2bdd7ebb54460b" \
  CRON_SECRET="3a7f437c87ef70e9c4cf7cd66ee6070071ccafb6dc14fa16ef7320486f1127c3" \
  WHATSAPP_PROVIDER="consola"
# Al pasar a producción real con WhatsApp Cloud API:
# WHATSAPP_PROVIDER="real" WHATSAPP_API_URL="https://graph.facebook.com/v21.0" WHATSAPP_TOKEN="..." WHATSAPP_PHONE_ID="..."
```

## Despliegue

```bash
supabase functions deploy otp-enviar --no-verify-jwt
supabase functions deploy whatsapp-despachar --no-verify-jwt
supabase functions deploy autorizacion-pdf --no-verify-jwt
supabase functions deploy vencer-operaciones --no-verify-jwt
supabase functions deploy orden-qr --no-verify-jwt
supabase functions deploy orden-verificar --no-verify-jwt
```

## Tareas programadas (pg_cron + pg_net en Supabase SQL Editor)

```sql
select cron.schedule(
  'whatsapp-despachar-cada-minuto',
  '* * * * *',
  $$
  select net.http_post(
    url := 'https://lycqjitmgmcexdfxdixe.supabase.co/functions/v1/whatsapp-despachar',
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-cron-secret', '<TU_CRON_SECRET>'),
    body := '{}'::jsonb
  );
  $$
);

select cron.schedule(
  'vencer-operaciones-cada-hora',
  '0 * * * *',
  $$
  select net.http_post(
    url := 'https://lycqjitmgmcexdfxdixe.supabase.co/functions/v1/vencer-operaciones',
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-cron-secret', '<TU_CRON_SECRET>'),
    body := '{}'::jsonb
  );
  $$
);
```
