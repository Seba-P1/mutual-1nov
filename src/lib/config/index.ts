import type { Zona } from '@/types/dominio';

// ---------------------------------------------------------------------------
// Route configuration
// ---------------------------------------------------------------------------

/** Base paths for each zone. Used by middleware and redirects. */
export const RUTAS_ZONA: Record<Zona, string> = {
  publico: '/',
  afiliado: '/afiliado',
  comercio: '/comercio',
  panel: '/panel',
} as const;

/** Login route path. */
export const RUTA_LOGIN = '/ingresar';

/** Routes that don't require authentication. */
export const RUTAS_PUBLICAS = [
  '/',
  '/ingresar',
  '/directorio',
  '/comercio-detalle',
  '/institucional',
  '/contacto',
  '/privacidad',
  '/afiliarse',
  '/como-afiliarse',
  '/adherir-comercio',
] as const;

// ---------------------------------------------------------------------------
// Storage buckets (must match Supabase bucket configuration)
// ---------------------------------------------------------------------------

export const BUCKETS = {
  fotos_afiliados: 'fotos-afiliados',
  fotos_familiares: 'fotos-familiares',
  recibos: 'recibos',
  facturas: 'facturas',
  comprobantes: 'comprobantes',
  logos_comercios: 'logos-comercios',
  imagenes_comercios: 'imagenes-comercios',
  documentos: 'documentos',
} as const;

// ---------------------------------------------------------------------------
// UI limits (presentation only, the DB enforces the real limits)
// ---------------------------------------------------------------------------

export const LIMITES = {
  /** Maximum items per page in the public directory. */
  directorioPagina: 24,

  /** Maximum items per page in the staff panel. */
  panelPagina: 25,

  /** Maximum file upload size in bytes (5 MB). */
  maxUploadBytes: 5 * 1024 * 1024,

  /** Accepted image MIME types for uploads. */
  imagenesAceptadas: ['image/jpeg', 'image/png', 'image/webp'] as string[],

  /** Maximum resolution for uploaded images before compression. */
  maxImagenAncho: 1920,
  maxImagenAlto: 1080,

  /** Minimum touch target size in pixels (WCAG). */
  touchTargetMin: 48,

  /** Maximum JS budget for mobile apps in KB. */
  jsBudgetMobileKB: 170,

  /** Maximum JS budget for the panel in KB. */
  jsBudgetPanelKB: 250,
} as const;

// ---------------------------------------------------------------------------
// App environment
// ---------------------------------------------------------------------------

export type AppEnv = 'local' | 'staging' | 'production';

export function getAppEnv(): AppEnv {
  const env = process.env.APP_ENV ?? process.env.NODE_ENV;
  if (env === 'production') return 'production';
  if (env === 'staging') return 'staging';
  return 'local';
}

export function esModoDemo(): boolean {
  return process.env.MODO_DEMO === 'true';
}
