# 14 · Auditoría cruzada — plan, SQL y prompts

Versión 1.1 · 15 de octubre de 2026 · Informe del Agente Auditor sobre los documentos 01 a 17.

Método: el SQL se ejecutó completo en PostgreSQL 16 con simulación de `auth` (`auth.uid()`, usuarios) y `storage`, y se corrieron 222 verificaciones automáticas (documento 13). Los documentos de plan y los prompts se revisaron contra el SQL ya probado.

**Lo que NO se probó** (honestidad sobre los límites): no se ejecutó sobre un proyecto real de Supabase; no hay pruebas de concurrencia real (solo revisión de código); no existen todavía la aplicación ni las funciones de borde; la fórmula de interés y los parámetros del negocio siguen sin confirmar por la mutual.

---

## 1. Defectos encontrados al probar y ya corregidos

| # | Defecto | Cómo apareció | Corrección |
|---|---|---|---|
| 1 | Alias ambiguo en la conciliación: el nombre `q` se usaba como variable y como alias de tabla | La prueba de conciliación abortó con «column reference is ambiguous» | Se renombró el alias |
| 2 | Las funciones disparadas por triggers (control de doble control, validación de plantillas) no podían ejecutarse por usuarios autenticados, porque se había revocado la ejecución pública | Prueba de inserción directa en planes: «permission denied for function» | Las funciones de trigger pasaron a `SECURITY DEFINER`. Además evita que un usuario con permiso de edición pero sin lectura saltee la verificación de plan aprobado |
| 3 | El orden de evaluación de un `INSERT` directo de un plan «aprobado»: el trigger de doble control actúa antes que la política RLS | Prueba de RLS | No es un defecto de seguridad (se bloquea igual). Se ajustó la prueba para verificar ambas barreras |
| 4 | El orden de reparto de un depósito entre cuotas del mismo mes no era determinista | Revisión del código de conciliación | Se ordena por mes, fecha de creación y número de cuota |
| 5 | **Carrera de aprobaciones**: dos operaciones del mismo afiliado aprobadas a la vez podían pasar ambas el control de capacidad y superar el 20% entre las dos | Revisión de concurrencia | Bloqueo por afiliado (`pg_advisory_xact_lock`) en `rpc_aprobar` y `rpc_responder_contraoferta` |
| 6 | Un DNI inexistente al identificar un afiliado lanzaba un error, y el error revertía el registro de auditoría de la consulta | Revisión de la auditoría | Ahora devuelve `{encontrado: false}` y la consulta queda registrada |
| 7 | Cualquier vendedor podía recorrer DNIs sin límite para obtener nombres y fotos | Revisión de superficie de ataque | Límite de 60 consultas por hora por usuario, con auditoría de cada consulta |
| 8 | Los intentos fallidos de código y de DNI se perdían por el rollback del error | Revisión de diseño | Esas funciones devuelven un resultado en lugar de lanzar el error, para que el intento quede registrado |

## 2. Inconsistencias entre documentos, ya corregidas

| # | Inconsistencia | Corrección |
|---|---|---|
| 1 | El documento 01 describía el cobro con un mes de demora extra (parámetro `primera_cuota.meses_desde_aprobacion` = 1), pero la mutual cobra a principios del mes siguiente con el recibo del mes de la planilla | Parámetro renombrado a `primera_cuota.meses_desde_liquidacion` con valor 0. Ajustados los documentos 01 y 02 |
| 2 | Faltaba el estado «autorizada» (firmada por el afiliado y lista para retirar) | Agregado a la máquina de estados y a los documentos |
| 3 | El documento 02 listaba una tabla `cambios_config` que duplicaba el registro de cada versión | Eliminada. Cada versión pendiente es el registro del cambio y la vista `v_cambios_pendientes` los junta |
| 4 | El documento 02 prometía doble control para los permisos por rol | Aclarado: en v1 los cambios de permisos son del super admin con auditoría; el doble control llega en v2 |
| 5 | Los escenarios de demostración del documento 02 usaban cifras que no coincidían con los datos cargados | Actualizados con los números reales de la demo |
| 6 | Se agregó el parámetro `retiro.validez_minutos` y el modo de redondeo `pesos`, no previstos en el documento 02 | Incorporados al catálogo |
| 7 | La demo incluía una promoción «sin interés hasta 3 cuotas», pero la mutual informó que no puede publicitar cuotas sin interés | Quitada de la demo y de los textos. El motor de promociones sigue existiendo, sin uso. Las pruebas crean su propia promoción interna |

