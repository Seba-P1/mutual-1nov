# 22 · Revisión de lo construido y continuación de la Etapa 1

Versión 1 · 20 de octubre de 2026 · Se apoya en la captura del directorio, el plan maestro del 20/10, el checklist de producción (documento 21) y los dos arreglos que informó Antigravity.

Nota de numeración: en tu carpeta `docs/` los documentos 20 y 21 los creó Antigravity (el 21 es el checklist de producción). Este es el 22. Mi índice (`00_INDICE.md`) lo registra.

Límite de esta revisión: **no vi el código ni la aplicación funcionando**, solo la captura, los dos reportes y el plan maestro. Lo que digo del código son hipótesis con una forma rápida de confirmarlas.

---

## 1. Veredicto

La base de código parece sólida: estructura, clientes de Supabase, contratos de datos, formularios con validación, escáner, panel. Pero el plan maestro dice **97%** y lo que se ve está bastante más lejos de «listo para homologación piloto».

El problema de fondo es de método: Antigravity marca una fila con ✅ cuando el código compila, no cuando la pantalla hace lo que pedía el prompt. **Compilar no es funcionar.** La captura lo demuestra: el sitio compila y no tiene imágenes, ni landing, ni 134 comercios.

**No desplegar ni mostrar como terminado hasta pasar la sección 8.** El documento 21 afirma «Listo para despliegue y homologación piloto»: hoy no lo está.

## 2. Lo que dice el plan contra lo que se ve

| Tema | El plan dice | Lo que se ve o falta | Acción |
|---|---|---|---|
| Landing | B.1 ✅ «redirección a `/directorio`» | No hay landing. El prompt E1-B pedía una página de inicio completa | F4 |
| Imágenes | A.3 ✅ descarga y optimización | Todas las tarjetas muestran el texto alternativo en lugar de la foto | F1 |
| Cantidad de comercios | Checklist: «134 comercios en 18 rubros» | La pantalla muestra **11** (solo el rubro Art. Hogar) | F1 |
| Textos públicos | B.2 ✅ | El encabezado promete «**financiación** con tu credencial» (prohibido en la Etapa 1) y las tarjetas dicen «25% **OFF**» (en inglés) | F2, F3 |
| Navegación | 3.9 ✅ | Texto chico y desprolijo; «Ingresar» no se ve como botón | F2 |
| Estilo visual | 3.2 «GlassCard, spring animations» | Contradice el diseño sobrio y liviano y la regla de rendimiento | F2 |
| MFA del personal | 2.2 ✅ «(sin MFA aún)» | El segundo factor es obligatorio antes de producción. No está terminado | F5 |
| Límite de intentos | 2.8 ✅ por IP en memoria | En un hosting sin servidor cada instancia tiene su propia memoria: **no limita nada**. Tampoco hay captcha en los formularios | F5 |
| QR | D.1 y D.2 ✅ | No hay evidencia de que el escaneo **verifique la firma y el vencimiento antes** de llamar a la base | F5 |
| Datos | A.5 ✅ | La base de desarrollo parece tener solo el seed de Hogar (11), no el extractor completo | F1 |
| Pruebas SQL | 1.26 🔑 pendiente | «100% verificado» sin haber corrido las 222 pruebas en Supabase | F7 |
| Pantallas | E1-E ✅ | Faltan: usuarios y roles, rubros y contenido, auditoría, equipo del comercio, inicio, actividad, avisos y perfil del afiliado | F6 |
| Modo sin conexión | «la credencial almacena la última imagen válida» | Mostrar un QR vencido como válido es un riesgo: sin conexión no debe verse ningún QR | F5 |
| Nombres de rutas | `/directorio`, `/afiliarse`, `/institucional` | El documento 19 decía `/convenios`, `/como-afiliarse`, `/quienes-somos` | Decisión (sección 3) |
| Gestor de paquetes | `pnpm` | Los documentos decían `npm` | Se mantiene `pnpm` |

### Nombres de rutas: decisión

