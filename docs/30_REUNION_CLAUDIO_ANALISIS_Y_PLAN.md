# 30 · Reunión con Claudio — análisis, cambios y plan

Versión 1 · noviembre de 2026 · Compara lo que contó Claudio (jefe de la mutual) con todo lo que ya construimos, dice qué cambia, qué es nuevo, qué hay que preguntarle y cómo seguir.

**Orden de prioridad:** este documento es una **adenda**. Donde diga algo distinto de los documentos 01 a 29, **manda este** hasta que se publiquen las versiones nuevas.

Lo que sé del SQL lo verifiqué leyendo el código ya probado (los módulos 01 a 07 y 10). Lo que sé de la aplicación que armó Antigravity es lo que me mostraste; para el resto hay un prompt de inventario en la sección 9.

---

## 1. Veredicto

1. **El circuito que describe Claudio coincide en lo esencial con el que diseñamos:** el comercio identifica al afiliado con un QR rotativo o con el DNI, carga la compra, la mutual aprueba, se firma, se entrega, el comercio informa la factura y la mutual arma la planilla para cada empresa. Eso ya está en la base de datos y probado.
2. **Hay seis cambios de reglas** (fórmula con tramos distintos, período de gracia, firma principal en papel, factura obligatoria por operación, el comercio simula y solicita, aviso al comercio al autorizar).
3. **Hay cinco cosas nuevas que no existen:** la cuota social, el portal de empresas, los tres documentos por operación, los roles nuevos (comisión, responsable de comercios, empresa) y el padrón ampliado.
4. **Hay riesgos que tenés que plantearle a Claudio** (costo financiero muy alto, cuentas compartidas, datos que ve la empresa). Sección 3.
5. **No tenés que rehacer nada de lo ya ejecutado.** Los SQL 01 a 07 que corriste en Supabase quedan como están. Lo que se reemplaza es la Etapa 2 (documentos 23 a 29), que todavía no empezaste.

## 2. Lo que dijo Claudio contra lo que tenemos

**Convención:** ✅ ya cubierto · 🔧 ajuste a lo existente · 🆕 nuevo · ⚠️ decisión o conflicto.

### 2.1 Reglas de negocio

| # | Lo que dijo | Estado | Detalle y acción |
|---|---|---|---|
| R-01 | Interés mensual **simple**: 1 a 3 cuotas **sin interés**; 4 a 6 cuotas, 3%; 7 a 9, 5%; 10 a 12, 7%. Ejemplo: 8 cuotas al 5% = 40% de interés sobre el precio | 🔧 | La fórmula coincide con el método «simple sobre lista» del motor. Cambian los **tramos**: antes eran 3% hasta 3 cuotas, 5% hasta 6 y 7% hasta 12. El esquema de tramos admite tasa cero, así que alcanza con cargar el plan real (lo voy a cubrir con una prueba automática en el paquete nuevo). **Confirma la decisión 1 del documento 23.** El plan de demostración y las 270 pruebas no se tocan (usan otros números) |
| R-02 | Se chequea el recibo para que no pase el 20% legal | ✅ | Control mensual mes a mes, ya probado |
| R-03 | **Período de gracia de 3 meses** desde el alta; no debe aparecer activo hasta cumplirlos | 🔧 | Existe el control «antigüedad mínima» (3 meses), pero está **apagado**, y la credencial muestra «activa» sin mirar la antigüedad. Hay que encenderlo y agregar que el escaneo diga «en período de espera hasta [fecha]» |
| R-04 | Compras en **efectivo**: no se hace nada en la mutual y no debe figurar nada | ✅ / 🔧 | El módulo de contado está apagado. Se **saca del alcance de la Etapa 2**. Falta confirmar si les molesta que el **escaneo** de la credencial quede registrado (registra el escaneo, no la compra); se puede apagar con `modulo.registro_uso_credencial` |
| R-05 | **Cuota social**: hoy $6.000, modificable. $3.000 para la mutual; los otros $3.000 «para el INAES», pero de esos solo el 1% (= $30) va al INAES y el resto se suma a la mutual | 🆕 | No existe nada. Es un cargo mensual que va en la planilla de cada empresa junto con las cuotas de las compras. Ver 4.1 |
| R-06 | El 20% legal | ⚠️ | ¿Incluye la cuota social? Con un sueldo de $800.000, el límite es $160.000 y la cuota social ya ocupa $6.000 (3,75%). Definirlo |

### 2.2 Circuito de la compra

