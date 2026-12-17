/**
 * Database types generated manually from SQL migrations 001-007.
 *
 * IMPORTANT: Replace this file by running `pnpm supabase:types` once the CLI
 * is connected to the real Supabase project. The manual types are structurally
 * correct but lack Supabase-specific metadata.
 */

// ---------------------------------------------------------------------------
// Enums (from 001_base.sql)
// ---------------------------------------------------------------------------

export type EstadoAfiliado = 'activo' | 'suspendido' | 'baja';
export type EstadoComercio = 'activo' | 'suspendido' | 'baja';
export type EstadoRecibo = 'pendiente' | 'verificado' | 'rechazado';
export type EstadoConfig = 'borrador' | 'pendiente' | 'aprobado' | 'rechazado' | 'archivado';
export type MetodoCalculo =
  'simple_sobre_lista' | 'cuota_fija_francesa' | 'recargo_unico' | 'sin_interes';
export type SeveridadControl = 'bloquea' | 'revision' | 'advierte';
export type FinanciaPromo = 'mutual' | 'comercio';
export type PlantillaTipo = 'autorizacion_descuento' | 'planilla_liquidacion' | 'mensaje';
export type EstadoOperacion =
  | 'borrador'
  | 'solicitada'
  | 'contraoferta'
  | 'aprobada'
  | 'autorizada'
  | 'entregada'
  | 'pagada'
  | 'cerrada'
  | 'rechazada'
  | 'vencida'
  | 'anulada';
export type EstadoCuota = 'programada' | 'liquidada' | 'cobrada' | 'diferencia' | 'anulada';
export type EstadoLiquidacion =
  'borrador' | 'enviada' | 'depositada' | 'conciliada' | 'con_diferencias';
export type EstadoFactura = 'cargada' | 'conforme' | 'con_diferencia' | 'rechazada';
export type EstadoPago = 'pendiente' | 'retenido' | 'pagado' | 'anulado';

// ---------------------------------------------------------------------------
// JSON helper
// ---------------------------------------------------------------------------

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

// ---------------------------------------------------------------------------
// Database type (Supabase-compatible shape)
// ---------------------------------------------------------------------------