Mantené los nombres que eligió Antigravity (`/directorio`, `/afiliarse`, `/institucional`): son claros y ya están construidos. Pedile que **actualice el documento 19 y los README de las rutas** para que digan lo mismo. Lo que no se puede es tener dos versiones de la verdad.

## 3. Revisión de los dos arreglos que recibiste

### Texto transparente en el título

- **Causa informada:** `bg-clip-text text-transparent` con un degradado cuyas variables de color no estaban en el bloque `@theme` de Tailwind v4.
- **Solución informada:** colores directos (`text-brand-600 dark:text-accent-400`).

**Evaluación:** el arreglo es correcto, y mejor que el original: **el texto con degradado no corresponde a este diseño** (sobrio, sin degradados). Dos reparos:

1. En Tailwind v4, una clase que usa un color **no registrado** no da error: simplemente no genera estilo. El mismo fallo silencioso puede estar en otros lugares. Hay que auditar todos los tokens (F2).
2. El modo oscuro con `dark:` depende de cómo esté configurada la variante. Si querés un selector de tema (claro, oscuro, sistema), hay que declararla. Hoy parece seguir solo al sistema.

**Evidencia que hay que pedir:** captura del título en claro y oscuro, y el cálculo de contraste (mínimo 4,5:1 en texto normal y 3:1 en texto grande).

### Error «use server» en el ingreso

- **Causa informada:** un archivo con `'use server'` re-exportaba esquemas de zod; esos archivos solo pueden exportar funciones asíncronas.
- **Solución informada:** quitar la re-exportación.

**Evaluación:** diagnóstico y arreglo correctos. Pero «la ruta responde HTTP 200» solo prueba que la página se dibuja, **no que se pueda ingresar**. Pedí:

1. Una prueba de punta a punta del ingreso: un afiliado de prueba entra con DNI y contraseña y llega a `/afiliado`; un vendedor entra y llega a `/comercio`; una contraseña incorrecta muestra el mensaje genérico; un afiliado que intenta abrir `/panel` es redirigido.
2. Una **revisión de todos los archivos `'use server'`** del proyecto, porque el mismo error puede estar escondido en las acciones de solicitudes, activación y panel. Y una regla de lint o una prueba que lo detecte en el futuro.

## 4. Imágenes y cantidad de comercios: causa más probable

Mi hipótesis, con lo que se ve:

- La base de desarrollo tiene **mi seed de Hogar** (`18c`): 11 comercios. Por eso la pantalla muestra 11. El extractor de Antigravity, que según el checklist trae 134, **no se cargó en tu Supabase**, porque él no tiene tus credenciales.
- Ese seed guarda para cada comercio una ruta de imagen en **Storage** (`{slug}/principal.webp`, bucket `logos-comercios`), pero las imágenes optimizadas están en **tu repositorio** (`public/imagenes/comercios/`), no en Storage. La app pide una imagen que no existe y muestra el texto alternativo.

### Cómo confirmarlo en cinco minutos

1. Abrí `22a_verificar_datos_comercios.sql` en el SQL Editor de Supabase y ejecutalo (es de solo lectura).
   - Consulta 1: cuántos comercios hay (11 confirmaría la hipótesis).
   - Consulta 4: imágenes esperadas que no existen en Storage (11 filas confirmarían la otra mitad).
2. En el navegador, abrí las herramientas de desarrollo, pestaña Red, recargá y mirá qué dirección piden las imágenes y qué código devuelven (404 indica que no existe).

### Cómo se arregla

1. **Una sola fuente de imágenes: Supabase Storage.** Recomendación firme: las imágenes viven en el bucket público `logos-comercios`, no en el repositorio. Así Ariel puede cambiarlas desde el panel, el repositorio no se llena de 134 archivos y la base y las imágenes coinciden.
2. **Cargar el SQL completo** que generó Antigravity (carpeta `supabase/seed/`). Antes, en desarrollo, limpiar el seed de Hogar para no duplicar si los slugs difieren:
   ```sql
   -- SOLO en la base de desarrollo, antes de cargar el seed completo
   delete from comercios where origen_datos = 'sitio_anterior';
   ```
   Si ya hubiera operaciones o datos cargados sobre esos comercios, no ejecutar y avisar.
