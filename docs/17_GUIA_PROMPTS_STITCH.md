# 16 · Guía de prompts para Stitch — pantallas de demostración para la mutual

Versión 1 · 15 de octubre de 2026 · Para armar maquetas que se puedan mostrar a la mutual.

---

## 1. Qué es Stitch y para qué conviene usarlo

Stitch es la herramienta de diseño con IA de Google Labs (stitch.withgoogle.com). Convierte una descripción en pantallas de aplicación o de sitio web. Según las reseñas de 2026 que revisé:

- Se elige si el diseño es para **móvil** o para **web**.
- Genera pantallas que comparten estilo y se pueden **conectar en un prototipo** que se recorre con «Play». Las reseñas hablan de hasta 5 pantallas conectadas por vez.
- Se ajusta **conversando** («simplificá las tarjetas», «más espacio»).
- Permite fijar un **sistema de diseño** del proyecto (colores, tipografía, estilo) para que las pantallas nuevas lo hereden.
- Exporta a **Figma**, a **HTML/CSS con Tailwind**, a un zip y a otras herramientas.

Limitaciones que conviene tener presentes: sirve para **maquetas y demostraciones**, no es código final; las exportaciones a Figma suelen necesitar limpieza; no sirve para banners, presentaciones ni ilustraciones; y la interfaz y las funciones cambian seguido. Si algo de esta guía no coincide con lo que ves en pantalla, la idea de los prompts sigue valiendo.

**Para qué lo vas a usar vos:** mostrar a la mutual cómo podría verse y sentirse la plataforma, antes de construirla. Las pantallas son referencia visual; la app real se construye con los prompts del documento 14.

## 2. Reglas para buenos prompts

1. **Una pantalla, un objetivo.** Cada prompt describe una pantalla (o un flujo corto de 3 a 5) con una acción principal.
2. **Siempre decir:** qué es el producto, quién usa la pantalla, qué quiere lograr, qué contenido lleva y qué estilo tiene.
3. **Contenido realista y en español.** Datos ficticios con nombres plausibles (Ana Demo, Hogar Demo) y montos coherentes. Nunca datos reales de afiliados ni de comercios.
4. **Pegar siempre el bloque de estilo** (sección 4) al comienzo, o cargarlo como sistema de diseño del proyecto.
5. **Pedir lo que NO debe aparecer.** Las mejores maquetas se logran con restricciones («sin degradados», «sin fotos de stock», «sin la palabra “sin interés”»).
6. **Iterar de a una cosa por vez.** Un cambio por mensaje.
7. **Móvil y web por separado.** Las pantallas de afiliados y comercios son móviles; el sitio público y el panel son web.
8. **Si los textos salen en inglés,** agregar: «Todos los textos de la interfaz en español rioplatense».

## 3. Antes de empezar

- **Elegí el color institucional.** La guía usa un azul sobrio como reemplazo. Cuando tengas el logo de la mutual (el que pasó Ariel), cambiá el color de acento en el bloque de estilo y, si la herramienta lo permite, subí el logo como imagen de referencia.
- **Crear un proyecto para el sitio y el panel (web)** y otro para las pantallas de afiliados y comercios (móvil), así cada uno hereda su sistema de diseño.
- **Lo que no se muestra:** cuotas sin interés ni promociones (la mutual no puede publicitarlas), DNI completo en pantallas de comercio, sueldos en pantallas de comercio.

## 4. Bloque de estilo (pegar al comienzo de cada prompt o cargar como sistema de diseño)

