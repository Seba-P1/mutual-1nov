import { createBrowserClient } from '@supabase/ssr';

import type { Database } from '@/types/db.types';
import { obtenerEntornoPublico } from '@/lib/entorno/publico';

let instancia: ReturnType<typeof createBrowserClient<Database>> | undefined;

/**
 * Singleton Supabase client for browser/client components. Uses the public
 * anon key — all access is governed by RLS policies.
 *
 * Never import this from server-only files or lib/rpc.
 */
export function crearClienteBrowser() {
  if (instancia !== undefined) {
    return instancia;
  }

  const env = obtenerEntornoPublico();

  instancia = createBrowserClient<Database>(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  );

  return instancia;
}