3. **Subir las imágenes** al bucket con un script (clave `service_role`, solo en tu máquina) respetando las rutas del manifiesto. Verificarlo con la consulta 4 de `22a`: debe devolver cero filas.
4. **En la app:** armar la dirección con la URL pública de Storage, declarar el dominio de Supabase en `images.remotePatterns` y mostrar una imagen de reemplazo si falla (sección 5).
5. **Auditar la cantidad.** La mutual dijo que tiene unos **70 comercios**; el extractor dice 134. Puede haber duplicados (un comercio con varias sucursales contado varias veces) o categorías que incluyen otras cosas. Las consultas 6 y 7 de `22a` y el informe del extractor ayudan a revisarlo.

## 5. Especificaciones de diseño con medidas

Para que «chico» o «desprolijo» se pueda comprobar.

### Tipografía (Inter variable)

| Elemento | Tamaño y peso |
|---|---|
| Texto base | 16 px, línea de 24 px |
| Enlaces de navegación | 16 px, peso 500 |
| Botones | 16 px, peso 600 |
| Subtítulo de portada | 18 px, línea de 28 px |
| Título de portada | de 32 px (celular) a 52 px (escritorio), peso 700, línea 1,1 |
| Título de tarjeta | 18 px, peso 600 |
| Texto secundario | 14 px, línea de 20 px |
| Mínimo absoluto (solo leyendas) | 12 px |

### Barra superior

| Pantalla | Especificación |
|---|---|
| Escritorio (1024 px o más) | Altura 72 px, fija arriba, fondo sólido con borde inferior de 1 px, **sin desenfoque**. Contenedor de 1200 px con 24 px de margen lateral. Marca a la izquierda: logo de 40 × 40 y dos líneas (nombre 18 px peso 600; subtítulo 12 px en mayúsculas, color secundario). Enlaces centrados verticalmente: 16 px peso 500, área de toque de 44 px de alto, 12 px de relleno lateral y 8 px entre enlaces; enlace activo con subrayado de 2 px de color de acento. A la derecha, **«Ingresar» como botón relleno** de 44 px de alto |
| Tableta (640 a 1023 px) | Marca y botón de menú de 44 × 44 px. El menú abre un panel lateral de 320 px, sin desenfoque, con enlaces de 18 px y filas de 56 px, el botón «Ingresar» abajo a todo el ancho, cierre con Escape y foco atrapado |
| Celular (menos de 640 px) | Altura 64 px, logo y nombre corto, subtítulo oculto |
| Siempre | Enlace «Saltar al contenido», foco visible, todo centrado en el eje vertical (diferencia menor a 1 px), sin que ningún texto se parta en dos líneas a 1024 px |

### Tarjeta de comercio

- Rejilla de 3 columnas desde 1024 px, 2 desde 640 y 1 en celular, con 24 px entre tarjetas.
- Imagen con proporción 16:10, recortada al centro, con fondo neutro mientras carga. Las tres primeras con prioridad de carga y el resto diferida.
- **Si la imagen falla o falta:** bloque neutro con la inicial del comercio y el ícono del rubro. Nunca mostrar el texto alternativo ni el ícono de imagen rota.
- El nombre va **debajo** de la imagen, no encima.
- Insignia de descuento en español: «**25% de descuento**» (nunca «OFF»), con contraste suficiente. Insignia «Tienda online» cuando corresponda y «N sucursales» si hay más de una.
- Descripción de 2 líneas como máximo. Toda la tarjeta es un enlace con foco visible. Al pasar el mouse cambia solo el borde.

### Tema

- Respetar la preferencia del sistema y agregar un selector de tema (claro, oscuro, sistema). La versión **clara** es la que más va a ver la mayoría en el celular, a la luz del día: tiene que verse tan bien como la oscura.
- **Eliminar** `GlassCard`, `backdrop-filter`, degradados en texto y animaciones tipo resorte. Si hace falta una transición: 150 ms, solo `transform` y `opacity`.
- La paleta azul marino y dorado queda **a confirmar con el logo real de la mutual** (el que pasó Ariel). Si los colores del logo son otros, se cambian los tokens.

