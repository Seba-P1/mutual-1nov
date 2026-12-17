/**
 * Domain types used throughout the application. These provide higher-level
 * abstractions over the raw database row types for use in components and
 * server actions.
 */

import type { Database } from './db.types';

// ---------------------------------------------------------------------------
// Table row aliases (convenience shortcuts)
// ---------------------------------------------------------------------------

type Tables = Database['public']['Tables'];

export type Perfil = Tables['perfiles']['Row'];
export type Empresa = Tables['empresas']['Row'];
export type Afiliado = Tables['afiliados']['Row'];
export type GrupoFamiliar = Tables['grupo_familiar']['Row'];
export type ReciboSueldo = Tables['recibos_sueldo']['Row'];
export type Rubro = Tables['rubros']['Row'];
export type Comercio = Tables['comercios']['Row'];
export type Sucursal = Tables['sucursales']['Row'];
export type Rol = Tables['roles']['Row'];
export type Capacidad = Tables['capacidades']['Row'];
export type UsuarioRol = Tables['usuario_rol']['Row'];
export type Operacion = Tables['operaciones']['Row'];
export type OperacionItem = Tables['operacion_items']['Row'];
export type Cuota = Tables['cuotas']['Row'];
export type Liquidacion = Tables['liquidaciones']['Row'];
export type FacturaComercio = Tables['facturas_comercio']['Row'];
export type PagoComercio = Tables['pagos_comercio']['Row'];
export type Notificacion = Tables['notificaciones']['Row'];
export type ComercioModulo = Tables['comercio_modulos']['Row'];
export type UsoCredencial = Tables['uso_credencial']['Row'];
export type CompraContado = Tables['compras_contado']['Row'];
export type SolicitudAfiliacion = Tables['solicitudes_afiliacion']['Row'];
export type SolicitudComercio = Tables['solicitudes_comercio']['Row'];
export type ComercioImagen = Tables['comercio_imagenes']['Row'];
export type Auditoria = Tables['auditoria']['Row'];

// ---------------------------------------------------------------------------
// Enum re-exports for convenience
// ---------------------------------------------------------------------------

export type {
  EstadoAfiliado,
  EstadoComercio,
  EstadoRecibo,
  EstadoConfig,
  MetodoCalculo,
  SeveridadControl,
  FinanciaPromo,
  PlantillaTipo,
  EstadoOperacion,
  EstadoCuota,
  EstadoLiquidacion,
  EstadoFactura,
  EstadoPago,
  Json,
} from './db.types';

// ---------------------------------------------------------------------------
// RPC result contract (used by lib/rpc/base.ts)
// ---------------------------------------------------------------------------

/** Successful result from an RPC call. */
export type ResultadoOk<T> = { ok: true; dato: T };

/** Failed result from an RPC call. */
export type ResultadoError = { ok: false; codigo: string; mensaje: string };

/** Union result from any RPC wrapper. */
export type Resultado<T> = ResultadoOk<T> | ResultadoError;

// ---------------------------------------------------------------------------
// User context (resolved after authentication)
// ---------------------------------------------------------------------------

export interface UsuarioActual {
  id: string;
  nombre: string;
  apellido: string;
  dni: string | null;
  activo: boolean;
  roles: UsuarioRolResuelto[];
  capacidades: string[];
}

export interface UsuarioRolResuelto {
  id: string;
  rol: string;
  comercio_id: string | null;
  sucursal_id: string | null;
  empresa_id: string | null;
  activo: boolean;
}

// ---------------------------------------------------------------------------
// Module switches (from rpc_modulos_activos)
// ---------------------------------------------------------------------------

export interface Modulos {
  financiacion: boolean;
  compras_contado: boolean;
  credencial_qr: boolean;
  solicitudes: boolean;
  liquidaciones: boolean;
  pagos: boolean;
  ordenes_consumo?: boolean;
  cuota_social?: boolean;
  [key: string]: boolean | undefined;
}

// ---------------------------------------------------------------------------
// Zones
// ---------------------------------------------------------------------------

export type Zona = 'publico' | 'afiliado' | 'comercio' | 'empresa' | 'panel';

// ---------------------------------------------------------------------------
// Public directory types (for E1-B)
// ---------------------------------------------------------------------------

export interface ComercioPublico {
  id: string;
  nombre_fantasia: string;
  razon_social: string;
  descripcion: string | null;
  logo_path: string | null;
  telefono: string | null;
  email: string | null;
  sitio_web: string | null;
  rubro: { id: string; nombre: string; slug: string } | null;
  sucursales: SucursalPublica[];
  imagenes: ComercioImagen[];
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
}

export interface SucursalPublica {
  id: string;
  nombre: string;
  direccion: string | null;
  ciudad: string;
  telefono: string | null;
  horario: string | null;
  whatsapp?: string | null;
}

// ---------------------------------------------------------------------------
// Simulation result (from rpc_simular)
// ---------------------------------------------------------------------------

export interface ResultadoSimulacion {
  metodo: string;
  tasa_bps: number;
  cuotas_n: number;
  precio_lista_centavos: number;
  anticipo_centavos: number;
  monto_financiado_centavos: number;
  cargos_centavos: number;
  total_a_pagar_centavos: number;
  cuota_estandar_centavos: number;
  cuotas_centavos: number[];
  cft_tea: number;
}

// ---------------------------------------------------------------------------
// Control evaluation result (from rpc_preevaluar)
// ---------------------------------------------------------------------------

export interface ResultadoControl {
  ok: boolean;
  motivo?: string;
  controles: ControlEvaluado[];
  capacidad?: {
    disponible_centavos: number;
    compromiso_centavos: number;
    tope_pct: number;
  };
}

export interface ControlEvaluado {
  regla: string;
  severidad: string;
  cumple: boolean;
  detalle: string;
}
