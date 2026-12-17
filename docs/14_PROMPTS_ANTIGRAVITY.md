# 13 · Prompts para Antigravity — Plataforma Mutual Unidad 1º de Noviembre

Versión 1 · 14 de octubre de 2026 · Cada prompt está listo para copiar y pegar.

---

## 1. Cómo usar este documento

1. Crear el repositorio y copiar todos los archivos `.md` (del 00 al 18) dentro de la carpeta `/docs`. Los prompts los referencian por nombre.
2. Crear el proyecto de Supabase. Ejecutar el SQL de producción (archivos 05 a 11) desde el SQL Editor, en orden. Probar con los archivos 12 (demo) y 13 (pruebas) en una base de prueba aparte.
3. **Pegar la «Regla global» (sección 3) al comienzo de cada conversación con Antigravity**, o guardarla como regla permanente del espacio de trabajo.
4. Ejecutar los prompts **de a uno, en orden**. No pasar al siguiente hasta que el anterior cumpla todos sus criterios de aceptación y el Agente Auditor (sección 4) lo haya revisado.
5. Si un criterio no se cumple, corregir con un prompt chico de ajuste; no rehacer el módulo entero.

**Para empezar ya con una primera versión (sitio con comercios, registro y credencial QR), seguir el documento `18_ARRANQUE_ETAPA_1.md`, que usa partes de P0 a P3, P11, P12 y P14 más cinco prompts específicos (E1-A a E1-E).**

Orden de construcción completo: **P0 → P1 → P2 → P3 → P11 (partes necesarias) → P4 → P5 → P6 → P7 → P8 → P9 → P10 → P12 → P13 → P14.**

> **Etapa 2 (financiación, contado, liquidaciones): los prompts vigentes están en `25_ETAPA_2_PROMPTS_ANTIGRAVITY.md`; los P5 a P10 de este documento quedan como referencia.**

> **La arquitectura completa (carpetas, capas, mapa de rutas, contratos y funciones de borde) está en `19_ARQUITECTURA_DEL_PROYECTO.md`.** Esta sección es solo un resumen.

## 2. Stack y estructura

| Capa | Decisión |
|---|---|
| Aplicación | Next.js (App Router) con TypeScript estricto, una sola aplicación con zonas por rol |
| Estilos | Tailwind CSS con variables de color (modo claro y oscuro) |
| Base de datos y auth | Supabase (Postgres, Auth, Storage, Edge Functions) con `supabase-js` y `@supabase/ssr` |
| Validación | `zod` en todos los bordes |
| PWA | Service worker con Serwist (caché de la cáscara de la app; nunca de datos financieros) |
| QR | `qr-scanner` para leer, `qrcode` para generar |
| PDF | `pdf-lib` en una función de borde |
| Despliegue | Netlify o Vercel, con variables de entorno por ambiente |

Usar la última versión estable de cada librería y verificar su compatibilidad antes de instalar. No agregar librerías de componentes pesadas ni de animación.

Estructura sugerida:

```
/docs                      los archivos .md (00 a 17)
/supabase/migrations       001_base.sql … 007_modulos.sql (SQL de producción, en orden)
/supabase/demo             008_demo.sql y 009_pruebas.sql (solo bases de prueba)
/supabase/functions        funciones de borde (P11)
/src/app/(publico)         sitio público
/src/app/(afiliado)        app del afiliado
/src/app/(comercio)        app del comercio
/src/app/(panel)           panel de la mutual
/src/lib                   supabase, errores, formato, permisos
/src/components            componentes base
/tests                     pruebas E2E
```

## 3. Regla global (pegar al inicio de cada prompt)