| # | Lo que dijo | Estado | Detalle y acción |
|---|---|---|---|
| R-07 | El comercio tiene usuario, escanea el QR (que se regenera) **o carga el DNI**, y ve la tarjeta con datos, foto y si está activo | ✅ | El QR rota cada 120 segundos y `rpc_identificar_afiliado` ya acepta DNI. Hoy el vendedor ve foto, nombre y estado, sin DNI ni sueldo. Mantengo esa privacidad; preguntar qué «datos» quiere ver |
| R-08 | El **comercio** carga los productos, **elige la financiación** y se calcula la cuota; si el cliente quiere, se manda a la mutual | 🔧 | En nuestro diseño elige el afiliado en su celular. Para que funcione como describe Claudio, hay que permitir que **el comercio simule y solicite en nombre del afiliado presente**, mostrando cuota y total, **nunca** su límite ni su sueldo. La firma posterior en la mutual es lo que obliga al afiliado |
| R-09 | La mutual recibe un aviso y **acepta, rechaza o modifica**; se avisa al afiliado | ✅ | Aprobar, rechazar y contraoferta ya están. Falta que el afiliado **acepte la modificación en la oficina** (sin app) |
| R-10 | Aceptada, se avisa al afiliado para que **vaya a la mutual a buscar el convenio y firmarlo**. La firma es obligatoria para dar de alta la financiación | 🔧 | **La firma principal pasa a ser en papel, en la mutual.** La firma con código por WhatsApp queda como alternativa futura. Cambia el texto del aviso y el peso de los prompts |
| R-11 | El convenio **ya generado**, con opción de descargar para imprimir y firmar | 🔧 / 🆕 | La base genera hoy una sola autorización. Falta el PDF descargable (prompt E2-B) y pasar a tres documentos (R-12) |
| R-12 | Cargar una orden debe derivar **tres convenios**: orden de compra, empresa y afiliado (el descuento que firma con la empresa) y mutual y empresa | 🆕 | **Bloqueado hasta recibir sus PDF.** El mecanismo (plantillas por tipo y documentos por operación) se puede dejar listo ya. Ver 4.3 |
| R-13 | Al quedar firmado y listo, se **avisa al comercio** para que el afiliado retire | 🔧 | Hoy el retiro aparece en «Para retirar» pero **no genera aviso al comercio**. Hay que agregarlo |
| R-14 | Al retirar, marcar «**Entregado**» es obligatorio y exige **cargar la factura digital**. Sin factura no se puede marcar | 🔧 | La base guarda la factura pero la **exige solo si el módulo de pagos está activo**. Hay que separar las dos cosas con un parámetro nuevo (`entrega.factura_obligatoria`). Es lo que resuelve su problema principal |
| R-15 | Control de cada factura individual con fecha, horario, local, comercio, dirección | ✅ / 🆕 | Todo eso ya queda registrado. Falta un reporte «**Facturación por comercio y período**» para cruzar contra la factura global que mandan hoy |
| R-16 | Evitar rehacer el convenio desde cero cada vez que va un afiliado | ✅ | Se resuelve con la generación automática (R-11) |

### 2.3 Datos y padrón

| # | Lo que dijo | Estado | Detalle y acción |
|---|---|---|---|
| R-17 | La **planilla de afiliación**: datos de la empresa, de la mutual y del afiliado (valor de la cuota social, nombre, apellido, domicilio, teléfono, CUIT y firma) en su perfil, cargados del Excel | 🔧 | `afiliados` **no tiene** domicilio, CUIL/CUIT ni valor de cuota social; `empresas` no tiene domicilio ni razón social aparte. Se agregan campos y se amplía el importador. Esperar el Excel |
| R-18 | La firma del afiliado en el perfil | ⚠️ | Propongo guardar el **escaneo de la planilla de afiliación firmada** (archivo privado), no una imagen de firma suelta |
| R-19 | Unas 30 empresas, la mayor con casi 300 afiliados (Bahía Ambiental SAPEM) | ✅ | Calendario por empresa y planilla ya están |
| R-20 | A cada empresa se le pasa el crédito escaneado con las cuotas, y un Excel con **cuotas sociales y prestaciones** | 🔧 / 🆕 | Hoy la planilla tiene **un solo importe por afiliado**. Hay que separar conceptos (cuota social y cuotas de prestaciones) y adjuntar el convenio firmado escaneado |
| R-21 | **Importación inicial** de afiliados, empresas, comercios y datos desde sus archivos | ✅ | El importador de la Etapa 1 se amplía. **Cuidado con la fecha de alta**, ver H-08 |
| R-22 | **Compromisos vigentes** de quienes ya tienen cuotas pendientes | ✅ | Ya construido (módulo SQL 10); necesita el archivo de la mutual |

### 2.4 Accesos y paneles

| # | Lo que dijo | Estado | Detalle y acción |
|---|---|---|---|
| R-23 | Opciones de ingreso: **Afiliado, Comercio, Empresa**; para comercios y empresas, un dato único (CUIL o CUIT) más una contraseña que ellos eligen la primera vez; un solo usuario por comercio o empresa | 🆕 / ⚠️ | El portal de empresas no existe. La forma de registro que propone tiene **riesgos de seguridad** (H-03) |
| R-24 | La empresa ve **qué compraron** sus afiliados, para saber qué descontar y transferir | 🆕 / ⚠️ | Portal de empresas. Propongo que vea concepto, cuota número, importe y el convenio firmado, **no** los productos ni los comercios (H-04) |
| R-25 | Primero el panel completo; después paneles para secretaria, para quien maneja comercios y para la comisión (dos personas); más el acceso de empresas | 🔧 | El panel actual es el «completo». Hay que crear tres roles nuevos y sus vistas (sección 4.4) |
| R-26 | Todo visible, estructurado, modificable | ✅ | Todo cambio queda auditado |
| R-27 | Estructurarlo en tareas | ✅ | Prompts y listas de cada etapa |

