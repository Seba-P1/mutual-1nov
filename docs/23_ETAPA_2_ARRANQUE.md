# 23 · Etapa 2 — Arranque: financiación, contado y liquidaciones

Versión 2 · diciembre de 2026 · Es la guía de entrada de la Etapa 2. **Actualizada con lo que informó Claudio (documento 30)**: tramos de interés, firma en papel en la mutual, factura obligatoria por operación, período de gracia y sin compras en efectivo dentro del sistema. Se apoya en `01`, `02`, `03`, `04`, `16` y `18`, y se completa con `24` (especificación funcional), `25` (prompts), `26` (pruebas y aceptación) y `27` (operación y legales).

---

## 1. Qué es la Etapa 2

La Etapa 1 identifica (credencial, comercios, registro). La Etapa 2 **mueve dinero**: financia compras en los comercios adheridos, calcula las cuotas, controla el tope del 20% del sueldo neto, aprueba, hace firmar la autorización de descuento, entrega y arma cada mes la planilla que va a las empresas para descontar de los recibos.

**La base de datos ya está lista y probada** (SQL 01 a 07 y SQL 10, con 291 verificaciones en total). Falta construir las pantallas, las funciones de borde y el tramo operativo: datos iniciales, activación gradual y capacitación.

## 2. Qué incluye

| # | Módulo | Interruptor | Qué hace | Estado de la base |
|---|---|---|---|---|
| 1 | Recibos de sueldo y capacidad | `modulo.financiacion` | El afiliado sube su recibo, la secretaría verifica el sueldo neto y el sistema calcula su capacidad mensual | Listo |
| 2 | Cotización (comercio) y presupuesto en papel (secretaría) | `modulo.financiacion` | Dos entradas al mismo circuito | Listo |
| 3 | Simulación, solicitud y elección de plan | `modulo.financiacion` | Cuota, total, costo financiero y encaje en la capacidad, siempre calculado en el servidor | Listo |
| 4 | Aprobación, contraoferta y rechazo | `modulo.financiacion` | Pre-evaluación automática y confirmación de la secretaría | Listo |
| 5 | Firma de la autorización | `modulo.financiacion` | Código por WhatsApp (o papel firmado) y PDF | Listo; faltan las funciones de borde |
| 6 | Retiro y entrega | `modulo.financiacion` | Identidad validada con DNI, QR de orden, factura opcional | Listo; falta el QR de orden |
| 7 | Órdenes de compra por monto | `modulo.ordenes_consumo` | Consumo general en 2 o 3 comercios, con recálculo si se gasta menos | **Nuevo en SQL 10** |
| 8 | ~~Compras de contado~~ | — | **Fuera de alcance:** la mutual no interviene en las compras en efectivo. El descuento del comercio se muestra en el sitio solo como información | No se usa (queda apagado) |
| 9 | Liquidaciones por empresa | `modulo.liquidaciones` | Planilla mensual, depósito y conciliación; arrastre de diferencias | Listo |
| 10 | Compromisos vigentes anteriores | (sin interruptor) | Importa lo que los afiliados ya debían antes de la plataforma, para que el 20% se calcule bien | **Nuevo en SQL 10** |
| 11 | Configuración | — | Parámetros, planes con simulador, reglas, plantillas, calendario, módulos, roles | Listo |
| 12 | Notificaciones | `notificaciones.whatsapp_oficial` | Avisos dentro de la app y por WhatsApp | **Cola en SQL 10**; falta la función de envío |
| 13 | Reportes y exportaciones | — | Excel, CSV y PDF | Pantallas pendientes |

Además, desde la reunión con Claudio se incorporan a esta etapa:

| # | Módulo | Qué hace | Estado de la base |
|---|---|---|---|
| 14 | **Período de gracia** | Un afiliado nuevo no figura activo para financiar hasta 3 meses después del alta (`afiliado.meses_gracia`) | **Listo en SQL 10 v2** |
| 15 | **Factura obligatoria** | No se puede marcar «Entregado» sin la factura individual de la operación, aunque el módulo de pagos esté apagado (`entrega.factura_obligatoria`) | **Listo en SQL 10 v2** |
| 16 | **El comercio solicita** | El comercio identifica al afiliado, carga la compra, simula y solicita en su nombre; la firma en la mutual es lo que lo obliga | **Listo en SQL 10 v2** |
| 17 | **Convenio firmado en la mutual** | El afiliado pasa por la mutual a firmar el convenio (papel); al firmarse, se avisa al comercio | Aviso listo; los tres documentos dependen de los PDF de la mutual (Etapa 3) |

**Sigue apagado:** pagos y contratos con comercios (`modulo.pagos_comercio`) y promociones (`modulo.promociones`).

## 3. Lo que hay que resolver antes de encender dinero real

### 3.1 Decisiones de la mutual

Todas tienen un valor por defecto y se pueden cambiar después con doble control. Lo que **no** se puede es salir a producción sin que cada una esté confirmada por escrito.

| # | Decisión | Opciones | Por defecto | Quién decide | Bloquea |
|---|---|---|---|---|---|
| 1 | **Fórmula de interés** | Simple sobre el precio de lista | **Sin confirmar por la mutual.** Hoy está cargado el plan de Claudio (1 a 3 cuotas sin interés; 4 a 6, 3%; 7 a 9, 5%; 10 a 12, 7%), pero **el contrato de mutuo dice 3%, 5% y 7% hasta 3, 6 y 12 cuotas** (documento 39, sección 3). Es **totalmente configurable** desde el panel con doble control y se vuelve a ver al final | Comisión directiva y asesor | Todo el piloto |
| 2 | Base del 20% | Neto del último recibo; restar otros descuentos; incluir o no la cuota social | **Confirmado: sobre el neto del recibo.** Sin restar otros y sin incluir la cuota social (a confirmar) | Comisión directiva y asesor | Piloto |
| 3 | Vigencia de un recibo verificado | Días | 45 | Secretaría | Piloto |
| 4 | Vigencia de una autorización aprobada | Días | 7 | Secretaría | Piloto |
| 5 | **Firma de la autorización** | Papel en la mutual, o código por WhatsApp con PDF | **Confirmado: papel, en la mutual** (el afiliado pasa a firmar el convenio). La firma digital queda para más adelante, si las empresas la aceptan | Comisión directiva | Salida a producción |
| 6 | Mes de la primera cuota | En la liquidación vigente (0) o con demora | 0: entra en la planilla del mes de aprobación | Tesorería | Piloto |
| 7 | Cierre de recibos por empresa | Día del mes | A relevar | Tesorería | Liquidaciones |
| 8 | Modo de aprobación | Manual, un clic o automático | Manual en el piloto | Comisión directiva | Ola 3 |
| 9 | Anticipo en la compra | Habilitado o no, mínimo | No | Comisión directiva | Opcional |
| 10 | Cargos extra (administrativo, seguro) | Ninguno o fijo o porcentual | Ninguno | Comisión y asesor | Opcional |
| 11 | Mostrar el costo financiero total | Sí o no | Sí (texto validado por el asesor) | Asesor | Piloto |
| 12 | Familiares que retiran | Sí con habilitación del titular | Sí | Secretaría | Piloto |
| 13 | **Órdenes de compra por monto** (pendiente de confirmar) | Monto exacto o tope; recálculo; ticket; mínimo y máximo; comercios | Tope, con recálculo, ticket obligatorio, mínimo $10.000, sin máximo | Comisión directiva | Ola 4 |
| 14 | Excepciones a las reglas | Activadas o no | No | Comisión directiva y asesor | Opcional |
| 15 | Bajas laborales y cambio de empresa con cuotas pendientes | Procedimiento | Seguimiento manual de la secretaría | Tesorería y asesor | Salida a producción |
| 16 | Devoluciones y cambios de producto | Procedimiento | Anulación con ajuste de cuotas futuras | Secretaría y comercios | Salida a producción |
| 17 | Quiénes son super admin, tesorería y secretaría | Personas | Al menos dos personas con permiso de aprobar cambios | Comisión directiva | Piloto |
| 18 | Retención de datos | Plazos | A definir con el asesor | Asesor | Salida a producción |
| 19 | **Período de gracia** | Meses desde el alta | **3 meses** (confirmado). Se habilita el día siguiente | Comisión directiva | Piloto |
| 20 | **Factura por operación** | Obligatoria o no; a quién se factura | **Obligatoria.** El comercio factura **el valor del producto**; la financiación es un convenio entre la mutual y el afiliado, los intereses son de la mutual y las cuotas se descuentan por recibo a través de la empresa | Comisión directiva | Piloto |
| 21 | **Cuota social** | Valor, desde cuándo, reparto | $6.000 igual para todos, **desde el alta**; $3.000 mutual y $3.000 con 1% al INAES ($30). Es de la Etapa 3 | Comisión directiva y contador | Etapa 3 |
| 22 | **Efectivo** | Si la mutual lo registra | **No.** Solo se muestra el descuento en el sitio como información | — | — |
| 23 | **Convenios** | Cantidad y contenido | Tres documentos por operación (orden de compra; empresa y afiliado; mutual y empresa). Contenido según sus PDF | Mutual | Etapa 3 |