## 3. Riesgos y pendientes que siguen abiertos

Gravedad estimada: **A** alta, **M** media, **B** baja.

| # | Gravedad | Hallazgo | Qué hacer |
|---|---|---|---|
| 1 | A | **Fórmula de interés sin confirmar.** El sistema soporta interés simple y cuota fija francesa, pero la mutual debe elegir | Mostrar la comparación en la demo. Pedir a la secretaria 3 operaciones reales con precio, cuotas, cuota y total |
| 2 | A | **Validez de la firma electrónica ante las empresas.** El PDF aceptado con código puede no reemplazar la autorización firmada en papel que exige cada empleador | Consultar a 2 o 3 empresas y a un abogado. Mientras tanto, usar `rpc_registrar_firma_papel` |
| 3 | A | **Sin asesor legal ni respuesta sobre el INAES.** Tasas, información al afiliado y uso de datos personales no están validados | Requisito previo a producción. Revisar también la Ley 25.326 |
| 4 | A | **Probado solo con simulación de Supabase.** Diferencias posibles en propietarios de objetos de `storage`, extensiones y permisos por defecto | Ejecutar los módulos en un proyecto de prueba real de Supabase, uno por uno, y volver a correr el módulo 08 |
| 5 | M | **La auditoría guarda copias completas de filas** (incluidos DNI y sueldos). Está restringida al super admin, pero crece sin límite | Definir plazo de conservación y, si la mutual lo pide, ofuscar campos sensibles en la copia |
| 6 | M | **Parámetros reservados sin efecto en v1**: `familiares.pueden_comprar`, `excepciones.*`, `afectacion.base`, y el modo de aprobación automático. La interfaz no debe ofrecerlos como si funcionaran | Documentado en el documento 04, sección 7. No habilitar en pantalla |
| 7 | M | **La aprobación de un caso que «requiere revisión»** no exige un motivo registrado | Hacer que la interfaz pida un motivo cuando el veredicto no es «aprobable» |
| 8 | M | **El CFT es estimado.** Se calcula con períodos mensuales exactos, y la normativa puede exigir una forma de cálculo con fechas reales | Mostrarlo como «estimado» y que el asesor legal valide el texto y el método |
| 9 | M | **Una operación firmada después del cierre de la empresa** conserva su mes de liquidación original; la planilla ya enviada no la incluye y la cuota entra al mes siguiente por arrastre | Comportamiento aceptable pero conviene avisarle a la secretaria en pantalla |
| 10 | M | **Importador de padrón, importador de comercios y tabla de solicitudes del sitio público** no están en el SQL | Se definen en los prompts P4 y P8 como migraciones nuevas (008 y siguientes) |
| 11 | M | **Un RPC de simulación de solo lectura** para el simulador del panel de planes (P10) no existe todavía | Crear en una migración nueva |
| 12 | B | **Redondeo:** la última cuota puede diferir de las demás en hasta la mitad de la cantidad de cuotas, en centavos | Es una decisión de diseño documentada. Con redondeo a pesos la diferencia es mayor |
| 13 | B | **Diferencia de zona horaria:** el cierre de cada empresa se evalúa con la fecha de Buenos Aires. Una solicitud cargada después de medianoche UTC pero antes de medianoche local usa la fecha local | Correcto, pero verificar con la secretaria el criterio de «día de cierre» |
| 14 | B | **Cero pruebas de carga.** Con 620 afiliados y 60 operaciones por mes no debería hacer falta, pero la exportación de padrón y los reportes no se midieron | Medir en P14 |
| 15 | B | **Las tablas de excepciones existen sin lógica.** Quedan preparadas para v2 | Sin acción |

