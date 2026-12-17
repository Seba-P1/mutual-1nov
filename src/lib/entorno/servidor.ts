import 'server-only';

import { z } from 'zod';

const entornoServidorSchema = z.object({
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1),
  QR_SIGNING_SECRET: z
    .string()
    .min(16, 'QR_SIGNING_SECRET debe tener al menos 16 caracteres')
    .default('mutual-1nov-qr-secret-key-32chars-min-len!!'),
  TURNSTILE_SECRET_KEY: z.string().default('1x0000000000000000000000000000000AA'),
});

export type EntornoServidor = z.infer<typeof entornoServidorSchema>;

export function obtenerEntornoServidor(entorno: NodeJS.ProcessEnv = process.env): EntornoServidor {
  const env = entornoServidorSchema.parse({
    SUPABASE_SERVICE_ROLE_KEY: entorno.SUPABASE_SERVICE_ROLE_KEY,
    QR_SIGNING_SECRET: entorno.QR_SIGNING_SECRET,
    TURNSTILE_SECRET_KEY: entorno.TURNSTILE_SECRET_KEY,
  });

  if (env.QR_SIGNING_SECRET === env.SUPABASE_SERVICE_ROLE_KEY) {
    throw new Error('El secreto del QR no puede ser la clave service_role.');
  }

  return env;
}