## 3. Hallazgos críticos (lo que no es obvio)

### H-01. El costo financiero de la fórmula es muy alto y hay un salto entre tramos

Con interés simple mensual aplicado a cada cuota, el costo real (lo que cuesta cada mes el dinero que se financia) es mucho mayor que la tasa nominal:

| Cuotas | Tasa mensual nominal | Total sobre $1.000.000 | Cuota | Costo mensual efectivo | Costo anual efectivo (aprox.) |
|---|---|---|---|---|---|
| 1 a 3 | 0% | $1.000.000 | desde $333.333 | 0% | 0% |
| 4 | 3% | $1.120.000 | $280.000 | 4,7% | 73% |
| 6 | 3% | $1.180.000 | $196.667 | 4,9% | 78% |
| 7 | 5% | $1.350.000 | $192.857 | 8,1% | 155% |
| 9 | 5% | $1.450.000 | $161.111 | 8,2% | 156% |
| 10 | 7% | $1.700.000 | $170.000 | 11,0% | 251% |
| 12 | 7% | $1.840.000 | $153.333 | 10,9% | 246% |

**Dos consecuencias:**
1. **Salto entre tramos:** pasar de 6 a 7 cuotas sube el total en $170.000 por cada millón (de $1.180.000 a $1.350.000) y de 9 a 10 sube $250.000. Es un efecto del diseño, no de un error: el afiliado paga mucho más por una cuota extra.
2. **Riesgo legal:** un costo anual efectivo de 150% a 250% puede ser cuestionado por tasas excesivas y por la normativa de defensa del consumidor sobre información del costo financiero total. **El sistema calcula lo que pidió la mutual**; la validación es del asesor legal. Si el costo financiero total se muestra (`cft.mostrar`), el número va a impresionar. Llevale esta tabla a Claudio y a su asesor.

Además, «sin interés en 1 a 3 pagos» convive con la restricción que ya conocíamos: la mutual **no puede publicitar cuotas sin interés** (audio anterior). Es un tema para el asesor: una cosa es la tasa y otra es lo que se publica.

### H-02. La cuota social no está en la planilla

La empresa descuenta cuota social **más** prestaciones, y nuestro sistema solo calcula prestaciones. Sin resolverlo, la secretaría seguiría armando el Excel a mano para la cuota social y combinándolo con el del sistema. **Lo resuelvo en el paquete nuevo** (4.1), pero necesito las respuestas de la sección 7.

### H-03. «Un solo usuario por comercio o empresa, con CUIT y una clave que elige el primero que entre»

Es el punto más riesgoso de la reunión:
- **El CUIT es un dato público.** Si el registro se abre a quien conozca el CUIT, **cualquiera puede registrarse primero** y quedarse con la cuenta de un comercio o una empresa.
- **Una cuenta compartida** hace imposible saber **qué vendedor** entregó o cargó cada operación, que es justo la trazabilidad que quiere Claudio.

**Recomendación:** el CUIT identifica a la organización, no es la credencial. El alta es por **invitación**: la mutual crea la cuenta con los datos cargados desde el padrón y envía un código o enlace de activación al contacto registrado (teléfono o correo que ya tienen). Cada persona tiene **su propia cuenta** dentro del comercio o de la empresa (un administrador y, si hace falta, más usuarios). Con eso Claudio mantiene lo que quiere: datos precargados y cada uno elige su contraseña en el primer ingreso.

### H-04. Lo que ve la empresa

Para descontar del recibo, la empresa necesita saber **quién, cuánto, qué concepto y qué cuota es** (por ejemplo «cuota 3 de 6»), y tener a mano el convenio firmado que autoriza el descuento. **No necesita saber qué compró el empleado ni dónde.** Mostrarlo expone datos personales de más (Ley 25.326, principio de minimización). Propongo que el portal muestre solo lo necesario. Claudio dijo «ver qué compraron»: probablemente se refiere a las operaciones, no a los productos. **Confirmarlo.**

### H-05. A quién se factura y por qué importe

La base compara el importe de la factura con el monto financiado (precio menos anticipo) y marca la diferencia. Si el comercio factura el **precio completo al afiliado**, todas las facturas aparecerán «con diferencia». **Hay que saber a quién se factura y por qué importe** antes de activar la obligatoriedad.

### H-06. La firma en papel como camino principal

Cada afiliado debe ir a la mutual para firmar. Se mitiga porque el convenio ya sale generado (se acaba el trabajo «desde cero» y las colas), pero la mutual sigue siendo cuello de botella. Más adelante, la firma electrónica puede aliviarlo, siempre que las empresas la acepten.