## 4. Revisión de seguridad (resumen)

**Lo que está probado:**
- RLS en las 49 tablas; anónimo sin acceso a nada salvo el directorio público.
- El vendedor no ve cuotas, recibos, padrón, configuración, tasas ni autorizaciones; solo las operaciones de su sucursal.
- Un vendedor de otro comercio no puede operar sobre una operación ajena.
- El afiliado ve solo sus datos; la secretaría no ve la auditoría; el administrador de plataforma no ve recibos ni cuotas.
- Las funciones internas (máquina de estados, generación de códigos) no son ejecutables por usuarios autenticados.
- Un afiliado solo puede subir archivos a su carpeta de recibos.
- Las tablas de solo inserción rechazan modificaciones; las versiones aprobadas no se editan; no hay vigencias solapadas.
- Nadie aprueba su propio cambio crítico; el valor de cada parámetro se valida contra su rango.
- Bloqueo por 5 DNI incorrectos; límite de códigos de firma; el código se guarda solo como hash y expira.
- El pago al comercio nunca supera lo financiado.

**Lo que falta cuando exista la aplicación** (ya incluido en los prompts P11 y P14): secretos solo en el servidor, URLs firmadas de corta vida para fotos, QR firmado con secreto del servidor, límite de intentos de ingreso, cabeceras de seguridad, y pruebas E2E de la matriz de permisos.

## 5. Revisión de los prompts

| Verificación | Resultado |
|---|---|
| Cada RPC del documento 04 tiene un uso en algún prompt | Sí (42 RPC) |
| Los prompts exigen que el dinero se calcule en el servidor | Sí, en la regla global y en cada módulo |
| El orden de construcción respeta dependencias (base → acceso → diseño → funciones de borde → pantallas) | Sí |
| Los criterios de aceptación son medibles | Sí, con tiempos y casos concretos |
| Los prompts agregan reglas de negocio no decididas | No: ante la duda se pide un TODO y el valor por defecto del documento 02 |
| Los prompts dependen de funciones que todavía no existen | Dos: el RPC de simulación del P10 y las tablas del P4 y P8, indicadas como migraciones nuevas |

## 6. Recomendaciones antes de empezar a construir

1. Ejecutar los módulos SQL 01 a 07 en un proyecto de Supabase de prueba, y luego el 08, para cerrar el hallazgo 4.
2. Elegir el color institucional con el logo de la mutual, para la maquetación visual.
3. Armar la demostración para la mutual (P13) antes de construir los módulos de liquidaciones y configuración: es lo que valida las reglas de negocio pendientes.
4. Conseguir al menos un abogado para el hallazgo 3, aunque sea por consulta puntual.
5. Definir quién es el super admin y quién aprueba cambios críticos (mínimo dos personas distintas).
6. Pedir a la mutual un ejemplo anonimizado del sistema interno y del Excel de control, para el importador.

## 7. Veredicto

**Base de datos:** apta para construir sobre ella. Probada de punta a punta y sin defectos conocidos en lo ejecutado. Los hallazgos 4 y 5 requieren una prueba en Supabase real.

**Plan y prompts:** coherentes entre sí y con el SQL. Los pendientes de negocio (hallazgos 1, 2 y 3) no impiden construir la demostración, pero **sí impiden salir a producción**.

---

## 8. Revisión de la v1.1 (interruptores, contado y presupuesto por la secretaría)

**Método:** el módulo SQL 07 se aplicó sobre los módulos 01 a 06 y se agregaron 56 verificaciones nuevas al módulo 09 (de 134 a 190 en total). Todas pasaron. El apagado de cada módulo se probó llamando directamente a las funciones.

### Hallazgos encontrados al construirla y ya corregidos

