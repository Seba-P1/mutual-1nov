import { NextResponse } from 'next/server';

import { obtenerZonaDefaultPorRoles } from '@/lib/config';
import { crearClienteServidor } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

/**
 * Lightweight session summary for the public header button so static public
 * pages can stay cached while still showing the signed-in user's name.
 */
export async function GET() {
  try {
    const supabase = await crearClienteServidor();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { autenticado: false },
        { headers: { 'Cache-Control': 'no-store' } },
      );
    }

    const roles = Array.isArray(user.app_metadata?.roles)
      ? (user.app_metadata.roles as string[])
      : [];
    const destino = obtenerZonaDefaultPorRoles(roles);

    const { data: perfil } = await supabase
      .from('perfiles')
      .select('nombre, apellido')
      .eq('id', user.id)
      .maybeSingle();

    const p = perfil as { nombre?: string | null; apellido?: string | null } | null;
    const metaNombre =
      typeof user.user_metadata?.nombre === 'string' ? user.user_metadata.nombre.trim() : '';
    const nombre = (p?.nombre?.trim() || metaNombre || user.email?.split('@')[0] || 'Mi cuenta')
      .trim()
      .slice(0, 28);

    const inicial = nombre.charAt(0).toUpperCase() || 'M';

    return NextResponse.json(
      { autenticado: true, nombre, inicial, destino },
      { headers: { 'Cache-Control': 'no-store' } },
    );
  } catch {
    return NextResponse.json({ autenticado: false }, { headers: { 'Cache-Control': 'no-store' } });
  }
}