### H-07. Aceptar la modificación sin app

Si la secretaría modifica las condiciones, el afiliado (que quizá no usa la app) tiene que poder aceptar. Propongo registrar su **aceptación en la oficina**, que queda sellada con la firma posterior del convenio.

### H-08. El alta de los afiliados que ya existen (¡cuidado!)

La fecha de alta de un afiliado, si no se informa, se completa con **la fecha de hoy**. Si se importa el padrón sin la fecha de alta real y después se enciende el período de gracia de 3 meses, **los 620 afiliados actuales quedan «en espera» por tres meses y nadie puede financiar**. La importación tiene que traer la **fecha de alta real** de cada uno. En la sección 9 hay una consulta para revisar cómo quedó la importación de la Etapa 1.

### H-09. «Sin interés en 1 a 3 pagos»: quién financia

Si la mutual le paga al comercio el precio completo en 48 horas y recupera la plata en 1 a 3 meses sin interés, **el costo del dinero lo absorbe la mutual**. Es una decisión comercial de ellos, pero conviene confirmar que lo tienen presente.

## 4. Lo que hay que construir

### 4.1 Cuota social

**Datos:**
- Parámetros configurables y versionados: valor total de la cuota (hoy $6.000), base sobre la que se calcula el aporte al INAES (hoy $3.000) y su porcentaje (hoy 1%).
- Distribución calculada por la base: **INAES = base × porcentaje = $30; mutual = valor total − INAES = $5.970**.
- Un registro por afiliado y mes con su importe, estado y la liquidación a la que entró.

**Reglas por defecto (a confirmar):**
- Se cobra por planilla, junto con las cuotas de compras.
- Empieza a generarse cuando termina el período de gracia (pregunta Q-05).
- El valor puede ser distinto por afiliado (la planilla de afiliación lo tiene como dato del afiliado). Por defecto, el valor general.

**Planilla:** cada línea separa **cuota social** y **prestaciones**, con el total a descontar. La conciliación sigue siendo por afiliado, y lo no cobrado se arrastra.

**Reporte:** «Distribución de la cuota social» por mes: cuánto fue a la mutual y cuánto al INAES.

### 4.2 Portal de empresas

- **Rol nuevo `empresa`** con acceso solo a los datos de su propia empresa.
- Ve las **liquidaciones ya enviadas** de su empresa (nunca borradores): por afiliado, concepto, cuota «n de m» e importe; descarga la planilla en Excel o PDF; ve el convenio firmado de cada descuento.
- Puede registrar el comprobante del depósito (opcional, Etapa 3).
- Ingreso por invitación (H-03), contraseña propia, segundo factor recomendado. Bloqueo por intentos.
- No ve productos, comercios, sueldos ni recibos.

### 4.3 Tres documentos por operación

| Documento | Entre quiénes | Contenido (a confirmar con sus PDF) |
|---|---|---|
| Orden de compra | Mutual, comercio y afiliado | Número de orden, comercio y sucursal, descripción del producto, precio, anticipo, financiado |
| Empresa y afiliado | Afiliado y empresa (autorización del descuento) | Datos del afiliado y de la empresa, cuotas, importe, meses, firma |
| Mutual y empresa | Mutual y empresa | Operaciones comprendidas, importes, forma de transferencia |

**Mecanismo:** plantillas por tipo con variables permitidas, y una tabla con los documentos generados por operación (texto y huella de cada uno). El PDF se arma en el servidor y se descarga desde el panel de la secretaría. **El contenido exacto lo definen sus PDF.**

### 4.4 Roles y paneles

| Panel | Rol | Quién | Qué ve y hace |
|---|---|---|---|
| **Completo** | `super_admin` | Vos (y Ariel con acceso acotado) | Todo, incluida la configuración |
| **Secretaría** | `secretaria` | La chica que maneja casi todo | Padrón, recibos, aprobaciones, convenios para imprimir, firmas, importaciones, liquidaciones (si Claudio lo define así) |
| **Comercios** | `gestor_comercios` (nuevo) | El chico que maneja comercios | Comercios, altas, planes y topes, **facturas y su control**, reporte de facturación por comercio |
| **Comisión** | `comision` (nuevo, 2 personas) | Claudio y su socio | Lectura de todo el tablero y los reportes, **aprobación de cambios críticos** (parámetros, planes), reporte de cuota social y de distribución. ¿Aprueba operaciones? Pregunta Q-16 |
| **Empresa** | `empresa` (nuevo) | Cada empresa | Lo descrito en 4.2 |

Los roles son datos: se agregan sin tocar la estructura. Una persona puede tener más de uno.

### 4.5 Los cambios menores del paquete