```text
ESTILO GENERAL — Plataforma de la Asociación Mutual Unidad 1º de Noviembre (Bahía Blanca, Argentina).
Estilo sobrio, profesional, limpio y rápido. Pensado para personas de 20 a 60 años, con celulares
distintos. Mucho espacio en blanco, una sola jerarquía de títulos, tarjetas simples con borde fino
de 1 px y esquinas de 8 px, sin degradados, sin sombras fuertes, sin animaciones decorativas, sin
fotos de stock ni ilustraciones recargadas.

Colores: fondo gris muy claro (#F7F8FA), superficies blancas, texto casi negro (#111827), texto
secundario gris (#6B7280), bordes (#E5E7EB). Color de acento institucional azul profundo (#1F4E79)
solo para botones principales, enlaces y elemento activo. Estados: verde (#15803D) para activo y
aprobado, ámbar (#B45309) para en revisión, rojo (#B91C1C) para error o no aprobado, azul (#1D4ED8)
para información. Nunca usar solo el color para indicar un estado: siempre acompañarlo con texto e
ícono.

Tipografía: sans-serif limpia del sistema (por ejemplo Inter). Tamaño base 16 px en móvil. Títulos
claros, números grandes cuando son lo importante.

Componentes: botones grandes de al menos 48 px de alto, un botón principal por pantalla, íconos de
línea finos siempre con texto, listas con filas tocables, insignias de estado, avisos con ícono.

Idioma: todos los textos en español rioplatense (vos), claros y sin jerga financiera.
Datos: ficticios. Nombres como Ana Demo, Bruno Demo; comercios como Hogar Demo, Tecno Demo,
Óptica Demo. Nunca datos reales.
```

---

## 5. Etapa 1 — Pantallas para mostrar ya

### W1 · Inicio del sitio público (web)

```text
[Pegar ESTILO GENERAL]

Diseñá la página de inicio del sitio web de la Asociación Mutual Unidad 1º de Noviembre, para web
(escritorio y adaptable a celular).

Usuarios: afiliados actuales, posibles afiliados y comercios de Bahía Blanca.
Objetivo: que entiendan en 5 segundos qué es la mutual y puedan encontrar un comercio con descuento o
ingresar a su cuenta.

Contenido, de arriba hacia abajo:
- Barra superior con el nombre de la mutual, enlaces «Convenios», «Quiénes somos», «Cómo afiliarse»,
  «Contacto» y un botón «Ingresar».
- Bloque principal: título «Descuentos y beneficios en los comercios de Bahía Blanca», una frase breve,
  un buscador grande («Buscá un comercio o un rubro») y dos botones: «Ver convenios» y «Quiero afiliarme».
- Fila de 6 rubros con ícono: Art. Hogar, Indumentaria, Tecnología, Construcción, Ópticas, Gastronomía.
- Sección «Cómo funciona» en 3 pasos: «Te afiliás», «Mostrás tu credencial con QR», «Pagás con descuento».
- Sección de comercios destacados: 6 tarjetas con logo simple, nombre, rubro y «Descuento con credencial».
- Pie con dirección (General Paz 319, Bahía Blanca), horario de lunes a viernes de 9 a 17 y teléfono.

Restricciones: no mostrar cuotas, financiación ni promociones. Sin fotos de stock. Carga liviana.
```

### W2 · Directorio de convenios con buscador (web)

```text
[Pegar ESTILO GENERAL]

Diseñá la página «Convenios» del sitio web de la mutual, para web.

Usuario: afiliado que busca dónde usar su descuento.
Objetivo: encontrar un comercio rápido.

Contenido:
- Título «Comercios con convenio» y un buscador por nombre.
- Filtro por rubro con chips (Todos, Art. Hogar, Automotor, Construcción, Gastronomía, Indumentaria,
  Joyerías, Librerías, Ópticas, Salud y Belleza, Tecnología, Turismo, Varios).
- Grilla de 9 tarjetas de comercio: logo cuadrado simple, nombre, rubro, dirección, y una insignia
  «Descuento con credencial». Una tarjeta con dos sucursales dice «2 sucursales».
- Paginación simple al pie.
- Estado vacío de ejemplo, en un cuadro aparte: «No encontramos comercios con ese nombre. Probá con otro
  rubro».

Restricciones: no mostrar cuotas ni financiación. Datos ficticios (Hogar Demo, Tecno Demo, Corralón Demo,
Moda Demo, Óptica Demo, etc.).
```

### W3 · Perfil público de un comercio (web)

