# Plan funcional v1.1 — Plataforma digital de la Mutual Unidad 1º de Noviembre

Versión 1.1 · 13 de octubre de 2026 · Borrador para revisión.

Archivos relacionados: `02_MOTOR_DE_CONFIGURACION.md` (detalle de todo lo configurable).

**Cambios respecto de la v1:**

- Todo lo que estaba como pendiente o supuesto pasa a ser un **parámetro configurable** con valor por defecto (sección 14). No hace falta preguntarle a la mutual antes de construir: se valida mostrándole la plataforma con datos de ejemplo.
- Se agrega la configuración desde el panel (planes, tasas, reglas, comercios, calendario, plantillas) y la personalización de la compra en tres niveles.
- Se agrega la contraoferta automática cuando una operación no entra en la capacidad del afiliado.
- La demo con datos ficticios pasa a ser parte del plan (sección 12).

---

## 1. Resumen ejecutivo

La mutual financia compras de sus afiliados en comercios adheridos y cobra las cuotas descontándolas del recibo de sueldo, a través de la empresa empleadora. Hoy el circuito depende del papel: presupuesto del comercio, trámite en la oficina, autorización firmada, factura del comercio y una planilla de Excel por empresa.

La plataforma digitaliza ese circuito de punta a punta: cotización del comercio, simulación y solicitud del afiliado, pre-evaluación automática de la capacidad de compra, aprobación de la secretaria, retiro con validación de identidad, factura, pago al comercio en 48 hs hábiles y liquidación mensual por empresa. También reemplaza el Excel de control y renueva el sitio público. Todas las reglas se configuran desde el panel.

Escala de referencia: unos 620 afiliados activos (20 a 60 años), unos 70 comercios y al menos 60 autorizaciones por mes. Es un volumen chico. El riesgo del proyecto no es técnico: es la exactitud de los cálculos y la adopción por parte de comercios y afiliados.

## 2. Qué cambió respecto de las hipótesis iniciales

- Los descuentos de contado no pasan por la mutual. Cada afiliado los acuerda con el comercio. El problema real es el circuito financiado, no la fotocopia.
- El monto mensual no es un saldo que se consume. Es una capacidad de descuento: hasta el 20% del sueldo neto (según la mutual, tope legal) menos las cuotas ya comprometidas.
- Hay un tercer actor: la empresa empleadora. Descuenta la cuota del recibo y deposita a la mutual. Es la fuente típica de atrasos.
- La aprobación es una regla determinista (el 20%). El sistema puede calcularla y la secretaria confirma.
- Según el sitio actual, los afiliados son trabajadores de recolección y barrido, logística y transporte. Eso sugiere pocas empresas empleadoras.
- El padrón ya existe en un sistema interno, con foto solo del titular.
- El canal real es WhatsApp: la mayoría de los afiliados no usa email.

## 3. Alcance

### 3.1 Incluido en v1

- Sitio público renovado (inicio, nosotros, convenios por rubro, contacto, privacidad) reutilizando el contenido del sitio actual.
- Perfiles de afiliados (titular y grupo familiar) y credencial digital con QR.
- Comercios, sucursales y vendedores, con perfil básico.
- Motor de configuración: parámetros, planes y tasas, asignación por comercio, promociones, reglas de elegibilidad, calendario, plantillas, permisos y control de cambios.
- Operación financiada de punta a punta (sección 6.3), con personalización en tres niveles y contraoferta automática.
- Pago a comercios con control del plazo de 48 hs hábiles.
- Liquidación mensual por empresa, exportable a Excel y PDF.
- Búsqueda y filtros por fecha, día, afiliado, comercio, empresa y estado, con exportación.
- Auditoría de todas las acciones.
- Modo demostración con datos ficticios.

### 3.2 Fuera de v1 (el modelo de datos lo deja preparado)

- Perfiles enriquecidos de comercios (galería, campañas, contenido) para los servicios de diseño, foto y video.
- Portal para las empresas empleadoras.
- Notificaciones por la API oficial de WhatsApp (activable por parámetro).
- Lectura automática de facturas con OCR o LLM.
- Aprobación totalmente automática.
- Registro de compras de contado con monto y ticket (**construido**, se enciende en la etapa 2 con `modulo.compras_contado`).
- Roles personalizados desde la interfaz.

