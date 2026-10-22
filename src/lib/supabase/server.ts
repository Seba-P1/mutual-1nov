import 'server-only';

import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';

import type { Database } from '@/types/db.types';
import { obtenerEntornoPublico } from '@/lib/entorno/publico';

/**
 * Server-side Supabase client that reads and writes session cookies.
 * Use in Server Components, Server Actions, and Route Handlers.
 *
 * Every call creates a fresh client bound to the current request's cookies
 * to avoid leaking sessions between requests.
 */
export async function crearClienteServidor() {
  const env = obtenerEntornoPublico();
  const almacenCookies = await cookies();

  return createServerClient<Database>(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        getAll() {
          return almacenCookies.getAll();
        },
        setAll(cookiesToSet) {
          for (const { name, value, options } of cookiesToSet) {
            try {
              almacenCookies.set(name, value, options);
            } catch {
              // The `cookies().set()` method can only be called from a Server
              // Action or Route Handler — it throws in Server Components.
              // This is expected and safe to ignore: the middleware will
              // refresh the session cookie on the next request.
            }
          }
        },
      },
    },
  );
}
