import 'server-only';

import type { Database, EstadoComercio } from '@/types/db.types';
import { normalizarRutaImagenComercio } from '@/lib/formato';
import { crearClienteServidor } from '@/lib/supabase/server';

export interface ComercioPanelItem {
  id: string;
  razon_social: string;
  nombre_fantasia: string;
  cuit: string | null;
  rubro_id: string | null;
  rubro_nombre: string | null;
  rubro_slug: string | null;
  estado: EstadoComercio;
  perfil_publico: boolean;
  descuento_credencial_bps: number | null;
  descuento_credencial_detalle: string | null;
  telefono: string | null;
  whatsapp: string | null;
  email: string | null;
  subtitulo: string | null;
  imagen_principal_path: string | null;
  logo_path: string | null;
  total_sucursales: number;
  origen_datos: string;
  created_at: string;
}

export interface SucursalItem {
  id: string;
  comercio_id: string;
  nombre: string;
  direccion: string | null;
  ciudad: string;
  telefono: string | null;
  whatsapp: string | null;
  horario: string | null;
  activa: boolean;
}

export interface ComercioImagenItem {
  id: string;
  comercio_id: string;
  path: string;
  descripcion: string | null;
  orden: number;
}

export interface ComercioDetallePanel {
  id: string;
  razon_social: string;
  nombre_fantasia: string;
  cuit: string | null;
  rubro_id: string | null;
  estado: EstadoComercio;
  descripcion: string | null;
  logo_path: string | null;
  telefono: string | null;
  email: string | null;
  sitio_web: string | null;
  perfil_publico: boolean;
  descuento_credencial_bps: number | null;
  descuento_credencial_detalle: string | null;
  slug: string | null;
  subtitulo: string | null;
  whatsapp: string | null;
  facebook: string | null;
  instagram: string | null;
  es_online: boolean;
  condiciones: string[];
  financiacion_texto: string | null;
  mostrar_financiacion: boolean;
  acepta_ordenes_consumo: boolean;
  imagen_principal_path: string | null;
  origen_datos: 'manual' | 'sitio_anterior' | 'solicitud';
  url_origen: string | null;
  created_at: string;
  updated_at: string;
  rubro: { id: string; nombre: string; slug: string } | null;
  sucursales: SucursalItem[];
  imagenes: ComercioImagenItem[];
}

export interface RubroOption {
  id: string;
  nombre: string;
  slug: string;
}

const DEFAULT_POR_PAGINA = 20;

/**
 * Lists merchants for the administrative panel with full multi-field filtering,
 * rubro resolution, sucursal counts, and pagination.
 */
export async function consultarComerciosPanel(params: {
  pagina?: number | undefined;
  porPagina?: number | undefined;
  rubro?: string | undefined;
  busqueda?: string | undefined;
  estado?: EstadoComercio | undefined;
  publicado?: boolean | undefined;
}): Promise<{
  comercios: ComercioPanelItem[];
  total: number;
  totalPaginas: number;
  pagina: number;
}> {
  const supabase = await crearClienteServidor();
  const pagina = Math.max(1, params.pagina ?? 1);
  const porPagina = params.porPagina ?? DEFAULT_POR_PAGINA;
  const desde = (pagina - 1) * porPagina;
  const hasta = desde + porPagina - 1;

  let query = supabase.from('comercios').select(
    `
      id,
      razon_social,
      nombre_fantasia,
      cuit,
      rubro_id,
      estado,
      perfil_publico,
      descuento_credencial_bps,
      descuento_credencial_detalle,
      telefono,
      whatsapp,
      email,
      subtitulo,
      imagen_principal_path,
      logo_path,
      origen_datos,
      created_at,
      rubros(id, nombre, slug),
      sucursales(id)
    `,
    { count: 'exact' },
  );

  if (params.estado) {
    query = query.eq('estado', params.estado);
  }

  if (typeof params.publicado === 'boolean') {
    query = query.eq('perfil_publico', params.publicado);
  }

  if (params.rubro) {
    query = query.eq('rubros.slug', params.rubro);
  }

  if (params.busqueda && params.busqueda.trim() !== '') {
    const raw = params.busqueda.trim();
    const sinEspacios = raw.replace(/\s+/g, '').replace(/[%_,]/g, '');
    const palabras = raw
      .split(/\s+/)
      .map((p) => p.replace(/[%_,]/g, '').trim())
      .filter((p) => p.length >= 2);

    const terminos = new Set<string>();
    if (sinEspacios.length >= 2) terminos.add(sinEspacios);
    if (palabras.length === 1 && palabras[0]) terminos.add(palabras[0]);

    if (terminos.size > 0 && palabras.length > 1) {
      // Match either full collapsed query ("bahiamusic") or every individual word
      const compacto = Array.from(terminos)[0];
      const conds = [
        `nombre_fantasia.ilike.%${compacto}%`,
        `razon_social.ilike.%${compacto}%`,
        `subtitulo.ilike.%${compacto}%`,
        `cuit.ilike.%${compacto}%`,
        `descripcion.ilike.%${compacto}%`,
      ];
      query = query.or(conds.join(','));
    } else {
      const q = (palabras[0] ?? raw).replace(/[%_,]/g, '');
      query = query.or(
        `nombre_fantasia.ilike.%${q}%,razon_social.ilike.%${q}%,cuit.ilike.%${q}%,subtitulo.ilike.%${q}%,descripcion.ilike.%${q}%`,
      );
    }
  }

  query = query.order('nombre_fantasia', { ascending: true }).range(desde, hasta);

  const { data, count, error } = await query;

  if (error) {
    console.error('Error consultando comercios en panel:', error.message);
    return {
      comercios: [],
      total: 0,
      totalPaginas: 1,
      pagina,
    };
  }

  type RawRow = {
    id: string;
    razon_social: string;
    nombre_fantasia: string;
    cuit: string | null;
    rubro_id: string | null;
    estado: EstadoComercio;
    perfil_publico: boolean;
    descuento_credencial_bps: number | null;
    descuento_credencial_detalle: string | null;
    telefono: string | null;
    whatsapp: string | null;
    email: string | null;
    subtitulo: string | null;
    imagen_principal_path: string | null;
    logo_path: string | null;
    origen_datos: string;
    created_at: string;
    rubros: { id: string; nombre: string; slug: string } | null;
    sucursales: { id: string }[];
  };

  const rawRows = (data ?? []) as unknown as RawRow[];

  const comercios: ComercioPanelItem[] = rawRows.map((r) => ({
    id: r.id,
    razon_social: r.razon_social,
    nombre_fantasia: r.nombre_fantasia,
    cuit: r.cuit,
    rubro_id: r.rubro_id,
    rubro_nombre: r.rubros?.nombre ?? null,
    rubro_slug: r.rubros?.slug ?? null,
    estado: r.estado,
    perfil_publico: r.perfil_publico,
    descuento_credencial_bps: r.descuento_credencial_bps,
    descuento_credencial_detalle: r.descuento_credencial_detalle,
    telefono: r.telefono,
    whatsapp: r.whatsapp,
    email: r.email,
    subtitulo: r.subtitulo,
    imagen_principal_path: normalizarRutaImagenComercio(r.imagen_principal_path),
    logo_path: normalizarRutaImagenComercio(r.logo_path),
    total_sucursales: Array.isArray(r.sucursales) ? r.sucursales.length : 0,
    origen_datos: r.origen_datos,
    created_at: r.created_at,
  }));

  const total = count ?? 0;
  const totalPaginas = Math.max(1, Math.ceil(total / porPagina));

  return {
    comercios,
    total,
    totalPaginas,
    pagina,
  };
}