export interface Database {
  public: {
    Tables: {
      auditoria: {
        Row: {
          id: number;
          ts: string;
          actor_id: string | null;
          accion: string;
          entidad: string;
          entidad_id: string | null;
          antes: Json | null;
          despues: Json | null;
          origen: string | null;
        };
        Insert: {
          id?: never;
          ts?: string;
          actor_id?: string | null;
          accion: string;
          entidad: string;
          entidad_id?: string | null;
          antes?: Json | null;
          despues?: Json | null;
          origen?: string | null;
        };
        Update: never;
      };
      perfiles: {
        Row: {
          id: string;
          nombre: string;
          apellido: string;
          dni: string | null;
          telefono: string | null;
          activo: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          nombre: string;
          apellido: string;
          dni?: string | null;
          telefono?: string | null;
          activo?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          nombre?: string;
          apellido?: string;
          dni?: string | null;
          telefono?: string | null;
          activo?: boolean;
        };
      };
      empresas: {
        Row: {
          id: string;
          nombre: string;
          razon_social: string | null;
          cuit: string | null;
          domicilio: string | null;
          localidad: string | null;
          cierre_dia: number;
          deposito_dia: number | null;
          contacto_nombre: string | null;
          contacto_email: string | null;
          contacto_telefono: string | null;
          formato_planilla: Json;
          convenio_descuento: boolean;
          activa: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          nombre: string;
          razon_social?: string | null;
          cuit?: string | null;
          domicilio?: string | null;
          localidad?: string | null;
          cierre_dia: number;
          deposito_dia?: number | null;
          contacto_nombre?: string | null;
          contacto_email?: string | null;
          contacto_telefono?: string | null;
          formato_planilla?: Json;
          convenio_descuento?: boolean;
          activa?: boolean;
        };
        Update: {
          nombre?: string;
          razon_social?: string | null;
          cuit?: string | null;
          domicilio?: string | null;
          localidad?: string | null;
          cierre_dia?: number;
          deposito_dia?: number | null;
          contacto_nombre?: string | null;
          contacto_email?: string | null;
          contacto_telefono?: string | null;
          formato_planilla?: Json;
          convenio_descuento?: boolean;
          activa?: boolean;
        };
      };
      afiliados: {
        Row: {
          id: string;
          perfil_id: string | null;
          nro_afiliado: string | null;
          dni: string;
          cuil: string | null;
          nombre: string;
          apellido: string;
          domicilio: string | null;
          localidad: string | null;
          telefono_whatsapp: string | null;
          email: string | null;
          fecha_nacimiento: string | null;
          empresa_id: string | null;
          estado: EstadoAfiliado;
          fecha_alta: string;
          fecha_baja: string | null;
          foto_path: string | null;
          ficha_afiliacion_path: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          perfil_id?: string | null;
          nro_afiliado?: string | null;
          dni: string;
          cuil?: string | null;
          nombre: string;
          apellido: string;
          domicilio?: string | null;
          localidad?: string | null;
          telefono_whatsapp?: string | null;
          email?: string | null;
          fecha_nacimiento?: string | null;
          empresa_id?: string | null;
          estado?: EstadoAfiliado;
          fecha_alta?: string;
          fecha_baja?: string | null;
          foto_path?: string | null;
          ficha_afiliacion_path?: string | null;
        };
        Update: {
          perfil_id?: string | null;
          nro_afiliado?: string | null;
          dni?: string;
          cuil?: string | null;
          nombre?: string;
          apellido?: string;
          domicilio?: string | null;
          localidad?: string | null;
          telefono_whatsapp?: string | null;
          email?: string | null;
          fecha_nacimiento?: string | null;
          empresa_id?: string | null;
          estado?: EstadoAfiliado;
          fecha_alta?: string;
          fecha_baja?: string | null;
          foto_path?: string | null;
          ficha_afiliacion_path?: string | null;
        };
      };
      grupo_familiar: {
        Row: {
          id: string;
          afiliado_id: string;
          nombre: string;
          apellido: string;
          dni: string;
          parentesco: string;
          puede_retirar: boolean;
          foto_path: string | null;
          activo: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          afiliado_id: string;
          nombre: string;
          apellido: string;
          dni: string;
          parentesco: string;
          puede_retirar?: boolean;
          foto_path?: string | null;
          activo?: boolean;
        };
        Update: {
          nombre?: string;
          apellido?: string;
          parentesco?: string;
          puede_retirar?: boolean;
          foto_path?: string | null;
          activo?: boolean;
        };
      };
      recibos_sueldo: {
        Row: {
          id: string;
          afiliado_id: string;
          empresa_id: string | null;
          periodo: string;
          sueldo_neto_centavos: number | null;
          otros_descuentos_centavos: number;
          archivo_path: string;
          estado: EstadoRecibo;
          verificado_por: string | null;
          verificado_en: string | null;
          motivo_rechazo: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          afiliado_id: string;
          empresa_id?: string | null;
          periodo: string;
          sueldo_neto_centavos?: number | null;
          otros_descuentos_centavos?: number;
          archivo_path: string;
          estado?: EstadoRecibo;
          verificado_por?: string | null;
          verificado_en?: string | null;
          motivo_rechazo?: string | null;
        };
        Update: {
          estado?: EstadoRecibo;
          sueldo_neto_centavos?: number | null;
          otros_descuentos_centavos?: number;
          verificado_por?: string | null;
          verificado_en?: string | null;
          motivo_rechazo?: string | null;
        };
      };
      rubros: {
        Row: {
          id: string;
          nombre: string;
          slug: string;
          orden: number;
          activo: boolean;
        };
        Insert: {
          id?: string;
          nombre: string;
          slug: string;
          orden?: number;
          activo?: boolean;
        };
        Update: {
          nombre?: string;
          slug?: string;
          orden?: number;
          activo?: boolean;
        };
      };
      comercios: {
        Row: {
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
          imagen_principal_path: string | null;
          acepta_ordenes_consumo: boolean;
          origen_datos: 'manual' | 'sitio_anterior' | 'solicitud';
          url_origen: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          razon_social: string;
          nombre_fantasia: string;
          cuit?: string | null;
          rubro_id?: string | null;
          estado?: EstadoComercio;
          descripcion?: string | null;
          logo_path?: string | null;
          telefono?: string | null;
          email?: string | null;
          sitio_web?: string | null;
          perfil_publico?: boolean;
          descuento_credencial_bps?: number | null;
          descuento_credencial_detalle?: string | null;
          slug?: string | null;
          subtitulo?: string | null;
          whatsapp?: string | null;
          facebook?: string | null;
          instagram?: string | null;
          es_online?: boolean;
          condiciones?: string[];
          financiacion_texto?: string | null;
          mostrar_financiacion?: boolean;
          imagen_principal_path?: string | null;
          acepta_ordenes_consumo?: boolean;
          origen_datos?: 'manual' | 'sitio_anterior' | 'solicitud';
          url_origen?: string | null;
        };
        Update: {
          razon_social?: string;
          nombre_fantasia?: string;
          cuit?: string | null;
          rubro_id?: string | null;
          estado?: EstadoComercio;
          descripcion?: string | null;
          logo_path?: string | null;
          telefono?: string | null;
          email?: string | null;
          sitio_web?: string | null;
          perfil_publico?: boolean;
          descuento_credencial_bps?: number | null;
          descuento_credencial_detalle?: string | null;
          slug?: string | null;
          subtitulo?: string | null;
          whatsapp?: string | null;
          facebook?: string | null;
          instagram?: string | null;
          es_online?: boolean;
          condiciones?: string[];
          financiacion_texto?: string | null;
          mostrar_financiacion?: boolean;
          imagen_principal_path?: string | null;
          acepta_ordenes_consumo?: boolean;
          origen_datos?: 'manual' | 'sitio_anterior' | 'solicitud';
          url_origen?: string | null;
        };
      };
      sucursales: {
        Row: {
          id: string;
          comercio_id: string;
          nombre: string;
          direccion: string | null;
          ciudad: string;
          telefono: string | null;
          horario: string | null;
          activa: boolean;
          whatsapp: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          comercio_id: string;
          nombre: string;
          direccion?: string | null;
          ciudad?: string;
          telefono?: string | null;
          horario?: string | null;
          activa?: boolean;
          whatsapp?: string | null;
        };
        Update: {
          nombre?: string;
          direccion?: string | null;
          ciudad?: string;
          telefono?: string | null;
          horario?: string | null;
          activa?: boolean;
          whatsapp?: string | null;
        };
      };
      roles: {
        Row: { codigo: string; nombre: string; descripcion: string | null };
        Insert: { codigo: string; nombre: string; descripcion?: string | null };
        Update: { nombre?: string; descripcion?: string | null };
      };
      capacidades: {
        Row: { codigo: string; descripcion: string };
        Insert: { codigo: string; descripcion: string };
        Update: { descripcion?: string };
      };
      rol_capacidad: {
        Row: { rol: string; capacidad: string };
        Insert: { rol: string; capacidad: string };
        Update: never;
      };
      usuario_rol: {
        Row: {
          id: string;
          usuario_id: string;
          rol: string;
          comercio_id: string | null;
          sucursal_id: string | null;
          empresa_id: string | null;
          activo: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          usuario_id: string;
          rol: string;
          comercio_id?: string | null;
          sucursal_id?: string | null;
          empresa_id?: string | null;
          activo?: boolean;
        };
        Update: { activo?: boolean };
      };
      parametros_def: {
        Row: {
          codigo: string;
          descripcion: string;
          tipo_valor: string;
          valor_minimo: Json | null;
          valor_maximo: Json | null;
          requiere_aprobacion: boolean;
        };
        Insert: {
          codigo: string;
          descripcion: string;
          tipo_valor: string;
          valor_minimo?: Json | null;
          valor_maximo?: Json | null;
          requiere_aprobacion?: boolean;
        };
        Update: {
          descripcion?: string;
          tipo_valor?: string;
          valor_minimo?: Json | null;
          valor_maximo?: Json | null;
          requiere_aprobacion?: boolean;
        };
      };
      parametros_valor: {
        Row: {
          id: string;
          parametro: string;
          valor: Json;
          vigente_desde: string;
          vigente_hasta: string | null;
          estado: EstadoConfig;
          propuesto_por: string | null;
          aprobado_por: string | null;
          motivo_rechazo: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          parametro: string;
          valor: Json;
          vigente_desde: string;
          vigente_hasta?: string | null;
          estado?: EstadoConfig;
          propuesto_por?: string | null;
          aprobado_por?: string | null;
          motivo_rechazo?: string | null;
        };
        Update: {
          estado?: EstadoConfig;
          vigente_desde?: string;
          vigente_hasta?: string | null;
          aprobado_por?: string | null;
          motivo_rechazo?: string | null;
        };
      };
      plan_familias: {
        Row: { id: string; nombre: string; descripcion: string | null; orden: number };
        Insert: { id?: string; nombre: string; descripcion?: string | null; orden?: number };
        Update: { nombre?: string; descripcion?: string | null; orden?: number };
      };
      planes: {
        Row: {
          id: string;
          familia_id: string;
          nombre: string;
          metodo: MetodoCalculo;
          cuotas_min: number;
          cuotas_max: number;
          monto_min_centavos: number;
          monto_max_centavos: number;
          anticipo_min_pct: number;
          anticipo_max_pct: number;
          estado: EstadoConfig;
          version_activa: string | null;
          propuesto_por: string | null;
          aprobado_por: string | null;
          motivo_rechazo: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          familia_id: string;
          nombre: string;
          metodo: MetodoCalculo;
          cuotas_min: number;
          cuotas_max: number;
          monto_min_centavos?: number;
          monto_max_centavos?: number;
          anticipo_min_pct?: number;
          anticipo_max_pct?: number;
          estado?: EstadoConfig;
        };
        Update: {
          nombre?: string;
          metodo?: MetodoCalculo;
          cuotas_min?: number;
          cuotas_max?: number;
          monto_min_centavos?: number;
          monto_max_centavos?: number;
          anticipo_min_pct?: number;
          anticipo_max_pct?: number;
          estado?: EstadoConfig;
          version_activa?: string | null;
          aprobado_por?: string | null;
          motivo_rechazo?: string | null;
        };
      };
      operaciones: {
        Row: {
          id: string;
          afiliado_id: string;
          comercio_id: string;
          sucursal_id: string;
          vendedor_id: string | null;
          estado: EstadoOperacion;
          precio_lista_centavos: number;
          plan_id: string | null;
          cuotas_n: number | null;
          tasa_bps: number | null;
          anticipo_centavos: number;
          monto_financiado_centavos: number | null;
          total_a_pagar_centavos: number | null;
          cuota_estandar_centavos: number | null;
          promo_id: string | null;
          contraoferta_cuotas: number | null;
          contraoferta_monto_centavos: number | null;
          snapshot_parametros: Json | null;
          snapshot_controles: Json | null;
          motivo_rechazo: string | null;
          autorizado_en: string | null;
          autorizado_por: string | null;
          vence_en: string | null;
          entregado_en: string | null;
          factura_path: string | null;
          factura_numero: string | null;
          factura_importe_centavos: number | null;
          retirado_por: string | null;
          creado_por: string | null;
          tipo: 'financiada' | 'orden_consumo' | 'cuota_social';
          origen: 'comercio' | 'mutual' | 'migracion' | 'sistema';
          monto_utilizado_centavos: number | null;
          ticket_numero: string | null;
          ticket_path: string | null;
          referencia_externa: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          afiliado_id: string;
          comercio_id: string;
          sucursal_id: string;
          vendedor_id?: string | null;
          estado?: EstadoOperacion;
          precio_lista_centavos?: number;
          plan_id?: string | null;
          cuotas_n?: number | null;
          tasa_bps?: number | null;
          anticipo_centavos?: number;
        };
        Update: {
          estado?: EstadoOperacion;
          plan_id?: string | null;
          cuotas_n?: number | null;
          tasa_bps?: number | null;
          anticipo_centavos?: number;
          monto_financiado_centavos?: number | null;
          total_a_pagar_centavos?: number | null;
          cuota_estandar_centavos?: number | null;
          promo_id?: string | null;
          contraoferta_cuotas?: number | null;
          contraoferta_monto_centavos?: number | null;
          snapshot_parametros?: Json | null;
          snapshot_controles?: Json | null;
          motivo_rechazo?: string | null;
          autorizado_en?: string | null;
          autorizado_por?: string | null;
          vence_en?: string | null;
          entregado_en?: string | null;
          factura_path?: string | null;
          factura_numero?: string | null;
          factura_importe_centavos?: number | null;
          retirado_por?: string | null;
        };
      };
      operacion_items: {
        Row: {
          id: string;
          operacion_id: string;
          descripcion: string;
          cantidad: number;
          precio_unitario_centavos: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          operacion_id: string;
          descripcion: string;
          cantidad?: number;
          precio_unitario_centavos: number;
        };
        Update: never;
      };
      cuotas: {
        Row: {
          id: string;
          operacion_id: string;
          numero: number;
          mes: string;
          importe_centavos: number;
          estado: EstadoCuota;
          liquidacion_id: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          operacion_id: string;
          numero: number;
          mes: string;
          importe_centavos: number;
          estado?: EstadoCuota;
          liquidacion_id?: string | null;
        };
        Update: {
          estado?: EstadoCuota;
          liquidacion_id?: string | null;
        };
      };
      liquidaciones: {
        Row: {
          id: string;
          empresa_id: string;
          mes: string;
          estado: EstadoLiquidacion;
          total_centavos: number;
          generado_por: string | null;
          enviado_en: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          empresa_id: string;
          mes: string;
          estado?: EstadoLiquidacion;
          total_centavos?: number;
          generado_por?: string | null;
        };
        Update: {
          estado?: EstadoLiquidacion;
          total_centavos?: number;
          enviado_en?: string | null;
        };
      };
      facturas_comercio: {
        Row: {
          id: string;
          operacion_id: string;
          numero: string;
          importe_centavos: number;
          archivo_path: string;
          estado: EstadoFactura;
          motivo: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          operacion_id: string;
          numero: string;
          importe_centavos: number;
          archivo_path: string;
          estado?: EstadoFactura;
          motivo?: string | null;
        };
        Update: {
          estado?: EstadoFactura;
          motivo?: string | null;
        };
      };
      pagos_comercio: {
        Row: {
          id: string;
          operacion_id: string;
          comercio_id: string;
          importe_centavos: number;
          estado: EstadoPago;
          comprobante_path: string | null;
          pagado_en: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          operacion_id: string;
          comercio_id: string;
          importe_centavos: number;
          estado?: EstadoPago;
          comprobante_path?: string | null;
        };
        Update: {
          estado?: EstadoPago;
          comprobante_path?: string | null;
          pagado_en?: string | null;
        };
      };
      notificaciones: {
        Row: {
          id: string;
          usuario_id: string;
          tipo: string;
          titulo: string;
          cuerpo: string | null;
          leida: boolean;
          enlace: string | null;
          whatsapp_estado: 'no_aplica' | 'pendiente' | 'enviada' | 'error';
          whatsapp_enviado_en: string | null;
          whatsapp_error: string | null;
          whatsapp_intentos: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          usuario_id: string;
          tipo: string;
          titulo: string;
          cuerpo?: string | null;
          leida?: boolean;
          enlace?: string | null;
        };
        Update: { leida?: boolean };
      };
      comercio_modulos: {
        Row: {
          comercio_id: string;
          modulo: string;
          activo: boolean;
          updated_at: string;
        };
        Insert: { comercio_id: string; modulo: string; activo?: boolean };
        Update: { activo?: boolean };
      };
      uso_credencial: {
        Row: {
          id: number;
          ts: string;
          comercio_id: string;
          sucursal_id: string | null;
          vendedor_id: string;
          afiliado_id: string | null;
          via: 'qr' | 'dni';
          resultado: 'valida' | 'inactiva' | 'vencida' | 'no_encontrada';
        };
        Insert: {
          id?: number;
          ts?: string;
          comercio_id: string;
          sucursal_id?: string | null;
          vendedor_id: string;
          afiliado_id?: string | null;
          via: 'qr' | 'dni';
          resultado: 'valida' | 'inactiva' | 'vencida' | 'no_encontrada';
        };
        Update: never;
      };
      compras_contado: {
        Row: {
          id: string;
          afiliado_id: string;
          comercio_id: string;
          sucursal_id: string;
          vendedor_id: string | null;
          importe_centavos: number;
          descuento_pct: number;
          descuento_centavos: number;
          total_centavos: number;
          ticket_path: string | null;
          anulada: boolean;
          motivo_anulacion: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          afiliado_id: string;
          comercio_id: string;
          sucursal_id: string;
          vendedor_id?: string | null;
          importe_centavos: number;
          descuento_pct: number;
          descuento_centavos: number;
          total_centavos: number;
          ticket_path?: string | null;
        };
        Update: {
          anulada?: boolean;
          motivo_anulacion?: string | null;
        };
      };
      solicitudes_afiliacion: {
        Row: {
          id: string;
          numero: number;
          estado: string;
          nombre: string;
          apellido: string;
          dni: string;
          telefono_whatsapp: string;
          email: string | null;
          empresa_texto: string | null;
          consentimiento_en: string;
          politica_version: string;
          empresa_id: string | null;
          afiliado_id: string | null;
          resuelta_por: string | null;
          resuelta_en: string | null;
          motivo: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          estado?: string;
          nombre: string;
          apellido: string;
          dni: string;
          telefono_whatsapp: string;
          email?: string | null;
          empresa_texto?: string | null;
          consentimiento_en?: string;
          politica_version: string;
          empresa_id?: string | null;
          afiliado_id?: string | null;
          resuelta_por?: string | null;
          resuelta_en?: string | null;
          motivo?: string | null;
        };
        Update: {
          estado?: string;
          empresa_id?: string | null;
          afiliado_id?: string | null;
          resuelta_por?: string | null;
          resuelta_en?: string | null;
          motivo?: string | null;
        };
      };
      solicitudes_comercio: {
        Row: {
          id: string;
          numero: number;
          estado: string;
          razon_social: string;
          nombre_fantasia: string;
          cuit: string | null;
          rubro_id: string | null;
          rubro_texto: string | null;
          direccion: string | null;
          localidad: string;
          telefono: string | null;
          whatsapp: string | null;
          email: string | null;
          web: string | null;
          instagram: string | null;
          facebook: string | null;
          contacto_nombre: string;
          contacto_apellido: string;
          contacto_dni: string;
          contacto_telefono: string;
          consentimiento_en: string;
          politica_version: string;
          comercio_id: string | null;
          resuelta_por: string | null;
          resuelta_en: string | null;
          motivo: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          estado?: string;
          razon_social: string;
          nombre_fantasia: string;
          cuit?: string | null;
          rubro_id?: string | null;
          rubro_texto?: string | null;
          direccion?: string | null;
          localidad?: string;
          telefono?: string | null;
          whatsapp?: string | null;
          email?: string | null;
          web?: string | null;
          instagram?: string | null;
          facebook?: string | null;
          contacto_nombre: string;
          contacto_apellido: string;
          contacto_dni: string;
          contacto_telefono: string;
          consentimiento_en?: string;
          politica_version: string;
          comercio_id?: string | null;
          resuelta_por?: string | null;
          resuelta_en?: string | null;
          motivo?: string | null;
        };
        Update: {
          estado?: string;
          comercio_id?: string | null;
          resuelta_por?: string | null;
          resuelta_en?: string | null;
          motivo?: string | null;
        };
      };
      comercio_imagenes: {
        Row: {
          id: string;
          comercio_id: string;
          path: string;
          alt: string | null;
          descripcion?: string | null;
          orden: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          comercio_id: string;
          path: string;
          alt?: string | null;
          descripcion?: string | null;
          orden?: number;
        };
        Update: { alt?: string | null; descripcion?: string | null; orden?: number };
      };
      mutual_datos: {
        Row: {
          id: number;
          razon_social: string | null;
          cuit: string | null;
          domicilio: string | null;
          localidad: string | null;
          matricula_inaes: string | null;
          telefono: string | null;
          email: string | null;
          representante_nombre: string | null;
          representante_cargo: string | null;
          representante_dni: string | null;
          banco: string | null;
          cuenta_corriente: string | null;
          cbu: string | null;
          sitio_web: string | null;
          updated_at: string;
        };
        Insert: never;
        Update: {
          razon_social?: string | null;
          cuit?: string | null;
          domicilio?: string | null;
          localidad?: string | null;
          matricula_inaes?: string | null;
          telefono?: string | null;
          email?: string | null;
          representante_nombre?: string | null;
          representante_cargo?: string | null;
          representante_dni?: string | null;
          banco?: string | null;
          cuenta_corriente?: string | null;
          cbu?: string | null;
          sitio_web?: string | null;
        };
      };
      empresa_alias: {
        Row: {
          id: string;
          alias: string;
          alias_normalizado: string;
          empresa_id: string;
          created_at: string;
        };
        Insert: { id?: string; alias: string; alias_normalizado: string; empresa_id: string };
        Update: { alias?: string };
      };
      operacion_documentos: {
        Row: {
          id: string;
          operacion_id: string;
          codigo: 'autorizacion_compra' | 'mutuo_asociado' | 'debito_empresa';
          plantilla_id: string;
          plantilla_hash: string | null;
          contenido: string;
          estado: 'generado' | 'anulado';
          created_by: string | null;
          created_at: string;
        };
        Insert: never;
        Update: never;
      };
      cuota_social_reparto: {
        Row: {
          cuota_id: string;
          inaes_centavos: number;
          mutual_centavos: number;
          base_centavos: number;
        };
        Insert: never;
        Update: never;
      };
      rate_limit_eventos: {
        Row: { id: number; clave: string; created_at: string };
        Insert: { clave: string };
        Update: never;
      };
    };
    Functions: {
      rpc_modulos_activos: {
        Args: { p_comercio?: string };
        Returns: Json;
      };
      rpc_identificar_afiliado: {
        Args: { p_dni?: string; p_afiliado?: string };
        Returns: Json;
      };
      rpc_crear_operacion: {
        Args: { p_afiliado: string; p_sucursal: string; p_items: Json };
        Returns: Json;
      };
      rpc_planes_disponibles: {
        Args: { p_operacion: string };
        Returns: Json;
      };
      rpc_simular: {
        Args: {
          p_operacion: string;
          p_plan: string;
          p_cuotas: number;
          p_anticipo_centavos?: number;
          p_promo?: string;
        };
        Returns: Json;
      };
      rpc_solicitar: {
        Args: {
          p_operacion: string;
          p_plan: string;
          p_cuotas: number;
          p_anticipo_centavos?: number;
          p_promo?: string;
        };
        Returns: Json;
      };
      rpc_preevaluar: {
        Args: { p_operacion: string };
        Returns: Json;
      };
      rpc_sugerir_contraoferta: {
        Args: { p_operacion: string };
        Returns: Json;
      };
      rpc_aprobar: {
        Args: { p_operacion: string; p_motivo?: string };
        Returns: Json;
      };
      rpc_rechazar: {
        Args: { p_operacion: string; p_motivo: string };
        Returns: void;
      };
      rpc_proponer_contraoferta: {
        Args: {
          p_operacion: string;
          p_cuotas: number;
          p_monto_centavos: number;
          p_motivo?: string;
        };
        Returns: Json;
      };
      rpc_responder_contraoferta: {
        Args: { p_operacion: string; p_acepta: boolean };
        Returns: Json;
      };
      rpc_firmar_autorizacion: {
        Args: { p_operacion: string; p_codigo: string; p_evidencia?: Json };
        Returns: Json;
      };
      rpc_registrar_firma_papel: {
        Args: { p_operacion: string; p_documento_path: string };
        Returns: void;
      };
      rpc_ver_identidad: {
        Args: { p_operacion: string };
        Returns: Json;
      };
      rpc_validar_retiro: {
        Args: { p_operacion: string; p_dni: string; p_familiar?: string };
        Returns: Json;
      };
      rpc_confirmar_entrega: {
        Args: {
          p_operacion: string;
          p_factura_numero?: string | null;
          p_factura_fecha?: string | null;
          p_factura_importe?: number | null;
          p_archivo_path?: string | null;
        };
        Returns: Json;
      };
      rpc_resolver_factura: {
        Args: { p_operacion: string; p_motivo: string };
        Returns: void;
      };
      rpc_registrar_pago: {
        Args: { p_operacion: string; p_comprobante_path?: string };
        Returns: void;
      };
      rpc_anular_operacion: {
        Args: { p_operacion: string; p_motivo: string };
        Returns: void;
      };
      rpc_verificar_recibo: {
        Args: { p_recibo: string; p_sueldo_neto_centavos: number };
        Returns: void;
      };
      rpc_rechazar_recibo: {
        Args: { p_recibo: string; p_motivo: string };
        Returns: void;
      };
      rpc_generar_liquidacion: {
        Args: { p_empresa: string; p_mes: string };
        Returns: string;
      };
      rpc_enviar_liquidacion: {
        Args: { p_liquidacion: string };
        Returns: void;
      };
      rpc_registrar_deposito: {
        Args: {
          p_liquidacion: string;
          p_importe_centavos: number;
          p_comprobante_path: string;
        };
        Returns: void;
      };
      rpc_conciliar_liquidacion: {
        Args: { p_liquidacion: string; p_lineas: Json };
        Returns: Json;
      };
      rpc_proponer_parametro: {
        Args: {
          p_parametro: string;
          p_valor: Json;
          p_vigente_desde: string;
        };
        Returns: Json;
      };
      rpc_aprobar_cambio: {
        Args: { p_tabla: string; p_id: string; p_vigente_desde?: string };
        Returns: Json;
      };
      rpc_rechazar_cambio: {
        Args: { p_tabla: string; p_id: string; p_motivo: string };
        Returns: void;
      };
      rpc_habilitar_familiar: {
        Args: { p_familiar: string; p_puede: boolean };
        Returns: void;
      };
      rpc_asignar_rol: {
        Args: {
          p_usuario: string;
          p_rol: string;
          p_comercio?: string;
          p_sucursal?: string;
        };
        Returns: string;
      };
      rpc_quitar_rol: {
        Args: { p_id: string };
        Returns: void;
      };
      rpc_set_capacidad_rol: {
        Args: { p_rol: string; p_capacidad: string; p_habilitar: boolean };
        Returns: void;
      };
      rpc_set_modulo_comercio: {
        Args: {
          p_comercio: string;
          p_modulo: string;
          p_habilitado: boolean;
          p_motivo?: string;
        };
        Returns: void;
      };
      rpc_registrar_compra_contado: {
        Args: {
          p_afiliado: string;
          p_sucursal: string;
          p_importe_centavos: number;
          p_ticket_path?: string;
        };
        Returns: Json;
      };
      rpc_anular_compra_contado: {
        Args: { p_id: string; p_motivo: string };
        Returns: void;
      };
      rpc_crear_operacion_mutual: {
        Args: {
          p_afiliado: string;
          p_sucursal: string;
          p_items: Json;
          p_presupuesto_path?: string | null;
        };
        Returns: string;
      };
      rpc_solicitar_en_oficina: {
        Args: {
          p_operacion: string;
          p_plan: string;
          p_cuotas: number;
          p_anticipo?: number;
          p_promo?: string | null;
        };
        Returns: Json;
      };
      rpc_pendientes_retiro: {
        Args: { p_afiliado?: string };
        Returns: Json;
      };
      rpc_aprobar_solicitud_afiliacion: {
        Args: { p_id: string; p_empresa?: string };
        Returns: Json;
      };
      rpc_aprobar_solicitud_comercio: {
        Args: {
          p_id: string;
          p_rubro: string;
          p_sucursal_nombre?: string;
          p_sucursal_direccion?: string;
        };
        Returns: Json;
      };
      rpc_rechazar_solicitud: {
        Args: { p_tipo: string; p_id: string; p_motivo: string };
        Returns: void;
      };
      rpc_crear_orden_consumo: {
        Args: { p_afiliado: string; p_sucursal: string; p_monto_centavos: number };
        Returns: string;
      };
      rpc_registrar_uso_orden: {
        Args: {
          p_operacion: string;
          p_monto_final_centavos: number;
          p_ticket_numero?: string | null;
          p_ticket_path?: string | null;
          p_factura_numero?: string | null;
          p_factura_fecha?: string | null;
          p_factura_importe?: number | null;
          p_archivo_path?: string | null;
        };
        Returns: Json;
      };
      rpc_importar_compromisos_previos: {
        Args: { p_filas: Json; p_confirmar?: boolean };
        Returns: Json;
      };
      rpc_simular_plan: {
        Args: {
          p_plan: string;
          p_precio_centavos: number;
          p_cuotas: number;
          p_anticipo?: number;
        };
        Returns: Json;
      };
      rpc_mi_habilitacion: {
        Args: Record<string, never>;
        Returns: Json;
      };
      rpc_solicitar_en_comercio: {
        Args: {
          p_operacion: string;
          p_plan: string;
          p_cuotas: number;
          p_anticipo?: number;
          p_promo?: string | null;
        };
        Returns: Json;
      };
      rpc_responder_contraoferta_en_oficina: {
        Args: { p_operacion: string; p_acepta: boolean };
        Returns: Json;
      };
      rpc_asignar_rol_empresa: {
        Args: { p_usuario: string; p_empresa: string };
        Returns: string;
      };
      rpc_generar_cuotas_sociales: {
        Args: { p_empresa: string; p_mes: string };
        Returns: number;
      };
      rpc_distribucion_cuota_social: {
        Args: { p_desde: string; p_hasta: string };
        Returns: Json;
      };
      rpc_empresa_liquidaciones: {
        Args: Record<string, never>;
        Returns: Json;
      };
      rpc_empresa_liquidacion_detalle: {
        Args: { p_liquidacion: string };
        Returns: Json;
      };
      rpc_empresa_convenios: {
        Args: { p_liquidacion: string };
        Returns: Json;
      };
      rpc_resolver_empresas: {
        Args: { p_nombres: Json };
        Returns: Json;
      };
      rpc_agregar_alias_empresa: {
        Args: { p_empresa: string; p_alias: string };
        Returns: string;
      };
      rpc_generar_documentos: {
        Args: { p_operacion: string };
        Returns: Json;
      };
      rpc_facturacion_comercios: {
        Args: { p_desde: string; p_hasta: string };
        Returns: Json;
      };
      rpc_facturacion_detalle: {
        Args: { p_comercio: string; p_desde: string; p_hasta: string };
        Returns: Json;
      };
    };
    Enums: {
      estado_afiliado: EstadoAfiliado;
      estado_comercio: EstadoComercio;
      estado_recibo: EstadoRecibo;
      estado_config: EstadoConfig;
      metodo_calculo: MetodoCalculo;
      severidad_control: SeveridadControl;
      financia_promo: FinanciaPromo;
      plantilla_tipo: PlantillaTipo;
      estado_operacion: EstadoOperacion;
      estado_cuota: EstadoCuota;
      estado_liquidacion: EstadoLiquidacion;
      estado_factura: EstadoFactura;
      estado_pago: EstadoPago;
    };
    Views: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}
