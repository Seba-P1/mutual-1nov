# 25 · Etapa 2 — Prompts para Antigravity

Versión 2 · diciembre de 2026 · **Ajustados a la reunión con Claudio (documento 30):** el comercio solicita; la firma principal es en papel en la mutual; la factura es obligatoria; el contado queda afuera. Once prompts, en orden, para construir la Etapa 2 sobre lo que ya existe. Reemplazan a los prompts P5 a P10 del documento 14 (que quedan como referencia) y usan lo aprendido en la Etapa 1: **evidencia obligatoria** y **revisión visual con capturas**.

Antes de empezar: aplicar los **documentos 28 (SQL 10 versión 2) y 32 (configuración inicial)** y haber resuelto las correcciones del documento 31. La Etapa 1 tiene que haber pasado el documento 22 (sección 8) y estar desplegada y estable.

---

## 1. Cómo usarlos

1. Pegar primero la **regla global** (`AGENTS.md`) y, debajo, el **bloque complementario de la Etapa 2** (sección 2).
2. Pegar **un prompt por vez**, en orden. No pasar al siguiente sin revisar la evidencia.
3. Después de cada prompt, ejecutar el **Agente Auditor** (documento 14, sección 3) con ese módulo.
4. Si algo contradice los documentos 23 y 24, **los documentos mandan**: pedirle a Antigravity que lo corrija, no que lo justifique.

Los nombres de rutas de la Etapa 1 (por ejemplo `/directorio`, `/afiliarse`) se mantienen. Para las pantallas nuevas se usan las rutas del documento 19, sección 6.

## 2. Bloque complementario de la Etapa 2 (agregar a `AGENTS.md`)

```text
## Reglas adicionales de la Etapa 2 (dinero real)
- NUNCA ejecutar SQL contra la base de producción ni contra ninguna base: mostrar los comandos y yo los ejecuto.
- Las migraciones existentes (001 a 007) no se modifican. Los cambios de la base van en migraciones nuevas y solo
  si yo los pido.
- Ninguna cifra de dinero se calcula ni se redondea fuera de la base. La pantalla recibe el valor y lo formatea.
- Toda acción que mueve dinero o estados llama a una función rpc_* a través de src/lib/rpc, con validación zod de
  la entrada y de la respuesta, y traduce los errores con el diccionario de errores.
- Los mensajes de WhatsApp no llevan montos, sueldos ni datos personales más allá del nombre.
- Al vendedor nunca se le muestra DNI, sueldo, límite mensual, cuotas ni lo que eligió el afiliado.
- El afiliado ve su límite mensual, nunca su sueldo. El administrador de plataforma no ve montos de contado,
  sueldos, recibos ni solicitudes de afiliación.
- Cada tarea termina con: archivos creados o modificados, cómo probarlo, capturas (escritorio y celular, claro y
  oscuro), resultado de pnpm verificar y una lista de lo que quedó pendiente. Sin evidencia, la tarea no está hecha.
- Respetar el documento 24 (especificación funcional) y el documento 03 (UX). Si hay una diferencia, avisar.
```

---

## E2-A · Base de datos y contratos

