import 'server-only';

import type { Database } from '@/types/db.types';
import { crearClienteServidor } from '@/lib/supabase/server';

export type AfiliadoRow = Database['public']['Tables']['afiliados']['Row'];
export type OperacionRow = Database['public']['Tables']['operaciones']['Row'];
export type NotificacionRow = Database['public']['Tables']['notificaciones']['Row'];
export type SolicitudAfiliacionRow = Database['public']['Tables']['solicitudes_afiliacion']['Row'];
export type SolicitudComercioRow = Database['public']['Tables']['solicitudes_comercio']['Row'];
export type AuditoriaRow = Database['public']['Tables']['auditoria']['Row'];
export type EmpresaRow = Database['public']['Tables']['empresas']['Row'];

const PAGINA_PANEL = 25;

// ---------------------------------------------------------------------------
// Panel queries (authenticated, RLS-protected)
// ---------------------------------------------------------------------------

/**
 * Lists affiliates with pagination and optional search.
 */
export async function consultarAfiliados(params: {
  pagina?: number;
  busqueda?: string;
  estado?: string;
}): Promise<{ afiliados: AfiliadoRow[]; total: number }> {
  const supabase = await crearClienteServidor();
  const pagina = params.pagina ?? 1;
  const desde = (pagina - 1) * PAGINA_PANEL;
  const hasta = desde + PAGINA_PANEL - 1;

  let query = supabase.from('afiliados').select('*', { count: 'exact' });

  if (params.estado) {
    query = query.eq('estado', params.estado);
  }

  if (params.busqueda) {
    query = query.or(
      `apellido.ilike.%${params.busqueda}%,nombre.ilike.%${params.busqueda}%,dni.ilike.%${params.busqueda}%`,
    );
  }

  query = query.order('apellido').order('nombre').range(desde, hasta);

  const { data, count, error } = await query;

  if (error) {
    console.error('Error consultando afiliados:', error.message);
    return { afiliados: [], total: 0 };
  }

  return { afiliados: (data ?? []) as unknown as AfiliadoRow[], total: count ?? 0 };
}

/**
 * Lists operations with pagination, filtering by state, and optional search.
 */
export async function consultarOperaciones(params: {
  pagina?: number;
  estado?: string;
  afiliado_id?: string;
  comercio_id?: string;
}): Promise<{ operaciones: OperacionRow[]; total: number }> {
  const supabase = await crearClienteServidor();
  const pagina = params.pagina ?? 1;
  const desde = (pagina - 1) * PAGINA_PANEL;
  const hasta = desde + PAGINA_PANEL - 1;

  let query = supabase.from('operaciones').select('*', { count: 'exact' });

  if (params.estado) {
    query = query.eq('estado', params.estado);
  }

  if (params.afiliado_id) {
    query = query.eq('afiliado_id', params.afiliado_id);
  }

  if (params.comercio_id) {
    query = query.eq('comercio_id', params.comercio_id);
  }

  query = query.order('created_at', { ascending: false }).range(desde, hasta);

  const { data, count, error } = await query;

  if (error) {
    console.error('Error consultando operaciones:', error.message);
    return { operaciones: [], total: 0 };
  }

  return { operaciones: (data ?? []) as unknown as OperacionRow[], total: count ?? 0 };
}

/**
 * Lists notifications for a user (paginated, most recent first).
 */
export async function consultarNotificaciones(params: {
  usuario_id: string;
  pagina?: number;
  solo_no_leidas?: boolean;
}): Promise<{ notificaciones: NotificacionRow[]; total: number }> {
  const supabase = await crearClienteServidor();
  const pagina = params.pagina ?? 1;
  const desde = (pagina - 1) * PAGINA_PANEL;
  const hasta = desde + PAGINA_PANEL - 1;

  let query = supabase
    .from('notificaciones')
    .select('*', { count: 'exact' })
    .eq('usuario_id', params.usuario_id);

  if (params.solo_no_leidas) {
    query = query.eq('leida', false);
  }

  query = query.order('created_at', { ascending: false }).range(desde, hasta);

  const { data, count, error } = await query;

  if (error) {
    console.error('Error consultando notificaciones:', error.message);
    return { notificaciones: [], total: 0 };
  }

  return { notificaciones: (data ?? []) as unknown as NotificacionRow[], total: count ?? 0 };
}