```text
REGLA GLOBAL DEL PROYECTO — Plataforma de la Asociación Mutual Unidad 1º de Noviembre

Contexto: la mutual financia compras de sus afiliados en comercios adheridos y cobra las cuotas
descontándolas del recibo de sueldo a través de la empresa empleadora. Esta plataforma digitaliza el
circuito completo. Los documentos de /docs son la fuente de verdad: 01 plan funcional, 02 motor de
configuración, 03 UX y pantallas, 04 permisos y modelo de datos, 05 a 13 SQL, 16 plan por etapas.

Reglas que NUNCA se rompen:
1. Todo el dinero se calcula en el servidor (funciones de la base). El navegador y el celular solo muestran.
   Prohibido calcular cuotas, intereses, totales o capacidad en el cliente.
2. Todo lo que mueve estados o dinero se hace llamando a las funciones rpc_* de la base. Prohibido escribir
   directamente en las tablas de operaciones, cuotas, pagos, liquidaciones o configuración.
3. Dinero en centavos enteros. Formatear a pesos argentinos solo al mostrar (es-AR, "$ 1.234,56").
4. Seguridad: nunca usar la clave service_role en el navegador. Nunca guardar sueldos, DNI completos ni
   códigos en el almacenamiento local, en logs ni en URLs. Nunca mostrar al vendedor el DNI, sueldo,
   límite mensual ni cuotas de un afiliado. Validar con zod toda entrada.
5. Los errores de la base empiezan con MUTUAL_. Traducirlos con el diccionario de 03_UX_Y_PANTALLAS.md
   (sección 9). Nunca mostrar mensajes técnicos al usuario.
6. Respetar 03_UX_Y_PANTALLAS.md: una tarea por pantalla, lenguaje simple, botones de 48 px, textos en
   español rioplatense, estados con texto e ícono (no solo color), respuesta visible en menos de 1 segundo.
7. Diseño sobrio y liviano: sin animaciones decorativas, sin librerías pesadas, listas paginadas de a 25,
   imágenes optimizadas. Respetar los presupuestos de rendimiento del documento 03.
8. Ante cualquier ambigüedad, NO inventar reglas de negocio: dejar un comentario TODO con la pregunta y
   usar el valor por defecto del documento 02.
9. TypeScript estricto, sin any. Componentes pequeños. Textos de la interfaz en un único archivo de
   mensajes. Sin duplicar lógica.
10. Al terminar cada tarea: listar archivos creados o modificados, cómo probarlo, y qué quedó pendiente.
    No avanzar al módulo siguiente por iniciativa propia.
11. Interruptores de módulo: la interfaz lee rpc_modulos_activos() y oculta todo lo que esté apagado
    (financiación, contado, liquidaciones, pagos a comercios, promociones). La base lo rechaza igual con
    MUTUAL_MODULO_DESACTIVADO. Nunca decidir por cuenta propia qué módulo se muestra.
```

## 4. Agentes sugeridos

Trabajar con agentes especializados, uno por área, y siempre con un auditor que revise lo anterior.

| Agente | Responsabilidad |
|---|---|
| Arquitecto | Estructura, decisiones técnicas, coherencia con los documentos |
| Base de datos | Migraciones, tipos, consultas, rendimiento |
| Frontend móvil | Apps del afiliado y del comercio, PWA, cámara y QR |
| Frontend panel | Panel de la mutual, tablas, filtros, configuración |
| Seguridad y auditoría | Revisa cada módulo contra la lista de abajo antes de aprobarlo |
| QA | Pruebas E2E con los 8 escenarios de demostración |

Prompt del **Agente Auditor** (ejecutar después de cada módulo):

```text
Actuá como Agente de Seguridad y Auditoría del proyecto. Revisá SOLO lo que se creó o cambió en el
último módulo y respondé con una lista de hallazgos ordenados por gravedad (crítico, alto, medio, bajo)
con archivo y línea. Verificá:
1. Ningún cálculo de dinero en el cliente. Ninguna escritura directa a tablas de operaciones, cuotas,
   pagos, liquidaciones o configuración.
2. La clave service_role solo existe en funciones de borde y variables del servidor, nunca en el
   navegador ni en el repositorio.
3. Ningún dato sensible (sueldo, DNI, código OTP, límite mensual) en logs, localStorage, URLs, mensajes de
   error o analítica.
4. Cada pantalla pide solo los datos que necesita y respeta la matriz de permisos del documento 04.
5. Todos los errores MUTUAL_* están traducidos. Ningún mensaje técnico llega al usuario.
6. Toda acción que cambia estado deshabilita el botón mientras procesa (sin doble envío).
7. Accesibilidad básica: contraste, tamaño de toque, etiquetas, foco.
8. Presupuesto de rendimiento del documento 03.
No arregles nada: solo informá. Si no hay hallazgos críticos ni altos, escribí "APROBADO".
```

---

## 5. Prompts por módulo

### P0 · Preparación del repositorio

```text
[Pegar REGLA GLOBAL]

Objetivo: dejar el proyecto listo para construir.

Tareas:
1. Crear una aplicación Next.js (App Router, TypeScript estricto) con Tailwind CSS.
2. Copiar docs/19a_crear_estructura.mjs a scripts/crear-estructura.mjs y ejecutarlo con "node scripts/crear-estructura.mjs":
   crea toda la estructura del documento 19 (carpetas, README de cada ruta, AGENTS.md, .env.example y CI). Borrar
   src/app/page.tsx (choca con la página del grupo (publico)). No inventar carpetas fuera del documento 19.
3. Configurar ESLint, Prettier y un script "verificar" que corra tipos, lint y pruebas.
4. Configurar variables de entorno: NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY (públicas) y
   SUPABASE_SERVICE_ROLE_KEY (solo servidor y funciones de borde). Crear .env.example sin valores reales y
   agregar .env* al .gitignore.
5. Crear src/lib/formato.ts con funciones puras: pesos(centavos) → "$ 1.234,56", fecha corta es-AR,
   mes ("10/2026"). Con pruebas unitarias.
6. Crear src/lib/errores.ts con el diccionario completo de códigos MUTUAL_* del documento 03 (sección 9) y
   una función traducirError(error) que devuelve el texto para el usuario y registra el detalle técnico.
   Incluir los resultados no-error (CODIGO_INCORRECTO, DNI_NO_COINCIDE, etc.).

Criterios de aceptación: el proyecto compila; "verificar" pasa; ningún secreto en el repositorio.
No hacer: no crear pantallas todavía.
```

