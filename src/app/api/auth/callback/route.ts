import type { EmailOtpType } from '@supabase/supabase-js';
import { NextResponse } from 'next/server';

import { RUTA_CAMBIAR_CLAVE } from '@/lib/config';
import { crearClienteServidor } from '@/lib/supabase/server';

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
 * - Redirects recovery links to `/cambiar-clave` so the user can set a new password immediately.
 */
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get('code');
  const tokenHash = searchParams.get('token_hash');
  const typeParam = searchParams.get('type') as EmailOtpType | null;
  const nextRaw = searchParams.get('next') ?? (typeParam === 'recovery' ? RUTA_CAMBIAR_CLAVE : '/');
  const next = nextRaw.startsWith('/') && !nextRaw.startsWith('//') ? nextRaw : '/';

  const supabase = await crearClienteServidor();

  if (tokenHash && typeParam && TIPOS_OTP_VALIDOS.has(typeParam)) {
    const { error } = await supabase.auth.verifyOtp({
      type: typeParam,
      token_hash: tokenHash,
    });

    if (!error) {
      const destino = typeParam === 'recovery' ? RUTA_CAMBIAR_CLAVE : next;
      return NextResponse.redirect(`${origin}${destino}`);
    }
  }

  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error) {
      return NextResponse.redirect(`${origin}${next}`);
    }
  }

  // Invalid or expired auth link — redirect to login with clear error flag
  return NextResponse.redirect(`${origin}/ingresar?error=auth`);
}