/**
 * Lists pending registration requests for the staff panel.
 */
export async function consultarSolicitudesAfiliacion(params: {
  pagina?: number;
  estado?: string;
}): Promise<{ solicitudes: SolicitudAfiliacionRow[]; total: number }> {
  const supabase = await crearClienteServidor();
  const pagina = params.pagina ?? 1;
  const desde = (pagina - 1) * PAGINA_PANEL;
  const hasta = desde + PAGINA_PANEL - 1;

  let query = supabase.from('solicitudes_afiliacion').select('*', { count: 'exact' });

  if (params.estado) {
    query = query.eq('estado', params.estado);
  }

  query = query.order('created_at', { ascending: false }).range(desde, hasta);

  const { data, count, error } = await query;

  if (error) {
    console.error('Error consultando solicitudes de afiliación:', error.message);
    return { solicitudes: [], total: 0 };
  }

  return { solicitudes: (data ?? []) as unknown as SolicitudAfiliacionRow[], total: count ?? 0 };
}

export async function consultarSolicitudesComercio(params: {
  pagina?: number;
  estado?: string;
}): Promise<{ solicitudes: SolicitudComercioRow[]; total: number }> {
  const supabase = await crearClienteServidor();
  const pagina = params.pagina ?? 1;
  const desde = (pagina - 1) * PAGINA_PANEL;
  const hasta = desde + PAGINA_PANEL - 1;

  let query = supabase.from('solicitudes_comercio').select('*', { count: 'exact' });

  if (params.estado) {
    query = query.eq('estado', params.estado);
  }

  query = query.order('created_at', { ascending: false }).range(desde, hasta);

  const { data, count, error } = await query;

  if (error) {
    console.error('Error consultando solicitudes de comercio:', error.message);
    return { solicitudes: [], total: 0 };
  }

  return { solicitudes: (data ?? []) as unknown as SolicitudComercioRow[], total: count ?? 0 };
}

/**
 * Lists audit log entries for the staff panel.
 */
export async function consultarAuditoria(params: {
  pagina?: number;
  entidad?: string;
  entidad_id?: string;
  actor_id?: string;
}): Promise<{ registros: AuditoriaRow[]; total: number }> {
  const supabase = await crearClienteServidor();
  const pagina = params.pagina ?? 1;
  const desde = (pagina - 1) * PAGINA_PANEL;
  const hasta = desde + PAGINA_PANEL - 1;

  let query = supabase.from('auditoria').select('*', { count: 'exact' });

  if (params.entidad) {
    query = query.eq('entidad', params.entidad);
  }

  if (params.entidad_id) {
    query = query.eq('entidad_id', params.entidad_id);
  }

  if (params.actor_id) {
    query = query.eq('actor_id', params.actor_id);
  }

  query = query.order('ts', { ascending: false }).range(desde, hasta);

  const { data, count, error } = await query;

  if (error) {
    console.error('Error consultando auditoría:', error.message);
    return { registros: [], total: 0 };
  }

  return { registros: (data ?? []) as unknown as AuditoriaRow[], total: count ?? 0 };
}

/**
 * Lists active companies for dropdown assignment in affiliate approval.
 */
export async function consultarEmpresas(): Promise<Pick<EmpresaRow, 'id' | 'nombre'>[]> {
  const supabase = await crearClienteServidor();
  const { data, error } = await supabase
    .from('empresas')
    .select('id, nombre')
    .eq('activa', true)
    .order('nombre');

  if (error) {
    console.error('Error consultando empresas:', error.message);
    return [];
  }

  return (data ?? []) as Pick<EmpresaRow, 'id' | 'nombre'>[];
}

/**
 * Checks which DNIs from a list already exist in the afiliados table.
 */
