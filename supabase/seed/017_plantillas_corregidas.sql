-- =====================================================================
-- 017_plantillas_corregidas.sql
-- Version 2 de las 3 plantillas legales con erratas ortográficas y
-- concordancias técnicas corregidas (doc 39):
--   - «contienen en celebrar» -> «convienen en celebrar»
--   - «de la misma la ciudad» -> «de la misma ciudad»
--   - «OTRAS GANANTIAS» -> «OTRAS GARANTÍAS»
--   - «OCTAVO» -> «OCTAVA»
--   - «mi empleado» -> «mi empleador»
--   - «remuneración bruta mensuales» -> «remuneración neta mensual»
--     (coincide con el art. 132 LCT y el tope del 20% del Mutuo)
--   - «en la Calle {{empresa_domicilio}}» -> «en {{empresa_domicilio}}»
--   - Tasa del servicio alineada al cálculo real del plan vigente
--     (interés simple sobre el capital financiado)
--
-- Se insertan como versión nueva en estado `pendiente` (para no pisar
-- el historial v1 ni saltarse la revisión final del asesor legal).
-- Como super_admin ya puede aprobar directo en /panel/configuracion ->
-- Pendientes con 1 clic.
-- =====================================================================

insert into plantillas (tipo, codigo, version, cuerpo, estado, motivo)
values
(
  'autorizacion_descuento',
  'autorizacion_compra',
  coalesce((select max(version) from plantillas where tipo = 'autorizacion_descuento' and codigo = 'autorizacion_compra'), 0) + 1,
  $$ {{mutual_localidad}}, {{fecha_larga}}

AUTORIZACIÓN DE COMPRA

Al portador de la presente, {{afiliado_apellido_nombre}}, Documento N.º {{afiliado_dni_puntos}}, afiliado N.º {{afiliado_nro}} de la empresa {{empresa}}, se le autoriza a realizar la compra de {{producto}} por un monto total de {{precio_lista}} en el comercio {{comercio_mayus}} ({{sucursal_mayus}}), ubicado en {{sucursal_direccion}}.

______________________________                   ______________________________
Firma del solicitante                            Firma autorizada

{{mutual_razon_social_mayus}}
{{mutual_sitio_web}}$$,
  'pendiente',
  'v2: Corrección de redacción, ortografía y concordancias (doc 39)'
),
(
  'autorizacion_descuento',
  'debito_empresa',
  coalesce((select max(version) from plantillas where tipo = 'autorizacion_descuento' and codigo = 'debito_empresa'), 0) + 1,
  $$ {{mutual_localidad}}, {{fecha_dia}} de {{fecha_mes_nombre}} de {{fecha_anio}}

Por la presente autorizo a mi empleador {{empresa_razon_social}}, CUIT {{empresa_cuit}}, con domicilio en {{empresa_domicilio}}, localidad de {{empresa_localidad}}, provincia de Buenos Aires, a descontar de mi remuneración neta mensual la suma total de {{total_a_pagar}}, en {{cuotas_n}} cuotas mensuales y consecutivas de {{cuota_estandar}}.

______________________________                   ______________________________
Apellido y nombre                                Documento

______________________________
Firma del afiliado

Los importes retenidos deberán depositarse hasta el día {{empresa_dia_deposito}} de cada mes a favor de {{mutual_razon_social}}, CUIT {{mutual_cuit}}, en la cuenta corriente N.º {{mutual_cuenta}}, CBU {{mutual_cbu}}, banco {{mutual_banco}}, ciudad de {{mutual_localidad}}, provincia de Buenos Aires.

______________________________
Firma {{mutual_razon_social_mayus}}$$,
  'pendiente',
  'v2: Corrección de "mi empleado" a "mi empleador", concordancia y base neta (doc 39)'
),
(
  'autorizacion_descuento',
  'mutuo_asociado',
  coalesce((select max(version) from plantillas where tipo = 'autorizacion_descuento' and codigo = 'mutuo_asociado'), 0) + 1,
  $$MUTUO POR ÓRDENES DE COMPRA CON COMERCIOS ADHERIDOS

En la ciudad de {{mutual_localidad}}, a los {{fecha_dia}} días del mes de {{fecha_mes_nombre}} de {{fecha_anio}}, entre {{mutual_razon_social_mayus}}, CUIT {{mutual_cuit}}, con domicilio en {{mutual_domicilio_mayus}}, de la ciudad antes mencionada, en adelante “LA MUTUAL”, representada en este acto por el {{mutual_cargo}}, Sr. {{mutual_representante}}, DNI {{mutual_representante_dni_puntos}}, y el asociado {{afiliado_apellido_nombre}}, DNI {{afiliado_dni_puntos}}, con domicilio en {{afiliado_domicilio}}, de la misma ciudad, en adelante “EL ASOCIADO”, convienen en celebrar el presente contrato de MUTUO, que se regirá por las cláusulas que a continuación se detallan, ajustándose a las Resoluciones y reglamentos vigentes emitidos por el INAES y al Reglamento del Servicio de Órdenes de Compra de LA MUTUAL.

PRIMERA: MONTO Y DESTINO. LA MUTUAL otorga en préstamo, en concepto de facilidad de pago, al asociado {{afiliado_apellido_nombre}}, DNI {{afiliado_dni_puntos}}, conforme a su solicitud aprobada según reglamento interno, la suma de Pesos {{monto_financiado_letras}} ({{monto_financiado}}), que recibe de plena conformidad sirviendo el presente de eficaz recibo y carta de adeudo. El préstamo será destinado a la adquisición en el comercio “{{comercio_mayus}}”, CUIT {{comercio_cuit}}, con domicilio en {{comercio_domicilios}}, ciudad de {{mutual_localidad}}.

SEGUNDA: TASA DEL SERVICIO. De común acuerdo se conviene que esta operación devengará un cargo por financiación calculado conforme al plan vigente aplicado sobre el capital financiado, equivalente a una tasa nominal anual del {{tasa_nominal_anual_pct}}% ({{tasas_texto}}).

TERCERA: PLAZO Y FORMA DE PAGO. EL ASOCIADO se obliga a devolver el préstamo en {{cuotas_n_letras}} ({{cuotas_n}}) cuotas mensuales y consecutivas de Pesos {{cuota_estandar_letras}} ({{cuota_estandar}}) cada una, ascendiendo a la suma total de Pesos {{total_a_pagar_letras}} ({{total_a_pagar}}), incluyéndose la primera cuota en la liquidación correspondiente al período acordado según la fecha de cierre de la empresa empleadora.

CUARTA: AUTORIZACIÓN DE DESCUENTO. EL ASOCIADO autoriza irrevocablemente a LA MUTUAL a compensar su acreencia mediante el descuento de las cuotas indicadas en la cláusula anterior sobre los haberes mensuales que perciba como dependiente de {{empresa_razon_social}}, CUIT {{empresa_cuit}}, con domicilio en {{empresa_domicilio}}, localidad de {{empresa_localidad}}. Las sumas indicadas serán retenidas conforme a lo normado por el artículo 132 de la LCT, sin superar el veinte por ciento (20%) del haber neto, salvo conformidad expresa en los términos del artículo 133 de la LCT.

QUINTA: CANCELACIÓN ANTICIPADA. EL ASOCIADO tendrá derecho a efectuar, en cualquier momento del plazo del préstamo, la cancelación anticipada total mediante transferencia bancaria a la cuenta informada por LA MUTUAL, con el descuento proporcional correspondiente por los servicios no prestados.

SEXTA: DESVINCULACIÓN LABORAL Y MORA. En caso de desvinculación laboral por cualquier motivo con la firma {{empresa_razon_social_mayus}}, el saldo adeudado podrá cancelarse con la liquidación final correspondiente. De no producirse la cancelación total, EL ASOCIADO deberá cancelar el remanente según la cláusula quinta. La falta de pago en tiempo y forma producirá la mora automática de pleno derecho, devengando el interés punitorio previsto en la normativa aplicable (tasa activa del Banco Nación).

SÉPTIMA: OTRAS GARANTÍAS. LA MUTUAL se reserva el derecho, durante la vigencia del préstamo, de exigir el refuerzo de garantías a su satisfacción cuando resulte necesario.

OCTAVA: DOMICILIOS Y JURISDICCIÓN. A todos los efectos del presente, las partes constituyen domicilio en los indicados en el encabezamiento, donde serán válidas todas las notificaciones judiciales o extrajudiciales que se practiquen. Las partes renuncian al fuero federal y a cualquier otro de excepción, sometiéndose a la jurisdicción de los Tribunales Ordinarios de la Ciudad de Bahía Blanca, provincia de Buenos Aires. Previa lectura y ratificación, se firman dos (2) ejemplares de un mismo tenor y a un solo efecto en la ciudad de {{mutual_localidad}}, a los {{fecha_dia}} días del mes de {{fecha_mes_nombre}} de {{fecha_anio}}.$$,
  'pendiente',
  'v2: Corrección de ortografía, concordancias, cálculo real y cierre de planilla (doc 39)'
);

select codigo, version, estado, motivo
  from plantillas
 order by codigo, version desc;
