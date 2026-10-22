# 18 · Arranque de la Etapa 1 — sitio con comercios, registro y credencial QR

Versión 1 · 15 de octubre de 2026 · Complementa a `14_PROMPTS_ANTIGRAVITY.md` y `16_ANALISIS_Y_PLAN_COMERCIAL.md`.

---

## 1. ¿Se puede empezar el proyecto real? Sí

La Etapa 1 **no depende** de lo que todavía falta definir con la mutual (fórmula de interés, firma digital ante las empresas, órdenes de compra por monto, requisitos del INAES). Esos puntos pertenecen a la financiación, que queda apagada.

La Etapa 1 depende de tres cosas que sí se pueden resolver ya:

1. **Los datos del sitio actual.** Verifiqué yo la categoría Hogar completa (11 comercios); las otras 17 las extrae el script de la sección 5, que se valida contra esa referencia.
2. **Una decisión de la mutual sobre cómo se verifica a un afiliado** (sección 3). Hay un valor por defecto propuesto para arrancar.
3. **Un aviso de privacidad y consentimiento** antes de pedir datos personales (sección 8).

### Una corrección importante a lo que pediste

Pediste «la posibilidad de registrarse como afiliado y como comercio». Lo construí como **solicitud con aprobación**, no como alta automática. La razón es de seguridad: la credencial QR le da un descuento a quien la muestre en un mostrador. Si cualquiera se registra y recibe una credencial activa, cualquiera obtiene descuentos, y el comercio confía en la mutual, no en la persona. Con aprobación, la mutual verifica antes de emitir la credencial, y el comercio solo aparece en el directorio cuando alguien lo publica.

Para el usuario sigue siendo simple: completa un formulario corto y recibe un WhatsApp cuando lo aprueban.

## 2. Alcance de la Etapa 1

| # | Entregable | Estado en la base de datos |
|---|---|---|
| 1 | Sitio público con directorio por rubro, buscador, perfil de cada comercio y sus imágenes | Listo (vista `directorio_publico`, perfil ampliado) |
| 2 | Carga de los comercios del sitio actual | Listo el tubo de carga; falta extraer las categorías (sección 5) |
| 3 | Solicitud de afiliación (formulario público) | Listo (`solicitudes_afiliacion`) |
| 4 | Solicitud de adhesión de comercios | Listo (`solicitudes_comercio`) |
| 5 | Panel de solicitudes: aprobar, rechazar, activar acceso | Listo en la base; falta la pantalla |
| 6 | Credencial digital con QR dinámico | Base lista; falta la función de borde y las pantallas |
| 7 | Escaneo en el comercio (nombre, foto, estado, descuento) | Listo (`rpc_identificar_afiliado`, `uso_credencial`) |
| 8 | Panel básico: afiliados, comercios, contenido, usuarios, actividad, auditoría | Listo en la base; falta la pantalla |

**Queda apagado** (construido, sin mostrarse): financiación, compras de contado, liquidaciones, pagos a comercios, promociones y órdenes por monto. La financiación de los comercios **no se publica** en el sitio hasta que la mutual lo decida (`mostrar_financiacion` está en falso).

## 3. Cómo funciona el registro

### Afiliado

1. En el sitio, «Quiero afiliarme»: nombre, apellido, DNI, WhatsApp, email (opcional), empresa donde trabaja y aceptación de la política de privacidad.
2. El formulario pasa por un control anti-robots y un límite de envíos. La respuesta es siempre la misma («Recibimos tu solicitud, la mutual te va a contactar por WhatsApp»): **nunca se revela** si un DNI ya es afiliado.
3. La secretaría ve la solicitud en el panel, verifica a la persona (en la oficina o por WhatsApp), elige su empresa y aprueba. Si el DNI ya estaba en el padrón, se vincula sin duplicar.
4. Se sube su foto, se activa el acceso y la persona recibe por WhatsApp el enlace para entrar.
5. Desde ese momento tiene su credencial QR.

### Comercio

1. En el sitio, «Quiero adherir mi comercio»: razón social, nombre de fantasía, CUIT (opcional), rubro, dirección, teléfonos, redes y datos de la persona de contacto (nombre, apellido, DNI, WhatsApp).
2. La secretaría o Ariel revisan y aprueban. El comercio se crea **sin publicar** y con una sucursal principal.
3. Se activa el acceso de la persona de contacto, que queda como administrador del comercio (DNI y contraseña).
4. Ariel completa el perfil (descripción, imágenes, descuento con credencial) y lo publica.

