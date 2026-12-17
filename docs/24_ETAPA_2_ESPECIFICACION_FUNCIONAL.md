# 24 · Etapa 2 — Especificación funcional completa

Versión 2 · diciembre de 2026 · **Actualizada con la reunión con Claudio (documento 30).** Describe, módulo por módulo, qué hace cada pantalla, con qué función de la base se conecta, qué valida, qué avisos genera y qué errores puede mostrar. Es la referencia para construir (documento 25) y para probar (documento 26).

Todo lo que aparece acá existe en la base de datos y está probado (SQL 01 a 07 y SQL 10). Los nombres de funciones, parámetros y errores son los reales.

---

## 0. Convenciones

| Tema | Regla |
|---|---|
| Dinero | Siempre en centavos enteros en la base y en pesos argentinos al mostrar («$ 1.234,56»). **Ninguna cifra se calcula en la pantalla.** |
| Fechas | Hora de Buenos Aires. Los meses de liquidación son el primer día del mes |
| Textos | Español rioplatense, sin jerga financiera. Se dice «cuota», «total a pagar», «límite mensual», «se descuenta de tu recibo» |
| Errores | Los códigos `MUTUAL_*` se traducen con el diccionario del documento 03 (sección 9) y la sección 14 de este documento |
| Módulos | Cada pantalla lee `rpc_modulos_activos` y se oculta si su módulo está apagado. La base lo rechaza igual con `MUTUAL_MODULO_DESACTIVADO` |
| Doble envío | Todo botón que ejecuta una acción se deshabilita mientras procesa |
| Resultados sin error | La firma con código y la validación de DNI devuelven un resultado (`ok: false` y un motivo), no un error: se muestran como mensajes normales |
| Auditoría | Toda acción relevante queda registrada por la base; la pantalla no necesita un segundo registro |

## 1. Estados de una operación y quién actúa

| Estado | Significado | Quién lo provoca | Función | Vence |
|---|---|---|---|---|
| borrador | Cotización armada, el afiliado todavía no eligió | Comercio o secretaría | `rpc_crear_operacion`, `rpc_crear_operacion_mutual`, `rpc_crear_orden_consumo` | No |
| solicitada | El afiliado eligió plan y cuotas; condiciones congeladas | Afiliado (o secretaría en la oficina) | `rpc_solicitar`, `rpc_solicitar_en_oficina` | `autorizacion.vigencia_dias` |
| contraoferta | La mutual propuso otras condiciones | Secretaría | `rpc_proponer_contraoferta` | Igual |
| aprobada | La mutual aprobó; falta la firma. Se reservan las cuotas | Secretaría o afiliado (al aceptar la contraoferta) | `rpc_aprobar`, `rpc_responder_contraoferta` | `autorizacion.vigencia_dias` desde la aprobación |
| autorizada | El afiliado firmó; lista para retirar | Afiliado o secretaría (firma en papel) | `rpc_firmar_autorizacion`, `rpc_registrar_firma_papel` | Mantiene el vencimiento |
| entregada | El comercio confirmó el retiro | Comercio | `rpc_confirmar_entrega`, `rpc_registrar_uso_orden` | No |
| pagada | Se pagó al comercio (solo con el módulo de pagos) | Tesorería | `rpc_registrar_pago` | No |
| cerrada | Se cobraron todas las cuotas | Sistema | Al conciliar la liquidación | No |
| rechazada | La mutual no aprobó, o el afiliado rechazó la contraoferta | Secretaría o afiliado | `rpc_rechazar`, `rpc_responder_contraoferta` | — |
| vencida | Pasó el plazo sin acción | Sistema | `fn_vencer_operaciones` (cada hora) | — |
| anulada | Cancelada con motivo | Según el caso | `rpc_anular_operacion` | — |

**Efectos automáticos:** al aprobar se reservan las cuotas; al rechazar, vencer o anular se liberan las cuotas programadas y la autorización; al conciliar una liquidación se cierran las operaciones con todas las cuotas cobradas. Con el módulo de pagos apagado, la operación se cierra desde «entregada».

---

## 2. Módulo 1 · Recibos de sueldo y capacidad

**Objetivo:** que cada afiliado tenga verificado su sueldo neto para calcular su límite mensual.

**Quiénes:** afiliado (sube), secretaría (verifica).

### 2.1 Flujo

| Paso | Quién | Pantalla y acción | Función |
|---|---|---|---|
| 1 | Afiliado | Perfil → «Subir mi recibo de sueldo»: elige el mes del recibo, toma la foto o sube el archivo | Inserta en `recibos_sueldo` (estado pendiente) y sube a `recibos/{afiliado_id}/` |
| 2 | Secretaría | Panel → Recibos: ve la cola de pendientes y abre el archivo en un visor | URL firmada |
| 3 | Secretaría | Carga el **sueldo neto** (y otros descuentos si corresponde) y verifica | `rpc_verificar_recibo` |
| 3b | Secretaría | Rechaza con motivo (ilegible, de otro mes, de otra persona) | `rpc_rechazar_recibo` |
| 4 | Afiliado | Recibe el aviso; ve su límite mensual | `notificaciones`; capacidad calculada en la base |

### 2.2 Pantallas