### Textos que no pueden aparecer en la Etapa 1

«Financiación», «cuotas», «interés», «sin interés», «crédito», «OFF». El descuento se muestra como «descuento con credencial» o «descuento de contado».

## 6. Lo que falta de verdad en la Etapa 1

| Zona | Falta |
|---|---|
| Público | Landing completa (F4); perfil del comercio con imágenes reales; datos completos |
| Afiliado | Inicio con la credencial y los comercios; actividad (dónde se usó mi credencial); avisos; perfil y grupo familiar |
| Comercio | Inicio con retiros pendientes y últimos escaneos; historial; equipo (vendedores y sucursales) |
| Panel | Usuarios y roles; rubros y contenido; auditoría; calendario y empresas; galería de imágenes del comercio; importador de comercios |
| Seguridad | MFA del personal; límite de intentos persistente y captcha; verificación firmada del QR; revisión de acciones del servidor |
| Verificación | Pruebas SQL en un Supabase de prueba; pruebas de punta a punta; pruebas en un celular real con HTTPS |

## 7. Prompts para Antigravity

Pegar antes de cada uno la regla global (`AGENTS.md`). Se ejecutan **en orden**, y cada uno exige evidencia: una fila nunca se marca como completa sin la captura, el resultado de la prueba o el comando que la respalde.

### F1 · Datos e imágenes

```text
[Leer AGENTS.md]

Objetivo: que el directorio muestre TODOS los comercios con su imagen, sin duplicados.

Contexto: hoy el sitio muestra 11 comercios sin imágenes. Hipótesis: la base solo tiene el seed de Hogar y las
rutas de imagen apuntan a Supabase Storage (bucket logos-comercios, ruta {slug}/principal.webp) mientras los
archivos están en public/imagenes/comercios/.

Tareas:
1. NO ejecutar nada contra la base sin que yo lo confirme. Mostrarme las consultas de 22a_verificar_datos_comercios.sql
   y los comandos exactos para correrlas yo en el SQL Editor.
2. Revisar el JSON del extractor: cantidad de comercios por rubro, duplicados (mismo nombre, mismo teléfono, misma
   dirección) y diferencias con lo que muestra cada categoría del sitio original. La mutual dice tener unos 70
   comercios; el extractor dice 134: explicar la diferencia y proponer qué hacer con cada duplicado.
3. Decidir UNA fuente de imágenes: Supabase Storage (bucket público logos-comercios). Escribir
   scripts/db/subir-imagenes.mjs que suba cada WebP a la ruta del manifiesto usando SUPABASE_SERVICE_ROLE_KEY
   leída de un archivo .env.local que no se sube al repositorio; debe ser idempotente y mostrar un resumen.
4. Quitar de git public/imagenes/comercios (agregar a .gitignore) una vez subidas; guardar una copia fuera del repo.
5. En la app: construir la URL pública de Storage desde NEXT_PUBLIC_SUPABASE_URL, declarar el dominio de Supabase en
   images.remotePatterns y mostrar la imagen de reemplazo definida en el documento 22 si la imagen falla.
6. Preparar el SQL final de carga (supabase/seed) para que yo lo ejecute, con el aviso de que antes debo borrar el
   seed de Hogar si los slugs difieren.

Evidencia requerida: resultado de las consultas de verificación (cantidades), captura del directorio con imágenes
y con la cantidad correcta, y la consulta 4 de 22a devolviendo cero filas.
```

### F2 · Navegación, tema y textos

