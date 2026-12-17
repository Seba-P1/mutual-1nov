# 35 · Etapa 3 — Empresas, cuota social, roles y documentos: arranque y especificación

Versión 2 · diciembre de 2026 · Sale de la reunión con Claudio (documento 30) y de los **archivos que entregó la mutual (documento 39)**. **La base de datos de esta etapa ya está construida y probada** (SQL 13, documento 33, y SQL 15, documento 38, con 95 verificaciones propias). Falta construir las pantallas y las funciones del servidor, y completar lo que depende de los archivos de la mutual.

**Alcance comercial:** esta etapa es lo que está **fuera de lo acordado** en las etapas 1 y 2 (portal de empresas, cuota social, roles y paneles nuevos, tres documentos por operación). Conviene cerrarla por escrito con la mutual antes de empezarla (documento 27, sección 6.5).

---

## 1. Qué incluye

| # | Módulo | Base de datos | Pantallas | Depende de |
|---|---|---|---|---|
| 1 | **Padrón ampliado** | ✔ CUIL, domicilio, localidad, ficha escaneada; razón social y domicilio de empresas | Importador y ficha del afiliado | El Excel del padrón |
| 2 | **Datos de la mutual** | ✔ | Pantalla de edición | Los datos de la mutual |
| 3 | **Roles nuevos** | ✔ comisión, responsable de comercios, empresa | Paneles y rutas | Decisiones Q-16, Q-17, Q-20 |
| 4 | **Cuota social** | ✔ cargo mensual, reparto INAES y mutual, planilla, conciliación, reporte | Panel y planilla | Confirmación del contador |
| 5 | **Portal de empresas** | ✔ lectura segura por empresa | Zona `/empresa` | Decisiones Q-18, Q-19 |
| 6 | **Tres documentos por operación** | ✔ mecanismo, variables y **los tres textos de la mutual cargados como propuesta** (SQL 15) | Editor de plantillas, PDF e impresión | Revisión del asesor y aprobación |
| 7 | **Control de facturas por comercio** | ✔ | Reporte para el responsable de comercios | Ninguna |

## 2. Lo que está resuelto y lo que no

| Tema | Estado |
|---|---|
| Valor de la cuota social | $6.000, igual para todos, modificable con doble control |
| Desde cuándo se cobra | **Desde el alta**, aunque el afiliado esté en período de espera |
| Reparto | $3.000 «a la mutual» y $3.000 de los que el 1% ($30) va al INAES; el resto a la mutual. **Que el contador lo confirme** |
| ¿Cuenta dentro del 20%? | Por defecto **no** (parámetro `afectacion.incluye_cuota_social`) |
| Quién paga | Afiliados **activos** con empresa; no los suspendidos ni los dados de baja |
| Primer mes | Completo (sin prorrateo). Si la mutual quiere prorratear, hay que pedirlo |
| Contenido de los tres documentos | **Recibido y cargado** como propuesta pendiente de aprobación. Hay erratas y contradicciones para el asesor (documento 39) |
| Formato exacto de la planilla de la empresa | Se toma el de su planilla actual (N.º, apellido y nombre, DNI, CUIL, cuota, prestaciones y total) más las órdenes de compra. **Falta confirmar con un Excel real que se envía a una empresa** |

## 3. Cuota social

### 3.1 Cómo funciona

- Cada afiliado activo con empresa tiene un cargo por mes. Se guarda como una cuota de una **operación interna de cuota social** (una por afiliado), de modo que entra sin cambios en la planilla, la conciliación y el arrastre de diferencias.
- **No hay que generarla a mano:** al generar la planilla de una empresa y un mes, el sistema crea (o actualiza, si la planilla sigue en borrador) la cuota social de ese mes. También se puede generar desde el panel para revisar antes (`rpc_generar_cuotas_sociales`).
- **Si cambia el valor** antes de enviar la planilla, regenerarla toma el valor vigente. Una planilla enviada no se modifica.
- Cada cuota guarda su reparto (`cuota_social_reparto`): cuánto es para el INAES y cuánto para la mutual **con los valores de ese mes**.

### 3.2 Parámetros (con doble control)

| Parámetro | Valor | Qué es |
|---|---|---|
| `cuota_social.activa` | falso | Interruptor general. **Apagada hasta el día de la activación** |
| `cuota_social.valor_centavos` | 600000 | $6.000 |
| `cuota_social.inaes_base_centavos` | 300000 | La parte sobre la que se calcula el aporte |
| `cuota_social.inaes_bps` | 100 | 100 puntos básicos = 1% |
| `cuota_social.desde_mes` | vacío | Primer mes de liquidación para el que se genera (formato `AAAA-MM-01`) |
| `afectacion.incluye_cuota_social` | falso | Si cuenta dentro del tope del 20% |

### 3.3 Cómo se activa (en este orden)

