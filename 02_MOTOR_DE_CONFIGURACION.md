# Motor de configuración — Plataforma Mutual Unidad 1º de Noviembre

Versión 1 · 13 de octubre de 2026 · Complementa a `01_PLAN_FUNCIONAL_V1.md`.

Este documento define cómo se configura la plataforma desde el panel, qué se puede cambiar, quién lo cambia, y qué protecciones evitan que un cambio rompa operaciones reales. Es la base para el modelo de datos, el SQL de Supabase y los prompts de Antigravity.

---

## 1. Objetivo

Que la mutual pueda cambiar planes, tasas, topes, reglas de aprobación, calendarios y textos desde el panel, sin tocar código y sin riesgo para las operaciones ya aprobadas.

Dos metas que se contraponen y hay que sostener a la vez:

- **Flexibilidad:** las reglas de la mutual cambian (tasas, topes, promociones, empresas nuevas). Nada de eso debería requerir una nueva versión de la app.
- **Seguridad:** el sistema calcula dinero que se descuenta de recibos de sueldo reales. Un cambio mal hecho no puede alterar lo ya aprobado ni pasar sin control.

## 2. Principios de diseño

1. **Se configuran parámetros, no lógica.** Los algoritmos de cálculo son un conjunto cerrado y probado. Lo que se edita son sus parámetros. No hay fórmulas libres, scripts ni código pegado desde el panel.
2. **Todo tiene vigencia y versión.** Ninguna configuración se pisa: se crea una versión nueva con fecha de inicio. La anterior queda como historial.
3. **Una operación aprobada nunca cambia.** Al aceptar el afiliado, la operación guarda una copia congelada de todas las condiciones (plan, tramo, tasas, parámetros, versión de la plantilla legal). Cambiar la configuración después no la toca.
4. **Cambios críticos con doble control.** Quien propone un cambio no puede aprobarlo.
5. **Probar antes de publicar.** Todo cambio de planes, tasas o reglas se simula con ejemplos antes de activarse.
6. **Todo se calcula en el servidor.** El celular y el navegador solo muestran.
7. **Todo cambio queda auditado:** quién, cuándo, valor anterior, valor nuevo y motivo.
8. **Ningún parámetro queda vacío.** Todos tienen un valor por defecto sensato y un rango válido.

## 3. Mapa: qué es configurable y qué no

| Área | Configurable | Quién | Control |
|---|---|---|---|
| Parámetros globales | Sí | Super admin, tesorería | Doble control si es crítico |
| Planes de financiación, tramos y tasas | Sí | Super admin, tesorería | Doble control, simulación y vigencia programada |
| Opciones de pago por comercio y sucursal | Sí | Secretaría, administrador de plataforma | Directo con auditoría; topes y tasas con doble control |
| Promociones | Sí | Super admin, tesorería | Doble control |
| Reglas de elegibilidad y aprobación | Sí, sobre un catálogo cerrado | Super admin | Doble control |
| Modo de aprobación (manual, semiautomático, automático) | Sí | Super admin | Doble control |
| Empresas, fechas de cierre y feriados | Sí | Secretaría, tesorería | Directo con auditoría |
| Plantillas (autorización, planillas, mensajes) | Sí | Super admin | Doble control para el texto legal |
| Permisos por rol | Sí, sobre capacidades fijas | Super admin | Con auditoría (el doble control llega en v2) |
| Rubros, motivos de rechazo y anulación, textos | Sí | Administrador de plataforma, secretaría | Directo con auditoría |
| Funciones activables (credencial QR, WhatsApp oficial, etc.) | Sí | Super admin | Directo con auditoría |
| **Estados de la operación y sus transiciones** | **No** | — | Fijo en el sistema |
| **Algoritmos de cálculo** | **No** (solo sus parámetros) | — | Fijo y con pruebas |
| **Fórmulas o scripts libres** | **No** | — | Nunca |
| **Reglas contables (centavos enteros, inmutabilidad, auditoría)** | **No** | — | Fijo |

## 4. Parámetros globales (catálogo inicial)

Cada parámetro tiene tipo, rango válido, valor por defecto, vigencia y marca de «crítico» (requiere doble control).