### 3.3 Lo que la plataforma no es

No reemplaza la contabilidad, que sigue en el estudio contable. Tampoco reemplaza en una primera etapa el sistema interno de padrón: se importa desde él.

### 3.4 Etapas e interruptores de módulo

Todo está construido en la base de datos, pero se habilita por etapas con interruptores que aplica la propia base: la etapa 1 (identidad, credencial QR, paneles y sitio) y la etapa 2 (financiación, contado, liquidaciones). Los pagos y contratos con comercios y las promociones quedan apagados hasta que la mutual los pida. Detalle en `16_ANALISIS_Y_PLAN_COMERCIAL.md` y `04_PERMISOS_Y_MODELO_DE_DATOS.md`.

## 4. Actores y permisos

Principio: mínimo privilegio. Los datos de sueldo son los más sensibles del sistema. Los permisos se definen como capacidades (ver `02_MOTOR_DE_CONFIGURACION.md`, sección 12).

- **Afiliado titular:** ve y gestiona su perfil, su credencial, sus solicitudes, sus cuotas y su historial. Acepta las operaciones.
- **Familiar autorizado:** puede retirar compras si el titular lo habilita (parámetro `familiares.pueden_retirar`).
- **Vendedor:** crea cotizaciones, valida identidad en el retiro, carga facturas y ve solo las operaciones de su sucursal. Nunca ve sueldos, capacidad de compra ni deudas del afiliado.
- **Administrador de comercio:** gestiona sucursales y vendedores de su comercio, y ve sus operaciones y pagos.
- **Secretaria:** verifica recibos, confirma o rechaza operaciones, hace contraofertas, gestiona el padrón y las liquidaciones.
- **Tesorería y comisión directiva (presidente y tesorero):** pagos a comercios, aprobación de cambios críticos de configuración, excepciones y reportes.
- **Super admin:** configura el sistema y aprueba cambios críticos. Recomendación: más de una persona con este rol, para que el doble control sea posible.
- **Administrador de plataforma (Ariel):** administra la plataforma completa: comercios, rubros, contenido, perfiles y usuarios, y ve la actividad de credenciales. Sin acceso a sueldos, recibos ni montos de compras, salvo que la mutual decida otra cosa.
- **Contador:** solo lectura de reportes exportados.
- **Empresa empleadora:** sin acceso en v1. Recibe las planillas exportadas.

## 5. Reglas de negocio

Las reglas siguientes están descritas con sus valores por defecto. Todas son parámetros configurables (ver `02_MOTOR_DE_CONFIGURACION.md`).

### 5.1 Capacidad mensual de descuento

- Capacidad = 20% del sueldo neto verificado (`afectacion.porcentaje_maximo`).
- Compromiso de un mes = suma de las cuotas ya vigentes en ese mes.
- Una operación nueva se aprueba solo si, para cada mes del plan, compromiso más cuota nueva no supera la capacidad. Hay que verificarlo mes por mes porque las cuotas existentes terminan en fechas distintas.
- Por defecto se usa el neto del último recibo cerrado, con vigencia de 45 días.
- El tope de afectación es un límite absoluto: ninguna excepción, rol ni modo de aprobación puede superarlo.

### 5.2 Tasas e interés

- Seed inicial según lo informado por la mutual: 3% mensual hasta 3 cuotas, 5% hasta 6 cuotas y 7% hasta 12 cuotas, sobre el precio de lista. Máximo 12 cuotas.
- El método de cálculo exacto no está confirmado. El sistema soporta interés simple sobre el precio de lista y cuota fija francesa; la mutual elige cuál activar al ver la comparación en la demo.
- Con 1.000.000 a 6 cuotas al 5% mensual: interés simple da un total de 1.300.000; cuota fija francesa da un total de ≈ 1.182.000.
- Dinero en centavos enteros; la última cuota absorbe la diferencia de redondeo.
- La app muestra siempre al afiliado: precio de lista, interés, total a pagar, cuota, meses de descuento y costo financiero total. La forma de informar tasas y costos debe validarla un asesor legal.

### 5.3 Calendario de cobro

