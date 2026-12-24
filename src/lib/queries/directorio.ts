import 'server-only';

import type { ComercioPublico, SucursalPublica } from '@/types/dominio';
import type { Database } from '@/types/db.types';
import { normalizarRutaImagenComercio } from '@/lib/formato';
import { crearClienteServidor } from '@/lib/supabase/server';

type RubroRow = Database['public']['Tables']['rubros']['Row'];

const DIRECTORIO_PAGINA = 24;

interface DirectiorioPublicoRow {
  comercio_id: string;
  nombre_fantasia: string;
  descripcion: string | null;
  logo_path: string | null;
  rubro: string | null;
  rubro_slug: string | null;
  telefono: string | null;
  email: string | null;
  sitio_web: string | null;
  sucursales: Array<{
    nombre: string;
    direccion: string | null;
    ciudad: string;
    telefono: string | null;
    horario: string | null;
    whatsapp?: string | null;
  }>;
  descuento_credencial_bps?: number | null;
  descuento_credencial_detalle?: string | null;
  slug?: string | null;
  subtitulo?: string | null;
  whatsapp?: string | null;
  facebook?: string | null;
  instagram?: string | null;
  es_online?: boolean;
  condiciones?: string[];
  imagen_principal_path?: string | null;
  financiacion_texto?: string | null;
  imagenes?: Array<{
    id?: string;
    comercio_id?: string;
    path: string;
    alt?: string | null;
    descripcion?: string | null;
    orden?: number;
    created_at?: string;
  }>;
}

function mapearComercioPublico(row: DirectiorioPublicoRow): ComercioPublico {
  return {
    id: row.comercio_id,
    nombre_fantasia: row.nombre_fantasia,
    razon_social: row.nombre_fantasia,
    descripcion: row.descripcion,
    logo_path:
      normalizarRutaImagenComercio(row.logo_path) ??
      normalizarRutaImagenComercio(row.imagen_principal_path),
    telefono: row.telefono,
    email: row.email,
    sitio_web: row.sitio_web,
    rubro:
      row.rubro && row.rubro_slug
        ? { id: row.rubro_slug, nombre: row.rubro, slug: row.rubro_slug }
        : null,
    sucursales: (row.sucursales ?? []).map((s, idx): SucursalPublica => ({
      id: `${row.comercio_id}-${idx}`,
      nombre: s.nombre,
      direccion: s.direccion,
      ciudad: s.ciudad ?? 'Bahía Blanca',
      telefono: s.telefono,
      horario: s.horario,
      whatsapp: s.whatsapp ?? null,
    })),
    imagenes: (row.imagenes ?? []).map((img, idx) => ({
      id: img.id ?? `${row.comercio_id}-img-${idx}`,
      comercio_id: img.comercio_id ?? row.comercio_id,
      path: normalizarRutaImagenComercio(img.path) ?? img.path,
      alt: img.alt ?? img.descripcion ?? null,
      orden: img.orden ?? idx,
      created_at: img.created_at ?? '',
    })),
    descuento_credencial_bps: row.descuento_credencial_bps ?? null,
    descuento_credencial_detalle: row.descuento_credencial_detalle ?? null,
    slug: row.slug ?? null,
    subtitulo: row.subtitulo ?? null,
    whatsapp: row.whatsapp ?? null,
    facebook: row.facebook ?? null,
    instagram: row.instagram ?? null,
    es_online: row.es_online ?? false,
    condiciones: row.condiciones ?? [],
    imagen_principal_path: normalizarRutaImagenComercio(row.imagen_principal_path),
    financiacion_texto: row.financiacion_texto ?? null,
  };
}

/**
 * Returns active, public-facing merchants for the directory listing.
 * Reads from the dedicated 'directorio_publico' view granted to anon visitors.
 */