```text
[Pegar ESTILO GENERAL]

Diseñá la página pública de un comercio dentro del sitio de la mutual, para web.

Comercio ficticio: Hogar Demo, rubro Art. Hogar, con dos sucursales.
Objetivo: que el afiliado vea cómo llegar, el horario y qué descuento tiene con la credencial.

Contenido:
- Encabezado con logo, nombre, rubro y un cartel «Descuento con credencial» con un porcentaje.
- Bloque «Cómo usar tu descuento»: «Mostrá tu credencial con QR en la caja».
- Galería de 4 imágenes de productos en cuadros grises de ejemplo (placeholders), con precio general.
- Sucursales: Centro y Norte, con dirección, horario y teléfono, y botón «Cómo llegar».
- Botón «Llamar» y botón «WhatsApp».

Restricciones: los productos se muestran solo con precio de venta general. Sin cuotas, sin financiación,
sin la palabra «sin interés».
```

### W4 · Ingreso (móvil)

```text
[Pegar ESTILO GENERAL]

Diseñá la pantalla de ingreso de la aplicación móvil de la mutual, para celular.

Usuarios: afiliados y vendedores de comercios.
Objetivo: ingresar en pocos segundos.

Contenido:
- Logo de la mutual y el título «Ingresá a tu cuenta».
- Campo «DNI» con teclado numérico y campo «Contraseña» con opción de mostrar u ocultar.
- Botón principal «Ingresar» y enlace «¿Olvidaste tu contraseña?».
- Debajo, un texto chico: «¿Todavía no tenés cuenta? Pedila en la mutual o en tu comercio».
- Un estado de error de ejemplo, en una segunda versión de la pantalla: «El DNI o la contraseña no
  coinciden. Probá de nuevo».

Restricciones: una sola acción principal. Sin redes sociales. Letra grande.
```

### M1 · Afiliado: inicio con credencial (móvil)

```text
[Pegar ESTILO GENERAL]

Diseñá la pantalla de inicio de la aplicación del afiliado, para celular.

Usuaria ficticia: Ana Demo, afiliada Nº D-0001.
Objetivo: que pueda mostrar su credencial en el comercio en un toque.

Contenido:
- Saludo «Hola, Ana».
- Tarjeta destacada «Tu credencial» con un QR de ejemplo, su foto circular y la insignia «Activa» en
  verde. Texto: «Mostrala en la caja para tu descuento». Botón «Ver en pantalla completa».
- Sección «Comercios con descuento» con 3 tarjetas horizontales (logo, nombre, descuento).
- Sección «Novedades de la mutual» con 2 avisos breves.
- Barra inferior con 4 pestañas: Inicio, Comercios, Mis compras, Perfil.

Restricciones: sin cuotas ni préstamos en esta etapa. Un solo elemento principal: la credencial.
```

### M2 · Afiliado: credencial en pantalla completa (móvil)

```text
[Pegar ESTILO GENERAL]

Diseñá la pantalla completa de la credencial digital del afiliado, para celular.

Objetivo: que el comercio la escanee rápido y sin errores.

Contenido:
- Foto grande del afiliado, nombre «Ana Demo», «Afiliada Nº D-0001» y la insignia «Activa».
- QR muy grande, centrado, sobre fondo blanco, con margen amplio.
- Texto debajo: «Se renueva en 1:45» con una barra de progreso fina.
- Aviso discreto: «Tu pantalla se ilumina más mientras mostrás la credencial».
- Botón «Cerrar» arriba a la izquierda.

Restricciones: no mostrar DNI en la pantalla. Fondo blanco y alto contraste. Sin adornos.
```

### M3 · Comercio: escanear credencial (móvil)

```text
[Pegar ESTILO GENERAL]

Diseñá la pantalla principal de la aplicación del comercio, para celular.

Usuaria ficticia: vendedora Valeria, del comercio Hogar Demo, sucursal Centro.
Objetivo: escanear la credencial del afiliado en el mostrador, con cola.

Contenido:
- Encabezado «Hogar Demo · Centro».
- Un recuadro grande de cámara con marco de escaneo y el texto «Escaneá la credencial del afiliado».
- Un botón secundario «Linterna» y un enlace «¿No funciona el QR? Buscar por DNI».
- Sección «Últimos escaneos» con 3 filas: nombre, hora y estado.
- Barra inferior con 3 pestañas: Operar, Historial, Equipo.

Restricciones: sin datos económicos. Botones grandes. Pensado para usar de pie y rápido.
```