1. Confirmar con el contador el reparto y con la comisión el valor.
2. Cargar `cuota_social.desde_mes` con el **primer mes que va a liquidar el sistema** (no los anteriores: esos siguen en el Excel).
3. Poner `cuota_social.activa` en verdadero.
4. Generar la planilla de una empresa piloto y **compararla con el Excel** (documento 26, sección 5).

### 3.4 Planilla de la empresa

| Columna | Contenido |
|---|---|
| N.º de afiliado, apellido y nombre, DNI, CUIL | Identificación |
| Cuota social | Importe del mes |
| Cuota social: «cuota» y «prestaciones» | Las dos partes de la cuota social (igual que su planilla actual) |
| Órdenes de compra | Cuotas de las compras financiadas del mes |
| Arrastre | Diferencias de meses anteriores |
| Total a descontar | Suma |

El detalle de cada línea indica «Cuota social» u «Orden de compra», el número de cuota y el total de cuotas (por ejemplo «3 de 6»). **Nunca** lleva productos ni comercios.

### 3.5 Reporte de distribución

Por mes: cantidad de cuotas, importe devengado y cobrado, y la parte de la mutual y la del INAES de cada uno. Lo ve la comisión, tesorería, el contador, la secretaría y el super administrador.

## 4. Portal de empresas

### 4.1 Quién entra y cómo

- **Una persona por cuenta**, vinculada a **una empresa**. Una empresa puede tener varias personas.
- El alta es **por invitación**: la mutual crea la cuenta con los datos del padrón y entrega un acceso temporal al contacto oficial. **No hay registro abierto por CUIT** (documento 30, H-03).
- Ingresan con el **DNI de la persona** y su contraseña; la primera vez deben cambiarla. Segundo factor recomendado.
- Zona nueva: `/empresa`.

### 4.2 Qué ve

| Pantalla | Contenido |
|---|---|
| Mis planillas | Las liquidaciones **ya enviadas** de su empresa: mes, estado y total. **Nunca los borradores** |
| Detalle de una planilla | Una línea por afiliado con la cuota social (en sus dos partes), las órdenes de compra, el arrastre y el total, y el detalle por cuota |
| Convenios | El convenio firmado que respalda cada descuento (descarga con un enlace temporal) |
| Descargas | Excel y PDF de la planilla |

**No ve:** productos, comercios, sueldos, recibos ni datos de otras empresas.

### 4.3 Qué puede hacer (versión actual)

Solo **consultar y descargar**. Informar el depósito o confirmar los descuentos desde el portal queda para una versión posterior.

## 5. Roles y paneles

| Rol | Ve y hace | No ve |
|---|---|---|
| **Comisión** (2 personas) | Tablero y reportes de gestión; padrón y comercios en lectura; planillas y pagos en lectura; **aprueba cambios críticos**; ve el reporte de cuota social y de facturas | Sueldos, recibos, solicitudes de afiliación |
| **Responsable de comercios** | Comercios (alta, edición, planes y topes), solicitudes de comercios, contenido público, **control de facturas** | Padrón, sueldos, recibos |
| **Empresa** | Lo descrito en 4.2 | Todo lo demás |
| Secretaría, Tesorería, Contador, Administrador de plataforma, Super administrador | Como en el documento 04, más las capacidades nuevas (cuota social, facturación, documentos) | |

**Doble control:** quien propone un cambio crítico no lo aprueba. Con la comisión como aprobadora, tesorería o el super administrador proponen y la comisión aprueba. Para que sea real, **la comisión no debe tener también el permiso de proponer**.

### Cómo se arman los paneles

Todos son **el mismo panel con distintas capacidades**: cada persona ve solo las pantallas que su rol permite (el menú se arma con sus capacidades). No hay tres aplicaciones separadas. «Panel completo» = super administrador.

## 6. Los tres documentos por operación

| Documento | Código de la plantilla |
|---|---|
| Autorización de compra (la orden que lleva el afiliado al comercio) | `autorizacion_compra` |
| Mutuo con el asociado (con la autorización de descuento y las tasas) | `mutuo_asociado` |
| Autorización del afiliado a su empleador para el descuento (planilla de débito) | `debito_empresa` |

**Cómo funciona**
1. La mutual carga el texto de cada documento en el panel de plantillas (se propone y lo aprueba otra persona).
2. La secretaría, con la operación aprobada, usa «Generar convenios»: el sistema arma los tres textos con los datos de la operación.
3. Se descarga un PDF para imprimir, el afiliado lo firma en la mutual y la secretaría sube **el escaneo**, que queda como respaldo de la autorización.
4. El comercio ve **solo la orden de compra**. El afiliado ve los tres. La empresa accede al convenio firmado desde el portal.

**Variables permitidas** (lista cerrada): número de operación, fecha, datos del afiliado (nombre, DNI, CUIL, domicilio, localidad), de la empresa (nombre, razón social, CUIT, domicilio), del comercio y la sucursal, descripción, precio de lista, anticipo, monto financiado, cuotas, cuota, total a pagar, tasa mensual, costo financiero, mes de la primera y la última cuota, vencimiento y los datos de la mutual (razón social, CUIT, domicilio, localidad, matrícula, representante y cargo).