- Cada empresa tiene una fecha de cierre de recibos. Una operación aprobada antes del cierre entra en la liquidación de ese mes. Después, en la siguiente.
- La primera cuota entra en la planilla de la liquidación vigente (`primera_cuota.meses_desde_liquidacion`, 0 por defecto): la empresa la descuenta del recibo de ese mes y la deposita a principios del mes siguiente.
- Las empresas, sus fechas de cierre y su contacto son datos del sistema.

### 5.4 Aprobación, contraoferta y excepciones

- Por defecto el modo es **manual**: el sistema calcula la pre-evaluación y la secretaria confirma con un clic, en el acto.
- Si no cumple la capacidad, el sistema calcula una **contraoferta**: más cuotas, anticipo mínimo necesario o monto máximo financiable. El afiliado debe aceptar cualquier cambio.
- Las excepciones están desactivadas por defecto. Si se activan, requieren motivo y confirmación de dos integrantes de la comisión directiva, y nunca pueden superar el tope de afectación.

### 5.5 Pago al comercio

- El comercio factura a la mutual con un descuento por pronto pago y la mutual paga dentro de las 48 hs hábiles (parámetro global, ajustable por comercio).
- El porcentaje de descuento por pronto pago se configura por comercio.
- El sistema compara la factura con la cotización aprobada (importe y producto) y marca diferencias antes de autorizar el pago.
- Tablero de vencimientos: operaciones entregadas con factura pendiente de pago y plazo restante.

### 5.6 Identidad en el retiro

- El vendedor ve foto, nombre y estado del afiliado, y tipea el DNI completo como segundo factor. El sistema valida que coincida. Sin esa validación no se habilita la entrega.
- Los datos personales no se le muestran al vendedor.
- Si retira un familiar: el padrón no tiene su foto. El titular lo habilita en la app y el vendedor valida el DNI del familiar contra esa lista.

### 5.7 Vigencia, precio congelado y anulaciones

- La autorización vale 7 días corridos (`autorizacion.vigencia_dias`). Vencida, hay que solicitarla de nuevo.
- Desde la aprobación, el precio y los ítems no se pueden modificar. Si cambian, se crea una nueva cotización.
- Al aceptar el afiliado, la operación guarda una copia congelada de todas las condiciones. Cambios posteriores de configuración no la alteran.
- Anulación antes de la entrega: libre, con motivo. Después de la entrega o con cuotas ya descontadas: devolución o nota de crédito, con ajuste de las cuotas futuras y movimiento registrado.
- Baja laboral o cambio de empresa con cuotas pendientes: el sistema marca la operación y la deja en una lista de seguimiento para la secretaria.

## 6. Flujos principales

### 6.1 Alta y activación del afiliado

1. La secretaria importa el padrón desde el sistema interno o carga el alta a mano.
2. El afiliado recibe un enlace por WhatsApp para activar su cuenta.
3. Valida su identidad (DNI y un dato del padrón) y crea su contraseña.
4. Queda activa su credencial con la foto del padrón.

### 6.2 Verificación del sueldo

1. El afiliado sube una foto o PDF de su último recibo, o la secretaria lo carga en la oficina.
2. La secretaria verifica y registra empresa, sueldo neto, período y fecha de verificación.
3. El sistema calcula la capacidad y la muestra solo al afiliado y a la secretaria.
4. El recibo queda en almacenamiento privado.

### 6.3 Compra financiada

1. **Cotización:** el vendedor identifica al afiliado (QR o DNI) y carga producto, precio de lista y las opciones de pago habilitadas para su comercio. Estado: borrador.
2. **Simulación y solicitud:** el afiliado recibe la cotización en su celular. Elige un plan predefinido o personaliza cuotas y anticipo dentro de los rangos permitidos. Ve cuota, total, interés, costo financiero total e impacto en su capacidad. Estado: solicitada. Las condiciones quedan congeladas.
3. **Pre-evaluación:** el sistema ejecuta los controles configurados (capacidad mes a mes, recibo vigente, comercio con cupo, etc.).
4. **Confirmación:** la secretaria aprueba, rechaza o hace una contraoferta, en el acto. Estado: aprobada (a la espera de la firma del afiliado) o rechazada.
5. **Autorización:** se genera el documento de autorización de descuento (PDF con cuotas y montos) y el afiliado lo acepta con un código por WhatsApp. Se guarda la evidencia (fecha, hora y dispositivo) y la versión de la plantilla legal. Estado: autorizada. Mientras no se confirme con las empresas y el asesor legal que aceptan este documento en lugar del papel firmado, la plataforma puede generar el PDF para imprimir y firmar.
6. **Retiro:** el afiliado va al comercio con su código y el vendedor valida su identidad (sección 5.6).
7. **Entrega y factura:** el vendedor confirma la entrega y sube la factura (foto o PDF, número e importe). Estado: entregada.
8. **Pago:** la mutual verifica la factura y paga dentro de las 48 hs hábiles. Estado: pagada al comercio.
9. **Cobro:** las cuotas pasan a la liquidación mensual de la empresa correspondiente.