### M4 · Comercio: resultado del escaneo (móvil)

```text
[Pegar ESTILO GENERAL]

Diseñá la pantalla de resultado al escanear una credencial válida, para celular.

Objetivo: que el vendedor confirme en 2 segundos que la persona es afiliada y vea el descuento a aplicar.

Contenido:
- Foto grande de la afiliada, nombre «Ana Demo» y la insignia verde «Credencial activa».
- Cartel destacado: «Descuento de contado con credencial: 10%».
- Texto: «Verificá que la foto coincida con la persona».
- Botón principal «Aplicar descuento y continuar» y botón secundario «Volver a escanear».
- Dos versiones más, en pantallas aparte, para credencial vencida («Esta credencial no está activa») y
  para QR vencido («El QR venció. Pedile que lo actualice»).

Restricciones: NO mostrar DNI, sueldo, límite ni deudas. Solo foto, nombre, estado y descuento.
```

### P1 · Panel: tablero (web)

```text
[Pegar ESTILO GENERAL]

Diseñá el tablero principal del panel de administración de la mutual, para web (escritorio).

Usuarios: Ariel (administrador) y personal de la mutual.
Objetivo: ver de un vistazo cómo viene el uso de la plataforma y entrar rápido a lo que necesitan.

Contenido:
- Barra lateral con: Tablero, Afiliados, Comercios, Rubros, Contenido, Actividad, Usuarios, Auditoría.
- Buscador global arriba («Buscá por DNI, nombre o comercio») y selector de fechas (Hoy, Esta semana,
  Este mes, Rango).
- Cuatro tarjetas con números: «Afiliados activos 620», «Comercios 70», «Escaneos hoy 134» y
  «Credenciales por activar 38».
- Un gráfico simple de barras en CSS con los escaneos por día de la última semana.
- Lista «Últimos escaneos»: hora, comercio, afiliado (solo nombre) y estado.
- Lista «Pendientes»: 3 filas, por ejemplo «12 afiliados sin foto» y «5 comercios sin logo».

Restricciones: sin sueldos ni datos económicos. Muy rápido y liviano visualmente.
```

### P2 · Panel: afiliados (web)

```text
[Pegar ESTILO GENERAL]

Diseñá la pantalla de afiliados del panel de administración, para web.

Objetivo: encontrar a un afiliado y ver o editar su ficha.

Contenido:
- Título «Afiliados» y botones «Importar padrón» y «Nuevo afiliado».
- Buscador y filtros: empresa, estado (Activo, Suspendido, Baja), «Sin foto» y «Sin cuenta activada».
- Tabla paginada de 25 filas: foto pequeña, nombre, DNI parcial (últimos 3 dígitos), empresa, estado con
  insignia y botón «Activar acceso» cuando corresponde.
- Panel lateral derecho al elegir una fila: foto, datos, grupo familiar, estado de la cuenta y la
  actividad reciente de su credencial.

Restricciones: sin sueldos. Filas altas, de fácil lectura.
```

### P3 · Panel: comercio y perfil personalizable (web)

```text
[Pegar ESTILO GENERAL]

Diseñá la pantalla de edición de un comercio en el panel de administración, para web.

Usuario: Ariel, que además ofrece a los comercios servicios de diseño, fotos y video.
Objetivo: dejar el perfil público del comercio atractivo y claro.

Contenido:
- Título «Hogar Demo» con pestañas: Datos, Perfil público, Sucursales, Descuento, Usuarios.
- Pestaña «Perfil público» abierta: logo, descripción, rubro, galería de 4 imágenes, horarios y teléfono.
- A la derecha, una vista previa en vivo de cómo se ve el perfil en el sitio.
- Un aviso arriba: «Recordá: solo se publican productos a precio de venta general. No incluir cuotas
  ni financiación» con una lista de control («Sin cuotas», «Sin intereses», «Precio general»).
- Botones «Guardar borrador» y «Publicar».
- Una tarjeta lateral «Servicios para este comercio»: «Fotos profesionales», «Video con drone»,
  «Diseño de piezas», con un botón «Ofrecer».

Restricciones: sin sueldos ni datos de afiliados.
```

