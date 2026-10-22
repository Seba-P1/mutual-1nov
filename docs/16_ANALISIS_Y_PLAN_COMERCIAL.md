# 15 · Análisis del audio de la mutual y del plan comercial

Versión 1 · 15 de octubre de 2026 · Ordena lo que pasaron el audio, la extracción y el plan de cobro, y lo cruza con los documentos 01 a 15.

---

## 1. Resumen

1. **El audio confirma el núcleo del diseño:** la financiación es propia, con interés, y el tope sale del recibo de sueldo (el 20% ya modelado). Eso no cambia.
2. **El audio revela tres formas de vender, y el diseño cubría una y media:** contado con credencial (no registrado), crédito con presupuesto a precio de lista (cubierto) y orden de compra por monto en 2 o 3 comercios (no cubierto).
3. **Choque directo con lo entregado:** la mutual **no puede publicitar cuotas sin interés**. La demo traía una promoción «sin interés»; ya la quité (documentos 12, 13, 02 y 03 actualizados).
4. **La mutual propone reemplazar la orden de compra en papel por un QR** que el comercio escanea y luego confirma el retiro. Es compatible con el diseño, con dos ajustes: un QR por operación (además de la credencial) y avisos al personal de la mutual cuando se confirma el retiro.
5. **El orden comercial en dos etapas es viable**, y los interruptores de módulo que pedís se pueden hacer. La v1.1 del SQL ya está construida y probada (sección 6).
6. **Riesgo principal del plan de cobro:** construir la etapa 2 completa antes de que la mutual se comprometa a pagarla. Hay formas de protegerte (sección 8).
7. **Ariel administra todo.** Conviene que él proponga y que la mutual apruebe los cambios críticos: es el doble control que ya existe, aplicado a la relación real.

---

## 2. Lo que dice el audio, ordenado

| Tema | Qué dijo la mutual | Qué implica |
|---|---|---|
| Financiación | Tiene financiación propia y cobra interés; «en tres cuotas no damos» sin interés | No se muestran ni se cargan cuotas sin interés. Las promociones quedan sin uso |
| Publicidad | Solo se publican productos de comercios a precio de venta general o al público | Reglas de contenido para los perfiles de comercio (sección 4, punto 7) |
| Cálculo del plan | Depende del monto del recibo de sueldo, no de la cantidad de cuotas; no es como una tarjeta, que aprueba en el momento | Ya está modelado (capacidad mensual). La aprobación «instantánea» puede ser el argumento de venta de la etapa 2 |
| Forma A | Descuento de contado efectivo: el afiliado muestra la credencial y el comercio aplica el descuento del convenio | Es el uso central de la credencial QR. Hoy no queda registrado |
| Forma B | Producto caro: el afiliado pide presupuesto a precio de lista al comercio, lo lleva a la mutual con el recibo, la mutual aprueba 3, 6 o 12 cuotas y recién ahí se emite la orden de compra | Ya está cubierto, pero la mutual lo describe iniciado por el afiliado con un presupuesto, no por el comercio con la app |
| Forma C | En 2 o 3 comercios, orden de compra por monto («100 lucas»): se financia y el afiliado gasta ese monto en alimentos o carne | No está cubierto. Hace falta un tipo de operación nuevo |
| QR | Reemplazar el papel por un QR que el comercio escanea; el comercio confirma el retiro o el uso y la mutual recibe un aviso | Compatible. Ver ajustes en la sección 4 |
| Principio comercial | La mutual debe dar un precio mejor o igual al de mercado; primero se ofrece el contado con descuento | La interfaz muestra primero el descuento de contado y deja la financiación como segunda opción |
| Madurez del proceso | «Metimos la pata miles de veces, estamos tratando de acomodar un par de cosas»; más adelante explicarán otras modalidades | Habrá cambios de proceso durante el proyecto. Hay que cerrar el alcance por escrito (sección 8) |

## 3. Las tres formas de vender, lado a lado

| | A. Contado con credencial | B. Crédito con presupuesto | C. Orden de compra por monto |
|---|---|---|---|
| Para qué | Producto accesible o afiliado con efectivo | Producto caro o sin liquidez | Consumo general (alimentos, carne) en 2 o 3 comercios |
| Quién inicia | El afiliado, en el comercio | El afiliado pide presupuesto al comercio y va a la mutual | El afiliado le dice el monto a la mutual |
| Qué evalúa la mutual | Nada (convenio) | Recibo de sueldo, tope, 3, 6 o 12 cuotas | Recibo de sueldo y tope |
| Precio | Precio con descuento de convenio | Precio de lista más interés | Monto de la orden más interés |
| Documento | Ninguno | Orden de compra (hoy en papel) | Orden de compra (hoy en papel) |
| Cierre | — | El comercio confirma el retiro | El comercio confirma el uso |
| En nuestro diseño | **No registrado.** Agregar registro de uso de credencial (etapa 1) y de compra con monto y ticket (etapa 2) | **Cubierto**, con ajustes de entrada y de aviso | **No cubierto.** Módulo nuevo, con preguntas abiertas |