| # | Cambio | Dónde |
|---|---|---|
| C-01 | Período de gracia (`afiliado.meses_gracia`, 3) y respuesta del escaneo «en período de espera hasta…» | Base |
| C-02 | Encender el control de antigüedad mínima | Configuración |
| C-03 | Parámetro `entrega.factura_obligatoria` | Base |
| C-04 | Aviso al comercio cuando la operación queda autorizada | Base |
| C-05 | El comercio simula (sin ver capacidad) y solicita en nombre del afiliado presente | Base |
| C-06 | Aceptación de la contraoferta en la oficina | Base |
| C-07 | Padrón ampliado: domicilio, CUIL/CUIT, valor de cuota social, escaneo de la ficha firmada | Base e importador |
| C-08 | Empresas: razón social, domicilio | Base |
| C-09 | Reporte de facturación por comercio y período | Panel |
| C-10 | Plan real cargado con los tramos de Claudio | Datos |
| C-11 | Texto del aviso de aprobación: «Pasá por la mutual a firmar tu convenio» y plantilla de WhatsApp acorde | Textos |

## 5. Qué cambia en lo que ya descargaste

| Archivo | Qué pasa |
|---|---|
| `01` a `03` (plan funcional, motor, UX) | **No se vuelven a descargar.** Los cambios están en este documento |
| `04` (permisos y datos) | Se actualiza (versión 3) con las tablas, roles y capacidades nuevas |
| `05` a `11` (SQL 01 a 07) | **No cambian.** Ya los ejecutaste |
| `12` y `13` (demo y pruebas) | **No cambian** |
| `14`, `17`, `18`, `19`, `22` | **No cambian** |
| `15` (auditoría) | Se agrega una sección |
| `23` a `27` (Etapa 2) | **Se reemplazan por la versión 2**: firma en papel, tres documentos, factura obligatoria, sin contado, tramos de Claudio, cuota social y portal de empresas |
| `28` y `29` (SQL 10 y pruebas) | **Se reemplazan por la versión 2. No ejecutes el 28 actual**: lo mejor es esperar la versión nueva, que además incorpora las cosas de la sección 4 |
| Nuevos | Etapa 3: documento de arranque, especificación y prompts; SQL 11 (Etapa 3) y sus pruebas; el SQL del padrón ampliado cuando lleguen sus archivos |

## 6. Etapas y qué se cobra aparte

| Etapa | Contenido | Estado |
|---|---|---|
| **1** | Credencial QR, comercios, registro, panel básico | En curso |
| **2** | Financiación completa: tramos de Claudio, período de gracia, comercio que simula y solicita, aprobación, convenio en papel descargable, entrega con factura obligatoria, planilla por empresa, compromisos anteriores, órdenes por monto, avisos | Dentro de lo acordado (con ajustes) |
| **3** | **Empresas y cuota social:** portal de empresas, cuota social con reparto INAES, planilla con conceptos separados, tres documentos por operación, roles y paneles (comisión y responsable de comercios), reporte de facturación | **Fuera de lo acordado: cotizar aparte** |
| 4 | Pagos y contratos con comercios, promociones (siguen apagados) | A pedido |

**Qué es «fuera de lo acordado» con claridad:** el portal de empresas (Claudio lo pidió explícitamente), la cuota social con su reparto, los roles y paneles nuevos y los tres documentos. Los demás cambios son ajustes de la Etapa 2.

**Cómo hacerlo ahora «todo junto»:** se construye en una sola tanda técnica (una migración para la Etapa 2 y otra para la Etapa 3), pero **se activa por etapas**. Mi recomendación comercial, la misma de antes: alcance cerrado por escrito, un cambio de alcance firmado antes de empezar la Etapa 3 y activación en producción cuando esté pagada.

**Dependencia técnica que tenés que conocer:** la planilla completa para las empresas necesita la cuota social. Si la Etapa 2 sale sin la Etapa 3, **la secretaría tendrá que seguir sumando la cuota social a mano** en el Excel durante el piloto. Hay que acordarlo con Claudio.

## 7. Preguntas para Claudio

Cada una tiene un valor por defecto con el que puedo avanzar.

### Dinero y reglas
| # | Pregunta | Por defecto |
|---|---|---|
| Q-01 | Los tramos: ¿1 a 3 sin interés, 4 a 6 al 3%, 7 a 9 al 5% y 10 a 12 al 7%, mensual y simple, aplicado a todas las cuotas? ¿Y el máximo es 12 cuotas? | Sí, como dijo |
| Q-02 | ¿Tienen validado con un asesor ese costo financiero total (sección H-01)? | No: requerido antes de salir |
| Q-03 | ¿Quién absorbe el costo de las cuotas sin interés (H-09)? | La mutual |
| Q-04 | El 20% legal: ¿se calcula sobre el neto del recibo e incluye la cuota social? | Sobre el neto, **sin** incluirla |
| Q-05 | ¿Desde cuándo se cobra la cuota social: desde el alta o al terminar los 3 meses? | Al terminar la gracia |
| Q-06 | ¿La cuota social es igual para todos los afiliados o hay valores distintos? | Igual para todos, modificable por afiliado |
| Q-07 | ¿Qué es exactamente el segundo tramo de $3.000 y por qué el 1% al INAES? ¿Lo explica su contador? | Se implementa como parámetros |
| Q-08 | Durante la gracia: ¿puede usar el descuento en efectivo con la credencial? | No aparece activo |