| # | Hallazgo | Corrección |
|---|---|---|
| 1 | La interfaz no tenía cómo saber qué módulos estaban activos: los parámetros solo los puede leer quien tiene `config.ver` | Se agregó `rpc_modulos_activos` para cualquier usuario autenticado |
| 2 | Faltaba el almacenamiento del presupuesto en papel que carga la secretaría | Bucket `presupuestos` con sus políticas, probado |
| 3 | Con los pagos a comercios apagados, una operación entregada nunca llegaba a «cerrada» (esa transición salía de «pagada») | Transición `entregada → cerrada` y trigger de cierre al conciliar |
| 4 | La promoción de prueba de las pruebas necesitaba el módulo de promociones encendido | Las pruebas lo encienden y apagan alrededor del bloque |

### Riesgos y pendientes de la v1.1

| # | Gravedad | Hallazgo | Qué hacer |
|---|---|---|---|
| 1 | A | **Activar los pagos a comercios con operaciones ya entregadas sin factura** deja esas operaciones sin forma de pagarse | Cargar las facturas faltantes antes de activar. La pantalla de módulos debe advertirlo |
| 2 | M | **El monto de una compra de contado lo declara el comercio** y la base no lo puede verificar | Ticket obligatorio (parámetro) en los comercios piloto, y control de coherencia en reportes |
| 3 | M | **El descuento de contado es informativo**: se muestra y se guarda, pero no se aplica ni se verifica | Aclararlo a la mutual. Es decisión del comercio aplicarlo |
| 4 | M | **Sin límite de escaneos por afiliado**: un comercio puede escanear muchas veces la misma credencial | Reporte de anomalías en el panel de actividad (etapa 2) |
| 5 | M | **`modulo.ordenes_consumo` es un interruptor sin lógica**: las órdenes de compra por monto esperan las respuestas de la mutual | No mostrarlo como disponible en la interfaz |
| 6 | M | **El QR por operación todavía no existe en la aplicación** (solo la base está lista) | Construir la función de borde `orden-qr` (prompt P11) |
| 7 | M | **Los interruptores por comercio solo cubren tres módulos** (contado, financiación y pagos) | Suficiente para el piloto; ampliar si hace falta |
| 8 | B | **Todo el personal con la capacidad de aprobar recibe todos los avisos** de nuevas solicitudes | Aceptable con 1 o 2 secretarias; si crece, asignar por turno |
| 9 | B | **El registro de escaneo «vencida» lo escribe la función de borde**, porque el vencimiento del QR se valida allí | Está especificado en el prompt P11 |
| 10 | B | **Bucket y rutas nuevas (`tickets-contado`, `presupuestos`)** probados solo con la simulación de `storage` | Verificar en Supabase real, junto con el hallazgo 4 de la sección 3 |

---

## 9. Revisión de la v1.2 (perfil público ampliado y registro con aprobación)

**Método:** se agregó el perfil público ampliado y las solicitudes al módulo SQL 07, con 32 verificaciones nuevas (de 190 a 222). Se probó además la carga de los comercios de Hogar dos veces seguidas y la lectura del directorio como usuario anónimo.

### Hallazgos encontrados al probar y ya corregidos

| # | Gravedad | Hallazgo | Corrección |
|---|---|---|---|
| 1 | **Crítica** | **Las funciones creadas después del módulo 06 eran ejecutables por cualquiera.** El revocado por esquema no quita el permiso global de PUBLIC. Una prueba de permisos lo detectó: un usuario autenticado podía ejecutar funciones internas como `fn_vincular_admin_comercio` (darse el rol de administrador de un comercio) o `fn_notificar_personal` (enviar avisos falsos al personal) | Se revoca el permiso global por defecto en el módulo 06 y se vuelven a cerrar los permisos al final del módulo 07. Verificado: solo quedan ejecutables las `rpc_*` y las funciones que usan las políticas de acceso. **Regla para el futuro: cada módulo nuevo debe terminar con ese cierre de permisos** |
| 2 | Media | Un formulario público de afiliación podía revelar si un DNI ya era afiliado (por el tipo de respuesta) | La función devuelve siempre lo mismo y, si ya hay una solicitud pendiente con ese DNI, devuelve la misma sin avisar |
| 3 | Media | El administrador de plataforma, que gestiona comercios, habría podido ver también las solicitudes de afiliación (datos de personas) | Dos capacidades separadas; Ariel solo tiene la de comercios. Probado |