**Afiliado, subir recibo:** selector del mes (los últimos 3), cámara o archivo (JPG, PNG, WebP o PDF, hasta 10 MB, comprimido a 1600 px), vista previa, «Enviar». Estado visible: «En revisión», «Verificado» o «Rechazado: [motivo]».

**Secretaría, verificar:** lista con afiliado, empresa, mes y fecha de envío; visor a la derecha; campos «Sueldo neto» (en pesos, obligatorio, mayor a cero) y «Otros descuentos» (solo si `afectacion.restar_otros_descuentos` está activo); botones «Verificar» y «Rechazar» (motivo obligatorio, con motivos frecuentes).

### 2.3 Reglas

- **Capacidad mensual = `afectacion.porcentaje_maximo` (20%) × sueldo neto** (menos otros descuentos si está activo el parámetro). Ejemplo: neto $800.000 → límite $160.000.
- Un recibo verificado vale `recibo.vigencia_dias` (45) días desde la verificación. Vencido, el afiliado ve «Falta actualizar tu recibo».
- El afiliado ve su **límite**, nunca su sueldo. El vendedor no ve ninguno de los dos.
- La verificación es siempre una acción humana de la secretaría.

### 2.4 Errores y avisos

| Situación | Mensaje |
|---|---|
| Recibo ya resuelto | «Este recibo ya fue revisado» (`MUTUAL_RECIBO_NO_PENDIENTE`) |
| Neto vacío o cero | «Ingresá el sueldo neto» (`MUTUAL_VALOR_INVALIDO`) |

Avisos al afiliado: `recibo_verificado` («Tu recibo de sueldo fue verificado») y `recibo_rechazado` («No pudimos verificar tu recibo de sueldo» con el motivo; sale también por WhatsApp).

---

## 3. Módulo 2 · Cotización y presupuesto en papel

Hay dos entradas al mismo circuito.

### 3.1 Entrada A: el comercio cotiza y solicita (C3)

**Es el circuito principal.** El afiliado está en el comercio: el vendedor lo identifica, carga la compra, elige la financiación con el cliente al lado y solicita. **El afiliado no necesita usar la aplicación** para comprar; la firma del convenio en la mutual es lo que lo obliga.

| Paso | Pantalla | Función |
|---|---|---|
| 1 | Escanear la credencial del afiliado | `rpc_identificar_afiliado` (solo foto, nombre, estado y descuento) |
| 2 | Cargar productos: descripción, cantidad y precio de lista | — |
| 3 | «Guardar cotización» | `rpc_crear_operacion` (estado borrador) y aviso interno `cotizacion_nueva` |
| 4 | Mostrar las opciones de cuotas con la cuota y el total (sin ver el límite ni el sueldo) | `rpc_planes_disponibles` y `rpc_simular` (no devuelve la capacidad al comercio) |
| 5 | «Enviar a la mutual» con las cuotas elegidas | `rpc_solicitar_en_comercio` (pasa a solicitada; las condiciones guardan que las eligió el comercio) |

**Si el afiliado no está en período de espera:** un afiliado que no cumplió los 3 meses del alta aparece como «en período de espera» y no se le puede cotizar financiación (`MUTUAL_AFILIADO_EN_ESPERA`).

**Validaciones:** al menos un ítem; precios mayores o iguales a cero; el comercio y la sucursal activos; el afiliado activo y con empresa. El total siempre visible; el precio **no se puede editar** una vez enviada (se crea una cotización nueva).

**Lo que el vendedor nunca ve:** el DNI, el sueldo, el límite mensual, las cuotas del afiliado ni lo que eligió.

### 3.2 Entrada B: la secretaría carga el presupuesto en papel

Para comercios que todavía no usan la aplicación. El afiliado llega a la mutual con el presupuesto impreso.

| Paso | Pantalla | Función |
|---|---|---|
| 1 | Panel → Presupuestos → Nuevo: elegir afiliado y sucursal del comercio | — |
| 2 | Cargar los ítems y adjuntar la foto o PDF del presupuesto | `rpc_crear_operacion_mutual` (origen «mutual», archivo en el bucket `presupuestos`) |
| 3 | Elegir el plan y las cuotas en nombre del afiliado presente | `rpc_solicitar_en_oficina` (pasa a solicitada) |

El comercio **ve la operación** en «Para retirar» cuando esté autorizada, aunque no la haya creado, y la entrega con normalidad.

---

## 4. Módulo 3 · Simulación, elección de plan y solicitud (afiliado)

**Pantallas:** A2 (elegir cuotas) y A3 (alternativas), del documento 03.

### 4.1 Flujo

| Paso | Qué ve y hace el afiliado | Función |
|---|---|---|
| 1 | Abre la cotización recibida | Lectura de la operación propia |
| 2 | Ve los planes que el comercio ofrece, sin tasas | `rpc_planes_disponibles` |
| 3 | Toca la cantidad de cuotas (y el anticipo, si está habilitado) | `rpc_simular` (espera de 250 ms al cambiar) |
| 4 | Ve cuota, total, desde y hasta qué mes, costo financiero (si `cft.mostrar`) y si **entra en su límite** | Respuesta de `rpc_simular` |
| 5 | «Pedir autorización» | `rpc_solicitar` (estado solicitada; condiciones congeladas) |

### 4.2 Lo que muestra la simulación