### P4 · Panel: actividad de credenciales (web)

```text
[Pegar ESTILO GENERAL]

Diseñá la pantalla «Actividad» del panel de administración, para web.

Objetivo: que la mutual vea cómo se usa la credencial en los comercios.

Contenido:
- Selector de fechas (Hoy, Ayer, Esta semana, Este mes, Rango) y filtros por comercio y rubro.
- Tres números arriba: «Escaneos del período», «Afiliados que usaron la credencial» y «Comercios activos».
- Tabla paginada: fecha y hora, comercio, sucursal, vendedor, afiliado (nombre) y resultado (Válida,
  Vencida, Inactiva).
- Un ranking simple «Comercios con más escaneos» y un botón «Exportar a Excel».

Restricciones: sin montos en esta etapa. Pantalla rápida y legible.
```

### P5 · Panel: importar el padrón (web)

```text
[Pegar ESTILO GENERAL]

Diseñá el asistente de importación del padrón de afiliados, para web.

Usuario: personal de la mutual o Ariel.
Objetivo: cargar cientos de afiliados desde un archivo sin errores.

Contenido, como asistente de 3 pasos con barra de progreso:
1. «Subí tu archivo» con área para arrastrar un Excel o CSV y un enlace «Descargar modelo».
2. «Revisá las columnas» con una tabla que une las columnas del archivo con los campos (DNI, nombre,
   apellido, empresa, teléfono) y una vista previa de 5 filas.
3. «Confirmá la importación» con un resumen: «598 afiliados listos, 2 con errores» y una tabla de errores
   («DNI duplicado», «Empresa inexistente») con un botón «Descargar errores». Botón «Importar 598».

Restricciones: nada se aplica hasta confirmar, y el texto lo deja claro.
```

---

## 6. Etapa 2 — Pantallas «próxima etapa» (para vender lo que sigue)

Estas pantallas muestran qué se suma cuando se habilite la financiación. Conviene presentarlas aparte, con un cartel «Próxima etapa». Los montos son ficticios y coherentes entre sí.

### S1 · Afiliado: elegir cuotas (móvil)

```text
[Pegar ESTILO GENERAL]

Diseñá la pantalla donde el afiliado elige en cuántas cuotas pagar una compra, para celular.

Contexto: Ana Demo recibió el presupuesto de Hogar Demo por un lavarropas a precio de lista de $600.000.
Objetivo: que entienda cuánto va a pagar por mes y que vea que entra en su límite.

Contenido:
- Título «Presupuesto de Hogar Demo», producto «Lavarropas» y «Precio de lista $ 600.000».
- Aviso informativo: «Si tenés el dinero, pagando de contado con tu credencial el precio es menor».
- «¿En cuántas cuotas?» con botones grandes 3, 6, 9 y 12, con el 6 elegido.
- Resultado en grande: «6 cuotas de $ 130.000», «Total a pagar $ 780.000», «Desde 10/2026 hasta
  03/2027», «Se descuenta de tu recibo de sueldo».
- Mensaje verde «Entra en tu límite mensual».
- Enlace plegable «Ver detalle» y botón principal «Pedir autorización».

Restricciones: lenguaje simple, sin jerga financiera. No usar «sin interés» ni «promoción».
```

### S2 · Afiliado: firma con código (móvil)

```text
[Pegar ESTILO GENERAL]

Diseñá la pantalla de firma de la autorización con un código, para celular.

Objetivo: que firme sin dudas ni errores.

Contenido:
- Título «Firmá tu autorización» y enlace «Leer el documento completo».
- Resumen: «Se descontarán 6 cuotas de $ 130.000 de tu recibo de sueldo de Transportes Demo S.A.».
- Texto: «Te enviamos un código por WhatsApp al 291 ••• 0001».
- Seis casilleros para el código, con teclado numérico.
- Texto «¿No llegó? Reenviar en 0:45» y botón principal «Firmar».
- Una versión aparte con el error «El código no es correcto. Te quedan 4 intentos».

Restricciones: una sola acción. Mucho contraste.
```