```text
[Leer AGENTS.md, documentos 04, 24 (secciones 8, 10.5, 12 y 15) y 28]

Objetivo: incorporar la migración de la Etapa 2 y dejar listos los contratos de acceso a datos.

Contexto: el SQL 10 (documento 28) agrega: órdenes de compra por monto (rpc_crear_orden_consumo,
rpc_registrar_uso_orden), importación de compromisos anteriores (rpc_importar_compromisos_previos), cola de
WhatsApp (fn_whatsapp_pendientes, fn_whatsapp_marcar), avisos de recibos y vencimientos, y rpc_simular_plan.
No agrega tablas nuevas. Agrega columnas: operaciones.tipo, monto_utilizado_centavos, ticket_numero, ticket_path,
referencia_externa; comercios.acepta_ordenes_consumo; notificaciones.whatsapp_estado, whatsapp_enviado_en,
whatsapp_error, whatsapp_intentos.

Tareas:
1. Copiar el SQL del documento 28 a supabase/migrations/008_etapa2.sql SIN modificarlo. El de pruebas (documento 29)
   a supabase/demo/011_pruebas_etapa2.sql. No ejecutar nada.
2. Actualizar los scripts de verificación de migraciones y de la base: ahora deben esperar 49 tablas con RLS,
   46 funciones rpc_*, 38 capacidades, 36 parámetros, 8 buckets y 11 reglas de control.
3. Actualizar src/types/db.types.ts con las columnas y funciones nuevas (si no hay CLI conectada, a mano).
4. Envoltorios en src/lib/rpc: ordenes.ts (crearOrdenConsumo, registrarUsoOrden), compromisos.ts
   (importarCompromisosPrevios con modo validar y confirmar), y simularPlan en configuracion.ts. Esquemas zod de
   entrada y respuesta en lib/validacion.
5. Agregar al diccionario de errores y a los mensajes los códigos del documento 24 (sección 15). Prueba unitaria
   que verifique que todo código MUTUAL_ citado en los documentos 03 y 24 tiene texto.
6. Pruebas unitarias de cada envoltorio con el cliente simulado.
7. Redactar los comandos exactos (para ejecutar yo) para aplicar la migración 008 y las pruebas SQL 09 y 11 en un
   proyecto de prueba, y el resultado esperado (222 y 69 verificaciones).

Evidencia requerida: pnpm verificar en verde; lista de envoltorios con su función y su esquema; prueba de
códigos de error; los comandos para correr el SQL.
```

## E2-B · Funciones de borde y tareas programadas

```text
[Leer AGENTS.md y documentos 19 (sección 8), 24 (secciones 6, 7 y 13)]

Objetivo: las funciones del servidor que necesitan secretos.

Funciones (supabase/functions, con código común en _shared):
1. otp-enviar: recibe el id de una operación aprobada; verifica con el JWT que el llamador es el afiliado dueño;
   pide el código a la base con fn_generar_otp (service_role) y lo envía por WhatsApp. Nunca registra el código,
   el teléfono ni el DNI.
2. whatsapp-despachar: tarea cada minuto. Lee fn_whatsapp_pendientes, envía con la plantilla que corresponde al
   tipo de aviso (tabla de plantillas del documento 24, sección 13.2) y marca con fn_whatsapp_marcar.
3. autorizacion-pdf: genera el PDF de la autorización con el texto de la plantilla vigente (pdf-lib), lo guarda en
   el bucket autorizaciones con la ruta {afiliado_id}/{operacion_id}.pdf.
4. vencer-operaciones: tarea cada hora que llama a fn_vencer_operaciones. Autenticada con un secreto propio.
5. QR de la operación (orden-qr y orden-verificar): usar el MISMO mecanismo de firma que la credencial de la
   Etapa 1, con un prefijo de contexto distinto para que un token no sirva en el otro. Si hace falta una función de
   borde, justificarlo.

Reglas:
- Proveedor de WhatsApp detrás de una interfaz con dos implementaciones: "consola" (desarrollo: escribe el mensaje
  en el log sin datos personales) y "real" (se configura con variables de entorno). Cambiar de proveedor no toca
  la lógica.
- CORS cerrado a los dominios propios; validar el JWT y la capacidad antes de usar service_role.
- Límite de intentos persistente por usuario e IP. Formato de respuesta uniforme.
- El secreto de los QR NO es la clave service_role.
- Documentar los comandos para desplegar y para cargar los secretos (supabase secrets set) y cómo programar las
  tareas. Los ejecuto yo.

Evidencia requerida: pruebas de cada función (token falso, token vencido, usuario ajeno, operación en otro estado);
revisión de que ningún log contiene datos personales; comandos de despliegue.
```

## E2-C · Configuración