### Circuito y documentos
| # | Pregunta | Por defecto |
|---|---|---|
| Q-09 | ¿Quién carga la compra y elige las cuotas: el comercio con el cliente al lado? | Sí |
| Q-10 | ¿La firma es siempre en papel en la mutual? ¿Las empresas aceptarían firma electrónica más adelante? | Papel siempre |
| Q-11 | Los tres documentos: ¿pueden mandar los PDF actuales (orden de compra, empresa y afiliado, mutual y empresa)? | Pedido urgente |
| Q-12 | ¿El convenio mutual y empresa es **por operación** o uno general con un anexo mensual? | Uno general más listado mensual |
| Q-13 | ¿A quién factura el comercio y por qué importe: a la mutual por lo financiado, o al afiliado por el total? | A la mutual por lo financiado |
| Q-14 | Si el comercio manda una factura global, ¿se sigue aceptando mientras se cargan las individuales? | No: la individual es obligatoria |
| Q-15 | ¿La mutual le paga al comercio por el sistema o por fuera? (hoy: por fuera) | Por fuera, módulo apagado |

### Empresas, roles y datos
| # | Pregunta | Por defecto |
|---|---|---|
| Q-16 | La comisión: ¿solo mira y aprueba cambios de reglas, o también aprueba operaciones? | Solo lo primero |
| Q-17 | Secretaria: ¿también hace las liquidaciones a las empresas, o las hace otra persona? | Las hace la secretaria |
| Q-18 | Empresas: ¿solo ven sus empleados y los importes, sin productos ni comercios? ¿Descargan el convenio firmado? | Sí a ambos |
| Q-19 | ¿Cada empresa tiene una o varias personas que ingresan? ¿Qué teléfono o correo oficial usamos para invitarlas? | Una o más, por invitación |
| Q-20 | Comercios: ¿un usuario por comercio o uno por cada vendedor? (recomiendo uno por persona) | Uno por persona |
| Q-21 | ¿Qué «datos» del afiliado debe ver el comercio al escanear? | Foto, nombre, estado |
| Q-22 | ¿Pueden pasar el escaneo de la credencial sin guardar registro, o les sirve que quede? | Que quede el escaneo |
| Q-23 | Afiliados con compromisos de antes: ¿pueden mandar el listado de cuotas pendientes con DNI, descripción, importe, cuotas que faltan y mes de la próxima cuota? | Pedido urgente |

## 8. Archivos que tienen que mandar

Pedíselos a Claudio con esta lista; **cuanto más real el ejemplo, mejor** (puede borrar los nombres):

| # | Archivo | Para qué |
|---|---|---|
| 1 | Padrón de afiliados (Excel) con: DNI, nombre, apellido, **fecha de alta real**, empresa, CUIL o CUIT, domicilio, teléfono, correo, valor de la cuota social, estado | Importación y período de gracia |
| 2 | Lista de empresas con: razón social, CUIT, domicilio, día de cierre, día de depósito, contacto (nombre, correo, teléfono), convenio vigente | Empresas y portal |
| 3 | Lista de comercios con: razón social, CUIT, domicilio, contactos, rubro, condiciones | Comercios (Etapa 1 ya extrajo el directorio) |
| 4 | PDF de cada uno de los tres convenios | Plantillas |
| 5 | Planilla de afiliación en blanco y una completada | Padrón ampliado |
| 6 | **Un Excel real que le mandan a una empresa** (con cuota social y prestaciones) | Formato de planilla |
| 7 | **Listado de cuotas pendientes** de afiliados con deudas anteriores | Compromisos anteriores |
| 8 | Una factura digital de un comercio y la «factura global» de ejemplo | Control de facturas |
| 9 | La nota o resolución con el reparto de la cuota social (lo que explicó) | Cuota social |
| 10 | Un presupuesto de comercio de ejemplo | Orden de compra |

## 9. Cómo averiguar el estado real de lo que ya tenés

Prompt para **Antigravity** (solo mira y informa; no modifica):

```text
[Leer AGENTS.md y el documento 30]

Objetivo: informar cómo está HOY la aplicación respecto de la adenda de la reunión con Claudio. NO modificar nada.

Para cada punto, indicar: archivo(s) donde se resuelve, estado (existe, parcial, no existe) y qué habría que cambiar.

1. Importador de padrón de afiliados: ¿qué columnas mapea? ¿Mapea la fecha de alta? ¿Qué pasa si falta (se usa la fecha de hoy)?
2. Escaneo del comercio: ¿se puede identificar por DNI además de por QR? ¿Qué datos se muestran al vendedor?
3. Qué muestra la credencial del afiliado cuando su estado no es activo.
4. Roles existentes y cómo se resuelven las zonas y rutas; qué haría falta para agregar roles nuevos (comision, gestor_comercios, empresa).
5. Pantallas existentes del panel: lista completa con ruta y capacidad que exige.
6. Cómo se activa una cuenta de comercio o de afiliado: ¿hay registro abierto o solo activación por el personal?
7. Límite de intentos y captcha en ingreso y formularios: ¿persistente o en memoria?
8. Qué textos públicos mencionan descuentos, financiación o cuotas.
9. Estado del plan de tareas: lista de lo pendiente de la Etapa 1.

Entregar una tabla por punto y una lista de riesgos. Sin cambios de código.
```

