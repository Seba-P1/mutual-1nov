/**
 * Human-readable Spanish labels, explanations, and option names for the
 * parametric configuration panel (`/panel/configuracion`).
 */

export interface EtiquetaParametro {
  titulo: string;
  explicacion: string;
  unidad?: string;
}

export const GRUPOS_CONFIGURACION: Record<string, { titulo: string; orden: number }> = {
  modulos: { titulo: 'Módulos del sistema', orden: 1 },
  cuota_social: { titulo: 'Cuota social mensual', orden: 2 },
  afectacion: { titulo: 'Tope de sueldo y capacidad de pago', orden: 3 },
  cuotas: { titulo: 'Cantidad de cuotas', orden: 4 },
  cobro: { titulo: 'Cobro y redondeo', orden: 5 },
  anticipo: { titulo: 'Anticipo en compras', orden: 6 },
  aprobacion: { titulo: 'Aprobación de operaciones', orden: 7 },
  autorizacion: { titulo: 'Validez de autorizaciones', orden: 8 },
  ordenes: { titulo: 'Órdenes de compra por monto', orden: 9 },
  entrega: { titulo: 'Entrega y facturación', orden: 10 },
  pagos: { titulo: 'Pagos a comercios', orden: 11 },
  afiliados: { titulo: 'Reglas para afiliados', orden: 12 },
  recibos: { titulo: 'Recibos de sueldo', orden: 13 },
  familiares: { titulo: 'Familiares autorizados', orden: 14 },
  contado: { titulo: 'Compras al contado', orden: 15 },
  excepciones: { titulo: 'Excepciones de la comisión', orden: 16 },
  transparencia: { titulo: 'Información al afiliado', orden: 17 },
  notificaciones: { titulo: 'Mensajes y WhatsApp', orden: 18 },
  seguridad: { titulo: 'Seguridad y credencial digital', orden: 19 },
};