| Dato | Ejemplo |
|---|---|
| Precio de lista | $ 600.000 |
| Cuotas | 6 |
| Valor de la cuota | $ 130.000 |
| Total a pagar | $ 780.000 |
| Se descuenta | De 10/2026 a 03/2027 |
| Mensaje de capacidad | «✔ Entra en tu límite mensual» / «✖ Supera tu límite mensual» (con «Ver alternativas») / «Falta verificar tu recibo» (con «Subir recibo») |
| Detalle plegado | Interés mensual, costo financiero total estimado |

### 4.3 Reglas

- Cuotas disponibles: entre el mínimo y el máximo del plan, el máximo global y el tope del comercio o sucursal.
- Anticipo: solo si `anticipo.habilitado` y el plan lo permite; mínimo por plan o parámetro.
- Las condiciones quedan **congeladas** al solicitar: cambios posteriores de configuración no las alteran.
- Si el plan o la configuración cambian antes de la aprobación, la solicitud conserva sus condiciones hasta vencer.
- Si el afiliado cambia de opinión antes de solicitar, nada queda registrado.

### 4.4 Alternativas cuando no entra (A3)

La pantalla llama a `rpc_sugerir_contraoferta` y muestra hasta tres caminos:

1. **Más cuotas**, dentro del máximo del plan (la tasa puede subir al pasar de tramo).
2. **Anticipo mínimo** para que la cuota entre en la capacidad de todos los meses (solo con anticipo habilitado).
3. **Monto máximo financiable** con el plan elegido.

Ejemplo: neto $900.000 (límite $180.000); compra de $1.500.000 en 12 cuotas al 7% simple: total $2.760.000 y cuota $230.000, **no entra**. Alternativa: anticipo de unos $326.100 y financiar $1.173.900 en 12 cuotas de $180.000.

### 4.5 Errores

| Código | Mensaje |
|---|---|
| `MUTUAL_PLAN_NO_DISPONIBLE` | «Ese plan no está disponible en este comercio» |
| `MUTUAL_CUOTAS_FUERA_DE_RANGO` | «Esa cantidad de cuotas no está disponible» |
| `MUTUAL_MONTO_FUERA_DE_RANGO` | «El monto no está dentro de lo que se puede financiar con este plan» |
| `MUTUAL_ANTICIPO_INSUFICIENTE`, `MUTUAL_ANTICIPO_NO_PERMITIDO` | Mensajes del documento 03 |

---

## 5. Módulo 4 · Pre-evaluación, aprobación, contraoferta y rechazo (secretaría)

**Pantalla:** cola de aprobación (S5), del documento 03. Lista a la izquierda, detalle a la derecha.

### 5.1 Los controles

Los resuelve `rpc_preevaluar`. Cada control tiene un resultado, un detalle y una severidad.

| Control | Qué verifica | Severidad por defecto |
|---|---|---|
| `afiliado_activo` | El afiliado está activo | Bloquea |
| `recibo_vigente` | Hay un recibo verificado y vigente | Bloquea |
| `capacidad_mensual` | **Mes por mes:** compromiso previo + cuota nueva ≤ límite | Bloquea (no se puede desactivar ni relajar) |
| `empresa_habilitada` | La empresa tiene convenio de descuento | Bloquea |
| `comercio_activo_con_cupo` | El comercio está activo y dentro de su tope mensual | Bloquea |
| `plan_habilitado_comercio` | El plan está habilitado y el afiliado es elegible | Bloquea |
| `cuotas_dentro_de_limites` | Cuotas y monto dentro de los límites | Bloquea |
| `monto_maximo_operacion` | No supera el tope por operación | Requiere revisión |
| `antiguedad_minima` | Antigüedad como afiliado | Desactivado |
| `operaciones_activas_maximas` | Máximo de operaciones vigentes | Desactivado |
| `sin_diferencias_pendientes` | Sin diferencias de liquidación sin resolver | Advierte |

**Veredicto:** «aprobable», «requiere revisión» (hay un control de revisión que falla) o «rechazo sugerido» (falla un control que bloquea).

**El compromiso previo incluye las operaciones anteriores a la plataforma que se importaron** (módulo 10 de esta especificación).

### 5.2 Acciones

| Acción | Función | Reglas |
|---|---|---|
| **Aprobar** | `rpc_aprobar` | Vuelve a ejecutar la pre-evaluación. Si falla un control que bloquea, se rechaza con `MUTUAL_CONTROL_BLOQUEANTE`. Si «requiere revisión», la secretaría decide y la pantalla pide un motivo. Reserva las cuotas, genera la autorización y avisa al afiliado |
| **Contraoferta** | `rpc_proponer_contraoferta` | Solo si la propuesta entra en la capacidad de todos los meses. Pasa a «contraoferta» y avisa al afiliado |
| **Rechazar** | `rpc_rechazar` | Motivo obligatorio |

**Atajos de teclado:** A (aprobar), C (contraoferta), R (rechazar), flechas para moverse. Aprobar un caso normal no requiere escribir nada.

### 5.3 Serialización

Las aprobaciones de un mismo afiliado se **serializan** en la base: dos operaciones simultáneas no pueden superar el tope entre ambas.

### 5.4 Modos de aprobación (`aprobacion.modo`)

| Modo | Qué hace la pantalla | La base |
|---|---|---|
| `manual` | La secretaría confirma cada caso | Igual |
| `semiautomatico` | Si todos los controles pasan y el monto es menor a `aprobacion.automatica_monto_maximo`, el caso aparece **«aprobable con un clic»** (botón destacado, sin motivo) | Sigue exigiendo que alguien llame a `rpc_aprobar` |
| `automatico` | Reservado para una versión futura | — |