### Decisiones de la mutual (con valor por defecto para arrancar)

| Decisión | Por defecto propuesto |
|---|---|
| ¿Quién aprueba afiliaciones y con qué verificación? | La secretaría, viendo el DNI en la oficina o por videollamada |
| ¿Cómo se obtiene la foto de la credencial? | La toma la secretaría al verificar; el afiliado no sube su propia foto en esta etapa |
| ¿Se pide la imagen del DNI online? | No. Es un dato sensible que no hace falta almacenar |
| ¿Quién aprueba comercios? | La secretaría o Ariel |

## 4. Orden de trabajo

| Paso | Qué se hace | Con qué |
|---|---|---|
| 0 | Proyecto de Supabase, SQL 05 a 11, usuarios internos (super admin, secretaría, Ariel). Probar 12 y 13 antes en un proyecto aparte | `00_INDICE.md`, paso 3 |
| 1 | Repositorio, base y clientes | P0 y P1 del documento 14 |
| 2 | Ingreso por rol y sistema de diseño | P2 y P3 |
| 3 | Extracción y carga de comercios | **E1-A** (abajo) |
| 4 | Sitio público | **E1-B** |
| 5 | Registro con aprobación y panel de solicitudes | **E1-C** |
| 6 | Credencial QR y escaneo | **E1-D** |
| 7 | Panel básico | **E1-E** |
| 8 | PWA y cámara | P12 (solo foto y escáner QR) |
| 9 | Seguridad, pruebas y salida | P14 (con la lista de la sección 8) |

## 5. Extracción de los comercios del sitio actual

### Qué hay hecho

- **Categoría Hogar verificada a mano:** 11 comercios con todos sus datos (`18a_comercios_hogar_referencia.json`).
- **Generador de SQL probado** (`18b_generar_sql_comercios.py`): convierte el JSON en un SQL que carga rubros, comercios y sucursales, y en un manifiesto de imágenes con la miniatura y la **imagen original** (sin el sufijo de tamaño).
- **SQL de Hogar generado y probado** (`18c_comercios_hogar_seed.sql`): se ejecutó dos veces seguidas sin errores y el directorio público lee los 11 comercios y 13 sucursales.
- **Manifiesto de imágenes de Hogar** (`18d_imagenes_hogar_manifest.json`).

### Qué falta y por qué lo hace un script

Las otras 17 categorías (alrededor de 60 comercios más) no las copié a mano: son páginas largas y copiar a mano mete errores en teléfonos y direcciones. Un script las lee tal cual, descarga las imágenes y deja un informe. Desde mi entorno no puedo descargar archivos del sitio, por eso las imágenes también las baja el script.

### Cómo se ve cada página (según la categoría Hogar)

Cada comercio es un bloque con:
- Nombre y, a veces, un subtítulo (por ejemplo «Colchonería - Ropa de cama» o «Tienda online»).
- Íconos de Facebook, Instagram, WhatsApp y sitio web, con sus enlaces. **Los íconos son imágenes compartidas, no del comercio: ignorarlos.**
- Una imagen principal (en `wp-content/uploads`, con sufijo de tamaño como `-1024x749`).
- Una descripción.
- Un bloque de beneficios: porcentaje de descuento de contado y el texto de financiación por la mutual.
- Una o más direcciones con localidad, teléfonos, celulares y, a veces, correo.
- A veces condiciones (por ejemplo, «las órdenes deben superar $50.000») y horarios dentro de la descripción.

### Prompt E1-A · Extracción (para Antigravity)