### P1 · Base de datos

```text
[Pegar REGLA GLOBAL]

Objetivo: dejar la base de datos aplicada y tipada.

Tareas:
1. Copiar los scripts de producción (documentos 05 a 11) a /supabase/migrations como 001_base.sql … 007_modulos.sql,
   y los de demostración y pruebas (documentos 12 y 13) a /supabase/demo, nunca a migrations,
   sin modificar su contenido.
2. Documentar en /supabase/README.md el orden de ejecución y cómo aplicarlos (SQL Editor o CLI).
3. Generar los tipos de TypeScript desde la base y guardarlos en src/lib/db.types.ts.
4. Crear src/lib/supabase/{navegador,servidor,admin}.ts con los tres clientes: navegador (anon, sesión del
   usuario), servidor (anon con cookies, vía @supabase/ssr) y admin (service_role, SOLO para funciones de
   borde y rutas del servidor que lo necesiten; marcar con server-only).
5. Crear src/lib/rpc.ts: un envoltorio tipado por cada función rpc_* del documento 04 (sección 5) que
   llame al cliente correcto, valide la respuesta con zod y traduzca los errores con traducirError.
6. Programar la función fn_vencer_operaciones cada hora (pg_cron o función programada) y documentarlo.

Criterios de aceptación: la base responde; los tipos compilan; existe un envoltorio tipado por cada RPC;
ninguna pantalla accede a tablas de operaciones por fuera de rpc.ts.
Pruebas: ejecutar los documentos 12 y 13 en una base de prueba y confirmar que todo da OK.
```

### P2 · Autenticación y roles

```text
[Pegar REGLA GLOBAL]

Objetivo: ingreso por rol, sesión segura y protección de rutas.

Reglas de ingreso:
- Afiliados y vendedores: DNI + contraseña. Internamente se usa el email sintético
  "{dni}@afiliados.mutual.local" (afiliados) o "{dni}@comercios.mutual.local" (vendedores). El usuario nunca
  ve ni escribe ese email.
- Personal de la mutual (secretaría, tesorería, super admin, administrador de plataforma, contador): email +
  contraseña + segundo factor TOTP obligatorio.
- Sesión: 30 días en el dispositivo para afiliados y vendedores; el panel pide reingreso tras 8 horas de
  inactividad.

Tareas:
1. Pantallas de ingreso: una simple para afiliados y comercios (campo DNI numérico y contraseña) y otra
   para el personal (email, contraseña, código TOTP). Cambio de contraseña obligatorio en el primer ingreso.
2. Al ingresar, leer los roles propios de usuario_rol y redirigir: afiliado → /afiliado, vendedor o
   administrador de comercio → /comercio, personal → /panel. Un usuario con varios roles elige zona.
3. Middleware que proteja cada zona según rol y bloquee el acceso cruzado. Verificación también en el servidor
   de cada página y ruta, no solo en el cliente.
4. Hook y utilidades de permisos basados en capacidades (no en nombres de rol).
5. Cerrar sesión limpia el almacenamiento local y la caché del service worker.
6. Límite de intentos de ingreso con mensajes genéricos (no revelar si el DNI existe).

Criterios de aceptación: cada rol cae en su zona; un afiliado no puede abrir /panel ni /comercio (ni
cambiando la URL); el segundo factor es obligatorio para el personal; ningún dato sensible en el almacenamiento local.
No hacer: no construir pantallas internas de cada zona.
```

### P3 · Sistema de diseño y estructura PWA

