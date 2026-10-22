import 'server-only';

import { z } from 'zod';

const entornoServidorSchema = z.object({
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1),
});

export type EntornoServidor = z.infer<typeof entornoServidorSchema>;

export function obtenerEntornoServidor(entorno: NodeJS.ProcessEnv = process.env): EntornoServidor {
  return entornoServidorSchema.parse({
    SUPABASE_SERVICE_ROLE_KEY: entorno.SUPABASE_SERVICE_ROLE_KEY,
  });
}