| Clave | Descripción | Tipo | Defecto | Crítico |
|---|---|---|---|---|
| `afectacion.porcentaje_maximo` | Porcentaje máximo del sueldo neto comprometible por mes | % | 20 | Sí |
| `afectacion.base` | Base del cálculo | opción | neto del último recibo | Sí |
| `afectacion.restar_otros_descuentos` | Restar otros descuentos del recibo antes de calcular | sí/no | no | Sí |
| `recibo.vigencia_dias` | Días de validez de un recibo verificado | entero | 45 | No |
| `autorizacion.vigencia_dias` | Días de validez de una autorización aprobada | entero | 7 | No |
| `cuotas.maximo_global` | Máximo de cuotas de cualquier plan | entero | 12 | Sí |
| `primera_cuota.meses_desde_liquidacion` | Meses de demora de la primera cuota respecto de la liquidación vigente (0 = entra en la liquidación del mes de aprobación) | entero | 0 | Sí |
| `pago_comercio.plazo_horas_habiles` | Plazo de pago al comercio | entero | 48 | Sí |
| `redondeo.modo` | Redondeo de cuotas (`centavos` o `pesos`); la última cuota absorbe la diferencia | opción | centavos | Sí |
| `anticipo.habilitado` | Permitir anticipo en la compra | sí/no | no | No |
| `anticipo.minimo_porcentaje` | Anticipo mínimo si está habilitado | % | 0 | No |
| `cft.mostrar` | Mostrar costo financiero total al afiliado | sí/no | sí | No |
| `familiares.pueden_retirar` | Un familiar habilitado puede retirar | sí/no | sí, con habilitación del titular | No |
| `familiares.pueden_comprar` | Un familiar puede iniciar compras | sí/no | no | No |
| `excepciones.habilitadas` | Permitir excepciones a las reglas (nunca al tope de afectación) | sí/no | no | Sí |
| `excepciones.confirmaciones_requeridas` | Confirmaciones de comisión directiva | entero | 2 | Sí |
| `aprobacion.modo` | Modo de aprobación | opción | manual | Sí |
| `aprobacion.automatica_monto_maximo` | Monto máximo para aprobación automática o semiautomática | dinero | 0 (desactivado) | Sí |
| `qr.rotacion_segundos` | Cada cuánto cambia el QR de la credencial | entero | 120 | No |
| `dni.intentos_maximos` | Intentos de validación de DNI antes de bloqueo temporal (15 minutos) | entero | 5 | No |
| `retiro.validez_minutos` | Minutos de validez de la identidad validada en el retiro | entero | 60 | No |
| `notificaciones.whatsapp_oficial` | Usar la API oficial de WhatsApp | sí/no | no | No |
| `contado.ticket_obligatorio` | Exigir la foto del ticket en las compras de contado | sí/no | no | No |
| `modulo.credencial_qr` | Credencial con QR y escaneo | sí/no | sí | Sí |
| `modulo.registro_uso_credencial` | Guardar cada escaneo | sí/no | sí | Sí |
| `modulo.compras_contado` | Registro de compras de contado | sí/no | no | Sí |
| `modulo.financiacion` | Operaciones financiadas | sí/no | no | Sí |
| `modulo.ordenes_consumo` | Órdenes de compra por monto (reservado) | sí/no | no | Sí |
| `modulo.liquidaciones` | Liquidaciones por empresa | sí/no | no | Sí |
| `modulo.pagos_comercio` | Facturas, pagos y convenios con comercios | sí/no | no | Sí |
| `modulo.promociones` | Promociones | sí/no | no | Sí |

Notas:

- `excepciones.habilitadas` nunca permite superar `afectacion.porcentaje_maximo`. Esa regla se valida en el servidor aunque el parámetro de excepciones esté activo.
- Los valores críticos se muestran en el panel con un indicador y exigen doble control.

> **Interruptores de módulo (v1.1):** los ocho parámetros `modulo.*` apagan o encienden partes completas de la plataforma, y los aplica la base de datos. Detalle en `04_PERMISOS_Y_MODELO_DE_DATOS.md` (sección 7) y plan por etapas en `16_ANALISIS_Y_PLAN_COMERCIAL.md`.

## 5. Planes de financiación

### 5.1 Modelo

Un plan se compone de:

- **Cabecera:** código, nombre, descripción, método de cálculo, modo de redondeo, estado y vigencia.
- **Tramos:** rangos de cantidad de cuotas con su tasa y cargos. Ejemplo: 1 a 3 cuotas al 3% mensual.
- **Límites:** monto mínimo y máximo financiable, cuotas mínimas y máximas, anticipo permitido y mínimo.
- **Elegibilidad:** a quién y dónde aplica (empresas, antigüedad del afiliado, rubros, comercios).
- **Cargos opcionales:** gasto administrativo (fijo o porcentual) y seguro. [Validar con el asesor legal antes de usarlos.]

### 5.2 Métodos de cálculo (conjunto cerrado)

`P` es el precio de lista, `n` la cantidad de cuotas y `r` la tasa mensual (3% = 0,03).

| Método | Cuota | Total | Uso |
|---|---|---|---|
| `simple_sobre_lista` | total / n | P × (1 + r × n) | Interés simple sobre el precio de lista |
| `cuota_fija_francesa` | P × r / (1 − (1 + r)^−n) | cuota × n | Interés sobre saldo, cuota fija |
| `recargo_unico` | total / n | P × (1 + recargo) | Un recargo total sin importar las cuotas |
| `sin_interes` | P / n | P | Promociones |

La mutual indicó las tasas (3%, 5% y 7% mensual según el tramo) y que se aplican sobre el precio de lista, pero no se confirmó cuál es el método exacto. Por eso el sistema soporta los dos más probables (`simple_sobre_lista` y `cuota_fija_francesa`) y la mutual elige cuál activar al ver los números en la demo. El resto de los métodos queda disponible para promociones.

Reglas comunes a todos los métodos:

- Dinero en centavos enteros, sin decimales flotantes.
- La última cuota absorbe la diferencia de redondeo.
- Los cargos opcionales se suman antes de dividir en cuotas.
- Cada método tiene pruebas automáticas con valores esperados (sección 18).

### 5.3 Datos iniciales (seed) con las tasas informadas

Plan **«General»** con tres tramos:

| Tramo | Cuotas | Tasa mensual |
|---|---|---|
| 1 | 1 a 3 | 3% |
| 2 | 4 a 6 | 5% |
| 3 | 7 a 12 | 7% |

Se cargan dos versiones del mismo plan: una con `simple_sobre_lista` y otra con `cuota_fija_francesa`. Una queda activa y la otra en borrador para comparar en la demo.

### 5.4 Comparación numérica (ilustrativa, precio de lista 1.000.000)

| Cuotas | Tasa | Interés simple: cuota / total | Cuota fija francesa: cuota / total |
|---|---|---|---|
| 3 | 3% | 363.333 / 1.090.000 | ≈ 353.530 / ≈ 1.060.590 |
| 6 | 5% | 216.667 / 1.300.000 | ≈ 197.017 / ≈ 1.182.105 |
| 12 | 7% | 153.333 / 1.840.000 | ≈ 125.902 / ≈ 1.510.824 |

La diferencia entre métodos es grande. Por eso el método es una decisión de la mutual, y el simulador del panel muestra los dos lado a lado.

### 5.5 Costo financiero total (CFT)

- El sistema calcula el CFT como la tasa interna de retorno de los flujos mensuales (monto entregado contra cuotas).
- Se muestra al afiliado junto con precio de lista, interés, total, cuota y meses de descuento, si `cft.mostrar` está activo.
- El texto legal que acompaña lo define la plantilla correspondiente (sección 11) y debe validarlo el asesor legal.

### 5.6 Estados de un plan

`borrador` → `pendiente de aprobación` → `programado` (con fecha de inicio) → `activo` → `archivado`.

Un plan activo no se edita: se clona a una versión nueva.

## 6. Asignación a comercios y sucursales

Cada comercio ofrece un conjunto de **opciones de pago**:

1. **Contado:** con descuento informativo del comercio. La mutual no interviene ni registra montos.
2. **Planes de la mutual habilitados** para ese comercio.
3. **Promociones vigentes** que alcancen al comercio o a su rubro.

Parámetros por comercio y sucursal:

- Planes habilitados, y cuotas máximas por comercio.
- Tope por operación y tope de volumen mensual.
- Descuento por pronto pago (porcentaje que el comercio le hace a la mutual al cobrar en el plazo).
- Plazo de pago (por defecto el global).
- Rubro, estado (activo, suspendido), perfil público.
- Cantidad máxima de vendedores y sucursales.