```text
[Leer AGENTS.md y documentos 02, 03 (sección S7) y 24 (sección 12)]

Objetivo: el panel de configuración completo, bajo doble control.

Pantallas en /panel/configuracion: parámetros, planes con simulador, reglas de control, plantillas, cambios
pendientes, comercios (planes habilitados, topes, ofrece órdenes por monto, descuento de credencial), módulos
(con activación por comercio), calendario (empresas y feriados) y roles.

Reglas:
- Todo cambio crítico se propone (rpc_proponer_parametro y equivalentes) y lo aprueba otra persona
  (rpc_aprobar_cambio). Nadie aprueba lo que propuso. La pantalla muestra el «antes y después» y la fecha de
  entrada en vigencia.
- Una versión aprobada no se edita: se clona.
- Simulador de planes lado a lado con rpc_simular_plan (funciona con planes en borrador). Mostrar cuota, total y
  costo financiero, y un aviso fijo: «Es una simulación. Las condiciones de cada operación quedan congeladas al
  solicitarla».
- El control de capacidad mensual aparece bloqueado (no se puede desactivar ni relajar).
- Pantalla de módulos: al activar modulo.pagos_comercio, advertir que las operaciones ya entregadas sin factura
  quedarán sin pago y pedir confirmación.
- Plantillas: editor con las variables permitidas del documento 24 (sección 6.2), vista previa con datos de ejemplo
  y rechazo de variables desconocidas.
- Los parámetros se muestran agrupados, con su rango válido y descripción en lenguaje simple.

Criterios: un usuario sin la capacidad correspondiente no ve la pantalla; el administrador de plataforma no ve
sueldos ni solicitudes de afiliación.

Evidencia requerida: capturas de cada pantalla; prueba de doble control (proponer y aprobar con el mismo usuario
falla); prueba del simulador con la comparación del documento 24, sección 12.
```

## E2-D · Recibos de sueldo y capacidad

```text
[Leer AGENTS.md y documento 24 (sección 2)]

Objetivo: que el sueldo neto de cada afiliado quede verificado.

Afiliado (/afiliado/perfil): subir recibo con selector de mes (últimos 3), cámara o archivo (JPG, PNG, WebP o PDF,
hasta 10 MB), compresión del lado del cliente a 1600 px, vista previa y estado («En revisión», «Verificado»,
«Rechazado: motivo»). Mostrar su límite mensual (nunca el sueldo) y «Falta actualizar tu recibo» si venció.

Secretaría (/panel/recibos): cola de recibos pendientes, visor con URL firmada, campos de sueldo neto y otros
descuentos (solo si el parámetro lo pide), botones Verificar (rpc_verificar_recibo) y Rechazar (motivo
obligatorio con motivos frecuentes, rpc_rechazar_recibo).

Reglas: sueldos y recibos solo visibles para la secretaría y el super admin; las URLs firmadas vencen a los 60
segundos; nada de esto en el almacenamiento local ni en los registros del servidor.

Evidencia requerida: capturas en celular y escritorio; prueba de acceso (un vendedor, un afiliado ajeno y el
administrador de plataforma no pueden leer recibos); prueba de que el sueldo no aparece en ninguna respuesta que
llegue al afiliado.
```

## E2-E · El comercio cotiza y solicita

```text
[Leer AGENTS.md y documentos 24 (secciones 3 y 4) y 30, documento 03 (pantalla C3)]

Objetivo: que el comercio, con el afiliado presente, cargue la compra, elija la financiación y la envíe a la
mutual. El afiliado NO necesita usar la aplicación para comprar.

Comercio (/comercio/cotizar): identificar al afiliado (QR o DNI, ya existe), cargar ítems (descripción, cantidad,
precio) con rpc_crear_operacion, mostrar los planes disponibles (rpc_planes_disponibles) y, al elegir las cuotas,
la cuota y el total con rpc_simular (espera de 250 ms, cancelar la consulta anterior). Botón «Enviar a la mutual»
(rpc_solicitar_en_comercio). Al vendedor NUNCA se le muestra DNI, sueldo, límite, capacidad ni cuotas ajenas.
Si el afiliado está en período de espera, el escaneo ya lo dice y no se puede cotizar (MUTUAL_AFILIADO_EN_ESPERA).

Afiliado (opcional, /afiliado/compras): ver sus solicitudes y su estado. No elige cuotas en su celular.

Mutual: la secretaría también puede crear la operación en la oficina (documento 24, sección 3.2) cuando llega
un afiliado con un producto y el precio ya definidos.

Reglas: ninguna cifra se calcula en la pantalla; botones de 48 px; el estado se actualiza con sondeo cada 15 s.

Evidencia requerida: capturas; prueba de punta a punta de «cotiza y solicita»; prueba de que el vendedor no recibe
datos financieros del afiliado; prueba del afiliado en período de espera.
```

## E2-F · Aprobación y presupuesto en la oficina

