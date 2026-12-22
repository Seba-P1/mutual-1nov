import { NextResponse } from 'next/server';

import { crearClienteServidor } from '@/lib/supabase/server';

/**
 * Auth callback handler: exchanges the authorization code for a session.
 * Supabase redirects here after email confirmation, magic link, or OAuth.
 */
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get('code');
  const nextRaw = searchParams.get('next') ?? '/';
  const next = nextRaw.startsWith('/') && !nextRaw.startsWith('//') ? nextRaw : '/';

  if (code) {
    const supabase = await crearClienteServidor();
    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error) {
      return NextResponse.redirect(`${origin}${next}`);
    }
  }

  // Auth code error — redirect to login with error hint
  return NextResponse.redirect(`${origin}/ingresar?error=auth`);
}