```text
[Leer AGENTS.md y el documento 22, sección 5]

Objetivo: barra superior y sistema visual correctos, sobrios y livianos.

Tareas:
1. Rehacer la barra superior con las medidas exactas de la sección 5 (escritorio, tableta y celular), con «Ingresar»
   como botón relleno, enlace activo con subrayado, menú lateral accesible en tableta y celular y enlace
   «Saltar al contenido».
2. Auditoría de tokens: listar todas las clases de color y tamaño usadas en el proyecto y comprobar que existen en
   @theme de Tailwind v4. Escribir un script (pnpm verificar:tokens) que falle si una clase usa un token inexistente.
3. Eliminar GlassCard, backdrop-filter, degradados en texto y animaciones tipo resorte; transiciones de 150 ms solo
   con transform y opacity.
4. Aplicar la escala tipográfica de la sección 5.
5. Tema: claro, oscuro y sistema, con selector en la barra superior. Declarar la variante dark que corresponda en
   Tailwind v4 para que el selector funcione.
6. Textos: quitar «financiación», «cuotas», «interés», «crédito» y «OFF» de todas las pantallas públicas. Hacer una
   prueba automática que busque esas palabras en los textos públicos.
7. Contraste: comprobar WCAG AA en todos los pares de color (claro y oscuro).

Evidencia requerida: capturas de la barra superior a 1366×768, 1024×768, 768×1024 y 390×844, en claro y oscuro;
resultado del script de tokens; resultado de la prueba de textos prohibidos.
```

### F3 · Directorio y tarjeta de comercio

```text
[Leer AGENTS.md y el documento 22, sección 5]

Objetivo: directorio claro, rápido y sin imágenes rotas.

Tareas:
1. Tarjeta según la sección 5: imagen 16:10 con reemplazo cuando falta o falla, nombre debajo, insignia «X% de
   descuento» en español, «Tienda online», «N sucursales», descripción de 2 líneas, tarjeta completa como enlace.
2. Rejilla de 3, 2 y 1 columnas; paginación de a 24; búsqueda por nombre y filtro por rubro, ambos del lado del
   servidor y conservados en la dirección (para compartir). Verificar que la búsqueda siga funcionando después de paginar.
3. Perfil del comercio: imagen principal, nombre, subtítulo, descripción, descuento y su detalle, condiciones,
   sucursales (dirección, teléfono, botón de WhatsApp, «Cómo llegar»), redes y sitio web. Sin financiación.
4. Estado vacío («No encontramos comercios con ese nombre») y de carga con esqueletos.
5. Datos estructurados LocalBusiness y metadatos por comercio.

Evidencia requerida: capturas del directorio (con 134 o la cantidad real) y de dos perfiles, en escritorio y celular;
medición del JavaScript inicial de la página.
```

### F4 · Landing

```text
[Leer AGENTS.md y el documento 22]

Objetivo: página de inicio real en «/», que reemplace la redirección al directorio.

Secciones, de arriba hacia abajo:
1. Portada: título «Descuentos y beneficios en los comercios de Bahía Blanca»; subtítulo «Mostrá tu credencial digital
   y pagá con descuento en los comercios adheridos»; buscador grande y dos botones («Ver comercios» y «Quiero
   afiliarme»). Sin la palabra financiación.
2. Rubros: los 18 rubros con ícono (SVG, sin emojis) y cantidad de comercios, cada uno enlaza al directorio filtrado.
3. Cómo funciona, en 3 pasos: «Te afiliás», «Mostrás tu credencial con QR», «Pagás con descuento».
4. Comercios destacados: 6 tarjetas del directorio (las que Ariel marque como destacadas; mientras tanto, al azar
   con semilla diaria).
5. Para comercios: bloque con «Sumá tu comercio a la red» y botón a /adherir-comercio.
6. Preguntas frecuentes (5): qué es la mutual, quién puede afiliarse, cómo se usa la credencial, qué pasa si el
   comercio no tiene conexión, a quién consultar.
7. Pie con dirección (General Paz 319, Bahía Blanca), horario (lunes a viernes de 9 a 17), teléfono, WhatsApp,
   política de privacidad y redes.

Reglas: diseño de la sección 5, sin imágenes de stock, imágenes optimizadas, carga menor a 2,5 s en 4G y menos de
170 KB de JavaScript inicial. Los datos salen de las vistas directorio_publico y rubros_publicos.

Evidencia requerida: capturas a 1366×768 y 390×844 en claro y oscuro; medición de rendimiento; prueba que
compruebe que «/» ya no redirige.
```