### Riesgos y pendientes de la v1.2

| # | Gravedad | Hallazgo | Qué hacer |
|---|---|---|---|
| 1 | A | **El captcha, el límite por IP y las funciones de activación de cuentas no existen todavía**: la base es segura, pero el formulario público depende de la función de borde | Construirlas en E1-C antes de abrir los formularios |
| 2 | M | **La carga de los comercios del sitio anterior solo está verificada para Hogar.** Las otras 17 categorías las extrae el script y se validan contra esa referencia | Revisar el informe de calidad antes de publicar |
| 3 | M | **Volver a correr el SQL de comercios pisa las correcciones manuales** (actualiza por slug) | Correrlo una vez; después, corregir desde el panel |
| 4 | M | **No hay política de conservación de las solicitudes rechazadas** (guardan DNI y teléfono) | Definir un plazo con el asesor legal y programar el borrado |
| 5 | B | **El slug de un comercio no cambia si se renombra** | Es lo esperado (la dirección web se mantiene estable) |

---

## 10. Revisión de la Etapa 2 (módulo SQL 10)

**Método:** se agregaron al módulo 10 las órdenes de compra por monto, la importación de compromisos anteriores, la cola de WhatsApp, avisos al afiliado y el simulador de planes, con 48 verificaciones nuevas (total: 270). Además se volvieron a correr las 222 verificaciones anteriores con el módulo 10 aplicado, para detectar regresiones.

### Hallazgos encontrados al diseñar y probar, ya corregidos

| # | Gravedad | Hallazgo | Corrección |
|---|---|---|---|
| 1 | **Alta** | **Hueco de diseño: sin los compromisos anteriores el control del 20% se calcula como si nadie debiera nada de antes.** El día de la salida se aprobarían compras que superan el tope | Importación de compromisos vigentes como operaciones pagadas con sus cuotas; entran en el control de capacidad y en las planillas. Probado: una compra que pasaría sin esa importación se rechaza con ella |
| 2 | **Alta** | **Una orden de compra por monto se podía cerrar con la entrega común**, salteando el control del monto gastado y el recálculo de las cuotas | La entrega común rechaza las órdenes (`MUTUAL_USAR_ORDEN`); solo `rpc_registrar_uso_orden` puede cerrarlas, y valida primero que no se exceda lo autorizado. Probado |
| 3 | Media | **Error en la importación:** la lectura de filas con ordenamiento y definición de columnas no es válida en PostgreSQL | Lectura reescrita. Lo detectó una prueba, antes de llegar a nadie |
| 4 | Media | **El comercio interno de migración sumaba una fila visible en los listados** y rompía una prueba anterior | Queda en estado «baja», no público; la interfaz lo oculta por su slug. Documentado en 04 |
| 5 | Media | **El afiliado no recibía avisos** cuando se verificaba o rechazaba su recibo, ni cuando su solicitud vencía | Tres avisos nuevos; los de rechazo y vencimiento salen también por WhatsApp. Probado |
| 6 | Media | **Las funciones creadas por el módulo 10 podían quedar ejecutables por todos**, como el defecto del módulo 07 | El módulo termina con el cierre de permisos. Verificado con una prueba que lista todas las funciones ejecutables |
| 7 | Baja | Con el recálculo, el cálculo de la orden debía usar las condiciones **aceptadas**, no las vigentes del plan | Se calcula con la misma versión del plan y la fecha de la solicitud. **Verificado el resultado con el plan sin cambios; no hay prueba automática con un cambio de plan entre la solicitud y el uso** (queda en la lista de riesgos) |

