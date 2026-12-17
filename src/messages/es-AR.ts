export const mensajesMutual = {
  MUTUAL_NO_AUTENTICADO: 'Tu sesión terminó. Volvé a ingresar.',
  MUTUAL_SIN_PERMISO: 'No tenés permiso para hacer esto.',
  MUTUAL_ESTADO_INVALIDO: 'Esta operación ya cambió de estado. Actualizá la pantalla.',
  MUTUAL_AUTORIZACION_VENCIDA: 'La autorización venció. Hay que pedir una nueva cotización.',
  MUTUAL_AFILIADO_INACTIVO: 'Esta credencial no está activa.',
  MUTUAL_AFILIADO_SIN_EMPRESA: 'Falta cargar la empresa del afiliado. Avisá a la mutual.',
  MUTUAL_COMERCIO_INACTIVO: 'El comercio o la sucursal no están habilitados.',
  MUTUAL_SIN_ITEMS: 'Agregá al menos un producto a la cotización.',
  MUTUAL_PRECIO_INVALIDO: 'Revisá el precio: tiene que ser mayor que cero.',
  MUTUAL_PRECIO_CONGELADO: 'La cotización ya fue enviada. Para cambiarla, creá una nueva.',
  MUTUAL_PLAN_NO_DISPONIBLE: 'Ese plan no está disponible en este comercio.',
  MUTUAL_CUOTAS_FUERA_DE_RANGO: 'Esa cantidad de cuotas no está disponible.',
  MUTUAL_MONTO_FUERA_DE_RANGO:
    'El monto no está dentro de lo que se puede financiar con este plan.',
  MUTUAL_ANTICIPO_INSUFICIENTE: 'El anticipo es menor al mínimo requerido.',
  MUTUAL_ANTICIPO_NO_PERMITIDO: 'Este plan no admite anticipo.',
  MUTUAL_PROMO_SIN_CUPO: 'La promoción ya no tiene cupos disponibles.',
  MUTUAL_CONTROL_BLOQUEANTE:
    'No se puede aprobar: hay controles que no se cumplen. Revisá la lista.',
  MUTUAL_CONTRAOFERTA_NO_ENTRA_EN_CAPACIDAD:
    'Esa propuesta tampoco entra en el límite mensual. Probá con otra.',
  MUTUAL_FALTA_VALIDAR_IDENTIDAD: 'Primero validá la identidad de quien retira.',
  MUTUAL_FAMILIAR_NO_HABILITADO: 'Ese familiar no está habilitado para retirar.',
  MUTUAL_FACTURA_INCOMPLETA: 'Completá número, importe y foto de la factura.',
  MUTUAL_PAGO_NO_PENDIENTE:
    'Este pago no se puede registrar: puede estar retenido por una diferencia en la factura.',
  MUTUAL_DEPOSITO_NO_COINCIDE:
    'Lo informado por afiliado no coincide con lo depositado. Revisá los importes.',
  MUTUAL_LINEAS_INCOMPLETAS: 'Faltan líneas por informar.',
  MUTUAL_LIQUIDACION_YA_ENVIADA: 'La planilla ya fue enviada y no se puede regenerar.',
  MUTUAL_DOBLE_CONTROL: 'Otra persona tiene que aprobar este cambio.',
  MUTUAL_VALOR_INVALIDO: 'El valor ingresado no es válido para este parámetro.',
  MUTUAL_PLAN_TRAMOS_INCOMPLETOS:
    'Hay cantidades de cuotas sin tasa definida. Completá los tramos.',
  MUTUAL_REGLA_PROTEGIDA: 'Este control no se puede desactivar.',
  MUTUAL_DEMASIADAS_CONSULTAS: 'Llegaste al límite de consultas por hora. Probá más tarde.',
  MUTUAL_MOTIVO_OBLIGATORIO: 'Escribí un motivo.',
  MUTUAL_MODULO_DESACTIVADO: 'Esta función todavía no está habilitada.',
  MUTUAL_TICKET_OBLIGATORIO: 'Sacale una foto al ticket para registrar la compra.',
  MUTUAL_FALTA_SUCURSAL: 'Elegí la sucursal desde la que operás.',
  MUTUAL_AFILIADO_EN_ESPERA: 'Este afiliado todavía está en período de espera.',
  MUTUAL_USAR_ORDEN: 'Esta orden se cierra informando lo gastado, no con la entrega común.',
  MUTUAL_MONTO_EXCEDIDO: 'El monto supera lo autorizado en la orden.',
  MUTUAL_MONTO_NO_COINCIDE: 'El monto tiene que ser exactamente el autorizado.',
  MUTUAL_NO_ES_ORDEN: 'Esta operación no es una orden de compra por monto.',
  MUTUAL_COMERCIO_NO_ACEPTA_ORDENES: 'Este comercio no recibe órdenes de compra por monto.',
  MUTUAL_CUOTAS_INCONSISTENTES: 'No se pudo recalcular las cuotas. Avisá a la mutual.',
  MUTUAL_RECIBO_NO_PENDIENTE: 'Este recibo ya fue revisado.',
  MUTUAL_EMPRESA_INEXISTENTE: 'La empresa indicada no existe o no está disponible.',
  MUTUAL_USUARIO_INEXISTENTE: 'No encontramos el usuario indicado.',
  MUTUAL_NO_APLICA: 'Esta acción no aplica para ese tipo de operación.',
  MUTUAL_ALIAS_EN_USO: 'Ese alias ya está asignado a otra empresa.',
  MUTUAL_OPERACION_INEXISTENTE: 'No encontramos esa operación.',
  MUTUAL_PLAN_INEXISTENTE: 'El plan seleccionado no existe.',
  MUTUAL_ANTICIPO_INVALIDO: 'El anticipo ingresado no es válido para este monto.',
  MUTUAL_PROMO_NO_VIGENTE: 'La promoción ya no se encuentra vigente.',
  MUTUAL_PROMO_NO_APLICA_AL_PLAN: 'La promoción no aplica al plan seleccionado.',
  MUTUAL_TRAMO_INEXISTENTE: 'Ese plan no tiene tasa definida para la cantidad de cuotas elegida.',
  MUTUAL_MONTO_MUY_BAJO: 'El monto es demasiado bajo para dividir en esa cantidad de cuotas.',
  MUTUAL_REDONDEO_INVALIDO: 'No se pudo redondear la cuota con el monto ingresado.',
  MUTUAL_SYNC_ROLES: 'No se pudieron sincronizar los roles de acceso.',
} as const;

export const mensajesResultado = {
  CODIGO_INCORRECTO: 'El código no es correcto. Revisalo e intentá de nuevo.',
  CODIGO_EXPIRADO_O_INEXISTENTE: 'El código venció o ya no es válido. Pedí uno nuevo.',
  DNI_NO_COINCIDE: 'El DNI no coincide. Revisalo e intentá de nuevo.',
  BLOQUEADO_TEMPORALMENTE: 'Por seguridad, esperá unos minutos antes de volver a intentar.',
} as const;

export const mensajeErrorDesconocido =
  'No se pudo completar la acción. Probá de nuevo o consultá a la mutual.';