**La fórmula (decisión 1) ya está informada.** Lo que falta es la **validación legal del costo financiero**: con interés simple mensual, 12 cuotas al 7% equivalen a unos 11% efectivos por mes (unos 246% anual), y pasar de 6 a 7 cuotas sube el total $170.000 por cada millón. La tabla completa está en el documento 30, sección H-01. **Llevásela a Claudio y a su asesor antes del piloto.**

### 3.2 Lo legal

Nada de esto lo resuelve el sistema; lo resuelve la mutual con su asesor. Detalle en `27`.

- Validación de tasas, costo financiero total e información al afiliado.
- Validación del documento de autorización de descuento (texto) y de la firma electrónica.
- Aviso de privacidad ampliado a los datos de sueldo (Ley 25.326) y plazos de conservación.
- Requisitos del INAES para este servicio.
- Aceptación de las empresas empleadoras.

### 3.3 Lo técnico

| Requisito | Detalle | Cuándo empezarlo |
|---|---|---|
| WhatsApp oficial | Cuenta empresarial verificada y plantillas aprobadas (código de verificación y avisos). El trámite tarda | **Ya**: es lo que más demora |
| Supabase de producción | Plan con respaldos y recuperación a un punto en el tiempo, tareas programadas y funciones de borde | Antes de la Ola 0 |
| Tarea programada | `fn_vencer_operaciones()` cada hora | Ola 0 |
| Dominio y correo | Los de la mutual | Ola 0 |
| Entorno de ensayo (staging) | Proyecto aparte con la demo, para ensayar y capacitar | Ola 0 |

## 4. Datos iniciales

| Dato | Cómo se carga | Quién |
|---|---|---|
| Empresas con día de cierre y de depósito | Pantalla de calendario | Tesorería |
| Empresa de cada afiliado | Importador de padrón | Secretaría |
| Feriados reales 2026 y 2027 | Pantalla de calendario | Tesorería |
| Plan GENERAL con los tramos de Claudio y parámetros acordados | **SQL 12 (documento 32)**; después se ajusta desde el panel con doble control | Seba, con aprobación de la mutual |
| Parámetros acordados (sección 3.1) | Panel de parámetros: propuesta y aprobación | Tesorería y super admin |
| Comercios habilitados por plan, tope por operación | Ficha del comercio | Secretaría |
| Texto de la autorización | Panel de plantillas: propuesta y aprobación | Asesor y super admin |
| **Compromisos vigentes anteriores** | Importador de compromisos (ver abajo) | Secretaría |

### Compromisos vigentes anteriores

Sin este paso el control del 20% se calcula como si nadie debiera nada de antes, y se aprobarían compras que superan el tope. Es **obligatorio antes del piloto**.

Archivo con una fila por compromiso:

| Columna | Ejemplo | Regla |
|---|---|---|
| `referencia` | `XLS-2026-10-0017` | Única por fila. Permite repetir la importación sin duplicar |
| `dni` | `30123456` | Debe existir en el padrón y tener empresa |
| `descripcion` | `Heladera (sistema anterior)` | Texto libre |
| `monto_cuota` | `90833,33` | Se convierte a centavos |
| `cuotas_restantes` | `4` | De 1 a 60 |
| `mes_proxima_cuota` | `2026-11-01` | No puede ser anterior al mes actual |

Procedimiento: validar (no aplica nada, informa los errores por fila) → corregir → confirmar (se aplica solo si no hay errores) → comparar el total importado contra la planilla anterior, empresa por empresa.

## 5. Activación por olas

Los módulos se encienden con los interruptores `modulo.*`, con doble control y fecha de activación. Para el piloto se usa la activación **por comercio** (`rpc_set_modulo_comercio`).

| Ola | Qué | Quiénes | Aprobación | Duración mínima | Para pasar a la siguiente |
|---|---|---|---|---|---|
| **0 · Preparación** | Datos iniciales, importación de compromisos, plantillas, WhatsApp, ensayo completo en staging, capacitación | Equipo interno | — | Hasta cumplir la lista de la sección 8 | Lista cumplida y firmada |
| **1 · Piloto** | Financiación en 3 a 5 comercios con 20 a 30 afiliados y 1 o 2 empresas | Los de la lista | **Manual** | **2 ciclos de liquidación completos, en paralelo con el Excel** | Cero diferencias de cálculo contra el Excel; cero incidentes graves; tiempo de aprobación aceptable |
| **2 · Ampliación** | Mitad de los comercios y empresas | Grupos nuevos | Manual | 1 ciclo | Sin incidentes; la secretaría opera sin ayuda |
| **3 · General** | Todos los comercios; modo «un clic» si la comisión lo aprueba | Todos | Manual o un clic | — | Estabilidad sostenida |
| **4 · Órdenes por monto** | Órdenes de compra por monto en los comercios habilitados (si la mutual las confirma) | Comercios piloto y luego todos | Según módulo | 1 ciclo | Reglas de órdenes confirmadas por la mutual |

**Métricas de cada ola:** diferencias de cálculo contra el Excel (debe ser cero), tiempo desde la solicitud hasta la aprobación, operaciones rechazadas por capacidad, errores de liquidación, incidentes y soporte recibido.

**Regla de oro:** durante el piloto **el Excel sigue siendo la referencia** y el sistema se compara contra él. Recién después de dos ciclos sin diferencias se invierte la relación.

## 6. Orden de construcción

Los prompts están en `25_ETAPA_2_PROMPTS_ANTIGRAVITY.md`. Se ejecutan en este orden:

| Paso | Prompt | Qué |
|---|---|---|
| 1 | E2-A | Aplicar SQL 10, regenerar tipos, envoltorios de las funciones nuevas |
| 2 | E2-B | Funciones de borde: código por WhatsApp, envío de avisos, PDF, QR de orden, tarea de vencimientos |
| 3 | E2-C | Configuración completa (planes, parámetros, plantillas, calendario, módulos, roles) |
| 4 | E2-D | Recibos de sueldo y capacidad |
| 5 | E2-E | Cotización, simulación y solicitud |
| 6 | E2-F | Aprobación, contraoferta y presupuesto en la oficina |
| 7 | E2-G | Firma, retiro y entrega |
| 8 | E2-H | Liquidaciones y compromisos anteriores |
| 9 | E2-I | Órdenes por monto (el contado queda fuera de alcance) |
| 10 | E2-J | Reportes, exportaciones y avisos |
| 11 | E2-K | Seguridad, pruebas de punta a punta y ensayo en staging |

## 7. Riesgos principales