**Si falta una plantilla**, la función informa cuáles faltan en lugar de fallar. **Los tres textos reales ya están cargados (SQL 15) como propuesta pendiente de aprobación.** Hay que revisarlos con el asesor (erratas y contradicciones en el documento 39) y aprobarlos desde el panel con otra persona. Los importes salen **en letras y en números**, las tasas se toman del plan configurado y el comercio aparece con todas sus sucursales.

**El convenio entre la mutual y cada empresa** (el marco general) no es un documento por operación y no se genera: si la mutual lo necesita, se carga como archivo en la ficha de la empresa.

## 7. Padrón ampliado

| Dato | Dónde |
|---|---|
| CUIL (11 dígitos), domicilio, localidad | Ficha del afiliado |
| Escaneo de la ficha de afiliación firmada | Archivo privado (bucket `fichas-afiliacion`), solo para quien edita el padrón |
| Razón social, domicilio y localidad de la empresa | Ficha de la empresa |
| Datos de la mutual | Pantalla única (razón social, CUIT, domicilio, matrícula del INAES, representante y cargo) |

**Importador:** ver el prompt G2 del documento 31 (fecha de alta obligatoria) y el E3-C del documento 36. La estructura de su planilla actual, los datos que faltan y el reconocimiento de las empresas por nombre y alias están en el documento 39 (secciones 4 y 5).

## 8. Control de facturas por comercio

**Para qué:** cruzar, por comercio y período, **lo entregado contra las facturas individuales**, y compararlo con la factura global que el comercio presente.

| Reporte | Contenido |
|---|---|
| Resumen por comercio | Operaciones entregadas, total financiado, facturas cargadas, total facturado, conformes, con diferencia, sin factura y diferencia |
| Detalle | Cada operación con fecha y hora, sucursal y dirección, afiliado, financiado y los datos de su factura |

Lo ven el responsable de comercios, la comisión, la secretaría, tesorería, el contador y el super administrador. **No** el administrador de plataforma ni los comercios.

## 9. Seguridad y privacidad

- Una empresa **solo** accede a lo suyo; la base lo exige además de la aplicación (cada función verifica la pertenencia).
- El portal entrega **datos mínimos**: lo necesario para descontar. Los productos y los comercios no salen de la mutual.
- Los escaneos firmados se entregan con enlaces temporales de 60 segundos.
- Cuentas por invitación, una por persona, con cambio de contraseña obligatorio y segundo factor para el personal y los administradores de empresa.
- Límite de intentos persistente y captcha (documento 31, G6).
- Aviso de privacidad ampliado: planilla a la empresa con DNI y CUIL, datos de domicilio, escaneo de la ficha.

## 10. Activación

| Paso | Qué | Cuándo |
|---|---|---|
| 1 | Aplicar el SQL 13 en el proyecto de prueba y correr el SQL 14 (95 verificaciones) | Ahora |
| 2 | Construir las pantallas (documento 36) | Con las decisiones de la sección 11 |
| 3 | Cargar la mutual: datos, empresas, padrón | Con los archivos |
| 4 | Plantillas de los tres documentos | Con los PDF |
| 5 | Invitar a las empresas piloto (1 o 2) | Después de la prueba |
| 6 | Activar la cuota social con `desde_mes` | Cuando se compare la planilla con el Excel |
| 7 | Extender a todas las empresas | Tras dos ciclos sin diferencias |

## 11. Lo que falta resolver

| # | Tema | Quién | Documento 30 |
|---|---|---|---|
| 1 | Revisión de los tres textos y de las contradicciones del contrato | Asesor | Documento 39, secciones 2 y 3 |
| 2 | Un Excel real que se envía a una empresa; día de cierre de cada empresa | La mutual | Documento 39 |
| 3 | La cuota social, ¿cuenta en el 20%? ¿primer mes completo? | Comisión | Q-04 |
| 4 | Reparto de la cuota social | Contador | Q-07 |
| 5 | Qué ven las empresas; cuántas personas por empresa; contactos para la invitación | Claudio | Q-18, Q-19 |
| 6 | Quién hace las liquidaciones; si la comisión aprueba operaciones | Claudio | Q-16, Q-17 |
| 7 | Aviso de privacidad y convenio con cada empresa | Asesor | — |

## 12. Lista de salida de la Etapa 3

- [ ] SQL 13 aplicado y SQL 14 pasando en el proyecto de prueba.
- [ ] Reparto de la cuota social confirmado por el contador.
- [ ] Planilla de una empresa piloto comparada con el Excel, sin diferencias.
- [ ] Portal probado con una empresa y con una segunda (aislamiento).
- [ ] Textos de los tres documentos aprobados por el asesor.
- [ ] Datos de la mutual cargados.
- [ ] Aviso de privacidad ampliado publicado.
- [ ] Invitaciones entregadas y primer ingreso probado.
- [ ] Segundo factor activo para el personal y los administradores de empresa.
- [ ] Contrato de la etapa firmado.
