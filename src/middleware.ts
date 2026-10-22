import { type NextRequest, NextResponse } from 'next/server';

import { crearClienteMiddleware } from '@/lib/supabase/middleware';
import { RUTA_LOGIN, RUTAS_PUBLICAS, RUTAS_ZONA } from '@/lib/config';

/**
 * Middleware that runs on every request:
 * 1. Refreshes the Supabase session cookie
 * 2. Blocks cross-zone access (affiliate can't enter /panel, etc.)
 * 3. Redirects unauthenticated users away from protected routes
 *
 * Fine-grained permission checks happen in server-side guards (lib/auth/guardas.ts)
 * and in the database (RLS + RPC). This middleware only does zone-level protection.
 */
export async function middleware(request: NextRequest) {
  const { supabase, response } = crearClienteMiddleware(request);
  const pathname = request.nextUrl.pathname;

  // Allow public routes without authentication
  if (esRutaPublica(pathname)) {
    // Still refresh the session if one exists
    await supabase.auth.getUser();
    return response;
  }

  // Get current user
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // No session → redirect to login
  if (!user) {
    const url = request.nextUrl.clone();
    url.pathname = RUTA_LOGIN;
    url.searchParams.set('volver', pathname);
    return NextResponse.redirect(url);
  }

  // Zone-level access control: check user roles from app_metadata
  const zona = detectarZona(pathname);
  if (zona && zona !== 'publico') {
    const rolesUsuario: string[] = (user.app_metadata?.roles as string[]) ?? [];
    const tieneAcceso = verificarAccesoZona(zona, rolesUsuario);

    if (!tieneAcceso) {
      // Redirect to the first zone the user has access to
      const zonaDestino = obtenerZonaDefault(rolesUsuario);
      const url = request.nextUrl.clone();
      url.pathname = zonaDestino;
      return NextResponse.redirect(url);
    }

    // Task 2.11: Re-authenticate staff after 8 hours of inactivity
    if (zona === 'panel') {
      const ultimoIngreso = user.last_sign_in_at ? new Date(user.last_sign_in_at).getTime() : 0;
      const MAX_INACTIVIDAD_PANEL_MS = 8 * 60 * 60 * 1000; // 8 horas
      if (ultimoIngreso > 0 && Date.now() - ultimoIngreso > MAX_INACTIVIDAD_PANEL_MS) {
        await supabase.auth.signOut();
        const url = request.nextUrl.clone();
        url.pathname = RUTA_LOGIN;
        url.searchParams.set('motivo', 'inactividad');
        return NextResponse.redirect(url);
      }
    }
  }

  return response;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function esRutaPublica(pathname: string): boolean {
  if (
    pathname.startsWith('/imagenes/') ||
    pathname.startsWith('/icons/') ||
    pathname.startsWith('/_next/') ||
    pathname.includes('.')
  ) {
    return true;
  }
  return RUTAS_PUBLICAS.some((ruta) => pathname === ruta || pathname.startsWith(`${ruta}/`));
}

type ZonaProtegida = 'afiliado' | 'comercio' | 'panel';

function detectarZona(pathname: string): ZonaProtegida | 'publico' | null {
  if (pathname.startsWith(RUTAS_ZONA.afiliado)) return 'afiliado';
  if (pathname.startsWith(RUTAS_ZONA.comercio)) return 'comercio';
  if (pathname.startsWith(RUTAS_ZONA.panel)) return 'panel';
  return 'publico';
}

const ROLES_POR_ZONA: Record<ZonaProtegida, string[]> = {
  afiliado: ['afiliado'],
  comercio: ['admin_comercio', 'vendedor'],
  panel: [
    'admin_plataforma',
    'super_admin',
    'secretaria',
    'tesoreria',
    'admin_operaciones',
    'admin_contable',
    'operador',
    'auditor',
  ],
};

function verificarAccesoZona(zona: ZonaProtegida, roles: string[]): boolean {
  const rolesPermitidos = ROLES_POR_ZONA[zona];
  return roles.some((r) => rolesPermitidos.includes(r));
}

function obtenerZonaDefault(roles: string[]): string {
  // Priority: panel > comercio > afiliado > login
  if (roles.some((r) => ROLES_POR_ZONA.panel.includes(r))) {
    return RUTAS_ZONA.panel;
  }
  if (roles.some((r) => ROLES_POR_ZONA.comercio.includes(r))) {
    return RUTAS_ZONA.comercio;
  }
  if (roles.includes('afiliado')) {
    return RUTAS_ZONA.afiliado;
  }
  return RUTA_LOGIN;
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