El modo semiautomático es **de interfaz**: la base no aprueba sola. Se recomienda manual durante el piloto.

### 5.5 Respuesta del afiliado a una contraoferta

`rpc_responder_contraoferta(acepta)`: aceptar la aprueba (vuelve a verificar que no haya controles bloqueantes) y genera la autorización; rechazar la deja «rechazada».

### 5.6 Avisos

`operacion_aprobada`, `contraoferta`, `operacion_rechazada` (con el motivo), `operacion_vencida`. Al personal: `solicitud_nueva` (cuando llega una solicitud) y `retiro_confirmado`.

---

## 6. Módulo 5 · Firma del convenio

> **Cambio (documento 30):** la firma principal es **en papel, en la mutual**. El afiliado recibe el aviso «Pasá por la mutual a firmar tu convenio»; la secretaría imprime el convenio ya generado, lo hace firmar y sube el escaneo (`rpc_registrar_firma_papel`). Al quedar firmado, **se avisa al vendedor y al administrador del comercio** (`retiro_habilitado`) para que el afiliado pueda retirar. La firma con código por WhatsApp (6.1) queda como alternativa futura, cuando las empresas la acepten.

### 6.1 Firma con código por WhatsApp (A4)

| Paso | Quién | Qué |
|---|---|---|
| 1 | Afiliado | Abre la operación «Aprobada: falta tu firma», lee el documento completo y toca «Firmar» |
| 2 | Función de borde `otp-enviar` | Verifica que sea el afiliado dueño y que la operación esté aprobada; pide el código a la base (`fn_generar_otp`) y lo envía por WhatsApp |
| 3 | Afiliado | Escribe el código de 6 dígitos |
| 4 | Base | `rpc_firmar_autorizacion` verifica el código y pasa a **autorizada**, guardando la evidencia |

**Reglas del código:** 6 dígitos, vale 10 minutos, 5 intentos, máximo 5 códigos por hora por operación; se guarda solo su huella (nunca el código); un código nuevo invalida el anterior.

**Resultados (no son errores):** `CODIGO_INCORRECTO` (con intentos restantes), `CODIGO_EXPIRADO_O_INEXISTENTE` (botón «Reenviar»), `CODIGO_BLOQUEADO`.

### 6.2 El documento

Se genera al aprobar a partir de la plantilla vigente (`autorizacion_descuento`, código `default`). **Variables permitidas (lista cerrada):** número de operación, fecha, afiliado, DNI, empresa, comercio, sucursal, descripción, precio de lista, anticipo, monto financiado, cuotas, cuota, total a pagar, tasa mensual, costo financiero, mes de la primera y la última cuota, vencimiento. Cada operación guarda la **versión y la huella** de la plantilla con que se aceptó.

La función de borde `autorizacion-pdf` genera el PDF (encabezado de la mutual, texto, fecha y datos de la firma) y lo guarda en el bucket `autorizaciones`.

### 6.3 Firma en papel (camino principal)

Si las empresas no aceptan la firma digital, o el afiliado no tiene WhatsApp: la secretaría imprime el PDF, el afiliado lo firma, la secretaría sube el escaneo y llama a `rpc_registrar_firma_papel`. Pasa a **autorizada**.

### 6.4 Vencimiento

Si no se firma antes del vencimiento, la operación pasa a «vencida» y se avisa al afiliado.

---

## 7. Módulo 6 · Retiro y entrega

### 7.1 Flujo (comercio)

| Paso | Pantalla | Función |
|---|---|---|
| 1 | Lista «Para retirar» (o escanear la credencial y ver los retiros del afiliado) | `rpc_pendientes_retiro` |
| 2 | Abrir el retiro: foto, nombre y estado del afiliado | `rpc_ver_identidad` (más la foto con enlace firmado) |
| 3 | Pedirle el DNI y **escribirlo** | `rpc_validar_retiro` |
| 4 | Confirmar la entrega, con la factura si el módulo de pagos está activo | `rpc_confirmar_entrega` |

También se puede llegar por el **QR de la operación** (función de borde `orden-qr` en el celular del afiliado y `orden-verificar` en el del comercio), que abre directo el retiro. **La validación del DNI se mantiene**: un QR se puede reenviar.

### 7.2 Reglas

- El DNI se escribe y no se muestra el registrado. 5 intentos fallidos en 15 minutos bloquean el retiro de esa operación.
- La identidad validada vale `retiro.validez_minutos` (60). Pasado ese tiempo hay que validarla de nuevo.
- Retira un **familiar** solo si `familiares.pueden_retirar` está activo, el titular lo habilitó (`rpc_habilitar_familiar`) y el vendedor valida el DNI del familiar.
- **Factura obligatoria (cambio del documento 30):** con `entrega.factura_obligatoria` activo (valor de la mutual), **no se puede marcar «Entregado» sin cargar la factura individual** (número, fecha, importe y foto), aunque el módulo de pagos esté apagado. El comercio factura **el valor del producto**; la base compara el importe con lo financiado y marca la diferencia. Sin pagos, la factura se guarda para control y no se crea ningún pago.
- **Con el módulo de pagos apagado y la factura no obligatoria** la factura es opcional y no se crea ningún pago. **Con el módulo activo** la factura es obligatoria: número, fecha, importe y foto; si el importe difiere de lo financiado, el pago queda **retenido** hasta que tesorería lo resuelva, y nunca se paga más de lo financiado.
- Al confirmar la entrega la secretaría recibe el aviso `retiro_confirmado`.