Consultas para el **SQL Editor de Supabase** (solo lectura; cada una por separado):

```sql
-- 1) ¿Cómo quedó la fecha de alta de los afiliados importados? (H-08)
select date_trunc('month', fecha_alta)::date as mes_de_alta, count(*) as afiliados
from afiliados
group by 1
order by 1 desc
limit 24;
```

```sql
-- 2) ¿Cuántos quedarían "en espera" si se enciende la gracia de 3 meses hoy?
select count(*) filter (where fecha_alta > current_date - interval '3 months') as quedarian_en_espera,
       count(*)                                                                as total
from afiliados;
```

```sql
-- 3) Empresas cargadas y qué datos les faltan
select nombre, cuit, cierre_dia, deposito_dia, contacto_nombre, contacto_email, contacto_telefono
from empresas
order by nombre;
```

```sql
-- 4) Planes y tramos vigentes (para comparar con los de Claudio)
select p.codigo, p.version, p.metodo, p.estado, t.cuotas_desde, t.cuotas_hasta, t.tasa_bps
from planes p
left join plan_tramos t on t.plan_id = p.id
order by p.codigo, p.version, t.cuotas_desde;
```

```sql
-- 5) ¿Ya se aplicó el módulo de la Etapa 2 (documento 28)? (debe dar false)
select exists (
  select 1 from information_schema.columns
  where table_schema = 'public' and table_name = 'operaciones' and column_name = 'tipo'
) as modulo_etapa2_aplicado;
```

## 10. Cómo seguir

| Paso | Qué | Quién |
|---|---|---|
| 1 | Mandarle a Claudio las preguntas (sección 7) y el pedido de archivos (sección 8). **Las más urgentes:** Q-01 a Q-05, Q-11, Q-13 y los archivos 1, 4, 6 y 7 | Vos |
| 2 | Correr el prompt de inventario con Antigravity y las cinco consultas | Vos |
| 3 | Con las respuestas por defecto, preparar el **paquete versión 2**: SQL de la Etapa 2 corregido y SQL de la Etapa 3 con las pruebas, documentos 23 a 27 versión 2, 04 versión 3 y los documentos de la Etapa 3 | Yo |
| 4 | Cuando lleguen los archivos: SQL del padrón ampliado y plantillas con el texto real de los convenios | Yo |
| 5 | Prompts E2 revisados y E3 nuevos, uno por vez, con evidencia | Antigravity |
| 6 | Llevar la tabla H-01 a Claudio y a su asesor legal | Vos |

**Lo que se puede hacer sin esperar:** los cambios de la sección 4.5 y la estructura de la cuota social, el portal de empresas y los documentos son configurables, así que se pueden construir con los valores por defecto y ajustarse después.

**Lo que no conviene construir todavía:** el contenido de los tres convenios y la planilla definitiva de empresas, que dependen de sus PDF y de su Excel real.

---

## 11. Actualización: respuestas de Claudio y estado

### 11.1 Lo que respondió

| # | Pregunta | Respuesta | Qué cambia |
|---|---|---|---|
| Q-04 | Base del 20% | **Sobre el neto del recibo** | Ya es lo que hace el sistema. Falta definir si la cuota social cuenta dentro del 20%; por ahora no |
| Q-05 | Desde cuándo se cobra la cuota social | **Desde el inicio (el alta)** | La cuota social se genera desde el alta, aunque el afiliado esté en período de espera |
| Q-06 | ¿Es igual para todos? | **Sí** | Un solo valor general, sin valores por afiliado |
| Q-07 | El segundo tramo de $3.000 y el 1% al INAES | «Es así, nada más»: un acuerdo que tienen con el INAES | Se implementa como parámetros (valor $6.000, base $3.000, 1%): INAES $30 y mutual $5.970. Que el contador lo confirme |
| Q-08 y Q-22 | Efectivo | **La mutual no interviene**; el descuento solo se muestra en el sitio como información | El módulo de contado queda **fuera de alcance**. La ficha del comercio muestra su descuento como dato informativo |
| Q-09 | ¿Quién carga la compra? | El comercio, **y también la mutual** cuando llega un afiliado con un producto y el precio | Ya estaba cubierto (presupuesto en la oficina) |
| Q-13 | A quién se factura y por cuánto | El comercio factura **el valor de su producto**; la financiación es un convenio mutual-afiliado; los intereses son de la mutual; las cuotas se descuentan por recibo a través de las empresas, que le pagan a la mutual | **La factura coincide con lo financiado** (sin anticipo), así que el control funciona sin cambios. Con anticipo habilitado habría que definir cómo se factura |