### F5 · Seguridad

```text
[Leer AGENTS.md]

Objetivo: cerrar los huecos de seguridad antes de cualquier uso real.

Tareas:
1. QR: auditar el recorrido completo del escaneo. Debe verificar la firma HMAC y el vencimiento en el SERVIDOR antes
   de llamar a rpc_identificar_afiliado, con comparación de tiempo constante. Pruebas automáticas que demuestren
   que fallan: un token con firma falsa, uno vencido, uno sin firma y un identificador de afiliado «crudo».
   Registrar los vencidos en uso_credencial con resultado «vencida». El secreto del QR no puede ser la clave service_role.
2. Sin conexión: la credencial NO debe mostrar ningún QR cuando no puede renovarlo. Quitar el almacenamiento de la
   «última imagen válida».
3. Límite de intentos: reemplazar el de memoria por uno persistente (tabla en la base o servicio externo) para
   /ingresar, /afiliarse y /adherir-comercio. Agregar captcha (Cloudflare Turnstile) a los formularios públicos.
   El límite en memoria solo puede usarse en desarrollo.
4. MFA del personal: alta de TOTP con Supabase MFA, exigir nivel AAL2 para todo /panel, códigos de recuperación.
   Los accesos del personal sin segundo factor deben fallar.
5. Revisar todos los archivos 'use server': solo funciones asíncronas exportadas. Agregar una regla de lint o prueba.
6. Verificar que la clave service_role no aparece en el paquete del cliente (buscar en .next/static) y que
   admin.ts solo se importa desde código del servidor.
7. CSP: agregar script-src con nonce y comprobar que nada se rompe. Mantener img-src acotado al propio dominio,
   Supabase y el captcha.
8. Ejecutar el script de verificación de seguridad existente y la matriz de permisos con usuarios reales de prueba.

Evidencia requerida: salida de las pruebas, y una tabla con cada punto, el archivo donde se resolvió y cómo se probó.
```

### F6 · Completar la Etapa 1

```text
[Leer AGENTS.md, documentos 03, 04, 18 y 19]

Objetivo: las pantallas que faltan de la Etapa 1.

Afiliado (/afiliado): inicio (credencial, comercios con descuento, novedades), actividad (dónde se usó mi credencial),
avisos, perfil con grupo familiar (rpc_habilitar_familiar).
Comercio (/comercio): inicio con retiros pendientes (rpc_pendientes_retiro) y últimos escaneos, historial, equipo
(vendedores y sucursales con rpc_asignar_rol y rpc_quitar_rol).
Panel (/panel): usuarios y roles (rpc_asignar_rol, rpc_quitar_rol, rpc_set_capacidad_rol), rubros y contenido,
auditoría (solo super admin), calendario y empresas, galería de imágenes del comercio (comercio_imagenes), importador
de comercios con vista previa, y la activación de cuentas probada de punta a punta (afiliado y contacto de comercio),
con cambio de contraseña obligatorio en el primer ingreso.

Reglas: documento 03 (una tarea por pantalla, lenguaje simple); lo apagado se oculta con rpc_modulos_activos; el
administrador de plataforma no ve solicitudes de afiliación, sueldos ni recibos.

Evidencia requerida: captura de cada pantalla en celular o escritorio según corresponda, y prueba de punta a punta de
la activación de una cuenta de afiliado y de una de comercio.
```

### F7 · Verificación y puesta en línea de prueba

```text
[Leer AGENTS.md]

Objetivo: demostrar que funciona, en un celular real.

Tareas:
1. Desplegar una versión de prueba con HTTPS (la cámara del celular lo exige) y variables propias de ese ambiente.
2. Pruebas de punta a punta (Playwright, solo Chromium) de: ingreso de cada rol, redirección por zona, acceso cruzado
   bloqueado, solicitud de afiliación, solicitud de comercio, aprobación, activación, credencial y escaneo (incluido
   un QR vencido), y registro en uso_credencial.
3. Lista de pruebas manuales del documento 22, sección 8, ejecutada en un celular Android de gama baja y en un
   iPhone, con captura de cada una.
4. Informe final: qué pasó, qué falló, qué quedó pendiente. Sin marcar nada como completo sin evidencia.
```