```text
[Pegar REGLA GLOBAL]

Objetivo: componentes base y estructura de navegación según 03_UX_Y_PANTALLAS.md.

Tareas:
1. Tokens de diseño con variables CSS (colores neutros + un color de acento configurable, estados verde,
   ámbar, rojo, azul), modo claro y oscuro, tipografía del sistema, escala de espaciado de 4 px, radio de 8 px.
2. Componentes base (sección 3 del documento 03): Boton, BotonSecundario, Tarjeta, FilaTocable, Campo,
   CampoNumerico, SelectorCuotas, InsigniaEstado (con el mapeo de estados del documento 03, sección 4),
   Aviso, Dialogo, TablaPaginada, FiltroFechas (Hoy, Ayer, Esta semana, Este mes, Rango), Esqueleto.
3. Layouts: barra inferior de 4 pestañas (afiliado), de 3 pestañas (comercio) y barra lateral con buscador
   global (panel).
4. Página de ejemplo (/diseno) que muestre todos los componentes en claro y oscuro, solo en desarrollo.
5. Manifiesto PWA (nombre, íconos, color, pantalla completa) y service worker que cachee solo la cáscara de la
   aplicación. Nunca cachear respuestas de la base ni de funciones de borde.

Criterios de aceptación: todos los componentes accesibles (contraste AA, 48 px, foco visible, etiquetas);
la app se instala en Android y iPhone; JS inicial dentro del presupuesto del documento 03.
No hacer: no agregar animaciones ni librerías de componentes.
```

### P11 · Funciones de borde (hacer antes de P4 a P9 las partes que necesiten)

```text
[Pegar REGLA GLOBAL]

Objetivo: las funciones del servidor que la base no puede hacer sola. Todas en /supabase/functions, con
Deno y la clave service_role leída de variables de entorno del servidor.

Funciones:
1. otp-enviar: recibe {operacion_id}. Verifica con el JWT del usuario que es el afiliado dueño de la
   operación y que está en estado "aprobada". Llama a fn_generar_otp (service_role) y envía el código por
   WhatsApp mediante una interfaz ProveedorWhatsApp.enviar(telefono, plantilla, parametros). Implementar un
   proveedor "consola" para desarrollo (muestra el código solo en el entorno local) y dejar el real
   configurable por variables de entorno. NUNCA registrar el código en logs. Límite: 5 códigos por hora.
2. credencial-qr: devuelve un token firmado (HMAC-SHA256 con secreto del servidor) con afiliado_id y
   vencimiento = parámetro qr.rotacion_segundos. Solo el afiliado dueño.
3. credencial-verificar: recibe el token escaneado. Verifica firma y vencimiento y llama a
   rpc_identificar_afiliado(p_afiliado) con el JWT del vendedor. Devuelve nombre, foto (URL firmada de 60
   segundos) y estado. Nunca el DNI. Si el token está vencido, registrar el escaneo en uso_credencial con
   resultado "vencida" (service_role) y responder "El QR venció. Pedile que lo actualice".
4. foto-firmada: recibe {operacion_id}. Verifica con rpc_ver_identidad que el vendedor puede ver la
   identidad y devuelve una URL firmada de 60 segundos de la foto.
5. vencer-operaciones: programada cada hora, llama a fn_vencer_operaciones.
6. afiliado-activar: solo para personal con capacidad afiliados.editar. Crea el usuario de Auth con el email
   sintético y una contraseña temporal, llama a fn_vincular_afiliado y devuelve el enlace de activación para
   compartir por WhatsApp.
7. orden-qr y orden-verificar: QR firmado por operación (operacion_id y vencimiento corto) solo para el
   afiliado dueño de una operación "autorizada". El comercio lo escanea y cae directo en el retiro
   (rpc_ver_identidad). La validación del DNI se mantiene, porque un QR se puede reenviar.
8. autorizacion-pdf: recibe {operacion_id}, toma el texto de autorizaciones_descuento.contenido, genera un
   PDF con pdf-lib (encabezado de la mutual, texto, fecha y datos de la firma), lo guarda en el bucket
   "autorizaciones" en {afiliado_id}/{operacion_id}.pdf y actualiza documento_path.

Criterios de aceptación: cada función valida quién la llama; ningún secreto en el código; pruebas de cada
función con casos de permiso denegado; el código OTP no aparece en ningún log.
```

### P4 · Sitio público