```text
[Pegar REGLA GLOBAL del documento 14]

Objetivo: extraer TODOS los comercios del sitio https://ascmutualunidad1nov.com.ar, con sus datos
completos e imágenes, a un JSON validado, y dejarlos cargados en la base.

Contexto: el sitio tiene 18 categorías de comercios (Art. Hogar, Automotor y Motos, Camping y Pesca,
Salones y Fiestas, Construcción, Deportes, Educación, Gastronomía, Indumentaria, Joyerías, Librerías,
Ópticas, Profesionales, Salud y Belleza, Servicios, Tecnología, Turismo, Varios). Algunas URLs conocidas:
/hogar/, /opticas/, /indumentaria/, /construccion/, /gastronomia/, /educacion/, /varios/, /salones/.
NO fijar las URLs de las demás: leer el menú de la página de inicio y seguir los enlaces de categorías.

Tareas:
1. Escribir un extractor en Node.js (fetch + cheerio) en /scripts/extraccion. Inspeccionar el HTML real de la
   categoría Hogar y definir selectores por bloque de comercio. Cada comercio debe producir este formato
   (igual al de /docs/18a_comercios_hogar_referencia.json):
   rubro, nombre, subtitulo, descripcion, descuento_pct (número), descuento_detalle, financiacion,
   condiciones (lista), online (booleano), sucursales (lista de direccion, localidad, telefono, celular),
   emails (lista), horario, facebook, instagram, whatsapp (lista), web, imagen (URL), url_categoria.
2. Guardar los textos TAL CUAL están en el sitio, con sus errores de tipeo. Se corrigen después desde el panel.
3. Ignorar los íconos de redes sociales y cualquier imagen que se repita en varios comercios.
4. Si el sitio también tiene una página de listado general de convenios o logos por comercio, extraer esas
   imágenes como logo del comercio y registrarlas aparte.
5. Descargar la imagen principal de cada comercio, probando primero la URL original (sin el sufijo -AAAxBBB)
   y, si no existe, la miniatura. Convertir a WebP (calidad 80, lado mayor 1600 px) con sharp. Guardar en
   /scripts/extraccion/salida/imagenes/{slug}/principal.webp.
6. Generar /scripts/extraccion/salida/comercios.json con todas las categorías.
7. Validación obligatoria: al ejecutar sobre Hogar, el resultado debe ser IGUAL a
   /docs/18a_comercios_hogar_referencia.json (11 comercios) salvo espacios en blanco. Si no coincide, corregir
   el extractor; no tocar la referencia.
8. Generar un informe /salida/informe.md: cantidad de comercios por rubro, comercios sin teléfono, sin
   dirección, sin imagen, sin descuento, imágenes que no se pudieron descargar, y posibles duplicados.
9. Ejecutar /docs/18b_generar_sql_comercios.py sobre comercios.json para obtener el SQL y el manifiesto.
10. Subir las imágenes al bucket "logos-comercios" (rutas del manifiesto) con una función de borde o el
    script de administración, y verificar que cada comercio tenga su imagen_principal_path válido.
11. Cargar el SQL en la base de desarrollo y verificar con la vista directorio_publico.

Criterios de aceptación: Hogar coincide con la referencia; hay un informe sin errores críticos; la cantidad
de comercios del JSON coincide con la cantidad visible en cada página; el directorio público lee todos los
comercios; cada comercio tiene su imagen o figura en el informe como faltante.
No hacer: no inventar datos faltantes; no publicar la financiación (queda mostrar_financiacion = falso);
no sobrescribir correcciones manuales posteriores (el SQL actualiza por slug: avisar antes de volver a correrlo).
```

### Cuidado con lo que se publica

- **Descuentos:** el sitio actual ya los publica como porcentaje de contado. Se mantienen.
- **Financiación:** el sitio actual publica «hasta 12 cuotas por medio de la mutual». Como la mutual dijo que no puede publicitar cuotas sin interés y la financiación está apagada, **no se muestra** por ahora. El dato se guarda para cuando se decida.
- **Datos de contacto:** son los que el sitio ya publica. Revisar con cada comercio antes de lanzar.

## 6. Prompts de la Etapa 1

### E1-B · Sitio público

```text
[Pegar REGLA GLOBAL del documento 14]

Objetivo: el sitio público de la mutual, alimentado por los comercios cargados.

Páginas: Inicio, Convenios (directorio), Perfil de comercio, Quiénes somos, Cómo afiliarse (con el formulario
de la E1-C), Adherir mi comercio (con el formulario de la E1-C), Contacto y Política de privacidad.

Reglas:
1. Leer solo las vistas directorio_publico y rubros_publicos (acceso anónimo). Nunca tablas.
2. Inicio: título «Descuentos y beneficios en los comercios de Bahía Blanca», buscador grande, los 18 rubros
   con ícono, comercios destacados y los pasos «Te afiliás, mostrás tu credencial, pagás con descuento».
3. Convenios: buscador por nombre, filtro por rubro (chips), tarjetas con imagen_principal, nombre, subtitulo,
   insignia «Descuento con credencial: X%» (descuento_credencial_bps dividido por 100) y cantidad de sucursales.
   Los comercios online llevan insignia «Tienda online». Paginación de a 24.
4. Perfil (/convenios/[slug]): imagen, nombre, subtitulo, descripcion, descuento y su detalle, condiciones
   (lista), sucursales (dirección, teléfono, botón WhatsApp y «Cómo llegar»), enlaces a redes y sitio web.
5. Las imágenes se sirven desde el bucket público logos-comercios, optimizadas y con carga diferida.
6. NO mostrar financiación, cuotas, intereses ni promociones en ninguna página.
7. SEO: títulos y descripciones por comercio, datos estructurados LocalBusiness, mapa del sitio.
8. Diseño sobrio y liviano según el documento 03. Carga menor a 1,5 segundos en celular.

Criterios de aceptación: todos los comercios cargados aparecen y se pueden encontrar por nombre y por rubro;
ningún dato privado; cero menciones a financiación; puntaje alto de rendimiento en celular.
```