## 4. Choques con lo ya entregado y qué hacer

| # | Tema | Situación | Acción |
|---|---|---|---|
| 1 | Promociones sin interés | La demo traía una; contradice la política de la mutual | **Hecho:** quitada de la demo y de los textos. El motor sigue existiendo, apagado |
| 2 | Compras de contado | El diseño dijo «no se registran». Vos querés registrarlas para controlar | Nuevo tipo de operación `contado`: escanear, monto, ticket opcional. Sin aprobación (v1.1) |
| 3 | Orden de compra por monto | No existe | Nuevo tipo `orden_consumo`. Antes de construir hay que responder las preguntas de la sección 9 |
| 4 | Quién inicia el crédito | Hoy lo crea el comercio con la app. La mutual describe que el afiliado llega con un presupuesto | Agregar una entrada alternativa: **la secretaría carga el presupuesto** (con foto o PDF del papel). Así el sistema funciona aunque el comercio todavía no use la app, y no se frena la adopción |
| 5 | QR de la orden | El diseño tiene QR de credencial; la mutual habla de QR de orden | Sumar un **QR por operación aprobada y firmada**: el comercio lo escanea y cae directo en la pantalla de retiro. La validación del DNI se mantiene, porque un QR se puede reenviar |
| 6 | Avisos a la mutual | Solo se avisa al afiliado | Avisar a la secretaría cuando el comercio confirma el retiro o el uso |
| 7 | Publicidad de comercios | Los perfiles que armará Ariel podrían mostrar cuotas o financiación | Regla de contenido en el panel: solo productos a precio general. Campo de texto con advertencia y lista de control antes de publicar |
| 8 | Aprobación inmediata | El audio la contrasta con la tarjeta de crédito | Con el recibo vigente cargado, el sistema ya pre-evalúa en el acto; el modo «un clic» deja la aprobación casi instantánea. Es el mejor argumento de la etapa 2 |
| 9 | Descuento de contado | El escaneo debe mostrar el descuento del convenio | Campo nuevo por comercio con el descuento de credencial (v1.1) |
| 10 | Ariel administra todo | El documento 04 lo dejaba sin acceso a sueldos | Se mantiene: administra comercios, contenido y usuarios y ve la actividad de credenciales. No ve sueldos, recibos ni montos de compras salvo que la mutual lo decida. Los cambios críticos de configuración siempre los aprueba una persona distinta de quien los propone |

## 5. Plan comercial en dos etapas

### Etapa 1 — Identidad y comercios (lo que se ve y se usa desde el día 1)

- Sitio público renovado: directorio por rubro, buscador, información, contacto y afiliación.
- Cuentas de afiliados (importación del padrón y activación por WhatsApp) y de comercios (administrador y vendedores por sucursal).
- **Credencial digital con QR** que cambia cada pocos minutos, con foto y estado.
- **Escaneo en el comercio:** se ve nombre, foto, estado y el descuento de contado del convenio. Nunca DNI ni datos económicos.
- **Registro de uso de la credencial:** quién escaneó a quién y cuándo, sin montos. Da a la mutual su primera medición de uso sin sumar trabajo al comercio.
- Panel de administración (Ariel): afiliados, comercios, rubros, contenido, perfiles de comercio, usuarios y auditoría.
- Perfil de comercio personalizable (servicios de Ariel), con las reglas de publicidad.
- Modo demostración.

### Etapa 2 — Financiación y control (construida de antemano, apagada hasta el pago)

- Operación financiada completa: presupuesto, simulador, capacidad por recibo, aprobación, contraoferta, firma, retiro.
- Órdenes de compra por monto (cuando se aclare el modelo).
- **Registro de compras de contado** con monto y ticket.
- Liquidaciones por empresa y conciliación.
- Aprobación en un clic y avisos por WhatsApp oficial.

### Apagado hasta que la mutual lo pida

- **Pagos y contratos con comercios:** facturas, pago a 48 horas, descuento por pronto pago y convenios digitales.
- **Promociones.**

### Qué prompts del documento 14 corresponden a cada etapa