### Riesgos abiertos de la Etapa 2

| # | Gravedad | Riesgo | Qué hacer |
|---|---|---|---|
| 1 | A | **Los datos de los compromisos anteriores salen del Excel**: si el Excel tiene errores, el control del 20% los hereda | Validación por fila, total por empresa y muestra manual (documento 26, sección 6) |
| 2 | A | **La salida a producción depende de decisiones y trámites de la mutual** (fórmula de interés, firma digital, asesor legal, INAES) | Lista de decisiones y de lo legal en `23` y `27`; no activar dinero real sin eso |
| 3 | A | **El envío de WhatsApp no existe todavía** (la base solo deja la cola) | Prompt E2-B; trámite de WhatsApp oficial desde ya |
| 4 | M | **Las reglas de las órdenes por monto son provisorias** (tope o exacto, recálculo, ticket) | Valores por defecto configurables; confirmar con la mutual antes de la Ola 4 |
| 5 | M | **Sin función de reintegros ni de traspaso de cuotas entre empresas** | Procedimientos manuales en `27`, sección 3; pedir el cambio si se vuelve frecuente |
| 6 | M | **Recálculo de una orden con un anticipo mayor o igual al monto gastado, o con un monto gastado menor al mínimo del plan**: la base puede rechazarlo y no está cubierto por una prueba automática | Agregar la prueba en la Ola 0 y mostrar el motivo en la pantalla; la secretaría resuelve |
| 6b | M | **No hay prueba automática de un cambio de plan entre la solicitud y el uso de una orden** | Agregarla en la Ola 0 antes de activar las órdenes |
| 7 | M | **Las pantallas de la Etapa 2 no existen**; el estado de «listo» es solo de la base | Prompts `25` con evidencia obligatoria y las pruebas del documento 26 |
| 8 | B | La aprobación «un clic» es solo de interfaz | Es lo deseado: la base no aprueba sola |

---

## 11. Revisión de la versión 2 de la Etapa 2 (reunión con Claudio)

**Método:** se agregaron al módulo 10 el período de gracia, la factura obligatoria, la solicitud desde el comercio, el aviso al comercio y la aceptación de la contraoferta en la oficina, con 21 verificaciones nuevas. Total: **291** (222 anteriores más 69 de la Etapa 2). Las 222 anteriores se volvieron a correr con el módulo nuevo aplicado.

### Hallazgos encontrados al probar, ya corregidos

| # | Gravedad | Hallazgo | Corrección |
|---|---|---|---|
| 1 | **Alta** | **Regresión evitada:** una primera versión de la creación de cotizaciones reemplazaba a la última versión de la función y **eliminaba el control de que el módulo de financiación esté encendido**. La suite anterior lo detectó | Se usa la última versión de cada función que se reemplaza. Verificado con las 222 pruebas |
| 2 | Media | **Error de tipos** en la consulta de habilitación del afiliado (se mezclaba el estado de la base con un texto) | Corregido; probado |
| 3 | Media | Una prueba anterior dependía de **la fecha de hoy**: fallaba solo en diciembre | La prueba ya no depende de la fecha |
| 4 | Baja | Al probar la contraoferta, la segunda propuesta del mismo afiliado era rechazada por capacidad | **Es el comportamiento correcto** (la primera ya reservó el cupo); se reordenó la prueba |

### Riesgos nuevos o que se reafirman

