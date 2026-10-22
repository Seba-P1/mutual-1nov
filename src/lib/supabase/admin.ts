import 'server-only';

import { createClient } from '@supabase/supabase-js';

import type { Database } from '@/types/db.types';
import { obtenerEntornoPublico } from '@/lib/entorno/publico';
import { obtenerEntornoServidor } from '@/lib/entorno/servidor';

let instancia: ReturnType<typeof createClient<Database>> | undefined;

/**
 * Admin Supabase client with the service_role key. Bypasses RLS.
 *
 * ONLY use from:
 * - Server Actions that need to create/modify auth users
 * - Route Handlers with `import 'server-only'`
 * - Edge Functions (which have their own client)
 *
 * NEVER import from components, middleware, or client code.
 */
export function crearClienteAdmin() {
  if (instancia !== undefined) {
    return instancia;
  }

  const envPublico = obtenerEntornoPublico();
  const envServidor = obtenerEntornoServidor();

  instancia = createClient<Database>(
    envPublico.NEXT_PUBLIC_SUPABASE_URL,
    envServidor.SUPABASE_SERVICE_ROLE_KEY,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    },
  );

  return instancia;
}