export async function consultarDirectorio(params: {
  pagina?: number | undefined;
  rubro?: string | undefined;
  busqueda?: string | undefined;
}): Promise<{ comercios: ComercioPublico[]; total: number }> {
  const supabase = await crearClienteServidor();
  const pagina = params.pagina ?? 1;
  const desde = (pagina - 1) * DIRECTORIO_PAGINA;
  const hasta = desde + DIRECTORIO_PAGINA - 1;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let query = (supabase.from('directorio_publico') as any)
    .select('*', { count: 'exact' })
    .order('nombre_fantasia');

  if (params.rubro && params.rubro.trim() !== '') {
    query = query.eq('rubro_slug', params.rubro.trim());
  }

  if (params.busqueda && params.busqueda.trim() !== '') {
    const raw = params.busqueda.trim();
    const sinEspacios = raw.replace(/\s+/g, '').replace(/[%_,]/g, '');
    const palabras = raw
      .split(/\s+/)
      .map((p) => p.replace(/[%_,]/g, '').trim())
      .filter((p) => p.length >= 2);

    if (palabras.length > 1 && sinEspacios.length >= 2) {
      // Match collapsed phrase ("bahia music" -> "bahiamusic") across name/description/rubro
      query = query.or(
        `nombre_fantasia.ilike.%${sinEspacios}%,descripcion.ilike.%${sinEspacios}%,rubro.ilike.%${sinEspacios}%,subtitulo.ilike.%${sinEspacios}%`,
      );
    } else {
      for (const palabra of palabras.length > 0 ? palabras : [raw]) {
        const q = palabra.replace(/[%_,]/g, '\\$&');
        query = query.or(
          `nombre_fantasia.ilike.%${q}%,descripcion.ilike.%${q}%,rubro.ilike.%${q}%,subtitulo.ilike.%${q}%`,
        );
      }
    }
  }

  query = query.range(desde, hasta);

  const { data, count, error } = await query;

  if (error) {
    console.error('Error consultando directorio:', error.message);
    return { comercios: [], total: 0 };
  }

  const filas = (data ?? []) as DirectiorioPublicoRow[];
  const comercios: ComercioPublico[] = filas.map(mapearComercioPublico);

  return { comercios, total: count ?? 0 };
}

/**
 * Returns all active categories (rubros) for the directory filter.
 * Reads from the dedicated 'rubros_publicos' view granted to anon visitors.
 */
export async function consultarRubros(): Promise<RubroRow[]> {
  const supabase = await crearClienteServidor();

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data, error } = await (supabase.from('rubros_publicos') as any)
    .select('id, nombre, slug, orden')
    .order('orden', { ascending: true })
    .order('nombre', { ascending: true });

  if (error) {
    console.error('Error consultando rubros:', error.message);
    return [];
  }

  type RubroPublicoRow = {
    id: string;
    nombre: string;
    slug: string;
    orden: number;
  };

  const filas = (data ?? []) as RubroPublicoRow[];

  return filas.map((r) => ({
    id: r.id,
    nombre: r.nombre,
    slug: r.slug,
    orden: r.orden,
    activo: true,
  }));
}

/**
 * Returns a single merchant's public profile by ID or by human-readable slug.
 * Reads from 'directorio_publico' view.
 */
export async function consultarComercioPublico(
  comercioIdOrSlug: string,
): Promise<ComercioPublico | null> {
  const esUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
    comercioIdOrSlug,
  );

  const MAX_INTENTOS = 3;

  for (let intento = 1; intento <= MAX_INTENTOS; intento++) {
    try {
      const supabase = await crearClienteServidor();

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      let query = (supabase.from('directorio_publico') as any).select('*');

      if (esUuid) {
        query = query.eq('comercio_id', comercioIdOrSlug);
      } else {
        query = query.eq('slug', comercioIdOrSlug);
      }

      const { data, error } = await query.maybeSingle();

      if (error) {
        // Retry on transient fetch/network errors
        if (intento < MAX_INTENTOS && /fetch|network|timeout|ECONNRESET/i.test(error.message)) {
          console.warn(
            `Intento ${intento}/${MAX_INTENTOS} falló para comercio "${comercioIdOrSlug}": ${error.message}. Reintentando…`,
          );
          await new Promise((r) => setTimeout(r, 500 * intento));
          continue;
        }
        console.error('Error consultando comercio público:', error.message);
        return null;
      }

      if (!data) return null;

      const row = data as DirectiorioPublicoRow;

      return {
        id: row.comercio_id,
        nombre_fantasia: row.nombre_fantasia,
        razon_social: row.nombre_fantasia,
        descripcion: row.descripcion,
        logo_path:
          normalizarRutaImagenComercio(row.logo_path) ??
          normalizarRutaImagenComercio(row.imagen_principal_path),
        telefono: row.telefono,
        email: row.email,
        sitio_web: row.sitio_web,
        rubro:
          row.rubro && row.rubro_slug
            ? { id: row.rubro_slug, nombre: row.rubro, slug: row.rubro_slug }
            : null,
        sucursales: (row.sucursales ?? []).map((s, idx): SucursalPublica => ({
          id: `${row.comercio_id}-${idx}`,
          nombre: s.nombre,
          direccion: s.direccion,
          ciudad: s.ciudad ?? 'Bahía Blanca',
          telefono: s.telefono,
          horario: s.horario,
          whatsapp: s.whatsapp ?? null,
        })),
        imagenes: (row.imagenes ?? []).map((img, idx) => ({
          id: img.id ?? `${row.comercio_id}-img-${idx}`,
          comercio_id: img.comercio_id ?? row.comercio_id,
          path: normalizarRutaImagenComercio(img.path) ?? img.path,
          alt: img.alt ?? img.descripcion ?? null,
          orden: img.orden ?? idx,
          created_at: img.created_at ?? '',
        })),
        descuento_credencial_bps: row.descuento_credencial_bps ?? null,
        descuento_credencial_detalle: row.descuento_credencial_detalle ?? null,
        slug: row.slug ?? null,
        subtitulo: row.subtitulo ?? null,
        whatsapp: row.whatsapp ?? null,
        facebook: row.facebook ?? null,
        instagram: row.instagram ?? null,
        es_online: row.es_online ?? false,
        condiciones: row.condiciones ?? [],
        imagen_principal_path: normalizarRutaImagenComercio(row.imagen_principal_path),
        financiacion_texto: row.financiacion_texto ?? null,
      };
    } catch (err) {
      // Catch unexpected exceptions (e.g. TypeError: fetch failed)
      const msg = err instanceof Error ? err.message : String(err);
      if (intento < MAX_INTENTOS && /fetch|network|timeout|ECONNRESET/i.test(msg)) {
        console.warn(
          `Intento ${intento}/${MAX_INTENTOS} excepción para comercio "${comercioIdOrSlug}": ${msg}. Reintentando…`,
        );
        await new Promise((r) => setTimeout(r, 500 * intento));
        continue;
      }
      console.error('Error inesperado consultando comercio público:', msg);
      return null;
    }
  }

  return null;
}