### 7.3 Errores

| Código | Mensaje |
|---|---|
| `MUTUAL_FALTA_VALIDAR_IDENTIDAD` | «Primero validá la identidad de quien retira» |
| `MUTUAL_AUTORIZACION_VENCIDA` | «La autorización venció. Hay que pedir una nueva cotización» |
| `MUTUAL_FAMILIAR_NO_HABILITADO` | «Ese familiar no está habilitado para retirar» |
| `MUTUAL_FACTURA_INCOMPLETA` | «Completá número, importe y foto de la factura» |
| `DNI_NO_COINCIDE` (resultado) | «El DNI no coincide. Quedan N intentos» |
| `BLOQUEADO_TEMPORALMENTE` (resultado) | «Bloqueado por seguridad. Probá de nuevo en 15 minutos o consultá a la mutual» |

---

## 8. Módulo 7 · Órdenes de compra por monto

Para consumo general (alimentos, carne) en los comercios que la mutual habilite. Interruptor: `modulo.ordenes_consumo` (además de `modulo.financiacion`).

### 8.1 Flujo

| Paso | Quién | Función |
|---|---|---|
| 1 | Secretaría: el afiliado dice el monto en la oficina («100 mil») | `rpc_crear_orden_consumo(afiliado, sucursal, monto)` |
| 2 | Secretaría elige el plan y las cuotas en nombre del afiliado | `rpc_solicitar_en_oficina` |
| 3 | Aprobación y firma (digital o en papel), como cualquier operación | `rpc_aprobar`, firma |
| 4 | El afiliado va al comercio; el vendedor valida su identidad | `rpc_validar_retiro` |
| 5 | El comercio informa lo **realmente gastado** con el ticket | `rpc_registrar_uso_orden` |

### 8.2 Reglas (todas configurables)

| Parámetro | Defecto | Efecto |
|---|---|---|
| `ordenes.modo_monto` | `tope` | **Tope:** se puede gastar hasta lo autorizado. **Exacto:** debe gastarse justo lo autorizado |
| `ordenes.recalcular_si_menor` | sí | Si se gasta menos, las cuotas se **recalculan** con lo gastado, con la misma tasa y cantidad de cuotas aceptadas |
| `ordenes.ticket_obligatorio` | sí | Exige número y foto del ticket |
| `ordenes.monto_minimo_centavos` | $10.000 | Monto mínimo de la orden |
| `ordenes.monto_maximo_centavos` | 0 | Sin tope si es 0 |

- Solo los comercios con `acepta_ordenes_consumo` activo reciben órdenes.
- La orden vence con el mismo plazo que las autorizaciones.
- **Nunca** se puede gastar más que lo autorizado (`MUTUAL_MONTO_EXCEDIDO`).
- Una orden **no se cierra con la entrega común** (`MUTUAL_USAR_ORDEN`): solo con `rpc_registrar_uso_orden`.
- El recálculo guarda una **nueva versión de condiciones** (origen «sistema») y deja la original en el historial; actualiza las cuotas programadas y el monto utilizado.
- Con el módulo de pagos activo, el pago al comercio se calcula sobre lo realmente gastado.

**Ejemplo:** orden de $100.000 a 6 cuotas, 5% simple (cuota $21.667, total $130.000). Se gastan $80.000: total $104.000 en 6 cuotas de unos $17.333.

### 8.3 Errores

`MUTUAL_COMERCIO_NO_ACEPTA_ORDENES`, `MUTUAL_MONTO_FUERA_DE_RANGO`, `MUTUAL_MONTO_EXCEDIDO`, `MUTUAL_MONTO_NO_COINCIDE`, `MUTUAL_TICKET_OBLIGATORIO`, `MUTUAL_NO_ES_ORDEN`, `MUTUAL_USAR_ORDEN`.

---

## 9. Módulo 8 · Compras de contado (FUERA DE ALCANCE)

> **Cambio (documento 30):** Claudio confirmó que **la mutual no interviene en las compras en efectivo**, y que nada de eso debe figurar en el sistema. El descuento del comercio se muestra en el sitio público solo como información. **El módulo queda apagado y no se construye la pantalla.** Lo que sigue se conserva como referencia por si la mutual cambia de idea.

Interruptor: `modulo.compras_contado`. El descuento de contado lo aplica el comercio; la mutual solo lo registra para tener control.

### 9.1 Flujo (comercio)

1. Escanear la credencial: se ve el descuento del convenio.
2. «Registrar compra de contado»: monto **pagado** (teclado numérico), número de ticket y foto (obligatoria si `contado.ticket_obligatorio`).
3. `rpc_registrar_compra_contado`. Se guarda el descuento vigente del comercio como dato.
4. Si se equivocó, anula dentro de los 30 minutos con `rpc_anular_compra_contado` y un motivo.

### 9.2 Quién ve qué

| Rol | Ve |
|---|---|
| Afiliado | Sus propias compras |
| Vendedor y administrador de comercio | Las de su sucursal o comercio |
| Secretaría y tesorería | Todas, con montos |
| Administrador de plataforma | **No ve** los montos |