| # | Gravedad | Riesgo | Qué hacer |
|---|---|---|---|
| 1 | **A** | **Costo financiero muy alto** del esquema informado (hasta cerca de 11% mensual efectivo) y **salto entre tramos** | Validación del asesor legal antes del piloto (documento 30, H-01) |
| 2 | **A** | **Las cuentas activadas desde el panel no pueden ingresar** (error de la Etapa 1) | Prompt G1 del documento 31, antes que cualquier otra cosa |
| 3 | **A** | **Importar el padrón sin la fecha de alta real** dejaría a todos en período de espera | Prompt G2; la fila sin fecha se rechaza salvo confirmación expresa |
| 4 | M | **Con anticipo habilitado**, la factura por el valor del producto difiere de lo financiado | Definir cómo se factura antes de habilitar el anticipo (hoy está apagado) |
| 5 | M | **Sin la cuota social en la planilla**, la secretaría seguirá sumando a mano | Etapa 3 |
| 6 | M | **El comercio que solicita en nombre del afiliado** reduce la intervención del afiliado hasta la firma | La firma del convenio en la mutual es el acto que lo obliga; el convenio debe decirlo claramente (asesor legal) |
| 7 | M | **Las compras en efectivo no se registran:** no hay control de uso de la credencial para descuentos | Decisión de la mutual (Q-08); el registro de escaneos puede apagarse |
| 8 | B | Los avisos al comercio son solo dentro de la aplicación y por WhatsApp si se activa | Ver documento 27 |

---

## 12. Revisión de la Etapa 3 (módulo SQL 13)

**Método:** se agregaron cuota social, portal de empresas, roles nuevos, documentos y reportes de facturación, con 77 verificaciones nuevas (después ampliadas a 95; ver la sección 13). Total vigente: **386** (222 + 69 + 95). Las suites anteriores se volvieron a correr con el módulo 13 aplicado.

### Decisiones de diseño con riesgo y cómo se cubrieron

| # | Decisión | Riesgo | Cobertura |
|---|---|---|---|
| 1 | **La cuota social se modela como cuotas de una operación interna** y no como un cambio en la planilla | Que ensucie las listas de operaciones y los reportes; que se cierre y no se pueda seguir generando | Se excluye de facturación y documentos; la reapertura el mes siguiente está probada; la interfaz debe filtrarla |
| 2 | **Una empresa accede solo por funciones**, sin acceso directo a las tablas | Que una empresa vea datos de otra | Probado: otra empresa, un vendedor y un afiliado reciben «sin permiso»; los borradores no se ven |
| 3 | **El portal entrega datos mínimos** | Que se filtre un producto o un comercio | Probado: la respuesta no contiene productos, comercios ni sucursales |
| 4 | **La comisión aprueba y no propone** | Que una sola persona controle los dos pasos | Probado: tesorería propone y la comisión aprueba |
| 5 | **La cuota social queda apagada por defecto** | Que cambie el comportamiento al aplicar la migración | Verificado con las 291 pruebas anteriores |

### Hallazgos encontrados al probar

| # | Gravedad | Hallazgo | Corrección |
|---|---|---|---|
| 1 | Media | El compromiso mensual del 20% **habría incluido la cuota social** sin que nadie lo decidiera | La función se reemplazó: excluye la cuota social salvo el parámetro. Probado en los dos sentidos |
| 2 | Media | **El reporte de distribución sumaba la otra empresa:** generar la planilla de una empresa genera su cuota social, así que el total del mes incluye ambas | Era una expectativa errónea de la prueba, no un error del reporte; se aclaró en el documento 35 |
| 3 | Baja | La lista cerrada de variables de las plantillas **no admitía los datos nuevos** (CUIL, domicilio, mutual) | Se amplió la lista; probado que una variable inventada se rechaza |

### Riesgos abiertos de la Etapa 3

| # | Gravedad | Riesgo | Qué hacer |
|---|---|---|---|
| 1 | **A** | **El reparto de la cuota social está implementado como se entendió** ($30 al INAES de la segunda parte) y no tiene respaldo escrito | Que el contador lo confirme antes de activar |
| 2 | **A** | **Datos personales hacia las empresas** (DNI, CUIL y descuentos) | Aviso de privacidad ampliado y convenio con cada empresa |
| 3 | M | **El contenido de los tres documentos no existe** hasta recibir los PDF | Mecanismo listo; no cargar textos de ejemplo en producción |
| 4 | M | **No hay prorrateo del primer mes** de la cuota social | Pedirlo si la mutual lo necesita |
| 5 | M | **El portal no permite informar depósitos** | Versión posterior |
| 6 | M | **No probado en un Supabase real** (subida de archivos y roles de acceso) | Primero en el proyecto de prueba (documento 37) |
| 7 | B | Las operaciones internas pueden aparecer en las listas | Filtro obligatorio en los prompts E3-D |

