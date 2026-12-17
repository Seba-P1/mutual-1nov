# 31 · Correcciones de la Etapa 1 detectadas en el inventario

Versión 1 · diciembre de 2026 · Sale del relevamiento que hizo Antigravity sobre el código real. Complementa al documento 22 (F1 a F7) y **tiene prioridad sobre él donde se superponen**. Hay un error grave que hoy impide que cualquier cuenta activada desde el panel pueda ingresar.

---

## 1. Lo que encontró y qué tan grave es

| # | Hallazgo | Gravedad | Prompt |
|---|---|---|---|
| 1 | **Las cuentas activadas desde el panel no pueden ingresar:** se crean con `@afiliados.mutual.local` y `@comercios.mutual.local` y el ingreso busca `@interno.mutual.local`. Además no se actualiza `app_metadata.roles`, que es lo que lee el middleware | **Crítica** | G1 |
| 2 | **El importador no mapea la fecha de alta** y asigna la de hoy. Con la espera de 3 meses, los 620 afiliados actuales quedarían bloqueados | **Crítica** (antes de importar el padrón real) | G2 |
| 3 | El panel ofrece el estado «inactivo», que **no existe** en la base (`activo`, `suspendido`, `baja`): da error al guardar | Alta | G2 |
| 4 | **Límite de intentos solo en memoria y sin captcha**; no hay segundo factor para el personal | Alta | G6 |
| 5 | `/panel/actividad` y `/panel/modulos` no verifican permisos; `/panel` enlaza a `/panel/auditoria`, que no existe (404); el escaneo por QR no verifica la capacidad del usuario | Alta | G4 |
| 6 | Los roles están copiados en tres archivos, con roles que **no existen** en la base (`operador`, `auditor`, etc.) y sin `contador` | Media | G4 |
| 7 | **La credencial de un afiliado suspendido o dado de baja se ve como activa** (insignia verde), con el mensaje de «sin conexión» y renovaciones en bucle | Media | G3 |
| 8 | Siguen publicados «financiación», «créditos», «Promociones» y «OFF»; porcentajes de descuento escritos a mano en la portada; la ficha del comercio no muestra su descuento | Media | G5 |
| 9 | La foto del afiliado se pasa por su ruta directa aunque el bucket es privado | Media | G4 |
| 10 | Faltan pantallas (actividad, avisos, perfil del afiliado; historial y equipo del comercio; usuarios, rubros, empresas y auditoría del panel) | Media | Documento 22, F6 |
| 11 | Edge Functions: solo hay un README | Media | Documento 25, E2-B |
| 12 | Los documentos del repositorio están desfasados (el plan de ejecución sigue casi todo sin marcar) | Baja | G0 |

**Hecho bueno:** el escaneo ya acepta el DNI además del QR, el QR rota y se verifica en el servidor, y el vendedor no ve DNI, sueldo ni datos de más. Eso estaba bien.

**Dato que sale de tus consultas:** en tu Supabase todavía **no hay afiliados, empresas ni planes** (las tres consultas dieron vacío), así que todavía no se importó nada. Es el mejor momento para corregir el importador antes de cargar el padrón real.

## 2. Orden de trabajo

| Orden | Prompt | Por qué en este orden |
|---|---|---|
| 1 | G0 | Que los documentos y el plan reflejen la realidad |
| 2 | **G1** | Sin esto nadie puede ingresar |
| 3 | G4 | Permisos y roles, base de todo lo que sigue |
| 4 | **G2** | Antes de importar el padrón |
| 5 | G5 | Cumplir las reglas de la Etapa 1 |
| 6 | G3 (parte A) | Estados de la credencial |
| 7 | G6 | Seguridad, antes de abrir formularios |
| 8 | Aplicar el SQL 10 versión 2 (documento 28) | Habilita la espera de 3 meses |
| 9 | G3 (parte B) | Mostrar «en período de espera» |

Cada prompt exige **evidencia**: capturas, resultado de pruebas o comandos. Una tarea sin evidencia no está hecha.

## 3. Prompts

### G0 · Ordenar los documentos

```text
[Leer AGENTS.md]

Objetivo: que docs/ refleje la realidad y tenga todos los documentos vigentes.

Tareas:
1. Copiar a docs/ los documentos 30, 31 y 32 (adenda de la reunión con Claudio, correcciones de la Etapa 1 y
   configuración inicial) y reemplazar docs/docs-etapa2/28 y 29 por las versiones 2.
2. Actualizar docs/19_PLAN_DE_EJECUCION.md: marcar como hechas SOLO las tareas que tengan evidencia en el
   código actual, y dejar el resto sin marcar. Agregar una columna "Evidencia" con el archivo o la prueba.
3. Agregar a AGENTS.md la regla: "Si un documento nuevo contradice a uno anterior, manda el más reciente.
   Los documentos 30 y 31 mandan sobre los anteriores."

Evidencia requerida: lista de archivos copiados y el plan actualizado.
```