```text
[Pegar REGLA GLOBAL]

Objetivo: renovar el sitio público reutilizando el contenido del actual (ascmutualunidad1nov.com.ar).

Páginas: Inicio, Quiénes somos, Convenios (directorio por rubro con buscador), Cómo afiliarse, Contacto,
Política de privacidad, e ingreso a la plataforma.

Tareas:
1. Leer el directorio SOLO desde las vistas directorio_publico y rubros_publicos (acceso anónimo).
2. Directorio: 18 rubros con ícono y cantidad de comercios; página de rubro con tarjetas de comercio (logo,
   nombre, descripción, sucursales con dirección, teléfono y horario). Buscador por nombre.
3. Formularios de afiliación y de adhesión de comercios (nombre, apellido, celular, empresa en la que
   trabaja o nombre del comercio y rubro). Para esta etapa usar los prompts E1-B y E1-C del documento 18 (las tablas de solicitudes ya existen en SQL 07). Referencia anterior: (crear migración 008 con RLS:
   inserción anónima limitada, lectura solo del personal) y avisar por WhatsApp con un enlace.
   Corregir el error del sitio actual, donde el formulario de afiliación muestra campos de comercio.
4. SEO básico: títulos, descripciones, datos estructurados de organización y mapa del sitio.
5. Diseño sobrio, carga menor a 1,5 s, sin librerías pesadas.

Criterios de aceptación: ninguna consulta a tablas privadas; funciona sin sesión; puntaje de
rendimiento alto en celular; contenido del sitio actual migrado (rubros, comercios, datos de contacto).
Pendiente aclarado: los comercios y logos reales se cargan con el importador del P10; mientras tanto,
usar los datos de demostración.
```

### P5 · App del afiliado

```text
[Pegar REGLA GLOBAL]

Objetivo: construir las pantallas A1 a A6 de 03_UX_Y_PANTALLAS.md en /afiliado.

Tareas:
1. A1 Inicio: credencial, pendientes (firma, propuesta, cotización recibida) y "este mes se descuentan".
   Datos con rpc.ts y consultas permitidas por RLS (operaciones y cuotas propias).
2. A2 Cotización y elección de plan: rpc_planes_disponibles para las opciones; rpc_simular al cambiar cuotas
   o anticipo (con espera de 250 ms); mostrar cuota, total, desde y hasta qué mes, y el mensaje de capacidad.
   Detalle plegable con interés mensual y CFT (si cft.mostrar). Botón "Pedir autorización" → rpc_solicitar.
3. A3 Alternativas y propuesta: rpc_sugerir_contraoferta; aceptar o rechazar con rpc_responder_contraoferta.
4. A4 Firma: mostrar el documento completo, pedir el código (6 dígitos, teclado numérico, autocompletado),
   llamar a otp-enviar y a rpc_firmar_autorizacion. Mostrar intentos restantes y opción de reenviar.
5. A5 Credencial QR: obtener el token de credencial-qr y renovarlo antes de que venza; contador visible;
   foto del afiliado; subir el brillo mientras está abierta.
6. A6 Mis cuotas: calendario por mes con filtro de fechas y detalle por compra.
7. Subida del recibo de sueldo con cámara o archivo (bucket recibos, carpeta del afiliado), con compresión.
8. Perfil: datos, grupo familiar y habilitar o deshabilitar familiares con rpc_habilitar_familiar.
9. Avisos dentro de la app (tabla notificaciones) con marca de leído.
10. Mis compras (operaciones financiadas y compras de contado, con filtro de fechas) y Mi actividad (dónde se
    escaneó mi credencial, desde uso_credencial). Mostrar solo lo que permitan los módulos activos.

Criterios de aceptación: un afiliado nuevo completa "elegir plan y firmar" en menos de 2 minutos y 6 toques;
nunca se calcula una cifra en el cliente; nunca se ve el sueldo, solo el límite mensual; funciona en un
celular Android de gama baja; todos los textos con el diccionario de errores.
```

### P6 · App del comercio

```text
[Pegar REGLA GLOBAL]

Objetivo: construir C1 a C5 en /comercio, pensadas para atender en un mostrador con cola.

Tareas:
1. C1 Operar: escanear credencial, buscar por DNI, "para retirar hoy" (rpc_pendientes_retiro) y "facturas por cargar".
2. C2 Identificar: leer el QR con qr-scanner y llamar a credencial-verificar; mostrar foto, nombre y estado.
   Búsqueda por DNI con rpc_identificar_afiliado (respetar el límite de 60 por hora y mostrar el mensaje).
   Nunca mostrar DNI, sueldo, límite ni deudas. El resultado trae descuento_contado_bps y
   descuento_contado_detalle: mostrarlo destacado. Una credencial inactiva no trae datos: mostrar
   "Esta credencial no está activa". Tras escanear, listar los retiros pendientes de ese afiliado.
3. C3 Nueva cotización: ítems (descripción, cantidad, precio), total siempre visible, rpc_crear_operacion,
   enviar por WhatsApp un enlace a la cotización y mostrar "Esperando al afiliado" con avisos de cambio.
4. C4 Retiro: rpc_ver_identidad, foto con foto-firmada, campo de DNI numérico (no se muestra el DNI
   registrado), selector de familiar si corresponde, rpc_validar_retiro con mensajes de intentos y bloqueo.
5. C5 Entrega y factura: número, fecha, importe (precargado), foto de la factura con cámara y compresión,
   subida al bucket facturas en {comercio_id}/{operacion_id}/, rpc_confirmar_entrega. Aviso amarillo si el
   importe difiere.
6. Historial con filtros por fecha, estado y vendedor; estado de pagos de la mutual (pendiente, retenido,
   pagado, con vencimiento).
7. Administrador de comercio: pestaña "Equipo" para agregar o quitar vendedores de sus sucursales con
   rpc_asignar_rol y rpc_quitar_rol, y activar cuentas con afiliado-activar (vendedores).
8. Compra de contado (solo si modulo.compras_contado está activo): tras escanear, "Registrar compra de contado" con
   monto (teclado numérico), número de ticket y foto (obligatoria si contado.ticket_obligatorio) →
   rpc_registrar_compra_contado. Anular dentro de 30 minutos con rpc_anular_compra_contado. Fotos al bucket
   tickets-contado en {comercio_id}/.

Criterios de aceptación: un vendedor nuevo completa cotización, retiro y factura sin ayuda; funciona con mala
señal (reintento visible y acciones de dinero bloqueadas sin conexión); la cámara tiene alternativa de
subir archivo; ningún dato personal visible para el vendedor más allá de nombre, foto y estado.
```