Salidas laterales desde cualquier estado: rechazada, vencida o anulada, siempre con motivo.

### 6.4 Liquidación mensual por empresa

1. Antes del cierre de cada empresa, el sistema arma la planilla con afiliados, cuotas y montos del mes.
2. La secretaria revisa, exporta (Excel y PDF) y la marca como enviada.
3. La empresa descuenta y deposita. La tesorería registra el depósito recibido.
4. El sistema compara lo esperado con lo recibido y marca diferencias por afiliado.
5. Las diferencias pasan al mes siguiente con motivo registrado (error de la empresa, baja u otro).

Estados de la liquidación: borrador, enviada, depositada, conciliada o con diferencias.

### 6.5 Credencial digital

QR dinámico que cambia cada pocos minutos (`qr.rotacion_segundos`). El comercio lo escanea y ve foto, nombre y si el afiliado está activo. Cada escaneo queda registrado (quién, dónde y cuándo, sin montos) y el resultado muestra el descuento de contado del convenio. Las compras de contado con monto y ticket se registran con el módulo `modulo.compras_contado` (etapa 2). Reemplaza la fotocopia y evita que ex afiliados usen los convenios.

### 6.6 Cambio de configuración

1. Quien tiene la capacidad crea un borrador (nunca edita la versión activa).
2. El simulador muestra los números con ejemplos y el impacto.
3. Para cambios críticos, otro usuario con capacidad de aprobar lo revisa y aprueba.
4. Se programa la fecha de inicio. Al llegar, se activa y la versión anterior pasa a historial.
5. Las operaciones ya aceptadas no cambian.

## 7. Módulos y pantallas por rol

### 7.1 App del afiliado

Inicio (credencial QR, capacidad disponible y solicitudes en curso); cotizaciones recibidas; simulador de plan con personalización de cuotas y anticipo; mis operaciones con búsqueda por fecha; mis cuotas (calendario de descuentos); documentos (autorizaciones aceptadas); comercios adheridos por rubro; perfil y grupo familiar; notificaciones.

### 7.2 App del comercio

Inicio (operaciones del día, retiros pendientes y facturas por subir); escanear o buscar afiliado; nueva cotización; retiro y validación de identidad; cargar factura con la cámara; historial con filtros por fecha; estado de los pagos de la mutual; gestión de vendedores y sucursales (administrador de comercio).

### 7.3 Panel de la mutual (escritorio primero)

Tablero del día (por aprobar, por pagar y liquidaciones abiertas); cola de aprobación con pre-evaluación y contraoferta; afiliados (perfil completo, sueldo verificado, historial y cuotas); operaciones (búsqueda por fecha, día, afiliado, comercio y estado); comercios y sucursales (opciones de pago, topes, descuento por pronto pago y perfil); pagos a comercios; empresas y liquidaciones mensuales; reportes y exportaciones; auditoría; usuarios y roles.

**Sección Configuración:** parámetros globales; planes y tasas con simulador; promociones; reglas de elegibilidad y modo de aprobación; calendario (empresas, cierres, feriados); plantillas; permisos por rol; funciones activables; cambios pendientes de aprobación; historial de versiones.

### 7.4 Contenido público (administrador de plataforma)

Rubros, directorio de comercios, banners y novedades. Reutiliza los 18 rubros del sitio actual y sus fichas. El sitio actual tiene además un formulario de afiliación que muestra campos de comercio por error.

## 8. Modelo de datos conceptual