**Herencia:** parámetro global → comercio → sucursal. Gana el valor más específico. El panel muestra siempre el «valor efectivo» y de dónde proviene.

**Carga masiva:** alta y modificación de comercios por planilla, con vista previa y validación antes de aplicar.

## 7. Promociones (motor disponible, sin uso por ahora)

> La mutual informó que tiene financiación propia con interés y que no puede publicitar cuotas sin interés. Por eso no se cargan promociones de ejemplo ni se muestran en las pantallas. El motor queda disponible por si la mutual lo pide más adelante, y se apaga con el interruptor de módulo previsto en `16_ANALISIS_Y_PLAN_COMERCIAL.md`.

Una promoción es un plan temporal con cupo.

- Campos: nombre, plan base o método, tasa o cuotas especiales, vigencia, cupo (cantidad de operaciones o monto total), comercios o rubros alcanzados.
- **Quién financia:** la mutual (renuncia al interés) o el comercio (mayor descuento por pronto pago en la factura). Se configura por promoción.
- El cupo se consume automáticamente y la promoción deja de ofrecerse al agotarse.
- Ejemplo: «sin interés hasta 3 cuotas en electrodomésticos durante noviembre, financiado por el comercio».

## 8. Reglas de elegibilidad y aprobación

### 8.1 Catálogo cerrado de controles

Cada control tiene parámetros y una **severidad**: `bloquea`, `requiere revisión` o `advierte`. Se puede activar, desactivar y ordenar.

| Código | Qué verifica | Severidad por defecto |
|---|---|---|
| `afiliado_activo` | El afiliado está activo y al día | Bloquea |
| `recibo_vigente` | El recibo verificado está dentro de su vigencia | Bloquea |
| `capacidad_mensual` | Para cada mes del plan, compromiso previo + cuota nueva ≤ afectación máxima × sueldo neto | Bloquea |
| `empresa_habilitada` | La empresa del afiliado tiene convenio de descuento | Bloquea |
| `comercio_activo_con_cupo` | El comercio está activo y no superó su tope mensual | Bloquea |
| `plan_habilitado_comercio` | El plan elegido está habilitado para ese comercio | Bloquea |
| `cuotas_dentro_de_limites` | Cantidad de cuotas y monto dentro de los límites del plan | Bloquea |
| `monto_maximo_operacion` | No supera el tope por operación | Requiere revisión |
| `antiguedad_minima` | Antigüedad mínima como afiliado (meses) | Desactivado |
| `operaciones_activas_maximas` | Máximo de operaciones vigentes simultáneas | Desactivado |
| `sin_diferencias_pendientes` | No tiene diferencias de liquidación sin resolver | Advierte |

El resultado de la pre-evaluación es una lista con el resultado de cada control y un **veredicto sugerido** (aprobable, requiere revisión, rechazo sugerido).

### 8.2 Modos de aprobación

| Modo | Qué hace | Por defecto |
|---|---|---|
| `manual` | La secretaria revisa y confirma cada operación | Sí |
| `semiautomatico` | Si todos los controles pasan y el monto es menor al umbral, queda «aprobable en un clic» | No |
| `automatico` | Aprueba solo bajo las mismas condiciones, con muestreo de revisión posterior | No |

Cambiar de modo es un cambio crítico con doble control. Se recomienda operar en `manual` durante el piloto y en el período en paralelo con el Excel.

### 8.3 Excepciones

- Desactivadas por defecto.
- Si se activan: motivo obligatorio, confirmación de dos integrantes de la comisión directiva y registro inmutable.
- Nunca pueden superar el tope de afectación.

## 9. Personalización al comprar: tres niveles

El afiliado y el comercio pueden ajustar las condiciones de una compra, siempre dentro de los límites que la mutual configuró.

| Nivel | Quién | Qué puede cambiar | Límites | Aprobación |
|---|---|---|---|---|
| 1. Predefinido | Vendedor y afiliado | Elegir entre los planes y promociones habilitados | Los que el comercio tiene habilitados | La habitual |
| 2. A medida | Vendedor y afiliado | Cantidad de cuotas y anticipo (si está habilitado) | Rangos del plan; mismas tasas | La habitual |
| 3. Ajuste de la secretaría o super admin | Secretaría, super admin | Cuotas, anticipo, plan alternativo (contraoferta) | Rangos del plan y tope de afectación | Queda registrado con motivo; el afiliado debe aceptar el cambio |