### S3 · Comercio: nuevo presupuesto (móvil)

```text
[Pegar ESTILO GENERAL]

Diseñá la pantalla para que un vendedor arme un presupuesto a precio de lista, para celular.

Contexto: la vendedora ya escaneó la credencial de Ana Demo.
Objetivo: cargar productos y enviarlos al afiliado.

Contenido:
- Encabezado con foto y nombre del afiliado.
- Lista de productos con descripción, cantidad y precio, y un botón «Agregar producto».
- Total siempre visible abajo: «$ 600.000».
- Botón principal «Enviar presupuesto» y un texto: «El afiliado lo recibe en su celular».
- Estado al enviar: «Esperando al afiliado».

Restricciones: no mostrar financiación ni cuotas al vendedor.
```

### S4 · Comercio: retiro con validación de identidad (móvil)

```text
[Pegar ESTILO GENERAL]

Diseñá la pantalla de retiro de un producto con orden de compra autorizada, para celular.

Objetivo: entregar el producto solo a la persona correcta, rápido.

Contenido:
- Título «Retiro: Lavarropas», foto del afiliado, nombre «Ana Demo» y la insignia «Autorizada».
- Texto «Pedile el DNI y escribilo» y un campo numérico (no se muestra el DNI registrado).
- Selector «¿Retira un familiar?» desplegable.
- Botón principal «Validar identidad».
- Una versión aparte con el error «El DNI no coincide. Quedan 4 intentos».
- Una pantalla siguiente: «Identidad validada. Confirmá la entrega» con botón «Confirmar entrega».

Restricciones: no mostrar el DNI registrado ni datos económicos.
```

### S5 · Panel: cola de aprobación (web)

```text
[Pegar ESTILO GENERAL]

Diseñá la cola de aprobación de solicitudes del panel de la mutual, para web (escritorio).

Usuaria: la secretaria de la mutual.
Objetivo: aprobar una solicitud normal en menos de 30 segundos.

Contenido, en dos columnas:
- Izquierda: lista «Por aprobar (6)» con número, afiliado y comercio; la primera está seleccionada.
- Derecha, detalle de la operación 1042: Ana Demo, Hogar Demo (Centro), «Lavarropas $ 600.000», «6 cuotas
  de $ 130.000».
- Bloque «Controles» con semáforo y texto: «Afiliado activo», «Recibo vigente», «Capacidad mensual
  (130.000 de 160.000)», «Plan habilitado», y una advertencia «Sin diferencias pendientes».
- Botones grandes: «Aprobar», «Hacer contraoferta» y «Rechazar», con los atajos A, C y R.

Restricciones: denso pero ordenado. Mucho contraste en los estados.
```

### S6 · Panel: liquidación por empresa (web)

```text
[Pegar ESTILO GENERAL]

Diseñá la pantalla de liquidación mensual por empresa del panel de la mutual, para web.

Usuario: tesorería.
Objetivo: reemplazar la planilla de Excel por empresa.

Contenido:
- Selector de mes y lista de empresas: «Transportes Demo S.A.» y «Limpieza Demo S.R.L.», cada una con
  estado (Borrador, Enviada, Depositada, Conciliada), «Esperado» y «Depositado».
- Detalle de Transportes Demo: tabla de afiliados con esperado, depositado editable y diferencia (una
  fila con diferencia marcada en ámbar).
- Pasos como barra de progreso: Generar, Revisar, Enviar, Registrar depósito, Conciliar.
- Botones «Exportar a Excel» y «Exportar a PDF».
- Un control que muestra «Informado $ 15.060.000 · Depositado $ 15.060.000» antes de habilitar «Conciliar».

Restricciones: números alineados a la derecha, tabla legible.
```

### S7 · Panel: configuración de planes con simulador (web)