**Sugerencia de adopción:** empezar con el escaneo (Etapa 1) y recién después pedir monto y ticket, primero en comercios piloto, y darle al comercio su propio reporte a cambio.

---

## 10. Módulo 9 · Liquidaciones por empresa

Interruptor: `modulo.liquidaciones`. Es la planilla mensual que cada empresa usa para descontar las cuotas de los recibos.

### 10.1 Cuándo entra una cuota en una planilla

- Cada empresa tiene un **día de cierre**. Una operación aprobada **antes del cierre** entra en la liquidación de ese mes; después, en la del mes siguiente (`primera_cuota.meses_desde_liquidacion` = 0).
- La empresa descuenta la cuota del recibo de ese mes y la **deposita a principios del mes siguiente**.
- Solo entran cuotas de operaciones **autorizadas, entregadas o pagadas**. Las aprobadas sin firmar no.
- Entran también las cuotas pendientes de meses anteriores (arrastre) y las diferencias sin cobrar.

### 10.2 Pasos

| Paso | Quién | Pantalla | Función |
|---|---|---|---|
| 1 | Tesorería o secretaría | Generar la planilla de una empresa y un mes | `rpc_generar_liquidacion` (borrador; se puede regenerar) |
| 2 | Idem | Revisar las líneas por afiliado | — |
| 3 | Idem | Exportar (Excel, CSV, PDF) y **enviar** | `rpc_enviar_liquidacion` (refresca y bloquea las cuotas: pasan a «liquidada») |
| 4 | Tesorería | Registrar el depósito de la empresa con su comprobante | `rpc_registrar_deposito` |
| 5 | Tesorería | Conciliar: informar lo depositado por afiliado | `rpc_conciliar_liquidacion` |

### 10.3 Conciliación

- Se informan **todas** las líneas; la suma de lo informado debe coincidir con lo depositado (`MUTUAL_DEPOSITO_NO_COINCIDE`). El botón «Conciliar» muestra ambas sumas y no se habilita si no coinciden.
- Si lo depositado alcanza, las cuotas pasan a «cobrada». Si no, se aplican **de la más antigua a la más reciente** y lo que falta queda en «diferencia», con el motivo, y **se arrastra a la planilla del mes siguiente**.
- Liquidación: «conciliada» (sin diferencias) o «con diferencias».
- Al conciliar se **cierran** las operaciones sin cuotas pendientes.
- Una planilla enviada **no se regenera**: los errores se corrigen con el arrastre.

### 10.4 Planilla de liquidación

| Encabezado | Contenido |
|---|---|
| Empresa, mes, número, fecha de envío | Datos de la liquidación |

| Columna | Contenido |
|---|---|
| N.º de afiliado | |
| Apellido y nombre | |
| DNI | Necesario para que la empresa identifique al empleado |
| Concepto | «Mutual Unidad 1.º de Noviembre — cuotas MM/AAAA» |
| Importe del mes | |
| Arrastre | Diferencias de meses anteriores |
| Total a descontar | |

Pie: total de la planilla. El formato por empresa se puede ajustar (`empresas.formato_planilla`). **Aviso legal:** la planilla comparte datos personales con la empresa; debe estar contemplado en el aviso de privacidad.

### 10.5 Compromisos vigentes de operaciones anteriores

**Para qué:** sin importar lo que los afiliados ya debían antes de la plataforma, el control del 20% se calcula como si no debieran nada. Es obligatorio antes del piloto.

**Cómo funciona:** cada compromiso se importa como una operación ya entregada y pagada, con sus cuotas restantes, a nombre del comercio interno «Operaciones anteriores». Entra en el control del 20% y en las planillas como cualquier cuota, y el afiliado lo ve en su lista de cuotas.

**Pantalla de importación (secretaría):**

1. Subir el archivo (CSV o Excel) con las columnas del documento 23, sección 4.
2. **Validar:** muestra los errores por fila sin aplicar nada.
3. **Confirmar:** se aplica solo si no hay errores. Repetir la importación **no duplica** (la referencia es única).
4. Comparar el total por empresa con la planilla anterior.

**Motivos de error por fila:** `REFERENCIA_VACIA`, `DNI_NO_ENCONTRADO`, `AFILIADO_SIN_EMPRESA`, `DESCRIPCION_VACIA`, `MONTO_INVALIDO`, `CUOTAS_INVALIDAS`, `MES_PASADO`.

---

## 11. Módulo 10 · Pagos y contratos con comercios (apagado)

Queda construido en la base y **apagado** hasta que la mutual lo pida (`modulo.pagos_comercio`). Cuando se active: factura obligatoria en la entrega, pago a las 48 horas hábiles, descuento por pronto pago por comercio, tablero de vencimientos y resolución de facturas con diferencia (`rpc_resolver_factura`, `rpc_registrar_pago`). Antes de activarlo, cargar las facturas de las operaciones ya entregadas.

---

## 12. Módulo 11 · Configuración

Todo cambio crítico se **propone** y lo **aprueba otra persona**; entra en vigencia en la fecha que se elija. Las versiones aprobadas no se editan: se clonan.