export const ETIQUETAS_PARAMETROS: Record<string, EtiquetaParametro> = {
  // Módulos
  'modulo.credencial_qr': {
    titulo: 'Credencial digital con QR',
    explicacion: 'Habilita la credencial en el celular del afiliado y su escaneo en comercios.',
  },
  'modulo.registro_uso_credencial': {
    titulo: 'Registro de escaneos en comercios',
    explicacion: 'Guarda un historial cada vez que un comercio valida una credencial.',
  },
  'modulo.financiacion': {
    titulo: 'Financiación en cuotas',
    explicacion: 'Permite crear y aprobar compras financiadas descontadas por recibo de sueldo.',
  },
  'modulo.ordenes_consumo': {
    titulo: 'Órdenes de compra por monto',
    explicacion: 'Permite emitir autorizaciones por un monto máximo para gastar en un comercio.',
  },
  'modulo.liquidaciones': {
    titulo: 'Liquidaciones mensuales a empresas',
    explicacion: 'Genera las planillas de descuento mensuales para enviar a cada empleador.',
  },
  'modulo.pagos_comercio': {
    titulo: 'Facturación y pagos a comercios',
    explicacion: 'Controla las facturas de los comercios, pagos y convenios de pago.',
  },
  'modulo.compras_contado': {
    titulo: 'Registro de compras al contado',
    explicacion: 'Permite registrar compras en efectivo o débito hechas con credencial.',
  },
  'modulo.promociones': {
    titulo: 'Promociones especiales',
    explicacion: 'Habilita campañas temporales (sin publicitar cuotas sin interés).',
  },

  // Cuota social
  'cuota_social.activa': {
    titulo: 'Cobrar cuota social mensual',
    explicacion: 'Genera la cuota social todos los meses y la suma a la planilla de cada empresa.',
  },
  'cuota_social.desde_mes': {
    titulo: 'Primer mes de cobro de cuota social',
    explicacion: 'Indica desde qué mes se empieza a generar la cuota (formato AAAA-MM-01).',
  },
  'cuota_social.valor_centavos': {
    titulo: 'Valor mensual de la cuota social',
    explicacion: 'Importe fijo en pesos que paga cada afiliado activo por mes.',
    unidad: 'pesos',
  },
  'cuota_social.inaes_base_centavos': {
    titulo: 'Base para aporte al INAES',
    explicacion: 'Parte de la cuota social sobre la cual se calcula el aporte al INAES.',
    unidad: 'pesos',
  },
  'cuota_social.inaes_bps': {
    titulo: 'Porcentaje de aporte al INAES',
    explicacion: 'Se expresa en puntos básicos: 100 equivale al 1%, 200 al 2%.',
    unidad: 'bps',
  },

  // Afectación / tope de sueldo
  'afectacion.base': {
    titulo: 'Sueldo usado para calcular el tope',
    explicacion: 'Define qué importe del recibo se toma como base del límite mensual.',
  },
  'afectacion.porcentaje_maximo': {
    titulo: 'Tope máximo del sueldo neto',
    explicacion: 'Porcentaje máximo del sueldo que puede comprometer un afiliado por mes.',
    unidad: '%',
  },
  'afectacion.incluye_cuota_social': {
    titulo: 'Incluir la cuota social dentro del tope',
    explicacion: 'Si está activado, la cuota social resta margen del tope mensual del afiliado.',
  },
  'afectacion.restar_otros_descuentos': {
    titulo: 'Restar otros descuentos del recibo',
    explicacion: 'Descuenta otros embargos o deducciones del recibo antes de calcular el margen.',
  },

  // Cuotas y cobro
  'cuotas.maximo_global': {
    titulo: 'Cantidad máxima de cuotas',
    explicacion: 'Límite superior de cuotas permitido en cualquier plan de financiación.',
    unidad: 'cuotas',
  },
  'primera_cuota.meses_desde_liquidacion': {
    titulo: 'Meses hasta la primera cuota',
    explicacion: '0 significa que la primera cuota entra en la liquidación del mes actual.',
    unidad: 'meses',
  },
  'redondeo.modo': {
    titulo: 'Redondeo de las cuotas',
    explicacion: 'La última cuota siempre absorbe cualquier diferencia de centavos.',
  },

  // Anticipo
  'anticipo.habilitado': {
    titulo: 'Permitir entrega inicial (anticipo)',
    explicacion: 'Autoriza pagar una parte al momento de comprar y financiar el resto.',
  },
  'anticipo.minimo_porcentaje': {
    titulo: 'Anticipo mínimo obligatorio',
    explicacion: 'Porcentaje mínimo del precio que debe abonarse como anticipo si está habilitado.',
    unidad: '%',
  },

  // Aprobación y autorización
  'aprobacion.modo': {
    titulo: 'Forma de aprobar compras',
    explicacion: 'Define si todas las operaciones pasan por secretaría o se agilizan montos bajos.',
  },
  'aprobacion.automatica_monto_maximo': {
    titulo: 'Monto máximo para aprobación automática',
    explicacion: 'Importe en pesos hasta el cual una operación puede aprobarse automáticamente.',
    unidad: 'pesos',
  },
  'autorizacion.vigencia_dias': {
    titulo: 'Días de validez de una autorización',
    explicacion: 'Pasados estos días sin retirar el producto, la autorización vence sola.',
    unidad: 'días',
  },

  // Órdenes de compra por monto
  'ordenes.modo_monto': {
    titulo: 'Cómo se usa el monto de la orden',
    explicacion: 'Puede exigirse el monto exacto o permitir gastar hasta un tope autorizado.',
  },
  'ordenes.monto_minimo_centavos': {
    titulo: 'Monto mínimo de una orden',
    explicacion: 'Importe mínimo en pesos para emitir una orden de compra por monto.',
    unidad: 'pesos',
  },
  'ordenes.monto_maximo_centavos': {
    titulo: 'Monto máximo de una orden',
    explicacion: 'Tope máximo en pesos por orden (0 significa sin límite fijo).',
    unidad: 'pesos',
  },
  'ordenes.recalcular_si_menor': {
    titulo: 'Recalcular cuotas si gasta menos',
    explicacion: 'Si el afiliado usa menos del tope, las cuotas se ajustan a lo realmente gastado.',
  },
  'ordenes.ticket_obligatorio': {
    titulo: 'Exigir foto y número de ticket',
    explicacion: 'Obliga al comercio a subir el comprobante al cerrar una orden de compra.',
  },

  // Entrega y pagos
  'entrega.factura_obligatoria': {
    titulo: 'Exigir factura digital al entregar',
    explicacion: 'No deja marcar una operación como entregada sin cargar antes la factura.',
  },
  'pago_comercio.plazo_horas_habiles': {
    titulo: 'Plazo de pago al comercio',
    explicacion: 'Horas hábiles objetivo para transferir el importe al comercio adherido.',
    unidad: 'horas hábiles',
  },

  // Afiliados y recibos
  'afiliado.meses_gracia': {
    titulo: 'Meses de espera para afiliados nuevos',
    explicacion: 'Meses desde la fecha de alta antes de poder financiar compras (0 = inmediato).',
    unidad: 'meses',
  },
  'recibo.vigencia_dias': {
    titulo: 'Días de vigencia del recibo de sueldo',
    explicacion:
      'Tiempo durante el cual un recibo verificado sigue sirviendo sin volver a subirlo.',
    unidad: 'días',
  },

  // Familiares
  'familiares.pueden_comprar': {
    titulo: 'Familiares pueden iniciar compras',
    explicacion: 'Permite que un familiar habilitado solicite financiación a cuenta del titular.',
  },
  'familiares.pueden_retirar': {
    titulo: 'Familiares pueden retirar compras',
    explicacion: 'Permite que un familiar autorizado retire el producto en el comercio.',
  },

  // Contado
  'contado.ticket_obligatorio': {
    titulo: 'Exigir foto del ticket al contado',
    explicacion: 'Pide subir foto del ticket cuando se registra una compra al contado.',
  },

  // Excepciones
  'excepciones.habilitadas': {
    titulo: 'Permitir excepciones de comisión',
    explicacion: 'Autoriza aprobar casos puntuales (nunca puede superar el tope legal del sueldo).',
  },
  'excepciones.confirmaciones_requeridas': {
    titulo: 'Firmas requeridas por excepción',
    explicacion: 'Cantidad de miembros de la comisión que deben confirmar una excepción.',
    unidad: 'firmas',
  },

  // Transparencia y notificaciones
  'cft.mostrar': {
    titulo: 'Mostrar costo financiero total (CFT)',
    explicacion:
      'Muestra siempre al afiliado el costo total de la financiación antes de confirmar.',
  },
  'notificaciones.whatsapp_oficial': {
    titulo: 'Usar WhatsApp oficial automático',
    explicacion: 'Activa el envío por la API oficial de WhatsApp cuando esté conectada.',
  },

  // Seguridad
  'dni.intentos_maximos': {
    titulo: 'Intentos máximos al validar DNI',
    explicacion: 'Cantidad de intentos fallidos antes de bloquear temporalmente la consulta.',
    unidad: 'intentos',
  },
  'qr.rotacion_segundos': {
    titulo: 'Renovación del código QR',
    explicacion: 'Cada cuántos segundos cambia el QR de la credencial para evitar capturas.',
    unidad: 'segundos',
  },
  'retiro.validez_minutos': {
    titulo: 'Vigencia de la identidad validada',
    explicacion: 'Minutos que dura válida la verificación de identidad durante un retiro.',
    unidad: 'minutos',
  },
};

