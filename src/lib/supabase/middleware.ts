import { createServerClient } from '@supabase/ssr';
import { type NextRequest, NextResponse } from 'next/server';

import type { Database } from '@/types/db.types';

/**
 * Creates a Supabase client for use inside Next.js middleware. This client
 * refreshes the session cookie on every request so the user stays
 * authenticated without explicit token management.
 *
 * Must be called from `middleware.ts` only.
 */
export function crearClienteMiddleware(request: NextRequest, requestHeaders?: Headers) {
  const headersBase = requestHeaders ?? request.headers;
  let supabaseResponse = NextResponse.next({ request: { headers: headersBase } });

  const supabase = createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          for (const { name, value } of cookiesToSet) {
            request.cookies.set(name, value);
          }
          supabaseResponse = NextResponse.next({ request: { headers: headersBase } });
          for (const { name, value, options } of cookiesToSet) {
            supabaseResponse.cookies.set(name, value, options);
          }
        },
      },
    },
  );

  return { supabase, response: supabaseResponse };
}