**Pendiente de respuesta:** Q-01 a Q-03 (costo financiero y quién absorbe lo sin interés), Q-10 a Q-12 (documentos y convenio con empresas), Q-14 a Q-21 y Q-23 (roles, empresas, comercios, archivos). Ya enviaste el correo.

### 11.2 Lo que quedó resuelto en la base (SQL 10 versión 2 y SQL 12)

| Requisito | Estado |
|---|---|
| R-01 Plan con los tramos de Claudio | **Listo** (SQL 12). Verificado: 8 cuotas al 5% = 40%; 1 a 3 cuotas sin interés |
| R-03 Período de gracia de 3 meses | **Listo**: parámetro, escaneo «en espera», bloqueo de cotizaciones y consulta del propio afiliado. Probado en los bordes (a los 3 meses exactos sigue en espera; al día siguiente queda habilitado) |
| R-08 El comercio simula y solicita | **Listo**: el comercio ya podía simular sin ver la capacidad; se agregó la solicitud en su nombre |
| R-09 Aceptar la modificación en la oficina | **Listo** |
| R-10 Aviso «pasá por la mutual a firmar» | **Listo** |
| R-13 Aviso al comercio al quedar firmado | **Listo** |
| R-14 Factura obligatoria para entregar | **Listo**, independiente de los pagos |

### 11.3 Lo que sigue pendiente

| Requisito | Depende de |
|---|---|
| R-05 Cuota social y su planilla | Se puede construir ya con lo respondido. Etapa 3 |
| R-12 Tres documentos por operación | Los PDF de la mutual |
| R-17 Padrón ampliado (domicilio, CUIL) | El Excel del padrón |
| R-20 Planilla con conceptos separados y convenio escaneado | La cuota social y el Excel real de una empresa |
| R-23 y R-24 Portal de empresas | Decisiones Q-18 y Q-19 |
| R-25 Roles y paneles de comisión, comercios y empresa | Decisiones Q-16, Q-17 y Q-20 |
| R-15 Reporte de facturación por comercio | Panel (prompts de la Etapa 2) |

### 11.4 Estado de lo que ya tenés (tus consultas y el inventario)

- En tu Supabase **todavía no hay afiliados, empresas ni planes**, y el módulo de la Etapa 2 **no está aplicado**. Es el momento ideal: corregir el importador (documento 31, G2) **antes** de cargar el padrón real.
- El inventario de Antigravity encontró un **error grave de ingreso** (las cuentas activadas desde el panel no pueden entrar) y varias correcciones de la Etapa 1. Están en el documento 31, con prompts.
- Antigravity tiene los documentos de la Etapa 2 en `docs/docs-etapa2/` y le falta el 30: hay que copiarlo (prompt G0).

### 11.5 Qué descargar ahora

| Archivo | Acción |
|---|---|
| `28_SQL_10_ETAPA_2.md` | **Reemplaza al anterior.** Es el que vas a ejecutar |
| `29_SQL_11_PRUEBAS_ETAPA_2.md` | Reemplaza al anterior |
| `13_SQL_09_PRUEBAS.md` | Reemplaza al anterior (una prueba dependía de la fecha de hoy) |
| `32_SQL_12_CONFIGURACION_INICIAL.md` | **Nuevo.** Carga el plan de Claudio |
| `31_CORRECCIONES_ETAPA_1_V2.md` | **Nuevo.** Hacer primero |
| `23` a `27`, `04` | Reemplazan a los anteriores (cambios puntuales) |
| `00_INDICE.md`, `15_AUDITORIA_CRUZADA.md` | Reemplazan a los anteriores |

### 11.6 Actualización posterior: la Etapa 3 ya tiene base de datos

Se construyó el **SQL 13** (documento 33) con: cuota social (desde el alta, igual para todos, reparto al INAES), portal de empresas, roles de comisión, responsable de comercios y empresa, padrón ampliado, mecanismo de los tres documentos y control de facturas por comercio. **Está probado (77 verificaciones) y la cuota social viene apagada.** Lo que falta son las pantallas, los PDF de la mutual y las decisiones pendientes. Ver los documentos 35 y 36, y **el 37 para saber qué ejecutar y en qué orden**.

### 11.7 Actualización posterior: los archivos de la mutual

Se recibieron los tres documentos, la planilla de afiliados y el archivo de empresas. **Ver el documento 39.** Resumen: los documentos quedaron cargados como propuesta; las empresas y sus alias, cargadas; el interés **no se tocó** y sigue configurable; y aparecieron contradicciones entre el contrato y lo que describió Claudio (tasas, cálculo sobre saldos, base del 20%, cuota social de $5.000 contra $6.000).
