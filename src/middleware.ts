import { type NextRequest, NextResponse } from 'next/server';

import {
  esMfaEmpresaObligatorio,
  obtenerHorasSesionPersonal,
  obtenerZonaDefaultPorRoles,
  ROLES_POR_ZONA,
  RUTA_CAMBIAR_CLAVE,
  RUTA_LOGIN,
  RUTA_MFA,
  RUTAS_PUBLICAS,
  RUTAS_ZONA,
} from '@/lib/config';
import { crearClienteMiddleware } from '@/lib/supabase/middleware';

function generarNonce(): string {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  let raw = '';
  for (let i = 0; i < bytes.length; i += 1) {
    raw += String.fromCharCode(bytes[i] ?? 0);
  }
  return btoa(raw);
}

function construirCsp(nonce: string): string {
  const isDev = process.env.NODE_ENV !== 'production';
  return [
    "default-src 'self'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    "img-src 'self' data: blob: https://*.supabase.co https://challenges.cloudflare.com",
    "font-src 'self' data:",
    "connect-src 'self' https://*.supabase.co wss://*.supabase.co https://challenges.cloudflare.com",
    "frame-src 'self' https://challenges.cloudflare.com",
    isDev
      ? "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://challenges.cloudflare.com"
      : `script-src 'self' 'nonce-${nonce}' 'strict-dynamic' https://challenges.cloudflare.com`,
    "style-src 'self' 'unsafe-inline'",
    "object-src 'none'",
    ...(isDev ? [] : ['upgrade-insecure-requests']),
  ].join('; ');
}

/**
 * Middleware that runs on every request:
 * 1. Injects per-request CSP nonce + security policy header
 * 2. Refreshes the Supabase session cookie
 * 3. Forces first-login password change when `app_metadata.debe_cambiar_clave` is true
 * 4. Enforces zone access control and mandatory MFA (AAL2) for /panel
 * 5. Redirects unauthenticated users away from protected routes
 */
export async function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;

  if (
    pathname.startsWith('/imagenes/') ||
    pathname.startsWith('/icons/') ||
    pathname.startsWith('/_next/') ||
    pathname.includes('.')
  ) {
    return NextResponse.next();
  }

  const nonce = generarNonce();
  const csp = construirCsp(nonce);
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set('x-nonce', nonce);
  requestHeaders.set('Content-Security-Policy', csp);

  const { supabase, response } = crearClienteMiddleware(request, requestHeaders);
  response.headers.set('Content-Security-Policy', csp);

  const redirigirConCsp = (url: URL) => {
    const res = NextResponse.redirect(url);
    res.headers.set('Content-Security-Policy', csp);
    return res;
  };

  // Get current user (refreshes session cookie when present)
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Mandatory password change on first login: only /cambiar-clave is accessible
  if (user?.app_metadata?.debe_cambiar_clave === true) {
    if (pathname !== RUTA_CAMBIAR_CLAVE) {
      const url = request.nextUrl.clone();
      url.pathname = RUTA_CAMBIAR_CLAVE;
      return redirigirConCsp(url);
    }
    return response;
  }

  // Allow public routes without authentication
  if (esRutaPublica(pathname)) {
    return response;
  }

  // No session → redirect to login
  if (!user) {
    const url = request.nextUrl.clone();
    url.pathname = RUTA_LOGIN;
    url.searchParams.set('volver', pathname);
    return redirigirConCsp(url);
  }

  if (pathname === RUTA_CAMBIAR_CLAVE || pathname === RUTA_MFA) {
    return response;
  }

  // Zone-level access control: check user roles from app_metadata
  const zona = detectarZona(pathname);
  if (zona && zona !== 'publico') {
    const rolesUsuario: string[] = (user.app_metadata?.roles as string[]) ?? [];
    const tieneAcceso = verificarAccesoZona(zona, rolesUsuario);

    if (!tieneAcceso) {
      const zonaDestino = obtenerZonaDefaultPorRoles(rolesUsuario);
      const url = request.nextUrl.clone();
      url.pathname = zonaDestino;
      return redirigirConCsp(url);
    }

    if (zona === 'panel' || zona === 'empresa') {
      // Re-authenticate after configured inactivity window (default 12 hours via SESION_PERSONAL_HORAS)
      const ultimoIngreso = user.last_sign_in_at ? new Date(user.last_sign_in_at).getTime() : 0;
      const maxInactividadMs = obtenerHorasSesionPersonal() * 60 * 60 * 1000;
      if (ultimoIngreso > 0 && Date.now() - ultimoIngreso > maxInactividadMs) {
        await supabase.auth.signOut();
        const url = request.nextUrl.clone();
        url.pathname = RUTA_LOGIN;
        url.searchParams.set('motivo', 'inactividad');
        return redirigirConCsp(url);
      }

      // Mandatory MFA (AAL2) for /panel (doc 31); optional for /empresa via MFA_EMPRESA_OBLIGATORIO
      const exigeMfaZona = zona === 'panel' || (zona === 'empresa' && esMfaEmpresaObligatorio());
      if (exigeMfaZona) {
        const { data: aalData } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
        if (aalData?.currentLevel !== 'aal2') {
          const url = request.nextUrl.clone();
          url.pathname = RUTA_MFA;
          return redirigirConCsp(url);
        }
      }
    }
  }

  return response;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function esRutaPublica(pathname: string): boolean {
  return RUTAS_PUBLICAS.some((ruta) => pathname === ruta || pathname.startsWith(`${ruta}/`));
}

type ZonaProtegida = 'afiliado' | 'comercio' | 'empresa' | 'panel';

function detectarZona(pathname: string): ZonaProtegida | 'publico' | null {
  if (pathname.startsWith(RUTAS_ZONA.afiliado)) return 'afiliado';
  if (pathname.startsWith(RUTAS_ZONA.comercio)) return 'comercio';
  if (pathname.startsWith(RUTAS_ZONA.empresa)) return 'empresa';
  if (pathname.startsWith(RUTAS_ZONA.panel)) return 'panel';
  return 'publico';
}

function verificarAccesoZona(zona: ZonaProtegida, roles: string[]): boolean {
  const rolesPermitidos = ROLES_POR_ZONA[zona];
  return roles.some((r) => rolesPermitidos.includes(r));
}

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - _next/static (static files)
     * - _next/image (image optimization)
     * - favicon.ico, sitemap.xml, robots.txt, manifest
     * - static files with extensions (e.g. .webp, .svg, .png, etc.)
     * - imagenes/ and icons/ folders
     */
    '/((?!_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt|manifest.webmanifest|sw.js|offline.html|imagenes/|icons/|.*\\.[\\w]+$).*)',
  ],
};