| Etapa | Prompts |
|---|---|
| Etapa 1 | P0, P1, P2, P3, P4, P5 (inicio, credencial y perfil), P6 (solo C1 y C2), P8, P10 (comercios, usuarios, auditoría e interruptores), P11 (credencial QR y activación de afiliados), P12, P13 (parte de credencial), P14 |
| Etapa 2 | P5 (A2, A3, A4, A6), P6 (C3, C4, C5), P7, P9, P10 (planes, reglas, plantillas, cambios pendientes), P11 (OTP y PDF), P13 (escenarios financieros) |

## 6. Interruptores de módulo: cómo funcionan

Sí se puede, y se hace en la base de datos, no solo en la pantalla. Un módulo apagado no se puede usar aunque alguien llame a la función directamente.

| Interruptor | Etapa 1 | Etapa 2 | Qué apaga |
|---|---|---|---|
| `modulo.credencial_qr` | Sí | Sí | Credencial y escaneo |
| `modulo.registro_uso_credencial` | Sí | Sí | Registro de escaneos |
| `modulo.compras_contado` | No | Sí | Registro de compras de contado |
| `modulo.financiacion` | No | Sí | Operaciones financiadas |
| `modulo.ordenes_consumo` | No | Cuando se defina | Órdenes de compra por monto |
| `modulo.liquidaciones` | No | Sí | Planillas por empresa |
| `modulo.pagos_comercio` | No | No (después) | Facturas, pago a 48 hs, descuento por pronto pago, convenios |
| `modulo.promociones` | No | No | Promociones |

Reglas:
- Son parámetros críticos con doble control: **los propone quien tenga el permiso** (por defecto tesorería o el super admin) **y los aprueba otra persona**. Si la mutual lo decide, se le puede dar a Ariel el permiso de proponer; la matriz de permisos es configurable.
- Permiten fecha de activación programada («se prende el 1 de diciembre»).
- Opcionalmente se pueden activar **por comercio** para el piloto (3 a 5 comercios).
- Con `pagos_comercio` apagado, la operación se cierra al confirmar el retiro y al cobrarse las cuotas, sin factura ni pago; el comercio solo confirma. Es lo que hoy la mutual hace por fuera del sistema.
- La interfaz oculta lo apagado; la base lo rechaza con el mensaje «Este módulo todavía no está habilitado».

### Lo que ya está implementado (SQL 07, v1.1)

| # | Cambio | Implementación |
|---|---|---|
| 1 | Interruptores de módulo, globales y por comercio | Ocho parámetros `modulo.*`, `fn_modulo_activo`, `rpc_modulos_activos` y `rpc_set_modulo_comercio`. Aplicados en funciones y triggers |
| 2 | Cierre sin pagos a comercios | Transición `entregada → cerrada` y trigger de cierre al conciliar |
| 3 | Registro de compras de contado | Tabla `compras_contado`, `rpc_registrar_compra_contado`, `rpc_anular_compra_contado`, bucket `tickets-contado` |
| 4 | Registro de uso de la credencial | Tabla `uso_credencial` (solo inserción) y `rpc_identificar_afiliado` actualizada |
| 5 | Descuento de contado por comercio | Columnas en `comercios`, visibles en el escaneo y en el directorio público |
| 6 | Presupuesto cargado por la secretaría | `rpc_crear_operacion_mutual`, `rpc_solicitar_en_oficina`, bucket `presupuestos` |
| 7 | Avisos al personal | Trigger sobre el historial de estados (nueva solicitud y retiro confirmado) |
| 8 | Retiros pendientes | `rpc_pendientes_retiro` |
| 9 | QR por operación | **Pendiente de construir** en la aplicación (función de borde `orden-qr`, prompt P11) |
| 10 | Órdenes de compra por monto | **Reservado**: el interruptor existe pero la lógica espera las respuestas de la sección 9 |

Probado con 190 verificaciones automáticas.

## 7. Registrar el contado: fricción gradual

La mutual dijo que en el contado **no interviene**. Registrar cada venta le agrega trabajo al comercio, y el comercio no recibe nada a cambio. Si se exige de golpe, la adopción cae.

Recomendación en tres pasos:

1. **Etapa 1:** solo se registra el escaneo de la credencial (1 gesto que el comercio ya hace para dar el descuento). La mutual ya ve quién usa el convenio y cuánto.
2. **Etapa 2, comercios piloto:** además se pide monto y foto del ticket, en menos de 10 segundos. A cambio, el comercio ve su propio reporte (ventas con credencial, por día).
3. **Después:** si la mutual lo quiere, se vuelve obligatorio por convenio.

Esto responde a tu idea de control sin romper la relación con los comercios.

## 8. Riesgos del plan comercial y cómo cubrirte

No soy abogado: lo que sigue es práctica comercial para conversar con un asesor tuyo.

