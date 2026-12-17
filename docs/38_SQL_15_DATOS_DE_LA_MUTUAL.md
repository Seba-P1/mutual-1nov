# SQL 15 · Datos de la mutual: documentos, empresas, alias y plantillas

Se ejecuta **después** del SQL 13. Carga, a partir de los archivos que entregó la mutual: los datos de la mutual para los documentos (CUIT, domicilio, presidente, cuenta bancaria); las **28 empresas** del archivo de empresas con su CUIT más **5 que figuran en el padrón y no en ese archivo**; los **10 nombres alternativos** con que aparecen en la planilla de afiliados; y los **tres textos de los documentos** como **propuesta pendiente de aprobación**. Es repetible. **Pendiente de confirmar:** el día de cierre de cada empresa (queda provisorio en 25 y marcado), el CUIT de las empresas sin dato y la matrícula del INAES. Las plantillas las tiene que revisar el asesor y aprobar otra persona desde el panel antes de usarse.

- Orden de ejecución en producción: SQL 01 a 07, SQL 10 (documento 28), SQL 13 (documento 33), SQL 12 (documento 32) y SQL 15 (documento 38). Ver la guía `37_GUIA_DESCARGA_Y_EJECUCION.md`.
- Cómo correrlo: Supabase → SQL Editor → pegar el bloque completo → Run. Si el editor corta por tamaño, ejecutarlo por secciones (cada sección está separada por una línea de guiones).
- Estado: probado en PostgreSQL 16 con simulación de `auth` y `storage`. Tamaño: 161 líneas.