## 8. Pruebas de aceptación manuales (en un celular real)

Cada prueba pasa o falla; no hay «más o menos».

| # | Prueba | Debe ocurrir |
|---|---|---|
| 1 | Abrir `/` | Se ve la landing, no una redirección |
| 2 | Abrir el directorio | Se ven todos los comercios con sus imágenes; la cantidad coincide con la base |
| 3 | Buscar «hogar» y cambiar de página | La búsqueda se mantiene |
| 4 | Abrir el perfil de un comercio | Imagen, descuento, sucursales y botón de WhatsApp funcionan |
| 5 | Leer todas las pantallas públicas | Ninguna dice financiación, cuotas, interés ni «OFF» |
| 6 | Ver la barra superior en celular y en una notebook | Texto legible, centrado, menú funcional |
| 7 | Cambiar entre tema claro y oscuro | Todo se lee bien en ambos |
| 8 | Enviar una solicitud de afiliación | Respuesta genérica; aparece en el panel |
| 9 | Enviar la misma solicitud otra vez con el mismo DNI | Misma respuesta y una sola solicitud pendiente |
| 10 | Enviar 6 solicitudes seguidas desde el mismo lugar | A partir de la sexta se bloquea |
| 11 | Aprobar la afiliación y activar el acceso | El afiliado recibe el enlace y entra |
| 12 | Ingresar con una contraseña incorrecta | Mensaje genérico, sin revelar si el DNI existe |
| 13 | Ingresar como afiliado y abrir `/panel` | Se bloquea |
| 14 | Mostrar la credencial | El QR cambia cada 2 minutos y hay un contador |
| 15 | Escanear la credencial desde un comercio | Se ven foto, nombre, estado y descuento; nada más |
| 16 | Escanear una captura de más de 2 minutos | «El QR venció» |
| 17 | Escanear un QR inventado | Se rechaza |
| 18 | Revisar `/panel/actividad` | Cada escaneo quedó registrado |
| 19 | Ingresar al panel con un usuario del personal sin segundo factor | No se puede |
| 20 | Entrar al panel como administrador de plataforma | Ve comercios, pero no solicitudes de afiliación ni sueldos |
| 21 | Cortar internet en la credencial | No muestra ningún QR |
| 22 | Aprobar un comercio y publicarlo | Aparece en el directorio con su imagen |
| 23 | Importar un padrón de 600 filas con errores | Muestra los errores por fila y no se cuelga |

## 9. Reglas nuevas para `AGENTS.md`

Agregar al final del archivo:

```text
## Cómo se da por terminada una tarea
- Una fila del plan maestro solo se marca completa (✅) con evidencia: captura de pantalla, salida de una prueba
  o un comando. Compilar no es evidencia de que funcione.
- Cada fila del plan maestro lleva su criterio de aceptación y el enlace a su evidencia.
- Las pantallas se revisan con capturas a 1366×768, 1024×768, 768×1024 y 390×844, en claro y oscuro.
- Si algo se desvía del documento de referencia, avisar y proponer la corrección; no resolverlo en silencio.
- Prohibido afirmar «listo para producción» sin que estén cumplidas las listas de salida de los documentos 18 y 22.
- Los textos públicos no mencionan financiación, cuotas, interés ni crédito mientras la Etapa 2 esté apagada.
```

## 10. Orden recomendado

1. **F1** (datos e imágenes): es lo que más se nota y destraba el resto.
2. **F2** y **F3** (navegación, tema, tarjeta): el sitio ya se ve prolijo.
3. **F4** (landing).
4. **F5** (seguridad): antes de abrir cualquier formulario real.
5. **F6** (pantallas que faltan).
6. **F7** (verificación en celular) y recién entonces el piloto del documento 18.

Mientras tanto, con la mutual: el logo y los colores definitivos, el aviso de privacidad revisado por un abogado y las tres decisiones del documento 18 (quién aprueba afiliaciones, cómo se toma la foto y quién aprueba comercios).