### E1-C · Registro con aprobación

```text
[Pegar REGLA GLOBAL del documento 14]

Objetivo: formularios públicos de afiliación y de adhesión de comercios, y su revisión en el panel.

Formularios (públicos):
- Afiliación: nombre, apellido, DNI (numérico), WhatsApp, email opcional, empresa donde trabaja y casilla de
  consentimiento con enlace a la política de privacidad.
- Adhesión de comercio: razón social, nombre de fantasía, CUIT opcional, rubro (lista), dirección, localidad,
  teléfono, WhatsApp, email, web, Instagram, Facebook, contacto (nombre, apellido, DNI, WhatsApp) y consentimiento.

Función de borde "solicitud-enviar" (Deno):
1. Valida con zod, verifica un captcha (Cloudflare Turnstile o similar) y aplica un límite por IP (5 envíos
   por hora).
2. Llama con service_role a fn_crear_solicitud_afiliacion o fn_crear_solicitud_comercio.
3. Responde SIEMPRE lo mismo («Recibimos tu solicitud; la mutual te va a contactar por WhatsApp»). Nunca
   revelar si el DNI ya existe o si ya hay una solicitud pendiente.
4. No registrar DNI ni teléfonos en logs.

Panel "Solicitudes" (capacidades solicitudes.afiliacion.gestionar y solicitudes.comercio.gestionar):
1. Pestañas Afiliaciones y Comercios, con contador de pendientes y avisos (tabla notificaciones).
2. Detalle: todos los datos enviados y, si el DNI ya existe en el padrón, un aviso.
3. Aprobar afiliación: elegir empresa (opcional), subir la foto (bucket fotos-afiliados), rpc_aprobar_solicitud_afiliacion.
   Luego botón «Activar acceso» (función afiliado-activar) que genera el enlace de WhatsApp con la clave
   temporal y obliga a cambiarla en el primer ingreso.
4. Aprobar comercio: elegir rubro y si se publica, rpc_aprobar_solicitud_comercio. Luego «Activar acceso» (función
   comercio-activar: crea el usuario con email sintético {dni}@comercios.mutual.local y llama a
   fn_vincular_admin_comercio) con el mismo enlace de WhatsApp.
5. Rechazar con motivo obligatorio (rpc_rechazar_solicitud).
6. El administrador de plataforma ve solo las solicitudes de comercios, nunca las de afiliación.

Criterios de aceptación: nadie queda activo sin aprobación; un DNI repetido no genera duplicados ni revela
datos; un robot no puede inundar las solicitudes; cada acción queda auditada.
```

### E1-D · Credencial QR y escaneo

```text
[Pegar REGLA GLOBAL del documento 14]

Objetivo: credencial digital del afiliado y escaneo en el comercio.

Funciones de borde (documento 14, P11): credencial-qr (token firmado con vencimiento qr.rotacion_segundos) y
credencial-verificar (verifica firma y vencimiento, llama a rpc_identificar_afiliado con el JWT del vendedor
y devuelve nombre, foto con URL firmada de 60 segundos, estado y descuento de contado; si el token está
vencido registra el escaneo en uso_credencial con resultado «vencida» y responde «El QR venció»).

Pantallas:
1. Afiliado: A1 simplificada (credencial, comercios con descuento, novedades) y A5 (credencial en pantalla
   completa con foto, nombre, número, insignia «Activa», QR muy grande con contador de renovación y brillo alto).
2. Comercio: C1 (escáner de QR con qr-scanner, linterna, «buscar por DNI») y C2 (resultado: foto, nombre,
   insignia «Credencial activa», cartel destacado con el descuento de contado). Para credencial inactiva: «Esta
   credencial no está activa» sin más datos. NUNCA DNI, sueldo, límite ni deudas.
3. Respetar rpc_modulos_activos: ocultar financiación, contado y todo lo apagado.

Criterios de aceptación: el QR cambia cada 2 minutos; una captura de pantalla vieja no sirve; cada escaneo queda
en uso_credencial; el vendedor solo ve foto, nombre, estado y descuento; funciona en un celular Android de gama baja.
```

