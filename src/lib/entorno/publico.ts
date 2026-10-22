import { z } from 'zod';

const entornoPublicoSchema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z.url(),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().min(1),
});

export type EntornoPublico = z.infer<typeof entornoPublicoSchema>;

export function obtenerEntornoPublico(entorno: NodeJS.ProcessEnv = process.env): EntornoPublico {
  return entornoPublicoSchema.parse({
    NEXT_PUBLIC_SUPABASE_URL: entorno.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: entorno.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  });
}