```sql
-- =====================================================================
-- SQL 15 · DATOS DE LA MUTUAL: datos para los documentos, empresas, alias de nombres y plantillas
-- Se ejecuta DESPUÉS del módulo 13 (Etapa 3). Es repetible: no duplica lo que ya existe.
-- Sale de los archivos que entregó la mutual:
--   · «Datos de las empresas»: 28 empresas con su CUIT.
--   · Los tres documentos (autorización de compra, mutuo con el asociado y planilla de débito de empresa).
--   · La planilla actual de afiliados: nombres con que aparecen las empresas y 5 empresas que no figuran en el archivo de empresas.
--
-- PENDIENTE DE CONFIRMAR (no inventado):
--   · El día de cierre de cada empresa: se carga 25 de forma PROVISORIA y la empresa queda marcada
--     (formato_planilla = {"cierre_a_confirmar": true}). El día de depósito sale del documento de débito (hasta el día 10).
--   · El CUIT y el domicilio de las cinco empresas que no figuran en el archivo de empresas, y el de «Expreso el Vasquito».
--   · La matrícula del INAES, el teléfono y el correo de la mutual.
--   · Los tres textos se cargan como PROPUESTA (estado pendiente): los tiene que revisar el asesor y aprobar otra persona
--     desde el panel. Se transcribieron sin cambios; las erratas que se detectaron están en el documento 39.
-- =====================================================================

set app.seed = 'on';

-- 1. Datos de la mutual (tomados de sus propios documentos)
update mutual_datos set
  razon_social         = 'Asociación Mutual Unidad 1º de Noviembre',
  cuit                 = '33-71481153-9',
  domicilio            = 'General Paz 319',
  localidad            = 'Bahía Blanca',
  representante_nombre = 'Roberto Arcángel',
  representante_cargo  = 'Presidente de Órgano Directivo',
  representante_dni    = '17315486',
  banco                = 'CREDICOOP',
  cuenta_corriente     = '191127014082-7',
  cbu                  = '1910127155012701408278',
  sitio_web            = 'www.unidadprimerodenoviembre.com',
  updated_at           = now()
where id = 1;

-- 2. Empresas del archivo «Datos de las empresas» (28) y las 5 que figuran en el padrón pero no en ese archivo
insert into empresas (nombre, cuit, domicilio, cierre_dia, deposito_dia, formato_planilla)
select v.nombre, v.cuit, v.domicilio, 25, 10, '{"cierre_a_confirmar": true}'::jsonb
from (values
  ('Anjor S.A.', '30-70748118-4', NULL),
  ('Arsen Laurus S.A.', '30-71197325-3', NULL),
  ('Asociacion Mutual Unidad 1° de Noviembre', '33-71481153-9', NULL),
  ('Bahia Ambiental Sapem', '30-71254130-6', 'Avda. Parchappe Nº 782'),
  ('Calico S.A.', '33-59668367-9', NULL),
  ('Celsur Logistica', '20-18128689-0', NULL),
  ('Colmaco SRL', '30-71059095-4', NULL),
  ('Conurbano', '30-71042294-6', NULL),
  ('Cooperativa de trabajo El Galpon', '30-71798766-3', NULL),
  ('Correo Andreani S.A.', '33-69968545-9', NULL),
  ('Cutini', '20-13979870-9', NULL),
  ('Expreso el Vasquito', NULL, NULL),
  ('Expresso Chapelco', '33-71690649-9', NULL),
  ('Ferrocargas del Sur', '30-66416573-9', NULL),
  ('Interpost', '30-70099700-2', NULL),
  ('Liem', '30-71132677-0', NULL),
  ('Loginter', '30-68728043-8', NULL),
  ('Logistics Spare Parts', '30-71210771-1', NULL),
  ('Mat Delivery', '30-71191176-2', NULL),
  ('Panzarasa', '20-24924189-0', NULL),
  ('Pascal Sergio Anibal', '20-16813633-2', NULL),
  ('Puerta del Sur', '30-63597284-6', NULL),
  ('Transbahia', '30-68805537-3', NULL),
  ('Transporte Eg', '30-70837558-2', NULL),
  ('Transporte Vesprini/Transcont', '30-66198163-2', NULL),
  ('Urbano Express Argentina', '30-70828643-1', NULL),
  ('Versat S.A.', '30-70747568-0', NULL),
  ('Winerod', '30-71577081-0', NULL)
) as v(nombre, cuit, domicilio)
on conflict (nombre) do nothing;

insert into empresas (nombre, cuit, domicilio, cierre_dia, deposito_dia, formato_planilla)
select v.nombre, v.cuit, v.domicilio, 25, 10, '{"cierre_a_confirmar": true, "datos_a_completar": true}'::jsonb
from (values
  ('Limpiasl SRL', NULL, NULL),
  ('Ocasa', NULL, NULL),
  ('Gestion Laboral', NULL, NULL),
  ('Bai Export', NULL, NULL),
  ('Don Mario S.A.', NULL, NULL)
) as v(nombre, cuit, domicilio)
on conflict (nombre) do nothing;

-- 3. Nombres con que aparecen las empresas en la planilla de afiliados (para el importador)
insert into empresa_alias (alias, alias_normalizado, empresa_id)
select v.alias, fn_normalizar_nombre(v.alias), e.id
from (values
  ('El Galpon LTDA', 'Cooperativa de trabajo El Galpon'),
  ('Conurbano Distribucion S.A.', 'Conurbano'),
  ('Expreso Chapelco', 'Expresso Chapelco'),
  ('Urban Express Argentina S.A.', 'Urbano Express Argentina'),
  ('Logistics Spare Parts S.A. (Etman)', 'Logistics Spare Parts'),
  ('Cutini Norberto Enrique', 'Cutini'),
  ('Expresso el vasquito', 'Expreso el Vasquito'),
  ('Transcont SRL', 'Transporte Vesprini/Transcont'),
  ('Transcont/Vesprini', 'Transporte Vesprini/Transcont'),
  ('Asociacion Mutual 1º Noviembre', 'Asociacion Mutual Unidad 1° de Noviembre')
) as v(alias, canonico)
join empresas e on e.nombre = v.canonico
on conflict (alias_normalizado) do nothing;

-- 4. Plantillas de los tres documentos, como propuesta pendiente de aprobación
insert into plantillas (tipo, codigo, version, cuerpo, estado, vigente_desde)
select 'autorizacion_descuento', v.codigo, 1, v.cuerpo, 'pendiente', now()
from (values
  ('autorizacion_compra', $t1${{mutual_localidad}} {{fecha_larga}}

AUTORIZACION DE COMPRA

Al portador de la presente, Señor {{afiliado_apellido_nombre}}, Documento N.º {{afiliado_dni_puntos}}

Afiliado N.º {{afiliado_nro}} de la empresa {{empresa}}, se le autoriza a realizar la compra de {{producto}} por un monto total de {{precio_lista}} en el Local {{comercio_mayus}} {{sucursal_mayus}} de calle {{sucursal_direccion}}

______________________________                   ______________________________
Firma Solicitante                                 Firma Autorizada

ASOCIACION MUTUAL 1 º DE NOVIEMBRE
{{mutual_sitio_web}}$t1$),
  ('mutuo_asociado', $t2$MUTUO POR ORDENES DE COMPRA CON COMERCIOS ADHERIDOS

En la ciudad de {{mutual_localidad}}, a los {{fecha_dia}} del mes de {{fecha_mes_nombre}} de {{fecha_anio}} entre la {{mutual_razon_social_mayus}}, CUIT {{mutual_cuit}} con domicilio en calle {{mutual_domicilio_mayus}} de la ciudad antes mencionada, en adelante “LA MUTUAL” representada en este acto por el {{mutual_cargo}} el Sr {{mutual_representante}}, DNI {{mutual_representante_dni_puntos}} y el Sr {{afiliado_apellido_nombre}} DNI {{afiliado_dni_puntos}}, con domicilio en la calle {{afiliado_domicilio}} de la misma la ciudad citada anteriormente, en adelante el ASOCIADO, contienen en celebrar el presente contrato de MUTUO, que se regirá por las cláusulas que a continuación se detallan, ajustándose a lo establecido en las Resoluciones y reglamentos vigentes y/o las que sustituyan en el futuro emanadas del INAES y en el Reglamento del Servicio de Ordenes de Compra de la MUTUAL.

PRIMERA: MONTO – DESTINO. la MUTUAL da en préstamo en concepto de facilidad de pago al afiliado {{afiliado_apellido_nombre}}, DNI {{afiliado_dni_puntos}}, de acuerdo a su solicitud aprobada por la Comisión Directiva, la cantidad de Pesos {{monto_financiado_letras}} ({{monto_financiado}}) que el mismo recibe en este acto de plena conformidad sirviendo el presente de eficaz recibo y carta de adeudo en forma. EL préstamo será destinado a la adquisición en el COMERCIO “{{comercio_mayus}}”, CUIT {{comercio_cuit}} con domicilio en calle {{comercio_domicilios}} de la ciudad de {{mutual_localidad}}.

SEGUNDA: TASA DEL SERVICIO. de común acuerdo se convienen que este préstamo devengara un cargo por la espera en la devolución sobre los saldos de capital adeudado, que se calculara a una tasa de servicio del {{tasa_nominal_anual_pct}}% nominal anual, equivalente a una tasa {{tasas_texto}}.

TERCERA: PLAZO – FORMA DE PAGO. el ASOCIADO se obliga a devolver el préstamo en {{cuotas_n_letras}} ({{cuotas_n}}) cuotas mensuales y consecutivas de pesos {{cuota_estandar_letras}} ({{cuota_estandar}}) cada una ascendiendo la suma total de pesos {{total_a_pagar_letras}} ({{total_a_pagar}}), venciendo la primera de ellas a los 30 días contados a partir del momento de la entrega del bien.

CUARTA: el ASOCIADO autoriza irrevocablemente a la MUTUAL a compensar su acreencia con el descuento de las cuotas indicadas en la cláusula anterior efectuando sobre los haberes mensuales que perciba como dependiente de la firma {{empresa_razon_social}}, CUIT {{empresa_cuit}} con domicilio en calle {{empresa_domicilio}} de la ciudad de {{empresa_localidad}}, las sumas indicadas deberán ser retenidas del haber en conformidad con lo normado por el articulo 132 de la LCT, nunca pudiendo superar el veinte por ciento (20%) del haber neto, salvo aceptación voluntaria de la misma en los términos del articulo 133 de la LCT.

QUINTA: CANCELACION ANTICIPADA. El afiliado tendrá derecho de efectuar en cualquier momento del plazo del préstamo, la cancelación total, dando lugar a la aplicación de un descuento por los servicios no prestados. La misma deberá ser por transferencia bancaria a la cuenta informada por la MUTUAL.

SEXTA: RENUNCIA O DESPIDO. En el caso de desvinculación laboral (por cualquier motivo que fuere) con la firma {{empresa_razon_social_mayus}} la deuda total por capital e intereses devengados deberá ser cancelada con el resarcimiento producto de la desvinculación laboral. De no producirse la cancelación total del saldo adeudado, el asociado deberá cancelar el remanente en los términos de la cláusula QUINTA.  La deuda será considerada de plazo vencido y exigible su pago de inmediato, la falta de pago en tiempo y forma hará incurrir en mora automáticamente, de pleno derecho y deberá una pena a favor de la MUTUAL, consistente en una tasa de servicio punitorio equivalente a la tasa activa del Banco Nación.

SEPTIMA: OTRAS GANANTIAS. La MUTUAL se reserva el derecho, durante la vigencia del préstamo, a exigir el refuerzo de garantías a su satisfacción, a los efectos que se establezcan.

OCTAVO: a todos los fines del presente, las partes constituyen domicilio en los indicados ut supra, siendo validas todas las notificaciones judiciales o extrajudiciales que en ellos se practiquen, aunque las mismas fueran rehusadas de recibir o devueltas por la empresa encargada de distribuirlas en cualquiera de sus modalidades. Los suscriptos del presente, renuncian al fuero federal y/o cualquier otro de excepción que pueda corresponderle y prorrogan la jurisdicción de los Tribunales Ordinarios de la Ciudad de Bahía Blanca, provincia de Buenos Aires. Previa lectura y ratificación de las partes, se firma dos (2) ejemplares de un mismo tenor y a un solo efecto en la ciudad de {{mutual_localidad}}, {{fecha_dia}} días del mes de {{fecha_mes_nombre}} de {{fecha_anio}}.$t2$),
  ('debito_empresa', $t3${{mutual_localidad}} {{fecha_dia}} de {{fecha_mes_nombre}} de {{fecha_anio}}

Por la presente autorizo a mi empleado {{empresa_razon_social}}, CUIT {{empresa_cuit}} con domicilio en la Calle {{empresa_domicilio}} de la ciudad de {{empresa_localidad}}, provincia de Buenos Aires, a realizar el descuento de {{total_a_pagar}} en {{cuotas_n}} cuotas mensuales y consecutivas de {{cuota_estandar}} de la remuneración bruta mensuales.

……………………………                    …………………………
Apellido y Nombre                          Documento

……………………………..
Firma

La misma la debe depositar hasta el día {{empresa_dia_deposito}} de cada mes a favor de la {{mutual_razon_social}}, CUIT {{mutual_cuit}}, en la cuenta corriente nro.: {{mutual_cuenta}} CBU {{mutual_cbu}} del banco {{mutual_banco}} de la ciudad de {{mutual_localidad}}, Buenos Aires.

…………………………….
Firma Asociación Mutual 1ºNoviembre

ASOCIACION MUTUAL 1 º DE NOVIEMBRE$t3$)
) as v(codigo, cuerpo)
where not exists (select 1 from plantillas p where p.tipo = 'autorizacion_descuento' and p.codigo = v.codigo);

set app.seed = 'off';

-- Verificación
select (select count(*) from empresas) as empresas,
       (select count(*) from empresa_alias) as alias,
       (select count(*) from plantillas where codigo in ('autorizacion_compra','mutuo_asociado','debito_empresa')) as plantillas,
       (select cuit from mutual_datos where id = 1) as cuit_mutual;
```