```text
[Pegar ESTILO GENERAL]

Diseñá la pantalla de edición de un plan de financiación en el panel de la mutual, para web.

Usuarios: Ariel (propone) y la mutual (aprueba).
Objetivo: cambiar tasas con seguridad y ver el efecto antes de publicar.

Contenido:
- Título «Plan general», estado «Activo desde 01/01/2026» y botón «Clonar para editar».
- Tabla de tramos: «1 a 3 cuotas · 3% mensual», «4 a 6 cuotas · 5% mensual», «7 a 12 cuotas · 7% mensual».
- Simulador a la derecha: campo «Precio $ 1.000.000» y dos columnas que comparan «Método actual» y
  «Método alternativo» con cuota y total por cada cantidad de cuotas.
- Cartel «Los cambios críticos requieren que otra persona los apruebe» y botón «Enviar a aprobación»
  con campos de motivo y fecha de inicio.

Restricciones: sin sueldos de afiliados.
```

---

## 7. Prompts de ajuste (para usar después de generar)

Un cambio por mensaje.

```text
Simplificá esta pantalla: dejá un solo botón principal y quitá lo que no sea imprescindible.
```
```text
Aumentá el espacio entre los elementos y agrandá todos los botones a 48 px de alto como mínimo.
```
```text
Mejorá el contraste del texto secundario para que cumpla accesibilidad AA y agregá texto junto a cada ícono.
```
```text
Cambiá el color de acento a [elegir color del logo] y mantené el resto del estilo.
```
```text
Mostrá esta pantalla en modo oscuro, manteniendo el contraste y los colores de estado.
```
```text
Reemplazá los datos de ejemplo por otros más realistas para Bahía Blanca, siempre ficticios.
```
```text
Generá la versión de esta pantalla para tablet y la versión de estado vacío («todavía no hay nada»).
```
```text
Quitá cualquier mención a cuotas, financiación, intereses o promociones de esta pantalla.
```
```text
Agregá un estado de carga con bloques grises y un estado de error amable con un botón «Reintentar».
```

## 8. Cómo presentarlo a la mutual (guion de 10 minutos)

1. **Sitio público (W1, W2, W3):** «Así lo ve una persona que busca un comercio».
2. **Afiliado (W4, M1, M2):** «Así ingresa y muestra su credencial».
3. **Comercio (M3, M4):** «Así se escanea en el mostrador y esto es lo único que ve el comercio: foto, nombre, estado y descuento».
4. **Panel (P1, P2, P3, P4, P5):** «Así lo administra Ariel: padrón, comercios, perfiles y actividad».
5. **Corte:** «Lo que sigue es la etapa 2». Mostrar **S1 a S7** en orden: elegir cuotas, firmar, retiro, aprobar, liquidar, configurar.

Consejos:
- Recorrelas con el modo **Play** del prototipo para que se vea el flujo, no pantallas sueltas.
- Aclarales que son **maquetas con datos ficticios**.
- Llevá una versión impresa o en PDF por si falla internet.
- Si Ariel quiere ajustar algo, exportar a Figma.

## 9. Lista de control antes de mostrar

- [ ] Ningún dato real (nombres, DNI, teléfonos, comercios).
- [ ] Ninguna mención a «sin interés», cuotas sin interés ni promociones.
- [ ] En pantallas de comercio no aparece DNI, sueldo, límite ni deudas.
- [ ] El color institucional es el del logo de la mutual.
- [ ] Los textos están en español, sin errores.
- [ ] Los botones principales son claros y hay uno por pantalla.
- [ ] Los estados llevan texto e ícono, no solo color.
- [ ] Los montos de la etapa 2 son coherentes entre pantallas (6 cuotas de $130.000 = $780.000).
- [ ] Hay un cartel «Próxima etapa» antes de las pantallas S1 a S7.

## 10. Relación con el desarrollo

Las pantallas de Stitch son la **referencia visual**. Para pasar a construir:

1. Elegir las pantallas aprobadas por la mutual.
2. Exportar las pantallas (HTML y capturas) y el archivo de estilo del proyecto, si la herramienta lo ofrece.
3. Guardarlas en `/docs/diseno` del repositorio.
4. En los prompts de Antigravity del documento 14, agregar al comienzo: «Tomá como referencia visual los archivos de /docs/diseno, pero respetá la regla global y el documento 03».

El código exportado por Stitch no se usa tal cual: se usa como guía. La lógica, la seguridad y el cálculo del dinero se construyen con los prompts del documento 14.