### P7 · Panel: aprobaciones y operaciones

```text
[Pegar REGLA GLOBAL]

Objetivo: P1, P2 y P3 del documento 03 en /panel.

Tareas:
1. P1 Tablero con las cuatro tarjetas y lista de lo urgente, cada una enlazada a su lista filtrada.
2. P2 Cola de aprobación en vista dividida: lista a la izquierda, detalle a la derecha. Usar rpc_preevaluar
   para mostrar los controles con semáforo y texto. "Aprobar" (rpc_aprobar) se deshabilita si hay un control
   que bloquea y explica por qué. "Contraoferta" abre las alternativas de rpc_sugerir_contraoferta con una
   opción lista para proponer (rpc_proponer_contraoferta). "Rechazar" exige motivo (con motivos frecuentes).
   Atajos de teclado: A, C, R y flechas.
3. Recibos pendientes: lista con el archivo, campo de sueldo neto y botones verificar o rechazar
   (rpc_verificar_recibo, rpc_rechazar_recibo). Mostrar el recibo en un visor lateral con enlace firmado.
4. P3 Operaciones: filtros de fecha (Hoy, Ayer, Esta semana, Este mes, Rango), estado, comercio, afiliado y
   empresa; tabla paginada de a 25; panel lateral con la línea de tiempo (operacion_historial); exportar a
   Excel y PDF respetando los filtros. Búsqueda global por DNI, nombre o número.
5. Firma en papel: registrar con rpc_registrar_firma_papel subiendo el escaneo al bucket autorizaciones.
6. Anular operaciones con rpc_anular_operacion (requiere motivo y capacidad).
7. Presupuesto en papel (capacidad operaciones.crear): pantalla "Nuevo presupuesto" para elegir afiliado y
   sucursal, cargar los ítems y adjuntar la foto o PDF (bucket presupuestos, carpeta del comercio) con
   rpc_crear_operacion_mutual; elegir el plan en nombre del afiliado con rpc_solicitar_en_oficina; luego
   aprobar y, si firma en papel, rpc_registrar_firma_papel. El comercio después retira y confirma como siempre.
8. Avisos del personal (solicitud nueva, retiro confirmado) desde la tabla notificaciones, con contador.

Criterios de aceptación: aprobar un caso normal toma menos de 30 segundos y no requiere escribir; ningún
cálculo en el cliente; las exportaciones coinciden con lo filtrado en pantalla; solo se ve lo que la
matriz de permisos autoriza.
```

### P8 · Panel: afiliados, padrón y comercios

```text
[Pegar REGLA GLOBAL]

Objetivo: gestión de personas y comercios.

Tareas:
1. Afiliados: lista con búsqueda por DNI, nombre y empresa; ficha con datos, foto, grupo familiar, recibos,
   operaciones y cuotas. Alta y edición (capacidad afiliados.editar). Sueldo y cuotas solo con las
   capacidades correspondientes.
2. Importador de padrón: subir CSV o Excel, mapear columnas, vista previa con errores por fila (DNI duplicado,
   empresa inexistente, formato), confirmar para insertar o actualizar por DNI. Nada se aplica sin confirmar.
   Importador análogo para comercios y sucursales (carga masiva con vista previa).
3. Foto de afiliado: subida al bucket fotos-afiliados con recorte cuadrado y compresión.
4. Activación de cuentas: botón "Activar acceso" (afiliado-activar) que genera el enlace para WhatsApp.
5. Comercios y sucursales: alta y edición, planes habilitados, topes, descuento por pronto pago (solo si el
   módulo de pagos está activo) y descuento de contado con credencial (descuento_credencial_bps y detalle),
   con la herencia comercio → sucursal (mostrar siempre el "valor efectivo" y de dónde viene).
6. Perfil público del comercio: logo, descripción y horarios (para el administrador de plataforma).

Criterios de aceptación: importar 600 afiliados con errores marcados sin colgar el navegador; el
administrador de plataforma no ve sueldos ni recibos; cada cambio queda en auditoría.
```