Reglas:

- El cálculo siempre lo hace el servidor con la misma tabla de tasas. Cualquier combinación de cuotas y anticipo que el usuario arme se recalcula y se valida.
- Una **tasa especial** (fuera de la tabla) solo la puede definir un super admin, con motivo y doble confirmación. Está desactivada por defecto.
- Todo cambio al plan de una operación genera una nueva versión de la cotización, nunca una edición.

### 9.1 Contraoferta automática

Cuando la pre-evaluación falla por capacidad, el sistema calcula alternativas y las muestra al afiliado y a la secretaría:

1. **Más cuotas**, hasta el máximo del plan.
2. **Anticipo mínimo necesario** para que la cuota entre en la capacidad de todos los meses.
3. **Monto máximo financiable** con el plan elegido.

Esto evita rechazos secos y le da a la secretaría una alternativa lista para ofrecer.

## 10. Empresas, calendario y días hábiles

- **Empresa:** nombre, fecha de cierre de recibos (día del mes), día esperado de depósito, contacto, formato de planilla de liquidación, estado y si tiene convenio de descuento.
- **Feriados y días no hábiles:** se cargan manualmente o por importación.
- **Días hábiles:** una función calcula el plazo de pago al comercio (48 horas hábiles) descontando fines de semana y feriados.
- **Regla de corte:** una operación aprobada antes del cierre de la empresa entra en la liquidación de ese mes. Después del cierre, en la siguiente.

## 11. Plantillas versionadas

| Plantilla | Contenido | Control de cambios |
|---|---|---|
| Autorización de descuento | Texto legal con variables (afiliado, DNI, empresa, cuotas, montos, fechas) | Doble control |
| Planilla de liquidación | Columnas y orden por empresa | Directo con auditoría |
| Mensajes (app y WhatsApp) | Textos de notificaciones | Directo con auditoría |

- Las variables disponibles son una lista cerrada.
- Cada operación guarda la versión y un hash de la plantilla con la que se aceptó.
- La vista previa usa datos de ejemplo antes de publicar.

## 12. Permisos y quién configura qué

- Los permisos son **capacidades** (por ejemplo `config.planes.editar`, `config.planes.publicar`, `config.cambios.aprobar`, `operacion.contraoferta`, `operacion.tasa_especial`, `datos.sueldo.ver`).
- En v1 los **roles son fijos** (super admin, secretaría, tesorería, administrador de plataforma, administrador de comercio, vendedor, afiliado, contador). El super admin puede ajustar qué capacidades tiene cada rol.
- La edición de roles personalizados desde la interfaz queda para v2. La base de datos ya queda preparada con roles y capacidades separados.

Matriz inicial recomendada:

| Capacidad | Super admin | Tesorería | Secretaría | Admin. de plataforma |
|---|---|---|---|---|
| Parámetros críticos, planes y tasas (proponer) | Sí | Sí | No | No |
| Aprobar cambios críticos | Sí (distinto de quien propone) | Sí (distinto de quien propone) | No | No |
| Comercios, sucursales y perfiles | Sí | No | Sí | Sí |
| Rubros, textos y contenido público | Sí | No | Sí | Sí |
| Empresas, cierres y feriados | Sí | Sí | Sí | No |
| Contraoferta de una operación | Sí | No | Sí | No |
| Ver sueldos y recibos | Sí | Sí | Sí | No |
| Plantillas legales | Sí (doble control) | No | No | No |

Quién ocupa cada rol lo decide la mutual. Recomendación: que haya al menos dos personas con capacidad de aprobar cambios críticos, para que el doble control sea posible.

## 13. Control de cambios

Para cambios críticos:

1. **Borrador:** se edita una copia, nunca la versión activa.
2. **Simulación y vista de impacto:** el sistema muestra los números con ejemplos y qué comercios y planes alcanza.
3. **Solicitud de aprobación:** se envía con un motivo.
4. **Aprobación:** la realiza otro usuario con la capacidad `config.cambios.aprobar`. No se puede aprobar el propio cambio.
5. **Programación:** se define la fecha y hora de inicio de vigencia.
6. **Activación:** al llegar la fecha, el sistema activa la nueva versión y archiva la anterior.

Reglas:

- Las operaciones ya aceptadas por el afiliado no cambian. Las condiciones quedan congeladas al momento de la aceptación.
- Una solicitud enviada pero no aprobada conserva las condiciones con las que se envió hasta que vence.
- **Rollback:** se crea una nueva versión que restaura la anterior. No se borra historial.
- Los cambios no críticos se publican directo y quedan auditados.

## 14. Lo que no se configura, y por qué

- **Estados y transiciones de la operación:** el circuito del dinero tiene que ser predecible y auditable. Solo se pueden cambiar los nombres visibles.
- **Algoritmos de cálculo:** se agregan en el código, con pruebas, no desde el panel.
- **Fórmulas libres o código en el panel:** abre agujeros de seguridad y vuelve imposible auditar un cálculo.
- **Inmutabilidad de movimientos, centavos enteros y auditoría:** son garantías, no preferencias.
- **El tope de afectación como límite absoluto:** el valor se puede ajustar, pero ninguna excepción, rol ni modo de aprobación puede superarlo.

## 15. Modelo de datos conceptual del motor

Entidades y campos clave (sin SQL; el detalle viene en el siguiente entregable):

| Entidad | Campos clave |
|---|---|
| `config_parametro` | clave, tipo, valor, versión, vigente_desde, vigente_hasta, estado, creado_por, aprobado_por |
| `plan_financiacion` | código, nombre, método, redondeo, monto_min, monto_max, cuotas_min, cuotas_max, anticipo_permitido, anticipo_min_pct, estado, versión, vigente_desde, vigente_hasta |
| `plan_tramo` | plan, cuotas_desde, cuotas_hasta, tasa_mensual, cargo_fijo, cargo_porcentual |
| `plan_elegibilidad` | plan, criterio, valor |
| `comercio_plan` | comercio o sucursal, plan, habilitado, cuotas_max, tope_operacion, tope_mensual |
| `comercio_condicion` | comercio o sucursal, descuento_pronto_pago_pct, plazo_pago_horas_habiles, estado |
| `promocion` | nombre, plan o método, parámetros, vigencia, cupo_total, cupo_usado, financia (mutual o comercio), alcance |
| `regla_control` | código, parámetros, severidad, orden, activa, vigencia |
| `empresa` | nombre, cierre_dia, deposito_dia, formato_planilla, convenio_descuento, estado |
| `feriado` | fecha, descripción |
| `plantilla` | tipo, versión, cuerpo, variables, hash, estado, vigencia |
| `rol`, `capacidad`, `rol_capacidad` | roles, capacidades y su asignación |
| (cambios de configuración) | No hay una tabla aparte: cada versión pendiente de parámetros, planes, plantillas y promociones es el registro del cambio (propuesto_por, aprobado_por, motivo, vigencia). La vista `v_cambios_pendientes` los junta |
| `operacion_condiciones` | operación, versión, origen (afiliado, secretaría o super admin), copia congelada de plan, método, tasa, cuotas, montos, parámetros aplicados y CFT. La versión y el hash de la plantilla legal quedan en `autorizaciones_descuento` |
| `auditoria` | actor, acción, entidad, antes, después, fecha, origen |

Criterios técnicos para el SQL:

- Dinero en centavos enteros (`bigint`). Tasas como `numeric` con precisión explícita o en puntos básicos enteros.
- Versionado por `version` + `vigente_desde` + `vigente_hasta` + `estado`, con restricciones que impidan vigencias solapadas para la misma clave.
- Los datos flexibles en `jsonb` solo con esquema validado (restricciones o funciones de validación). Nada de `jsonb` libre en dinero.
- `operacion_condiciones` es de solo inserción.
- RLS en todas las tablas de configuración. La lectura de configuración crítica solo para roles con capacidad.

## 16. Datos de demostración

Para mostrar el sistema a la mutual con ejemplos registrados. Todos los datos son **ficticios** y deben marcarse como tales en la interfaz de demo.

**Empresas:** Transportes Demo S.A. (cierre día 20) y Limpieza Demo S.R.L. (cierre día 25).

**Comercios ficticios:** cinco, de rubros distintos (hogar, tecnología, construcción, indumentaria, ópticas), con planes, topes y descuentos por pronto pago diferentes.

**Afiliados ficticios y escenarios** (interés simple sobre el precio de lista, afectación 20%):