Entidades de negocio: persona (titular y familiares), empresa empleadora, recibo de sueldo, comercio, sucursal, vendedor, rubro, cotización e ítems, operación, cuota, liquidación mensual y sus líneas por afiliado, depósito de empresa, factura de comercio, pago a comercio, documento de autorización con evidencia de aceptación, excepción, notificación y registro de auditoría.

Entidades del motor de configuración: parámetros, planes, tramos, elegibilidad, asignación por comercio, promociones, reglas de control, feriados, plantillas, roles y capacidades, cambios de configuración y condiciones congeladas por operación. El detalle está en `02_MOTOR_DE_CONFIGURACION.md`, sección 15.

Principios:

- El dinero se guarda en centavos enteros.
- Ninguna cifra se calcula en el celular: todo se calcula en el servidor.
- Los movimientos no se editan, se corrigen con otro movimiento.
- Cada operación conserva una copia de las condiciones aplicadas.
- Toda configuración tiene versión y vigencia.
- Borrado lógico, no físico.

## 9. Seguridad y privacidad

- Reglas de acceso por fila (RLS) en todas las tablas, con matriz de permisos aprobada antes de escribir el SQL.
- Sueldos, recibos y cuotas: solo secretaria, tesorería, super admin y el propio afiliado. El vendedor nunca los ve.
- Fotos, recibos, facturas y autorizaciones en almacenamiento privado con enlaces firmados de corta duración.
- Autenticación: DNI y contraseña; código por WhatsApp para aceptar operaciones y recuperar la cuenta; doble factor obligatorio para secretaría, tesorería, super admin y administradores.
- Límite de intentos en la validación de DNI, con bloqueo temporal.
- Auditoría inmutable: quién vio, creó, aprobó o modificó qué y cuándo, incluida la configuración.
- Doble control en cambios críticos de configuración: nadie aprueba su propio cambio.
- Datos personales (Ley 25.326): minimizar, definir a la mutual como responsable, fijar plazos de conservación y revisar el registro de la base. Validar con un abogado.
- Respaldos automáticos y prueba de restauración antes de salir a producción.
- Acuerdo de confidencialidad para quienes administren la plataforma.

## 10. Arquitectura, diseño y decisión PWA

- Una sola aplicación web instalable (PWA) con zonas por rol (afiliado, comercio y panel) y el sitio público en la misma base de código. Mobile-first para afiliado y comercio; escritorio primero para el panel.
- Supabase: autenticación, Postgres con RLS, almacenamiento privado y funciones del servidor para los cálculos, la aprobación y la generación de PDF.
- Con este volumen no hace falta infraestructura compleja. El esfuerzo va a la exactitud, la auditoría y la experiencia de uso.
- Por qué PWA y no nativa: actualizaciones inmediatas, sin tiendas, una sola base de código, y cámara y lectura de QR disponibles. Si más adelante la mutual exige presencia en tiendas, se envuelve con Capacitor sin rehacer.
- Limitaciones a tener presentes: en iPhone el push exige instalar la PWA, el escaneo de QR usa una librería JS y el modo sin conexión es limitado.
- Diseño sobrio y liviano: tipografía del sistema, sin animaciones pesadas, listas paginadas, filtros indexados e imágenes optimizadas. El panel debe sentirse inmediato.

## 11. Notificaciones y WhatsApp

Los afiliados usan casi solo WhatsApp. En v1: notificaciones dentro de la app, push donde esté disponible y botones de compartir por WhatsApp (enlace de activación y cotización). La API oficial de WhatsApp para códigos y avisos queda detrás del parámetro `notificaciones.whatsapp_oficial`, desactivado por defecto. Con unas 60 operaciones por mes el costo es bajo, pero requiere cuenta verificada y plantillas aprobadas por Meta.

## 12. Demostración, migración y salida a producción

1. **Demo con datos ficticios:** la plataforma se muestra a la mutual con empresas, comercios, afiliados y operaciones de ejemplo (ver `02_MOTOR_DE_CONFIGURACION.md`, sección 16). La mutual puede cambiar el método de cálculo y el tope de afectación en vivo. De ahí salen las confirmaciones que hoy faltan.
2. Inventario del sitio actual: 18 rubros y sus comercios (datos y logos) en un archivo estructurado.
3. Importación del padrón desde el sistema interno y de la planilla Excel de control.
4. Piloto con 3 a 5 comercios y 1 o 2 empresas, en modo de aprobación manual.
5. Funcionamiento en paralelo con el Excel durante al menos 2 ciclos de liquidación, comparando cuota por cuota.
6. Capacitación a la secretaria y a los comercios piloto, con una guía corta por rol.
7. Plan de contingencia: si la plataforma no está disponible, se vuelve al circuito en papel.
8. Recién después, extensión al resto de los comercios.