export interface ResumenRubroPortada {
  id: string;
  nombre: string;
  slug: string;
  cantidadComercios: number;
  descuentoMaximoPct: number | null;
}

export interface ResumenPortada {
  totalComercios: number;
  totalRubros: number;
  rubros: ResumenRubroPortada[];
  destacados: ComercioPublico[];
}

function semillaDiariaHash(texto: string, semilla: string): number {
  let h = 2166136261;
  const combinado = `${semilla}:${texto}`;
  for (let i = 0; i < combinado.length; i += 1) {
    h ^= combinado.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/**
 * Returns real category counts, max cash discounts, and 6 daily-seeded featured merchants.
 */
export async function consultarResumenPortada(): Promise<ResumenPortada> {
  const supabase = await crearClienteServidor();

  const [rubros, dirRes] = await Promise.all([
    consultarRubros(),
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (supabase.from('directorio_publico') as any).select('*').order('nombre_fantasia'),
  ]);

  const filas = (dirRes?.data ?? []) as DirectiorioPublicoRow[];

  const conteos = new Map<string, { cantidad: number; maxBps: number }>();
  for (const row of filas) {
    if (!row.rubro_slug) continue;
    const actual = conteos.get(row.rubro_slug) ?? { cantidad: 0, maxBps: 0 };
    actual.cantidad += 1;
    if (row.descuento_credencial_bps && row.descuento_credencial_bps > actual.maxBps) {
      actual.maxBps = row.descuento_credencial_bps;
    }
    conteos.set(row.rubro_slug, actual);
  }

  const rubrosConDatos: ResumenRubroPortada[] = rubros
    .map((r) => {
      const stats = conteos.get(r.slug);
      const cantidadComercios = stats?.cantidad ?? 0;
      const maxBps = stats?.maxBps ?? 0;
      return {
        id: r.id,
        nombre: r.nombre,
        slug: r.slug,
        cantidadComercios,
        descuentoMaximoPct: maxBps > 0 ? Math.round(maxBps / 100) : null,
      };
    })
    .filter((r) => r.cantidadComercios > 0);

  const semillaHoy = new Date().toISOString().slice(0, 10);
  const destacados = [...filas]
    .sort((a, b) => {
      const ha = semillaDiariaHash(a.comercio_id, semillaHoy);
      const hb = semillaDiariaHash(b.comercio_id, semillaHoy);
      return ha - hb;
    })
    .slice(0, 6)
    .map(mapearComercioPublico);

  return {
    totalComercios: filas.length,
    totalRubros: rubros.length,
    rubros: rubrosConDatos,
    destacados,
  };
}