### P9 · Panel: pagos y liquidaciones

```text
[Pegar REGLA GLOBAL]

Objetivo: P4 del documento 03 y pagos a comercios.

Tareas:
1. Pagos a comercios: tablero de vencimientos (vencen hoy, mañana, atrasados, retenidos). Registrar el pago con
   comprobante (rpc_registrar_pago). Resolver facturas con diferencia (rpc_resolver_factura, con motivo).
2. Liquidaciones por empresa para el mes elegido: Generar (rpc_generar_liquidacion) → Revisar → Enviar
   (rpc_enviar_liquidacion) → Registrar depósito (rpc_registrar_deposito) → Conciliar
   (rpc_conciliar_liquidacion).
3. Exportar la planilla a Excel y PDF con las columnas de empresas.formato_planilla (por defecto: afiliado,
   DNI, monto).
4. Conciliación: tabla por afiliado con esperado, depositado (editable) y diferencia; mostrar la suma de lo
   informado contra lo depositado y deshabilitar "Conciliar" si no coinciden.
5. Mostrar el arrastre de meses anteriores como líneas identificadas.

Criterios de aceptación: se puede liquidar y conciliar un mes completo sin planillas auxiliares; las
diferencias pasan al mes siguiente; los totales coinciden con la base al centavo.
```

### P10 · Panel: configuración

```text
[Pegar REGLA GLOBAL]

Objetivo: toda la configuración de 02_MOTOR_DE_CONFIGURACION.md desde el panel, con doble control.

Pantallas:
1. Parámetros globales: lista agrupada con valor vigente, valor programado, rango válido y marca de crítico.
   Editar propone un cambio (rpc_proponer_parametro) con motivo y fecha de inicio.
2. Planes: lista con estado y vigencia. Editor con cabecera, tramos en tabla simple, límites y elegibilidad.
   Simulador lado a lado (método actual y alternativo) usando fn_calcular_plan vía un RPC de solo lectura de
   simulación (crear migración 009 si hace falta). "Clonar versión" para editar un plan aprobado.
3. Promociones: nombre, alcance (comercios o rubros), tasa o método, cuotas máximas, quién financia y cupo.
4. Reglas de control: activar, desactivar, ordenar y editar parámetros del catálogo cerrado. El control de
   capacidad mensual se muestra bloqueado.
5. Calendario: empresas (cierre, depósito), feriados.
6. Plantillas: editor de la autorización con las variables permitidas como botones y vista previa con datos de
   ejemplo. Cada cambio es una versión nueva.
7. Cambios pendientes (v_cambios_pendientes): vista "antes y después". Solo quien tiene config.cambios.aprobar
   ve aprobar y rechazar. Quien propuso ve "Esperando a otra persona". Al aprobar se elige la fecha de inicio.
8. Roles y permisos: matriz editable (rpc_set_capacidad_rol) con auditoría. El super admin queda bloqueado.
9. Auditoría: lista filtrable por entidad, actor y fechas (solo super admin).
10. Módulos: pantalla con los 8 interruptores modulo.* (propuesta con motivo y fecha de activación, aprobación
    por otra persona) y excepciones por comercio para el piloto (rpc_set_modulo_comercio, solo con
    config.cambios.aprobar). Mostrar qué se enciende en cada etapa y advertir antes de activar pagos a comercios.
11. Actividad: lista de escaneos (uso_credencial) con filtros de fecha, comercio y resultado, y exportación.

Criterios de aceptación: nadie aprueba su propio cambio crítico; un plan aprobado no se puede editar (solo
clonar); el simulador muestra ambos métodos; los cambios con vigencia futura quedan programados; cada
pantalla respeta la matriz de permisos.
```

### P12 · PWA, cámara y escáner

