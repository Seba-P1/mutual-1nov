import { createServerClient } from '@supabase/ssr';
import type { EmailOtpType } from '@supabase/supabase-js';
import { type NextRequest, NextResponse } from 'next/server';

import { RUTA_CAMBIAR_CLAVE } from '@/lib/config';
import { obtenerEntornoPublico } from '@/lib/entorno/publico';
import type { Database } from '@/types/db.types';

const TIPOS_OTP_VALIDOS = new Set<EmailOtpType>([
  'recovery',
  'invite',
  'email',
  'signup',
  'magiclink',
  'email_change',
]);

/**
 * Auth callback handler:
 * - Supports `token_hash` + `type` (works across browsers/devices without a PKCE cookie).
 * - Supports `code` (PKCE flow).
 * - Attaches Supabase session cookies directly to the redirect response so Next.js always persists them.
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get('code');
  const tokenHash = searchParams.get('token_hash');
  const typeParam = searchParams.get('type') as EmailOtpType | null;
  const nextRaw = searchParams.get('next') ?? (typeParam === 'recovery' ? RUTA_CAMBIAR_CLAVE : '/');
  const next = nextRaw.startsWith('/') && !nextRaw.startsWith('//') ? nextRaw : '/';

  const destinoExito = typeParam === 'recovery' ? RUTA_CAMBIAR_CLAVE : next;
  const redirectOk = NextResponse.redirect(`${origin}${destinoExito}`);
  const env = obtenerEntornoPublico();

  const supabase = createServerClient<Database>(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          for (const { name, value, options } of cookiesToSet) {
            redirectOk.cookies.set(name, value, options);
          }
        },
      },
    },
  );

  if (tokenHash && typeParam && TIPOS_OTP_VALIDOS.has(typeParam)) {
    const { error } = await supabase.auth.verifyOtp({
      type: typeParam,
      token_hash: tokenHash,
    });

    if (!error) {
      return redirectOk;
    }
    console.error('[auth/callback] verifyOtp error:', error.message);
  }

  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error) {
      return redirectOk;
    }
    console.error('[auth/callback] exchangeCodeForSession error:', error.message);
  }

  // Invalid or expired auth link — redirect to login with clear error flag
  return NextResponse.redirect(`${origin}/ingresar?error=auth`);
}
