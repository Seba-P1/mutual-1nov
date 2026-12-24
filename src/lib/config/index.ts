import type { Zona } from '@/types/dominio';

// ---------------------------------------------------------------------------
// Route configuration
// ---------------------------------------------------------------------------

/** Base paths for each zone. Used by middleware and redirects. */
export const RUTAS_ZONA: Record<Zona, string> = {
  publico: '/',
  afiliado: '/afiliado',
  comercio: '/comercio',
  empresa: '/empresa',
  panel: '/panel',
} as const;

/** Login route path. */
export const RUTA_LOGIN = '/ingresar';

/** Mandatory first-login password change route path. */
export const RUTA_CAMBIAR_CLAVE = '/cambiar-clave';

/** Mandatory staff MFA (TOTP / recovery codes) verification and enrollment route. */
export const RUTA_MFA = '/mfa';

/** Single source of truth for zone-to-roles mapping (aligned with SQL 001 + 009). */
export const ROLES_POR_ZONA: Record<Exclude<Zona, 'publico'>, readonly string[]> = {
  afiliado: ['afiliado'],
  comercio: ['admin_comercio', 'vendedor'],
  empresa: ['empresa'],
  panel: [
    'super_admin',
    'admin_plataforma',
    'secretaria',
    'tesoreria',
    'contador',
    'comision',
    'gestor_comercios',
  ],
} as const;

export function obtenerZonaDefaultPorRoles(roles: readonly string[]): string {
  if (roles.some((r) => ROLES_POR_ZONA.panel.includes(r))) {
    return RUTAS_ZONA.panel;
  }
  if (roles.some((r) => ROLES_POR_ZONA.empresa.includes(r))) {
    return RUTAS_ZONA.empresa;
  }
  if (roles.some((r) => ROLES_POR_ZONA.comercio.includes(r))) {
    return RUTAS_ZONA.comercio;
  }
  if (roles.some((r) => ROLES_POR_ZONA.afiliado.includes(r))) {
    return RUTAS_ZONA.afiliado;
  }
  return RUTA_LOGIN;
}

/** Whether company portal (/empresa) enforces mandatory MFA. Default: false (optional). */
export function esMfaEmpresaObligatorio(): boolean {
  return process.env.MFA_EMPRESA_OBLIGATORIO === 'true';
}

/** Inactivity timeout (in hours) for staff sessions in /panel and /empresa. Default: 12. */
export function obtenerHorasSesionPersonal(): number {
  const raw = Number(process.env.SESION_PERSONAL_HORAS);
  if (!Number.isFinite(raw) || raw <= 0) {
    return 12;
  }
  return raw;
}

export function requiereMfaPorRoles(roles: readonly string[]): boolean {
  const exigeEmpresa = esMfaEmpresaObligatorio();
  return roles.some(
    (r) => ROLES_POR_ZONA.panel.includes(r) || (exigeEmpresa && ROLES_POR_ZONA.empresa.includes(r)),
  );
}

/** Routes that don't require authentication. */
export const RUTAS_PUBLICAS = [
  '/',
  '/ingresar',
  '/activar-acceso',
  '/api/auth/callback',
  '/api/pwa-version',
  '/api/sesion-publica',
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
  autorizaciones: 'autorizaciones',
  presupuestos: 'presupuestos',
  tickets_contado: 'tickets-contado',
  fichas_afiliacion: 'fichas-afiliacion',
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