| Pantalla | Qué configura | Funciones |
|---|---|---|
| Parámetros | Los 36 parámetros agrupados, con rango válido, valor vigente y valor programado | `rpc_proponer_parametro`, `rpc_aprobar_cambio` |
| Planes y simulador | Plan, tramos (desde, hasta, tasa), límites, anticipo, cargos y elegibilidad. **Simulador lado a lado** de dos planes | Tablas `planes`, `plan_tramos`; `rpc_simular_plan` |
| Reglas de control | Activar, ordenar y ajustar los controles (el de capacidad queda bloqueado) | Tabla `reglas_control` |
| Plantillas | Texto de la autorización con las variables permitidas y vista previa | `plantillas` |
| Cambios pendientes | «Antes y después» de cada propuesta, aprobación o rechazo, fecha de inicio | `v_cambios_pendientes`, `rpc_aprobar_cambio`, `rpc_rechazar_cambio` |
| Comercios | Planes habilitados, cuotas máximas, tope por operación, tope mensual, ofrece órdenes por monto, descuento de credencial | `comercio_planes`, `comercio_condiciones`, `comercios` |
| Módulos | Los 8 interruptores y la activación por comercio para el piloto | `rpc_proponer_parametro`, `rpc_set_modulo_comercio` |
| Calendario | Empresas (cierre y depósito), feriados | `empresas`, `feriados` |
| Roles y permisos | Capacidades por rol | `rpc_set_capacidad_rol` |

**Simulador (`rpc_simular_plan`):** calcula cualquier plan, incluso en borrador o pendiente, para un precio y una cantidad de cuotas, y muestra cuota, total y costo financiero. Permite comparar el método actual con uno alternativo **antes** de proponer el cambio.

**Plan real de la mutual (precio de lista $1.000.000, interés simple mensual):**

| Cuotas | Tasa mensual | Cuota | Total a pagar |
|---|---|---|---|
| 1 a 3 | 0% | desde $333.333 | $1.000.000 |
| 4 | 3% | $280.000 | $1.120.000 |
| 6 | 3% | $196.667 | $1.180.000 |
| 7 | 5% | $192.857 | $1.350.000 |
| 8 | 5% | $175.000 | $1.400.000 |
| 12 | 7% | $153.333 | $1.840.000 |

La tasa del tramo se aplica a **todas** las cuotas (8 cuotas al 5% = 40% sobre el valor del producto), tal como lo describió Claudio.

---|---|---|---|
| 3 | 3% | 363.333 / 1.090.000 | ≈ 353.530 / ≈ 1.060.590 |
| 6 | 5% | 216.667 / 1.300.000 | ≈ 197.017 / ≈ 1.182.105 |
| 12 | 7% | 153.333 / 1.840.000 | ≈ 125.902 / ≈ 1.510.824 |

---

## 13. Módulo 12 · Avisos

### 13.1 Catálogo de avisos dentro de la app

| Tipo | Destinatario | Título | Cuerpo | WhatsApp |
|---|---|---|---|---|
| `cotizacion_nueva` | Afiliado | Nueva cotización de {comercio} | Elegí cómo querés pagar | No (el comercio la gestiona con el afiliado presente) |
| `operacion_aprobada` | Afiliado | Tu solicitud fue aprobada | Pasá por la mutual a firmar tu convenio. Cuando esté firmado, podés retirar tu compra | Sí |
| `retiro_habilitado` | Vendedores y administrador del comercio | Retiro habilitado: operación N.º {n} | El convenio está firmado. El afiliado ya puede retirar su compra | Sí |
| `contraoferta` | Afiliado | La mutual te propone otras condiciones | Motivo | Sí |
| `operacion_rechazada` | Afiliado | Tu solicitud no pudo aprobarse | Motivo | Sí |
| `operacion_vencida` | Afiliado | Tu solicitud venció | Pedí una nueva cotización al comercio | Sí |
| `recibo_verificado` | Afiliado | Tu recibo de sueldo fue verificado | Ya podés pedir tu financiación | No |
| `recibo_rechazado` | Afiliado | No pudimos verificar tu recibo de sueldo | Motivo | Sí |
| `solicitud_nueva` | Personal que aprueba | Nueva solicitud para aprobar | Operación N.º | No |
| `retiro_confirmado` | Personal que aprueba | El comercio confirmó el retiro | Operación N.º | No |
| `solicitud_afiliacion`, `solicitud_comercio` | Personal | Nueva solicitud | Nombre | No |

### 13.2 WhatsApp oficial

Se activa con `notificaciones.whatsapp_oficial`. Los avisos marcados «Sí» quedan **pendientes**; la función de borde `whatsapp-despachar` (cada minuto) los toma con `fn_whatsapp_pendientes`, los envía con la plantilla aprobada y los marca con `fn_whatsapp_marcar`. **Tres intentos fallidos** dejan el aviso en «error»; el aviso dentro de la app no se pierde.

**Principio:** los mensajes de WhatsApp **no llevan montos, sueldos ni datos personales** más allá del nombre. El detalle está dentro de la app.

**Plantillas propuestas (para que Meta las apruebe):**