### G1 · Ingreso y activación de cuentas (CRÍTICO)

```text
[Leer AGENTS.md y documento 31]

Objetivo: que una cuenta activada desde el panel pueda ingresar y entrar a la zona que le corresponde.

Problema detectado: solicitudes/actions.ts crea usuarios con @afiliados.mutual.local y @comercios.mutual.local,
mientras ingresar/actions.ts autentica contra @interno.mutual.local. Además no se actualiza app_metadata.roles y
el middleware lo lee para decidir la zona.

Tareas:
1. Un único lugar (lib/auth/identidad.ts) con la función que arma el correo sintético a partir del DNI, con un
   solo dominio (@interno.mutual.local) para todas las cuentas que ingresan con DNI: afiliados, vendedores y
   administradores de comercio. Usarla en el ingreso y en la activación. Prohibido armar ese correo a mano en
   otro archivo.
2. Después de fn_vincular_afiliado, fn_vincular_admin_comercio, rpc_asignar_rol y rpc_quitar_rol, sincronizar
   app_metadata.roles del usuario en Supabase Auth con los roles que tiene en usuario_rol (en el servidor, con
   service_role). Si la sincronización falla, informar el error y no dejar la cuenta a medias.
3. Cambio de contraseña obligatorio en el primer ingreso (marca en app_metadata, que se limpia al cambiarla).
   Mientras esté pendiente, solo se puede ver la pantalla de cambio de contraseña.
4. Permitir la activación de acceso también desde /panel/afiliados y /panel/comercios (padrón importado sin
   solicitud previa), con la misma función, el mismo texto de clave temporal y el enlace de WhatsApp.
5. Que la clave temporal no se registre en ningún log.
6. Prueba de punta a punta: activar un afiliado y un vendedor desde el panel e ingresar con cada uno; ingresar
   con una clave incorrecta (mensaje genérico); un afiliado que intenta entrar a /panel es redirigido.

Evidencia requerida: resultado de las pruebas, capturas del ingreso y de la redirección por zona, y la lista de
archivos donde antes se armaba el correo.
```

### G4 · Permisos, roles y bordes del panel

```text
[Leer AGENTS.md, documentos 04 y 31]

Objetivo: que cada pantalla y acción verifique permisos, y que los roles estén definidos en un único lugar.

Tareas:
1. Una sola definición de ROLES_POR_ZONA (lib/config), usada por el middleware, las guardas y el selector de
   zona. Borrar los roles que no existen en la base (admin_operaciones, admin_contable, operador, auditor) y
   agregar contador si corresponde. Prueba automática que compare esa lista con los roles de la tabla roles.
2. /panel/actividad exige actividad.ver y /panel/modulos exige config.ver; sin permiso responden 404.
3. En /panel, mostrar solo los enlaces a pantallas que existen y para las que el usuario tiene permiso. Quitar o
   construir /panel/auditoria (exige auditoria.ver).
4. verificarCredencialQrAction: exigir requireCapacidad antes de verificar el token.
5. Fotos de afiliados: si el bucket es privado, generar una URL firmada de 60 segundos en el servidor en lugar de
   pasar la ruta directa a la imagen.
6. Revisar TODOS los archivos 'use server': solo funciones asíncronas exportadas.

Evidencia requerida: matriz de rutas contra roles con el resultado esperado y obtenido; prueba de que un usuario
sin permiso recibe 404 en cada pantalla.
```

### G2 · Importador de padrón

> **La planilla real de la mutual** (documento 39, sección 4): hoja «BALANCE 2025», 799 filas, columnas «N° de Afiliado», «Fecha de ingreso», «CUIT» (es el CUIL), «Apellido y Nombre», «DNI», «Empresa», «Condición», «Fecha desvinculación», «Cuota (INAES)», «Prestaciones» y «TOTAL». 10 activos no tienen fecha de ingreso válida. Mezcla fechas y texto en la fecha de ingreso y trae filas de totales al pie. El prompt E3-C del documento 36 amplía este con el mapeo completo.