```text
[Leer AGENTS.md y documento 24 (secciones 3.2 y 5), documento 03 (pantalla S5)]

Objetivo: la cola de aprobación de la secretaría.

/panel/aprobaciones: lista a la izquierda (más antiguas primero, con espera visible) y detalle a la derecha con
los controles de rpc_preevaluar (resultado, detalle, severidad), las condiciones solicitadas, el compromiso mes por
mes y el veredicto. Acciones: Aprobar (rpc_aprobar), Contraoferta (rpc_proponer_contraoferta con vista previa de la
cuota y de la capacidad), Rechazar (motivo obligatorio). Atajos A, C y R, y flechas para moverse.

Modo de aprobación: leer aprobacion.modo. En «semiautomatico», los casos con todos los controles aprobados y por
debajo del monto máximo muestran un botón destacado «Aprobar», sin motivo. En «manual», todo es explícito. Es un
cambio de interfaz: la base sigue exigiendo que alguien llame a rpc_aprobar.

Presupuesto en la oficina (/panel/presupuestos/nuevo): elegir afiliado y sucursal, cargar ítems, adjuntar la foto
del presupuesto (bucket presupuestos), elegir plan y cuotas en nombre del afiliado presente
(rpc_crear_operacion_mutual y rpc_solicitar_en_oficina).

También: firma en papel (subir el escaneo, rpc_registrar_firma_papel), anulación (solo con la capacidad
correspondiente, con motivo) y la vista de operaciones por vencer.

Evidencia requerida: capturas; prueba de que dos aprobaciones simultáneas del mismo afiliado no superan el tope
(la segunda falla con el motivo de capacidad); prueba de los atajos.
```

## E2-G · Convenio, retiro y entrega

```text
[Leer AGENTS.md y documentos 24 (secciones 6 y 7) y 30, documento 03 (pantallas C4 y C5)]

Objetivo: del convenio firmado en la mutual a la compra entregada con su factura.

Firma (secretaría, /panel/operaciones/[id]): cuando la operación está aprobada, mostrar el convenio generado con
botón «Descargar PDF para imprimir» (función de borde autorizacion-pdf), y «Registrar firma» que sube el escaneo
del convenio firmado (rpc_registrar_firma_papel). La firma con código por WhatsApp NO se construye ahora.

Comercio (C4 y C5): al firmarse, el vendedor y el administrador reciben el aviso «Retiro habilitado». Lista «Para
retirar» (rpc_pendientes_retiro); abrir el retiro por la lista; mostrar foto, nombre y estado; escribir el DNI
(rpc_validar_retiro) con el contador de intentos; «Entregado» (rpc_confirmar_entrega), que SOLO se habilita después
de cargar la factura individual: número, fecha, importe y foto. Sin factura no hay entrega. Retira un familiar solo
si está habilitado (rpc_habilitar_familiar).

Reglas: el botón de entrega queda deshabilitado hasta que haya factura e identidad validada; las fotos con URL
firmada de 60 segundos; mostrar si la factura quedó «conforme» o «con diferencia».

Evidencia requerida: capturas; prueba de punta a punta (aprobada, convenio, firma, retiro, entrega con factura);
prueba de que sin factura no se puede entregar; prueba de los cinco intentos de DNI y del bloqueo.
```

## E2-H · Liquidaciones y compromisos anteriores

```text
[Leer AGENTS.md y documento 24 (sección 10), documento 19 (reglas de exportación)]

Objetivo: la planilla mensual por empresa y la importación de lo que los afiliados ya debían.

Liquidaciones (/panel/liquidaciones): generar por empresa y mes (rpc_generar_liquidacion), revisar líneas por
afiliado con arrastres, exportar (Excel, CSV y PDF desde un route handler del servidor, con una librería liviana
que no llegue al cliente) y enviar (rpc_enviar_liquidacion, con confirmación explícita porque bloquea las
cuotas). Depósito (rpc_registrar_deposito con comprobante). Conciliación: tabla editable con lo informado por
afiliado y dos sumas visibles (informado y depositado); el botón no se habilita si no coinciden
(rpc_conciliar_liquidacion). Mostrar el estado final y las diferencias que pasan al mes siguiente.

Formato de la planilla: documento 24, sección 10.4.

Compromisos anteriores (/panel/afiliados/compromisos): subir CSV o Excel con las columnas del documento 23,
sección 4; paso «Validar» (rpc_importar_compromisos_previos con confirmar=false) que muestra los errores por fila;
paso «Confirmar» (confirmar=true) solo habilitado sin errores; resumen por empresa para comparar contra la planilla
anterior. Pasar los montos de pesos a centavos en un único lugar con prueba unitaria (coma decimal argentina).

Evidencia requerida: capturas; prueba de la conciliación con coincidencia, sin coincidencia y con diferencia;
prueba de que una planilla enviada no se puede regenerar; prueba de la importación con errores, correcta y
repetida (no duplica); prueba unitaria de la conversión de montos.
```

