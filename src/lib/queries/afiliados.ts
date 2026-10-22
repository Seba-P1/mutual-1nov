import 'server-only';

import type { Database } from '@/types/db.types';
import { crearClienteServidor } from '@/lib/supabase/server';

export type AfiliadoDetalle = Database['public']['Tables']['afiliados']['Row'] & {
  empresas?: Database['public']['Tables']['empresas']['Row'] | null;
};

/**
 * Returns the affiliate record associated with a given user profile ID.
 */
export async function consultarAfiliadoPorPerfilId(
  perfilId: string,
): Promise<AfiliadoDetalle | null> {
  const supabase = await crearClienteServidor();

  const { data, error } = await supabase
    .from('afiliados')
    .select('*, empresas(*)')
    .eq('perfil_id', perfilId)
    .single();

  if (error || !data) {
    return null;
  }

  return data as unknown as AfiliadoDetalle;
}

/**
 * Returns the affiliate record by affiliate ID (UUID).
 */
export async function consultarAfiliadoPorId(afiliadoId: string): Promise<AfiliadoDetalle | null> {
  const supabase = await crearClienteServidor();

  const { data, error } = await supabase
    .from('afiliados')
    .select('*, empresas(*)')
    .eq('id', afiliadoId)
    .single();

  if (error || !data) {
    return null;
  }

  return data as unknown as AfiliadoDetalle;
}

export interface FiltrosAfiliadosPanel {
  busqueda?: string | undefined;
  empresaId?: string | undefined;
  estado?: Database['public']['Enums']['estado_afiliado'] | undefined;
  pagina?: number | undefined;
  porPagina?: number | undefined;
}

export interface ResultadoAfiliadosPanel {
  afiliados: AfiliadoDetalle[];
  total: number;
  pagina: number;
  totalPaginas: number;
}

/**
 * Lists affiliates for the administrative panel with search, filters and pagination.
 */
export async function consultarAfiliadosPanel(
  filtros: FiltrosAfiliadosPanel = {},
): Promise<ResultadoAfiliadosPanel> {
  const supabase = await crearClienteServidor();
  const porPagina = filtros.porPagina ?? 25;
  const pagina = Math.max(1, filtros.pagina ?? 1);
  const desde = (pagina - 1) * porPagina;
  const hasta = desde + porPagina - 1;

  let query = supabase.from('afiliados').select('*, empresas(*)', { count: 'exact' });

  if (filtros.estado) {
    query = query.eq('estado', filtros.estado);
  }

  if (filtros.empresaId) {
    query = query.eq('empresa_id', filtros.empresaId);
  }

  if (filtros.busqueda && filtros.busqueda.trim() !== '') {
    const q = filtros.busqueda.trim();
    // Search across dni, apellido, nombre, or nro_afiliado
    query = query.or(
      `dni.ilike.%${q}%,apellido.ilike.%${q}%,nombre.ilike.%${q}%,nro_afiliado.ilike.%${q}%`,
    );
  }

  query = query
    .order('apellido', { ascending: true })
    .order('nombre', { ascending: true })
    .range(desde, hasta);

  const { data, count, error } = await query;

  if (error) {
    console.error('Error consultando afiliados para el panel:', error.message);
    return { afiliados: [], total: 0, pagina: 1, totalPaginas: 1 };
  }

  const total = count ?? 0;
  const totalPaginas = Math.max(1, Math.ceil(total / porPagina));

  return {
    afiliados: (data ?? []) as unknown as AfiliadoDetalle[],
    total,
    pagina,
    totalPaginas,
  };
}