```text
[Leer AGENTS.md y documento 31]

Objetivo: que el importador cargue bien el padrón real, sin bloquear a nadie.

Problemas: no mapea la fecha de alta (usa la de hoy), solo lee CSV, mapea pocas columnas y ofrece el estado
«inactivo», que no existe en la base.

Tareas:
1. Mapear la FECHA DE ALTA: detectar la columna (fecha_alta, alta, ingreso, fecha de ingreso), aceptar
   DD/MM/AAAA y AAAA-MM-DD, validarla por fila y mostrarla en la vista previa.
2. REGLA DE SEGURIDAD: si falta la fecha de alta, la fila se marca con error y NO se importa, salvo que quien
   importa active la opción explícita «usar la fecha de hoy para las filas sin fecha» con una advertencia clara:
   «Estos afiliados quedarán en período de espera de 3 meses».
3. En actualizaciones, no modificar la fecha de alta existente salvo que el archivo la traiga y se confirme.
4. Leer también Excel (.xlsx) con una librería liviana, procesado en el servidor (no en el paquete del cliente).
5. Mapear además, si vienen: CUIL o CUIT, domicilio, correo, teléfono y número de afiliado. Las columnas que la
   base todavía no tiene se muestran como «ignoradas por ahora» (se agregarán con la Etapa 3).
6. Estados permitidos: activo, suspendido y baja (los de la base). Quitar «inactivo».
7. Informe por fila (errores y advertencias) descargable, y resumen antes de confirmar (cuántos se crean, cuántos
   se actualizan, cuántos tienen error).
8. Prueba con un archivo de 600 filas con errores mezclados.

Evidencia requerida: capturas de la vista previa con errores y advertencias, resultado de la prueba de 600 filas
y la consulta SQL que muestra la distribución de fecha_alta después de importar.
```

### G5 · Textos públicos y descuento informativo

```text
[Leer AGENTS.md y documentos 22 (sección 5) y 31]

Objetivo: cumplir las reglas de la Etapa 1 en el sitio público.

Reglas: el sitio no menciona financiación, créditos, cuotas, intereses ni promociones. El descuento en efectivo
de cada comercio es SOLO informativo (la mutual no interviene en esa compra).

Tareas:
1. Quitar «y financiación» del subtítulo de /directorio, «créditos» del pie y «Promociones» de /directorio/[id].
2. Reemplazar «% OFF» por «% de descuento» en la tarjeta de comercio y en el resultado del escaneo.
3. Reemplazar los rubros y porcentajes escritos a mano en la portada por datos reales de la base. Si un comercio
   no informa descuento, no se muestra ninguno.
4. En la ficha del comercio, mostrar su descuento real con el detalle («10% pagando en efectivo»), con la
   aclaración: «Beneficio ofrecido por el comercio, no interviene la mutual».
5. Prueba automática que falle si aparece financiación, crédito, cuota, interés, promoción u OFF en los textos
   públicos.

Evidencia requerida: capturas, resultado de la prueba de textos y lista de lo que se quitó.
```

### G3 · Estados de la credencial

```text
[Leer AGENTS.md y documento 31]

PARTE A (ahora): credencial de un afiliado suspendido o dado de baja.
1. No mostrar la insignia verde de activo: mostrar un estado rojo o ámbar claro («Credencial suspendida» o
   «Credencial dada de baja») y un texto «Consultá en la secretaría de la mutual».
2. No mostrar el ícono de sin conexión ni el botón «Reintentar renovación».
3. Cortar el ciclo de renovaciones cuando el estado no es activo.
4. Prueba de cada estado.

PARTE B (después de aplicar el SQL 10 versión 2): período de espera.
1. Usar rpc_mi_habilitacion() para saber si el afiliado está activo, en espera o inhabilitado.
2. En período de espera mostrar: «Tu credencial se habilita el [fecha]. Mientras tanto no podés financiar compras»,
   sin QR.
3. En el escaneo del comercio, el resultado «en_espera» se muestra como «Afiliado en período de espera», sin
   datos personales.

Evidencia requerida: capturas de cada estado en celular, claro y oscuro.
```

### G6 · Seguridad

Usar el prompt **F5 del documento 22** con estos agregados:

- El límite de intentos se separa por tipo (DNI contra correo) y cuenta solo los intentos fallidos.
- Agregar Turnstile también al ingreso si se supera un umbral de intentos fallidos.
- Autorizar `challenges.cloudflare.com` en la política de contenido.
- Segundo factor obligatorio para todo el personal, con códigos de recuperación.

## 4. Si Antigravity propone «Edge Functions o Server Actions»

Es una decisión que hay que tomar una vez y registrar. Mi recomendación: **Server Actions para todo lo que hace el usuario autenticado** (más simple, comparten el código y las guardas) y **Edge Functions solo para lo que necesita ejecutarse sin el servidor de la app**: tareas programadas (vencimientos, despacho de WhatsApp) y la generación de PDF si el servidor de la app tiene límites de tiempo. Tiene que quedar escrito en `AGENTS.md`.