| # | Escenario | Datos | Resultado esperado |
|---|---|---|---|
| 1 | Aprobación directa | Neto 800.000 (capacidad 160.000); compra de 600.000 en 6 cuotas al 5%: total 780.000, cuota 130.000 | Cumple todos los controles; aprobable |
| 2 | Rechazo por capacidad con contraoferta | Neto 900.000 (capacidad 180.000); compra de 1.500.000 en 12 cuotas al 7%: total 2.760.000, cuota 230.000 | No cumple. Contraoferta: anticipo de ≈ 326.087 (financia ≈ 1.173.913, cuota 180.000) |
| 3 | Compromiso previo mes a mes | Neto 700.000 (capacidad 140.000); compra previa de 250.000 en 3 cuotas (cuota ≈ 90.833); compra nueva de 400.000 en 6 cuotas al 5%: cuota 86.667 | Falla en los meses 1 a 3 (≈ 177.500 > 140.000); cumpliría desde el mes 4. Contraoferta por anticipo |
| 4 | Recibo sin verificar | Afiliados 5 y 6 con el recibo pendiente | No hay capacidad: se pide la verificación del recibo antes de evaluar |
| 5 | Autorización vencida | Aprobada y no retirada a los 7 días | Vencida; hay que solicitar de nuevo |
| 6 | Factura con importe distinto | Factura del comercio por un importe distinto del financiado | Diferencia marcada; pago retenido hasta que tesorería la resuelva; nunca se paga más de lo financiado |
| 7 | Liquidación con diferencia | La empresa deposita menos de lo esperado | Diferencia por afiliado; se arrastra a la planilla del mes siguiente con motivo |
| 8 | Promoción (solo prueba interna; **no mostrar a la mutual**) | Sin interés hasta 3 cuotas en un rubro, financiada por el comercio | La mutual informó que no puede publicitar cuotas sin interés. El motor de promociones existe y está probado, pero no se usa ni se muestra hasta que la mutual lo pida |

La demo debe permitir cambiar el método de cálculo (simple o francés) y la afectación máxima, para que la mutual vea el efecto en vivo.

## 17. Alcance de la configuración: v1 y v2

**v1**

- Parámetros globales con vigencia y versión.
- Planes, tramos, métodos de cálculo (simple, francés, recargo único, sin interés), límites y elegibilidad.
- Asignación por comercio y sucursal con herencia.
- Promociones con cupo.
- Catálogo de controles de elegibilidad, modos `manual` y `semiautomatico`.
- Contraoferta automática, anticipo opcional y personalización a medida dentro de rangos.
- Empresas, cierres y feriados; función de días hábiles.
- Plantillas versionadas.
- Capacidades y roles fijos con ajuste por super admin.
- Funciones activables.
- Control de cambios con doble control, simulador y vista de impacto.
- Auditoría completa.

**v2**

- Roles personalizados desde la interfaz.
- Modo `automatico` completo con muestreo.
- Editor visual de marca y campos personalizados.
- Reglas por segmentos de afiliados.
- Reportes configurables.
- Portal de empresas.

Advertencia de costo: cada opción configurable agrega combinaciones que hay que probar. Por eso v1 configura parámetros sobre un catálogo cerrado y deja lo abierto para v2.

## 18. Pruebas obligatorias del motor

1. Cada método de cálculo con valores esperados (precio, cuotas, tasa, cuota y total), incluidos casos de borde (1 cuota, máximo de cuotas, montos mínimos).
2. Redondeo: la suma de cuotas es igual al total, y la última cuota absorbe la diferencia.
3. Capacidad mes a mes con compromisos previos que terminan en fechas distintas.
4. Vigencias: no se pueden solapar versiones; la correcta se elige por fecha.
5. Snapshot: cambiar la configuración después de la aceptación no altera la operación.
6. Control de cambios: nadie aprueba su propio cambio; el rollback crea versión nueva.
7. Herencia global → comercio → sucursal.
8. Días hábiles con feriados y fines de semana.
9. Contraoferta: las alternativas calculadas cumplen la capacidad en todos los meses.
10. Promociones: el cupo se consume y se agota.
11. Permisos y RLS: cada rol ve y edita solo lo que le corresponde. El vendedor nunca accede a sueldos, capacidad ni deudas.
12. Auditoría: cada cambio de configuración y cada operación deja registro completo.
13. El tope de afectación no se puede superar con excepciones, roles ni modos de aprobación.