### E1-E · Panel básico

```text
[Pegar REGLA GLOBAL del documento 14]

Objetivo: administración de la plataforma para Ariel y la mutual, sin financiación.

Pantallas (documento 03, P1, P2, P3, P4 y P5):
1. Tablero con afiliados activos, comercios, escaneos del período, solicitudes pendientes y comercios sin
   imagen o sin descuento cargado.
2. Afiliados: lista, ficha, foto, alta manual y el importador de padrón (CSV o Excel con vista previa y errores
   por fila; nada se aplica sin confirmar).
3. Comercios: lista, ficha y editor de perfil público (descripción, descuento con credencial, condiciones,
   redes, imagen principal y galería en comercio_imagenes, bucket logos-comercios) con vista previa y botón
   Publicar. Advertencia fija: «Solo productos a precio de venta general. Sin cuotas ni financiación».
4. Rubros y contenido público.
5. Usuarios y roles (rpc_asignar_rol, rpc_quitar_rol).
6. Actividad: escaneos con filtros de fecha, comercio y resultado, y exportación.
7. Auditoría (solo super admin).
8. Módulos: pantalla de solo lectura que muestra qué está activo y qué se encenderá en la Etapa 2.

Criterios de aceptación: Ariel administra comercios, contenido y usuarios sin ver sueldos, recibos ni montos; el
importador procesa 600 afiliados sin colgar el navegador; cada cambio queda auditado.
```

## 7. Qué NO entra ahora, y cómo se enciende después

Financiación, compras de contado, liquidaciones, pagos a comercios, promociones y órdenes por monto **ya están construidos en la base** y apagados. Se encienden con los interruptores `modulo.*` (documento 04, sección 7), con doble control y fecha de activación. Las pantallas de esos módulos se construyen en la Etapa 2 con los prompts del documento 14.

## 8. Lista de salida a producción de la Etapa 1

**Datos y legales**
- [ ] Aviso de privacidad y texto de consentimiento redactados y revisados por un abogado (Ley 25.326): qué datos se piden, para qué, cuánto se guardan y cómo ejercer derechos.
- [ ] La mutual figura como responsable de los datos; acuerdo de confidencialidad firmado con quienes administran la plataforma.
- [ ] Datos de comercios revisados con cada comercio (teléfonos, direcciones, descuento vigente).

**Seguridad**
- [ ] SQL 05 a 11 ejecutado y SQL 13 (pruebas) dando 222 «OK» en un Supabase de prueba real.
- [ ] Segundo factor activado para todo el personal.
- [ ] Captcha y límite de envíos funcionando en los formularios públicos.
- [ ] Ningún secreto en el repositorio; `service_role` solo en funciones de borde.
- [ ] Respaldos automáticos activos y restauración probada.
- [ ] Modo demostración desactivado y datos ficticios eliminados.

**Operación**
- [ ] Padrón real importado con vista previa y revisado.
- [ ] Fotos de los primeros afiliados cargadas.
- [ ] Piloto con 3 a 5 comercios y 20 a 30 afiliados antes de abrir a todos.
- [ ] La secretaría y Ariel entrenados en solicitudes, activación de accesos y publicación de comercios.
- [ ] Dominio, correo y WhatsApp de contacto configurados.

## 9. Riesgos propios de esta etapa

| Riesgo | Gravedad | Qué hacer |
|---|---|---|
| Abrir el registro sin verificar abre la puerta a descuentos indebidos | Alta | Ya resuelto en el diseño: solicitud con aprobación |
| Datos del sitio con errores (teléfonos, direcciones, descuentos viejos) | Media | Informe de calidad, revisión con cada comercio y corrección desde el panel |
| Comercios que no tengan el descuento actualizado | Media | Mostrar la fecha de última revisión y pedir confirmación a cada comercio |
| Spam en los formularios | Media | Captcha, límite por IP y solicitud única pendiente por DNI |
| Las imágenes del sitio actual pueden ser de baja calidad o tener derechos de terceros | Baja | Revisar con cada comercio; Ariel puede reemplazarlas con material propio |
| El sitio actual puede cambiar o bloquear el extractor | Baja | Respaldo del JSON y del informe; si falla, copiar el contenido manualmente |
| Depender del sitio anterior como única fuente | Baja | Una vez cargado, la fuente de verdad pasa a ser la base de datos |