## 13. Riesgos principales

- **Error de cálculo de cuotas o planillas:** implica descuentos incorrectos en recibos reales. Mitigación: pruebas con casos reales, período en paralelo y revisión de la secretaria antes de enviar.
- **Configuración mal cargada:** una tasa o un tope equivocados afectan operaciones nuevas. Mitigación: simulador, doble control, vigencia programada y vista de impacto.
- **Exceso de configurabilidad:** cada opción nueva agrega casos para probar. Mitigación: catálogo cerrado en v1 y lo abierto en v2.
- **Empresas que exijan autorización en papel:** la plataforma genera el documento para imprimir y se mide el impacto.
- **Venta ficticia o precios inflados entre afiliado y comercio:** factura obligatoria, comparación con la cotización, topes por comercio y alertas de patrones.
- **Adopción:** vendedores rotativos y afiliados sin hábito digital. Mitigación: cuentas por vendedor, camino asistido desde la oficina y guías cortas.
- **Marco legal sin cubrir:** no hay asesor legal ni respuesta sobre el INAES. Es requisito previo a la salida a producción.
- **Dependencia del sistema interno:** sin exportación ni API, la importación es manual.
- **Responsabilidad de quien construye:** definir en el contrato alcance, pruebas de aceptación y soporte.

## 14. Pendientes convertidos en parámetros

Como no se pueden hacer más preguntas por ahora, cada punto abierto pasa a ser un parámetro con valor por defecto. Se confirma o se cambia durante la demo.

| Pendiente | Parámetro o mecanismo | Valor por defecto | Cómo se valida |
|---|---|---|---|
| Fórmula de interés | Método del plan (`simple_sobre_lista` o `cuota_fija_francesa`) | Dos versiones del plan; una activa y otra en borrador | Comparación lado a lado en la demo |
| Base del 20% | `afectacion.base`, `afectacion.restar_otros_descuentos` | Neto del último recibo, sin restar otros descuentos | Ejemplos de la demo con la secretaria |
| Vigencia del recibo | `recibo.vigencia_dias` | 45 | Demo |
| Familiares | `familiares.pueden_retirar`, `familiares.pueden_comprar` | Retira con habilitación; no compra | Demo |
| Excepciones de la comisión directiva | `excepciones.habilitadas` | Desactivadas | Presidente y tesorero |
| Descuento por pronto pago | Condición por comercio | Cargado por comercio | Carga inicial con la mutual |
| Aceptación digital de la autorización | Plantilla y modo «PDF para firmar» | PDF para imprimir y firmar | Empresas y asesor legal |
| Empresas, cierres y feriados | Calendario | Ejemplos ficticios | Carga real con la mutual |
| Bajas laborales y devoluciones | Lista de seguimiento y anulación con ajuste | Seguimiento manual de la secretaria | Demo |
| INAES y asesor legal | Requisito previo a producción | — | Abogado antes del lanzamiento |
| WhatsApp oficial | `notificaciones.whatsapp_oficial` | Desactivado | Decisión de costo |
| Rol del administrador de plataforma | Capacidades del rol | Sin acceso a sueldos ni recibos | Decisión de la mutual |
| Formato del padrón y del Excel | Importador con vista previa | A definir al ver los archivos | Archivos de ejemplo sin datos reales |

## 15. Próximos entregables

1. Maquetación de las pantallas clave por rol (afiliado, comercio, panel y configuración) para validar el flujo.
2. Matriz de permisos y modelo de datos detallado.
3. SQL de Supabase por módulos: esquema, reglas de acceso, funciones de cálculo, motor de configuración, datos de demostración y pruebas.
4. Prompts para Antigravity por módulo, en orden de construcción.
5. Auditoría cruzada del plan, los SQL y los prompts antes de construir.