/**
 * Retrieves a single merchant with all its branches and images for the panel editor.
 */
export async function consultarComercioDetallePanel(
  id: string,
): Promise<ComercioDetallePanel | null> {
  const supabase = await crearClienteServidor();

  const { data: rawComercio, error: errorComercio } = await supabase
    .from('comercios')
    .select(
      `
      *,
      rubros(id, nombre, slug),
      sucursales(*),
      comercio_imagenes(*)
    `,
    )
    .eq('id', id)
    .maybeSingle();

  if (errorComercio || !rawComercio) {
    if (errorComercio) {
      console.error('Error consultando comercio por id:', errorComercio.message);
    }
    return null;
  }

  type RawDetalle = Database['public']['Tables']['comercios']['Row'] & {
    rubros: { id: string; nombre: string; slug: string } | null;
    sucursales: Database['public']['Tables']['sucursales']['Row'][];
    comercio_imagenes: Database['public']['Tables']['comercio_imagenes']['Row'][];
  };

  const c = rawComercio as unknown as RawDetalle;

  const sucursales: SucursalItem[] = (c.sucursales ?? []).map((s) => ({
    id: s.id,
    comercio_id: s.comercio_id,
    nombre: s.nombre,
    direccion: s.direccion,
    ciudad: s.ciudad,
    telefono: s.telefono,
    whatsapp: s.whatsapp,
    horario: s.horario,
    activa: s.activa,
  }));

  const imagenes: ComercioImagenItem[] = (c.comercio_imagenes ?? []).map((img) => ({
    id: img.id,
    comercio_id: img.comercio_id,
    path: img.path,
    descripcion: img.descripcion ?? null,
    orden: img.orden,
  }));

  return {
    id: c.id,
    razon_social: c.razon_social,
    nombre_fantasia: c.nombre_fantasia,
    cuit: c.cuit,
    rubro_id: c.rubro_id,
    estado: c.estado,
    descripcion: c.descripcion,
    logo_path: c.logo_path,
    telefono: c.telefono,
    email: c.email,
    sitio_web: c.sitio_web,
    perfil_publico: c.perfil_publico,
    descuento_credencial_bps: c.descuento_credencial_bps,
    descuento_credencial_detalle: c.descuento_credencial_detalle,
    slug: c.slug,
    subtitulo: c.subtitulo,
    whatsapp: c.whatsapp,
    facebook: c.facebook,
    instagram: c.instagram,
    es_online: c.es_online,
    condiciones: c.condiciones ?? [],
    financiacion_texto: c.financiacion_texto,
    mostrar_financiacion: c.mostrar_financiacion,
    acepta_ordenes_consumo: c.acepta_ordenes_consumo ?? false,
    imagen_principal_path: normalizarRutaImagenComercio(c.imagen_principal_path),
    origen_datos: c.origen_datos,
    url_origen: c.url_origen,
    created_at: c.created_at,
    updated_at: c.updated_at,
    rubro: c.rubros,
    sucursales,
    imagenes,
  };
}

/**
 * Retrieves all active rubros for select inputs.
 */
export async function consultarRubrosParaSelect(): Promise<RubroOption[]> {
  const supabase = await crearClienteServidor();

  const { data, error } = await supabase
    .from('rubros')
    .select('id, nombre, slug')
    .eq('activo', true)
    .order('orden', { ascending: true })
    .order('nombre', { ascending: true });

  if (error) {
    console.error('Error consultando rubros:', error.message);
    return [];
  }

  return (data ?? []) as RubroOption[];
}