export async function consultarDnisExistentes(dnis: string[]): Promise<string[]> {
  if (dnis.length === 0) return [];
  const supabase = await crearClienteServidor();
  const { data, error } = await supabase.from('afiliados').select('dni').in('dni', dnis);

  if (error || !data) return [];
  return (data as { dni: string }[]).map((r) => r.dni);
}

export interface MetricasPanel {
  totalAfiliadosActivos: number;
  totalComerciosActivos: number;
  solicitudesAfiliacionPendientes: number;
  solicitudesComercioPendientes: number;
  escaneosPeriodo: number;
  comerciosSinDescuentoOImagen: number;
}

/**
 * Aggregates live system metrics for the staff dashboard (P1).
 */
export async function consultarMetricasPanel(): Promise<MetricasPanel> {
  const supabase = await crearClienteServidor();

  const [
    afiliadosRes,
    comerciosRes,
    solAfiliacionRes,
    solComercioRes,
    escaneosRes,
    comerciosIncompletosRes,
  ] = await Promise.all([
    supabase.from('afiliados').select('id', { count: 'exact', head: true }).eq('estado', 'activo'),
    supabase.from('comercios').select('id', { count: 'exact', head: true }).eq('estado', 'activo'),
    supabase
      .from('solicitudes_afiliacion')
      .select('id', { count: 'exact', head: true })
      .eq('estado', 'pendiente'),
    supabase
      .from('solicitudes_comercio')
      .select('id', { count: 'exact', head: true })
      .eq('estado', 'pendiente'),
    supabase.from('uso_credencial').select('id', { count: 'exact', head: true }),
    supabase
      .from('comercios')
      .select('id', { count: 'exact', head: true })
      .eq('estado', 'activo')
      .or('descuento_credencial_bps.is.null,descuento_credencial_bps.eq.0,logo_path.is.null'),
  ]);

  return {
    totalAfiliadosActivos: afiliadosRes.count ?? 0,
    totalComerciosActivos: comerciosRes.count ?? 0,
    solicitudesAfiliacionPendientes: solAfiliacionRes.count ?? 0,
    solicitudesComercioPendientes: solComercioRes.count ?? 0,
    escaneosPeriodo: escaneosRes.count ?? 0,
    comerciosSinDescuentoOImagen: comerciosIncompletosRes.count ?? 0,
  };
}

export interface EscaneoDetalle {
  id: number;
  ts: string;
  via: 'qr' | 'dni';
  resultado: 'valida' | 'inactiva' | 'vencida' | 'no_encontrada';
  comercio_nombre: string;
  sucursal_nombre: string;
}

/**
 * Lists credential scans with commercial details for staff activity review.
 */
export async function consultarActividadEscaneos(params: {
  pagina?: number | undefined;
  resultado?: string | undefined;
  comercio_id?: string | undefined;
}): Promise<{ escaneos: EscaneoDetalle[]; total: number }> {
  const supabase = await crearClienteServidor();
  const pagina = params.pagina ?? 1;
  const desde = (pagina - 1) * PAGINA_PANEL;
  const hasta = desde + PAGINA_PANEL - 1;

  let query = supabase
    .from('uso_credencial')
    .select('id, ts, via, resultado, comercios(nombre_fantasia), sucursales(nombre)', {
      count: 'exact',
    });

  if (params.resultado) {
    query = query.eq('resultado', params.resultado);
  }

  if (params.comercio_id) {
    query = query.eq('comercio_id', params.comercio_id);
  }

  query = query.order('ts', { ascending: false }).range(desde, hasta);

  const { data, count, error } = await query;
  if (error || !data) {
    return { escaneos: [], total: 0 };
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const escaneos: EscaneoDetalle[] = (data as any[]).map((row) => ({
    id: row.id,
    ts: row.ts,
    via: row.via,
    resultado: row.resultado,
    comercio_nombre: row.comercios?.nombre_fantasia || 'Comercio',
    sucursal_nombre: row.sucursales?.nombre || 'Principal',
  }));

  return { escaneos, total: count ?? 0 };
}