1. **Construir la etapa 2 antes de cobrarla.** Es una inversión sin compromiso. Opciones:
   - Construirla recién después del acuerdo y de un anticipo.
   - Construirla ya, pero **mostrarla desde tu propia demo** con datos ficticios y **desplegarla en el entorno de la mutual solo al cobrar**.
   - Si se despliega con interruptores, que el contrato diga que activar un módulo sin pagarlo es un incumplimiento. Ojo: si el código ya está en su sistema, técnicamente pueden activarlo.
   Mi recomendación es la segunda.
2. **Contrato por escrito, por etapa:** lista cerrada de entregables, criterios de aceptación, plazos, cantidad de rondas de cambios, y qué cuenta como cambio de alcance. La mutual reconoce que sigue ajustando procesos: sin esto, el alcance se mueve solo.
3. **Pago por hitos:** anticipo al firmar y saldo contra entrega de cada etapa.
4. **Titularidad:** las cuentas de Supabase, dominio y hosting a nombre de la mutual (o con traspaso al finalizar). Definí si les cedés el código o les das una licencia de uso.
5. **Costos recurrentes que no están en el precio único:** Supabase (para respaldos conviene un plan pago; verificá el precio vigente), dominio, hosting, y WhatsApp oficial si se activa. Convienen en un **abono mensual de mantenimiento y soporte**, separado del desarrollo.
6. **Pesos e inflación:** presupuesto con validez corta y una cláusula de actualización para la etapa 2 si se firma después. Los precios en pesos pierden valor entre la propuesta y el cobro.
7. **Alcance contra precio en la etapa 1:** incluye sitio, tres tipos de usuarios, panel, importador, QR, seguridad y demostración. Estimá tus horas con los prompts del documento 14 (según el mapa de la sección 5) y verificá que el margen alcance. Si no, recortá la etapa 1 a lo que se ve y se usa.
8. **Responsabilidad sobre los datos:** vas a construir y Ariel va a operar un sistema con DNI, fotos y, en la etapa 2, sueldos. La mutual debe figurar como responsable de los datos, con acuerdo de confidencialidad firmado. Es requisito legal aparte (Ley 25.326).
9. **Acuerdo entre vos, Ariel y la mutual:** quién cobra qué, quién responde ante errores y quién tiene el contacto con la mutual. Si Ariel administra todo, conviene que quede escrito.

## 9. Preguntas para la próxima charla con la mutual

La mutual dijo que más adelante va a explicar otras modalidades. Estas son las preguntas para ese momento (no para mandar ahora):

**Contado**
1. El descuento de contado, ¿es un porcentaje fijo por comercio o cambia por rubro o producto? ¿Quién lo controla hoy?
2. Al escanear la credencial, ¿qué necesita ver el comercio para dar el descuento?
3. ¿Aceptarían que cada venta de contado quede registrada con monto y ticket? ¿Qué beneficio pedirían los comercios a cambio?

**Crédito con presupuesto**
4. El presupuesto de lista, ¿lo emite el comercio en papel o en PDF? ¿La mutual lo conserva?
5. La orden de compra de un crédito, ¿autoriza un producto y un precio, o un monto?
6. ¿Les interesa una aprobación inmediata cuando el recibo ya está cargado y vigente, como una tarjeta?
7. ¿Con qué frecuencia actualiza el recibo cada afiliado?

**Órdenes de compra por monto**
8. ¿Qué 2 o 3 comercios las usan?
9. ¿La orden es por un monto exacto o hasta un tope? ¿Se puede usar en varias visitas? ¿Vence?
10. Si el afiliado gasta menos, ¿se cobra el monto de la orden o lo gastado?
11. ¿Cómo y cuándo cobra el comercio estas órdenes? ¿Qué registra al cerrar (monto, ticket)?

**Contratos y publicidad**
12. ¿Qué es hoy el «contrato» con cada comercio (convenio firmado)? ¿Vence, se renueva, qué incluye?
13. ¿Qué exactamente pueden publicar los comercios y quién lo aprueba?
14. ¿Hay otras modalidades además de estas tres?

## 10. Orden recomendado desde acá

> **Para empezar ya la Etapa 1:** documento `18_ARRANQUE_ETAPA_1.md`.

1. **Ahora:** Stitch (documento 17) para armar las pantallas de la etapa 1 y mostrarlas.
2. **En paralelo:** probar el SQL en un proyecto real de Supabase (documento 15, hallazgo 4).
3. **Después de la demostración:** pedir las respuestas de la sección 9 que sean posibles y cerrar el contrato por etapas.
4. **Luego:** el SQL v1.1 ya está hecho (documento 11); queda probarlo en un Supabase real y recién entonces correr los prompts de Antigravity de la etapa 1.
5. **Etapa 2:** construir y probar contra la demo; desplegar al cobrar.