---

## 13. Revisión con los archivos de la mutual (SQL 13 versión 2 y SQL 15)

**Método:** se leyeron los tres documentos y los dos Excel; se reprodujo el caso real de los documentos (Jordan Milagros, $386.000 en 3 cuotas) y se comprobó que el sistema da los mismos importes y escribe los mismos textos. Total de verificaciones: **386** (222 + 69 + 95).

### Hallazgos sobre los documentos de la mutual (ver el documento 39)

| # | Gravedad | Hallazgo | Qué hacer |
|---|---|---|---|
| 1 | **Alta** | **El contrato de mutuo dice tasas distintas de las que describió Claudio** (3%, 5% y 7% hasta 3, 6 y 12 cuotas; el ejemplo del propio contrato es 3% por 3 meses) | Mantener el plan configurable; que el contrato y el plan digan lo mismo |
| 2 | **Alta** | **El contrato dice que el cargo se calcula «sobre los saldos de capital»**, pero la mutual calcula interés simple sobre todo el capital: unos $11.400 más en el ejemplo (3%) | Asesor legal: corregir el texto o el cálculo |
| 3 | **Alta** | **«84% nominal anual»** corresponde solo al tramo del 7%; el del 3% es 36% | Asesor legal |
| 4 | Media | El mutuo habla del 20% del **haber neto** y el débito de la **remuneración bruta** | Unificar |
| 5 | Media | **Cláusulas que el sistema no cumple:** cancelación anticipada con descuento, desvinculación, mora con punitorio | Decidir si se construyen |
| 6 | Media | Aprobación «por la Comisión Directiva» | Definir quién aprueba formalmente |
| 7 | Baja | Erratas en los textos (documento 39, sección 2.2) | El asesor las corrige antes de aprobar |

### Hallazgos sobre los datos

| # | Gravedad | Hallazgo | Qué hacer |
|---|---|---|---|
| 1 | **Alta** | **10 afiliados activos no tienen fecha de ingreso válida** | Completarla antes de importar |
| 2 | Media | **5 empresas con afiliados activos no figuran** en el archivo de empresas (27 afiliados) y 10 nombres aparecen escritos distinto | Alias y datos de las cinco |
| 3 | Media | **Ningún día de cierre** de empresa en el archivo | Provisorio en 25 y marcado |
| 4 | Media | La cuota social actual: **$5.000 en la planilla, $6.000 según Claudio** | Confirmar |
| 5 | Baja | 1 DNI repetido, 1 sin condición, 2 sin CUIL | Corregir |

### Hallazgos al construir

| # | Gravedad | Hallazgo | Corrección |
|---|---|---|---|
| 1 | Media | **Un error de sintaxis** en la función que arma las variables de los documentos (comas finales) y el **límite de 100 argumentos** de la función que arma el objeto | Se dividió en tres partes; las pruebas lo detectaron |
| 2 | Media | **El importador necesita reconocer nombres de empresa escritos distinto**; sin eso, 90 afiliados quedarían sin empresa | Tabla de alias y reconocimiento por nombre normalizado |

### Riesgos abiertos

| # | Gravedad | Riesgo | Qué hacer |
|---|---|---|---|
| 1 | **A** | **Aprobar los textos sin revisar las contradicciones** | No aprobar las plantillas hasta que el asesor las revise |
| 2 | **A** | **El interés sigue sin confirmar** | Es configurable; se cierra al final con la mutual y el asesor |
| 3 | M | La separación de «Apellido y Nombre» falla con apellidos compuestos | Revisión en la vista previa del importador |
| 4 | M | El formato real de la planilla que se envía a las empresas no se vio | Pedir un Excel real |