| Plantilla | Texto |
|---|---|
| Código de firma (autenticación) | «Tu código para firmar tu autorización en la Mutual 1.º de Noviembre es {{1}}. Vence en 10 minutos. No lo compartas con nadie.» |
| Cotización nueva | «Hola {{1}}, {{2}} te envió una cotización. Entrá a la app de la mutual para elegir cómo pagar.» |
| Aprobada | «Hola {{1}}, tu solicitud fue aprobada. Pasá por la mutual a firmar tu convenio y después podés retirar tu compra.» |
| Contraoferta | «Hola {{1}}, la mutual te propone otras condiciones para tu compra. Entrá a la app para verlas.» |
| Rechazada | «Hola {{1}}, tu solicitud no pudo aprobarse. Entrá a la app para ver el motivo o consultá en la mutual.» |
| Recibo rechazado | «Hola {{1}}, no pudimos verificar tu recibo de sueldo. Subí uno nuevo desde la app.» |
| Vencida | «Hola {{1}}, tu solicitud venció. Pedí una nueva cotización al comercio.» |

---

## 14. Reportes y exportaciones

Todas las exportaciones se generan **solo en el servidor** y respetan los filtros de la pantalla.

| Reporte | Filtros | Columnas principales | Formatos | Quién |
|---|---|---|---|---|
| Operaciones | Fecha, estado, comercio, afiliado, empresa, tipo | N.º, fecha, afiliado, comercio, monto, cuotas, estado | Excel, CSV, PDF | Secretaría, tesorería |
| Cuotas por mes y empresa | Mes, empresa | Afiliado, importe, estado | Excel, CSV | Tesorería, contador |
| Liquidaciones | Mes, empresa, estado | Esperado, depositado, diferencia | Excel, PDF | Tesorería, contador |
| Compras de contado | Fecha, comercio | Fecha, comercio, afiliado, monto, descuento, ticket | Excel, CSV | Secretaría, tesorería |
| Actividad de credenciales | Fecha, comercio, resultado | Fecha, comercio, afiliado, resultado | Excel, CSV | Personal con `actividad.ver` |
| Tiempos de aprobación | Fecha | Solicitud → aprobación | Panel | Secretaría |
| Capacidad utilizada | Empresa | Afiliados cerca del límite | Panel | Tesorería |
| **Anomalías** | Fecha | Compras de contado atípicas, mismo afiliado y comercio muy frecuentes, escaneos repetidos | Panel | Secretaría |
| Compromisos importados | Importación | Fila, afiliado, cuotas, estado | Excel | Secretaría |

---

## 15. Errores de la Etapa 2 y sus textos

| Código | Texto para el usuario |
|---|---|
| `MUTUAL_AFILIADO_EN_ESPERA` | «Este afiliado todavía está en período de espera.» |
| `MUTUAL_MODULO_DESACTIVADO` | «Esta función todavía no está habilitada.» |
| `MUTUAL_USAR_ORDEN` | «Esta orden se cierra informando lo gastado, no con la entrega común.» |
| `MUTUAL_MONTO_EXCEDIDO` | «El monto supera lo autorizado en la orden.» |
| `MUTUAL_MONTO_NO_COINCIDE` | «El monto tiene que ser exactamente el autorizado.» |
| `MUTUAL_NO_ES_ORDEN` | «Esta operación no es una orden de compra por monto.» |
| `MUTUAL_COMERCIO_NO_ACEPTA_ORDENES` | «Este comercio no recibe órdenes de compra por monto.» |
| `MUTUAL_CUOTAS_INCONSISTENTES` | «No se pudo recalcular las cuotas. Avisá a la mutual.» |
| `MUTUAL_TICKET_OBLIGATORIO` | «Sacale una foto al ticket y escribí su número.» |
| `MUTUAL_DEPOSITO_NO_COINCIDE` | «Lo informado por afiliado no coincide con lo depositado.» |
| `MUTUAL_LINEAS_INCOMPLETAS` | «Faltan líneas por informar.» |
| `MUTUAL_LIQUIDACION_YA_ENVIADA` | «La planilla ya fue enviada y no se puede regenerar.» |
| `MUTUAL_RECIBO_NO_PENDIENTE` | «Este recibo ya fue revisado.» |

Los demás códigos están en el documento 03, sección 9.

---

## 16. Roles y permisos de la Etapa 2

| Función | Afiliado | Vendedor | Admin. comercio | Secretaría | Tesorería | Super admin |
|---|---|---|---|---|---|---|
| Subir recibo | ✔ | | | ✔ | | ✔ |
| Verificar recibo | | | | ✔ | | ✔ |
| Crear cotización | | ✔ | ✔ | | | |
| Cargar presupuesto en la oficina | | | | ✔ | | ✔ |
| Crear orden por monto | | | | ✔ | | ✔ |
| Elegir plan y solicitar | ✔ | | | ✔ (oficina) | | |
| Aprobar, contraofertar, rechazar | | | | ✔ | | ✔ |
| Firmar | ✔ | | | ✔ (papel) | | ✔ |
| Validar identidad y entregar | | ✔ | ✔ | | | |
| Registrar compra de contado | | ✔ | ✔ | | | |
| Anular operación | | | | | | ✔ |
| Generar y enviar liquidación | | | | ✔ | ✔ | ✔ |
| Depósito y conciliación | | | | | ✔ | ✔ |
| Importar compromisos anteriores | | | | ✔ | | ✔ |
| Proponer cambios de configuración | | | | | ✔ | ✔ |
| Aprobar cambios críticos | | | | | ✔ | ✔ |

Nadie aprueba su propio cambio crítico. El detalle completo, con las 38 capacidades, está en el documento 04.