| # | Riesgo | Gravedad | Mitigación |
|---|---|---|---|
| 1 | Descuentos incorrectos en recibos reales por un error de cálculo o de planilla | Alta | Pruebas automáticas, ensayo en staging, piloto con dos ciclos en paralelo con el Excel, revisión de la secretaría antes de enviar cada planilla |
| 2 | Compromisos anteriores mal importados o sin importar: se aprueba por encima del 20% | Alta | Importación obligatoria, validación por fila y comparación empresa por empresa con la planilla anterior |
| 3 | Las empresas no aceptan la firma digital | Alta | Se mantiene la firma en papel (soportada); el PDF se imprime |
| 4 | Tasas e información al afiliado sin validar | Alta | Asesor legal antes de la Ola 1 |
| 5 | Demora del trámite de WhatsApp oficial | Media | Empezarlo ya; mientras tanto, enlaces por WhatsApp compartidos a mano y avisos dentro de la app |
| 6 | Venta ficticia o precios inflados entre afiliado y comercio | Media | Factura obligatoria cuando se active el módulo de pagos, comparación con la cotización, topes por comercio y reporte de anomalías |
| 7 | Resistencia de comercios y de la secretaría al cambio | Media | Piloto con comercios dispuestos, capacitación, entrada alternativa por la oficina |
| 8 | Reglas de la mutual que cambian durante el proyecto | Media | Todo es configurable y versionado; cambios de alcance por escrito |
| 9 | Dependencia de una sola persona para aprobar cambios | Media | Mínimo dos personas con permiso de aprobación |
| 10 | Activar el módulo de pagos con operaciones entregadas sin factura | Media | Cargar las facturas antes; la pantalla de módulos lo advierte |

## 8. Plan de contingencia

| Situación | Qué se hace |
|---|---|
| El sistema no está disponible | Se vuelve al circuito en papel (presupuesto, orden de compra, planilla en Excel). Lo cargado en papel se ingresa después con la entrada de la oficina |
| Se detecta un error de cálculo | Se apaga `modulo.financiacion` (no se pueden crear operaciones nuevas; las que están en curso siguen), se revisa con el simulador y las pruebas, se corrige y se reactiva |
| Una planilla ya enviada tiene un error | No se regenera: se corrige con la diferencia del mes siguiente (arrastre) y se avisa a la empresa; el registro de auditoría guarda todo |
| Falla WhatsApp | Los avisos siguen dentro de la app; la secretaría comparte el enlace a mano; la firma puede hacerse en papel |
| Se detecta fraude con una credencial o un comercio | Se suspende el afiliado o el comercio (la base lo rechaza), se revisa la auditoría y se anulan las operaciones con motivo |
| Hay que revertir la Etapa 2 | Se apagan los interruptores; los datos quedan; se sigue con el Excel |

## 9. Lista de salida de la Etapa 2 (para pasar de la Ola 0 a la Ola 1)

**Datos**
- [ ] Empresas con cierre y depósito cargados y verificados.
- [ ] Feriados reales cargados.
- [ ] Padrón con empresa de cada afiliado y recibos verificados de los afiliados del piloto.
- [ ] **Compromisos anteriores importados y conciliados con el Excel.**
- [ ] Plan y tasas cargados, aprobados por otra persona y simulados con 3 operaciones reales.

**Decisiones**
- [ ] Las 18 decisiones de la sección 3.1 confirmadas por escrito.
- [ ] Al menos dos personas con permiso de aprobar cambios críticos.

**Legal**
- [ ] Texto de la autorización validado por el asesor.
- [ ] Tasas y costo financiero validados.
- [ ] Aviso de privacidad con datos de sueldo.
- [ ] Respuesta de las empresas sobre la firma digital (o decisión de usar papel).

**Técnico**
- [ ] SQL 10 (versión 2) y SQL 12 aplicados; SQL 11 (69 verificaciones) y SQL 09 (222) pasando en un proyecto de prueba.
- [ ] Funciones de borde desplegadas y probadas.
- [ ] Tarea programada de vencimientos activa.
- [ ] Respaldos y restauración probados.
- [ ] Ensayo completo en staging (documento 26) firmado.

**Personas**
- [ ] Secretaría, tesorería y comercios piloto capacitados.
- [ ] Plan de contingencia conocido.
- [ ] Contrato firmado por etapa (documento 27).
