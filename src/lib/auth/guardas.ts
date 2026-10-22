import 'server-only';

import { redirect, notFound } from 'next/navigation';

import type { UsuarioActual, UsuarioRolResuelto, Zona } from '@/types/dominio';
import type { Database } from '@/types/db.types';
import { RUTA_LOGIN, RUTAS_ZONA } from '@/lib/config';
import { crearClienteServidor } from '@/lib/supabase/server';

// ---------------------------------------------------------------------------
// Row type aliases for manual type assertion
// ---------------------------------------------------------------------------

type PerfilRow = Database['public']['Tables']['perfiles']['Row'];
type UsuarioRolRow = Database['public']['Tables']['usuario_rol']['Row'];
type RolCapacidadRow = Database['public']['Tables']['rol_capacidad']['Row'];

// ---------------------------------------------------------------------------
// User context resolution
// ---------------------------------------------------------------------------

/**
 * Resolves the current authenticated user with roles and capabilities.
 * Returns null if there is no active session.
 *
 * NOTE: Type assertions are needed because our manual Database type lacks
 * the Relationships metadata that @supabase/supabase-js uses for select
 * inference. These assertions become unnecessary once real types are
 * generated with `pnpm supabase:types`.
 */
async function resolverUsuario(): Promise<UsuarioActual | null> {
  const supabase = await crearClienteServidor();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  // Load profile
  const { data: perfilData } = await supabase
    .from('perfiles')
    .select('*')
    .eq('id', user.id)
    .single();

  const perfil = perfilData as PerfilRow | null;
  if (!perfil || !perfil.activo) return null;

  // Load roles
  const { data: rolesRaw } = await supabase
    .from('usuario_rol')
    .select('*')
    .eq('usuario_id', user.id)
    .eq('activo', true);

  const rolesData = (rolesRaw ?? []) as UsuarioRolRow[];

  const roles: UsuarioRolResuelto[] = rolesData.map((r) => ({
    id: r.id,
    rol: r.rol,
    comercio_id: r.comercio_id,
    sucursal_id: r.sucursal_id,
    activo: r.activo,
  }));

  // Load capabilities for all active roles
  const codigosRol = [...new Set(roles.map((r) => r.rol))];
  const { data: capRaw } = await supabase.from('rol_capacidad').select('*').in('rol', codigosRol);

  const capacidadesData = (capRaw ?? []) as RolCapacidadRow[];
  const capacidades = [...new Set(capacidadesData.map((c) => c.capacidad))];

  return {
    id: user.id,
    nombre: perfil.nombre,
    apellido: perfil.apellido,
    dni: perfil.dni,
    activo: perfil.activo,
    roles,
    capacidades,
  };
}

// ---------------------------------------------------------------------------
// Guards (throw redirect/notFound, not errors)
// ---------------------------------------------------------------------------

/**
 * Requires an authenticated user. Redirects to login if no session exists.
 */
export async function requireUsuario(): Promise<UsuarioActual> {
  const usuario = await resolverUsuario();
  if (!usuario) {
    redirect(RUTA_LOGIN);
  }
  return usuario;
}

/**
 * Requires the user to have access to a specific zone.
 * Redirects to their default zone or login if they don't belong.
 */
export async function requireZona(zona: Zona): Promise<UsuarioActual> {
  const usuario = await requireUsuario();

  const rolesUsuario = usuario.roles.map((r) => r.rol);

  const ROLES_POR_ZONA: Record<Exclude<Zona, 'publico'>, string[]> = {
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

  if (zona === 'publico') return usuario;

  const rolesPermitidos = ROLES_POR_ZONA[zona];
  if (!rolesUsuario.some((r) => rolesPermitidos.includes(r))) {
    redirect(RUTAS_ZONA.publico);
  }

  return usuario;
}

/**
 * Requires the user to have a specific capability. Returns 404 (not
 * "forbidden") to avoid revealing the existence of protected resources.
 */
export async function requireCapacidad(capacidad: string): Promise<UsuarioActual> {
  const usuario = await requireUsuario();

  if (!tieneCapacidad(usuario, capacidad)) {
    notFound();
  }

  return usuario;
}

/**
 * Checks if a user has a specific capability. Pure function — no side effects.
 * Components use this to conditionally render elements.
 */
export function tieneCapacidad(usuario: UsuarioActual, capacidad: string): boolean {
  return usuario.capacidades.includes(capacidad);
}