## E2-I · Órdenes por monto

```text
[Leer AGENTS.md y documento 24 (sección 8)]

Objetivo: el circuito de las órdenes de compra por monto. La mutual NO registra las compras en efectivo: no
construir pantallas de contado (documento 30).

En el panel, crear la orden (rpc_crear_orden_consumo: afiliado, sucursal, monto) y seguir el circuito de
aprobación, convenio y firma. En el comercio, la orden aparece en «Para retirar» con su monto autorizado; tras
validar el DNI, «Registrar uso» pide monto gastado, número y foto del ticket (rpc_registrar_uso_orden). Mostrar el
resultado: autorizado, usado y si se recalcularon las cuotas. La ficha del comercio incluye el interruptor
«Recibe órdenes por monto».

Reglas: respetar los parámetros ordenes.* y los mensajes del documento 24, sección 15.

Evidencia requerida: capturas; prueba de una orden gastando menos (cuotas recalculadas), el monto exacto, exceder
el monto, falta de ticket y cierre por la entrega común (debe fallar).
```

## E2-J · Reportes, exportaciones y avisos

```text
[Leer AGENTS.md y documento 24 (secciones 13 y 14)]

Objetivo: lo que la mutual necesita para controlar y lo que los afiliados necesitan para enterarse.

Reportes (/panel/reportes): los del documento 24, sección 14, con filtros por fecha y exportación del lado del
servidor, que respeta los filtros de la pantalla. Reporte de anomalías: compras de contado atípicas, mismo
afiliado y comercio con frecuencia alta, escaneos repetidos. Tablero de tiempos de aprobación y de capacidad
utilizada.

Avisos: centro de avisos del afiliado (leídos y no leídos, enlace a la operación) y campana del personal con el
conteo. Indicador del estado de WhatsApp en el panel de módulos (pendientes, enviados y con error en las últimas 24
horas, usando consultas agregadas sin datos personales).

Reglas: las exportaciones nunca incluyen sueldos para roles que no los ven; las librerías de Excel y PDF solo en
route handlers.

Evidencia requerida: capturas; archivos de ejemplo exportados; medición de que ninguna librería de exportación
llegó al paquete del cliente.
```

## E2-K · Seguridad, pruebas de punta a punta y ensayo

```text
[Leer AGENTS.md y documentos 15, 22 y 26]

Objetivo: demostrar que la Etapa 2 es segura y funciona.

Tareas:
1. Revisión de seguridad con el Agente Auditor sobre todo lo nuevo: acceso cruzado entre zonas, datos que ve cada
   rol, entradas sin validar, secretos en el cliente, registros con datos personales, cabeceras, límites de
   intentos persistentes y captcha.
2. Pruebas de punta a punta (Playwright, Chromium) de los 12 recorridos del documento 26, sección 4, con usuarios
   de prueba reales.
3. Matriz de permisos automatizada: cada rol contra cada ruta y cada función (resultado esperado en el documento
   04), sin excepciones.
4. Mediciones: peso del JavaScript inicial por zona (menos de 170 KB en afiliado y comercio, menos de 250 KB en el
   panel), tiempo de generación de una planilla de 600 líneas (menos de 5 segundos) y accesibilidad (sin
   violaciones graves).
5. Despliegue en un entorno de ensayo con HTTPS y la demo cargada (demo_etapa(2)) y una guía para recorrerlo
   en un celular real.
6. Informe final: qué pasó, qué falló, qué quedó pendiente. Sin marcar nada como completo sin evidencia.

Evidencia requerida: el informe con capturas, salidas de pruebas y mediciones; lista de hallazgos por gravedad.
```

---

## 3. Después de los once prompts

Con el entorno de ensayo andando se sigue el documento 26 (UAT y ensayo en paralelo) y, con la lista de salida del documento 23 cumplida, se pasa a la Ola 1 (piloto).