export const ETIQUETAS_OPCIONES: Record<string, string> = {
  neto_ultimo_recibo: 'Sueldo neto del último recibo',
  neto_promedio_3_meses: 'Promedio de los últimos 3 recibos',
  bruto_ultimo_recibo: 'Sueldo bruto del último recibo',
  manual: 'Manual (revisión de secretaría)',
  semiautomatica: 'Semiautomática por monto',
  automatica: 'Automática por monto',
  centavos: 'Exacto en centavos',
  peso: 'Redondeo al peso',
  decena: 'Redondeo a $10',
  centena: 'Redondeo a $100',
  exacto: 'Monto exacto de la orden',
  tope: 'Hasta el tope autorizado',
};

export const ETIQUETAS_TABLAS_PENDIENTES: Record<string, string> = {
  parametros_valor: 'Configuración del sistema',
  planes: 'Plan de financiación',
  plantillas: 'Documento legal',
  promociones: 'Promoción especial',
};

export const ETIQUETAS_PLANTILLAS: Record<string, string> = {
  autorizacion_compra: 'Autorización de compra',
  mutuo_asociado: 'Mutuo con el asociado',
  debito_empresa: 'Planilla de débito de empresa',
};

export function obtenerEtiquetaParametro(
  clave: string,
  descripcionFallback: string,
): EtiquetaParametro {
  return (
    ETIQUETAS_PARAMETROS[clave] ?? {
      titulo: descripcionFallback,
      explicacion: '',
    }
  );
}

export function formatearGrupo(grupo: string): string {
  return GRUPOS_CONFIGURACION[grupo]?.titulo ?? grupo.replace(/_/g, ' ');
}

export function ordenarGrupo(grupo: string): number {
  return GRUPOS_CONFIGURACION[grupo]?.orden ?? 99;
}

export function formatearOpcion(opcion: string): string {
  return ETIQUETAS_OPCIONES[opcion] ?? opcion.replace(/_/g, ' ');
}