```text
[Pegar REGLA GLOBAL]

Objetivo: que se sienta como una app nativa en celulares.

Tareas:
1. Instalación guiada: aviso discreto con instrucciones para Android (instalar) y iPhone (compartir →
   agregar a inicio), una sola vez.
2. Componente de captura de foto: permiso con explicación previa, alternativa de subir archivo, compresión a
   máximo 1600 px de lado, vista previa y reintento.
3. Escáner de QR con qr-scanner: marco grande, linterna si el dispositivo lo permite, manejo de permiso
   denegado con alternativa de escribir el DNI.
4. Avisos push donde el dispositivo lo permita (iPhone solo con la app instalada) y, si no, avisos dentro de
   la app y por WhatsApp (enlace).
5. Comportamiento sin conexión: aviso de estado, reintentos, y bloqueo de acciones de dinero hasta recuperar
   la señal. Nunca encolar aprobaciones, firmas, entregas ni pagos.
6. Pantalla completa, color de barra, íconos y pantalla de inicio según la marca.

Criterios de aceptación: probado en Android de gama baja y en iPhone; la cámara funciona o ofrece
alternativa; no hay doble envío; el service worker no guarda datos financieros.
```

### P13 · Modo demostración

```text
[Pegar REGLA GLOBAL]

Objetivo: mostrar el sistema a la mutual con datos de ejemplo.

Tareas:
1. Crear los usuarios demo en Supabase Auth con las direcciones del documento 12 y ejecutar
   demo_preparar_usuarios(), demo_verificar_recibos() y demo_cargar_escenarios().
2. Banner permanente "DATOS DE DEMOSTRACIÓN — todo es ficticio" visible en todas las zonas cuando la variable
   MODO_DEMO esté activa. Nunca debe activarse en producción.
3. Guía de demostración dentro de la app (/panel/demo): los escenarios financieros del documento 02 (el escenario de promoción es solo interno) con un botón
   "Ver ejemplo" que lleva a la pantalla y operación correspondiente.
4. Interruptor en la demo para comparar el método de cálculo (simple y francés) y el porcentaje de
   afectación, usando el flujo de cambio de configuración (propuesta y aprobación por otro usuario demo).
   Botones "Mostrar etapa 1" y "Mostrar etapa 2" que llamen a demo_etapa(1) y demo_etapa(2) para prender y
   apagar módulos al instante. Sin promociones: la mutual no puede publicitar cuotas sin interés.
5. Script para reiniciar los datos demo.

Criterios de aceptación: en 10 minutos se puede recorrer: cotización → elección de plan → rechazo con
contraoferta → aprobación → firma → retiro → pago → liquidación → conciliación; el banner no puede
desaparecer ni aparecer en producción por error.
```

### P14 · Seguridad, pruebas y salida a producción

```text
[Pegar REGLA GLOBAL]

Objetivo: cerrar el proyecto de forma segura.

Tareas:
1. Pruebas E2E (Playwright) de los 8 escenarios de demostración, de la matriz de permisos (cada rol intenta
   acciones que no le corresponden) y del flujo completo hasta conciliar una liquidación.
2. Revisión de seguridad completa con el Agente Auditor sobre todo el repositorio. Resolver todos los
   hallazgos críticos y altos.
3. Cabeceras de seguridad (CSP estricta, HSTS, X-Content-Type-Options, Referrer-Policy), CORS cerrado, límites
   de tamaño de subida, y rate limiting en funciones de borde.
4. Respaldos automáticos de la base y prueba de restauración documentada.
5. Monitoreo: registro de errores sin datos personales y alerta si fn_vencer_operaciones o los envíos de OTP
   fallan.
6. Lista de verificación previa a producción: abogado validó plantilla legal, tasas e información al afiliado;
   empresas aceptaron la autorización digital o se usa el PDF para firmar; datos reales importados y
   verificados; piloto con 3 a 5 comercios y 1 o 2 empresas; funcionamiento en paralelo con el Excel durante al
   menos 2 ciclos de liquidación; plan de contingencia en papel; acuerdo de confidencialidad firmado con quienes
   administran la plataforma; MODO_DEMO desactivado y datos ficticios eliminados.

Criterios de aceptación: pruebas E2E en verde; cero hallazgos críticos o altos abiertos; restauración de
respaldo probada; lista de verificación completa y firmada por la mutual.
```

---

## 6. Prompts de ajuste frecuentes

**Un cálculo no coincide:**

```text
El módulo X muestra una cifra distinta de la que devuelve la base. Revisá si algún componente calcula en el
cliente y reemplazalo por el valor que devuelve el RPC. Mostrá el diff y agregá una prueba que compare la cifra
mostrada con la del RPC para tres casos.
```

**Un rol ve algo que no debe:**

```text
Verificá con la matriz del documento 04 qué puede ver el rol Y en la pantalla Z. Hacé que la consulta pida
solo las columnas necesarias, confirmá que las políticas RLS lo respaldan y agregá una prueba E2E que
intente acceder con ese rol y falle.
```

**La pantalla es lenta:**

```text
Medí el tiempo de carga y el JavaScript inicial de la pantalla Z contra el presupuesto del documento 03.
Aplicá carga diferida, paginación o índices antes de agregar caché. Mostrá el antes y el después.
```
