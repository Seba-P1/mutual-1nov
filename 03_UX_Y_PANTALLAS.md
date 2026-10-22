# 03 · UX y pantallas — Plataforma Mutual Unidad 1º de Noviembre

Versión 1 · 14 de octubre de 2026 · Complementa a `01_PLAN_FUNCIONAL_V1.md` y `02_MOTOR_DE_CONFIGURACION.md`.

Este documento define cómo se ve y cómo se usa la plataforma: principios, sistema visual, navegación, pantallas clave con su estructura, textos y criterios de prueba. Es la base para la maquetación visual y para los prompts de Antigravity.

Lo que sigue son **estructuras de pantalla (wireframes)** en texto, no diseños finales. El diseño visual final se valida con el logo y los colores que pasó Ariel.

---

## 1. Objetivo de experiencia

Quien use la plataforma por primera vez, sin explicación, tiene que poder completar su tarea principal:

| Rol | Tarea principal | Meta |
|---|---|---|
| Afiliado | Elegir cómo pagar una compra y firmar | Menos de 2 minutos y 6 toques |
| Vendedor | Cargar una cotización y entregar el producto | Menos de 3 minutos de atención |
| Secretaría | Aprobar una solicitud | Menos de 30 segundos por solicitud normal |
| Tesorería | Pagar a un comercio y conciliar un mes | Sin planillas auxiliares |

## 2. Diez reglas de oro

1. **Una tarea por pantalla.** Cada pantalla tiene una acción principal, un botón grande y una salida clara.
2. **Hablar como la mutual, no como un banco.** Se dice «cuota», «total que vas a pagar» y «se descuenta de tu recibo». No se dice «TNA», «amortización» ni «tramo».
3. **Números primero.** Lo primero que ve el afiliado en un plan es la cuota y el total. La tasa va en segundo plano.
4. **Siempre se sabe dónde se está y qué sigue.** Toda operación muestra su estado en palabras y la próxima acción.
5. **Sin sorpresas.** Antes de firmar se muestra el total, la cantidad de cuotas, desde qué mes y hasta qué mes se descuenta.
6. **El sistema calcula, la persona decide.** Nadie escribe cuentas ni porcentajes en el celular.
7. **Los errores explican y ofrecen salida.** Nunca «Error 500»: se dice qué pasó y qué hacer.
8. **Pocos toques, poca escritura.** Selectores, botones y cámara en lugar de teclado. Teclado numérico para DNI y códigos.
9. **Tolerante a la prisa.** Un mostrador con cola no admite pantallas lentas: respuesta visible en menos de 1 segundo.
10. **Accesible de entrada.** Letra grande, contraste alto, botones de al menos 48 px, sin depender solo del color.

## 3. Sistema visual: sobrio y liviano

**Estilo:** limpio, profesional, sobrio. Mucho espacio en blanco, una sola jerarquía de títulos, sin degradados, sin sombras pesadas, sin animaciones decorativas.

| Elemento | Decisión |
|---|---|
| Tipografía | La del sistema (sin descargar fuentes). Tamaño base 16 px en celular, 15 px en el panel. |
| Colores | Neutros (gris y blanco) más un color institucional de acento tomado del logo. Verde, ámbar y rojo solo para estados. |
| Modo oscuro | Soportado desde el inicio con variables de color. |
| Espaciado | Escala de 4 px (4, 8, 12, 16, 24, 32). |
| Bordes | Radio de 8 px. Líneas finas de 1 px. Sombra solo en ventanas flotantes. |
| Íconos | Un solo set liviano (por ejemplo Lucide), siempre con texto al lado. |
| Movimiento | Transiciones de 150 ms como máximo. Respetar «reducir movimiento» del sistema. |
| Imágenes | Optimizadas y con carga diferida. Logos de comercios en WebP. |

**Componentes base** (se construyen una vez y se reutilizan): botón principal, botón secundario, tarjeta, lista con filas tocables, campo de texto, campo numérico, selector de cuotas, insignia de estado, aviso (info, éxito, atención, error), diálogo de confirmación, tabla paginada, filtro de fechas, escáner de QR, captura de foto, esqueleto de carga.

## 4. Estados de la operación en lenguaje claro

| Estado técnico | Lo que ve el afiliado | Color e ícono | Próxima acción |
|---|---|---|---|
| borrador | «Cotización» | Gris, documento | Elegir cómo pagar |
| solicitada | «En revisión» | Ámbar, reloj | Esperar a la mutual |
| contraoferta | «Nueva propuesta de la mutual» | Azul, mensaje | Aceptar o rechazar |
| aprobada | «Aprobada: falta tu firma» | Verde claro, lapicera | Firmar con el código |
| autorizada | «Lista para retirar» | Verde, bolsa | Ir al comercio con el DNI |
| entregada | «Retirada» | Verde, check | Ninguna |
| pagada | «En cuotas» | Verde, calendario | Ver mis cuotas |
| cerrada | «Finalizada» | Gris, check doble | Ninguna |
| rechazada | «No aprobada» | Rojo suave, cruz | Ver el motivo |
| vencida | «Venció» | Gris, reloj tachado | Pedir una nueva cotización |
| anulada | «Anulada» | Gris, cruz | Ninguna |

Los estados nunca se expresan solo con color: siempre llevan texto e ícono.

## 5. Navegación

**Afiliado (celular, barra inferior de 4 pestañas):** Inicio · Compras · Cuotas · Perfil.

**Comercio (celular, barra inferior de 3 pestañas):** Operar · Historial · Pagos. El administrador de comercio suma una pestaña «Equipo» para sus vendedores y sucursales.

**Panel de la mutual (escritorio):** barra lateral con Tablero · Aprobaciones · Operaciones · Afiliados · Comercios · Pagos · Liquidaciones · Configuración · Auditoría. En la parte superior, un buscador global (afiliado por DNI o nombre, operación por número, comercio por nombre) y el selector de fechas.

## 6. Pantallas del afiliado

### A1 · Inicio

```
┌──────────────────────────────┐
│ Hola, Ana                    │
│                              │
│ ┌──────────────────────────┐ │
│ │  Tu credencial   [ QR ]  │ │
│ │  Mostrala en el comercio │ │
│ └──────────────────────────┘ │
│                              │
│ Necesita tu atención         │
│ ┌──────────────────────────┐ │
│ │ ✎ Lavarropas · Hogar Demo│ │
│ │ Aprobada: falta tu firma │ │
│ │ [ Firmar ]               │ │
│ └──────────────────────────┘ │
│                              │
│ Este mes se descuentan       │
│ $ 130.000  de tu recibo      │
│                              │
│ [Inicio][Compras][Cuotas][Yo]│
└──────────────────────────────┘
```

Reglas: lo urgente va arriba (firma pendiente, nueva propuesta, cotización recibida). Si no hay nada pendiente se muestra «Todo al día».

### A2 · Cotización recibida y elección de plan

```
┌──────────────────────────────┐
│ ←  Cotización de Hogar Demo  │
│ Lavarropas                   │
│ Precio de lista   $ 600.000  │
│                              │
│ ¿En cuántas cuotas?          │
│ ┌───┐┌───┐┌───┐┌───┐┌───┐   │
│ │ 1 ││ 3 ││ 6 ││ 9 ││12 │   │
│ └───┘└───┘└─▲─┘└───┘└───┘   │
│                              │
│ 6 cuotas de   $ 130.000      │
│ Total a pagar $ 780.000      │
│ Desde 10/2026 hasta 03/2027  │
│                              │
│ ✔ Entra en tu límite mensual │
│                              │
│ ▸ Ver detalle (interés, CFT) │
│                              │
│ [ Pedir autorización ]       │
└──────────────────────────────┘
```

Reglas:
- Los botones de cuotas muestran solo las opciones que el comercio ofrece. Las promociones están desactivadas por política de la mutual (no puede publicitar cuotas sin interés). Si algún día se habilitan, se destacan arriba.
- La cuota y el total se recalculan al tocar, con los números que devuelve el servidor (`rpc_simular`).
- El mensaje de capacidad es una de tres cosas: «✔ Entra en tu límite mensual», «✖ Supera tu límite mensual» con el botón «Ver alternativas», o «Falta verificar tu recibo» con el botón «Subir recibo».
- El detalle (interés mensual, costo financiero total) está plegado, pero siempre disponible.
- Si el anticipo está habilitado, aparece un campo «Anticipo (opcional)» con el mínimo indicado.

### A3 · Alternativas y propuesta de la mutual

```
┌──────────────────────────────┐
│ Esta compra no entra en tu   │
│ límite mensual de $ 180.000  │
│                              │
│ Podés elegir una de estas:   │
│ ┌──────────────────────────┐ │
│ │ Pagar $ 326.100 al       │ │
│ │ retirar y financiar      │ │
│ │ $ 1.173.900 en 12 cuotas │ │
│ │ de $ 180.000             │ │
│ │ [ Elegir esta ]          │ │
│ └──────────────────────────┘ │
│ [ Cambiar el producto ]      │
└──────────────────────────────┘
```

Reglas: las alternativas salen de `rpc_sugerir_contraoferta`. Nunca se muestra el sueldo del afiliado, solo su límite mensual. Cuando la propuesta viene de la secretaría, la pantalla dice «La mutual te propone estas condiciones» con aceptar y rechazar.

### A4 · Firma con código

```
┌──────────────────────────────┐
│ Firmá tu autorización        │
│ ▸ Leer el documento completo │
│                              │
│ Se descontarán 6 cuotas de   │
│ $ 130.000 de tu recibo de    │
│ Transportes Demo S.A.        │
│                              │
│ Te enviamos un código por    │
│ WhatsApp al 291 ••• 0001     │
│                              │
│  ┌─┐┌─┐┌─┐ ┌─┐┌─┐┌─┐         │
│  │ ││ ││ │ │ ││ ││ │         │
│  └─┘└─┘└─┘ └─┘└─┘└─┘         │
│ ¿No llegó? Reenviar en 0:45  │
│ [ Firmar ]                   │
└──────────────────────────────┘
```

Reglas: teclado numérico, autocompletado del código de SMS o WhatsApp si el dispositivo lo permite, 5 intentos, validez de 10 minutos. El texto legal se abre en pantalla completa antes de firmar.

### A5 · Credencial QR

```
┌──────────────────────────────┐
│ Ana Demo                     │
│ Afiliada Nº D-0001           │
│ ┌──────────────────────────┐ │
│ │        ▓▓▓▓▓▓▓▓          │ │
│ │        ▓ QR ▓▓▓          │ │
│ │        ▓▓▓▓▓▓▓▓          │ │
│ └──────────────────────────┘ │
│ Se renueva en 1:45           │
│ ● Activa                     │
└──────────────────────────────┘
```

Reglas: el QR cambia cada pocos minutos y tiene un contador visible. Sube el brillo de la pantalla mientras está abierta. La foto del afiliado aparece junto al QR.

### A6 · Mis cuotas

Lista por mes: mes, monto del mes, detalle por compra. Meses pasados con ✔ «Descontado». El mes en curso con «Se descuenta en tu recibo de octubre». Filtro de fechas arriba. Cada compra lleva a su detalle con el documento firmado.

## 7. Pantallas del comercio

### C1 · Operar (inicio)

```
┌──────────────────────────────┐
│ Hogar Demo · Centro          │
│ ┌──────────────────────────┐ │
│ │  ⌖ Escanear credencial   │ │
│ └──────────────────────────┘ │
│  o buscar por DNI [________] │
│                              │
│ Para retirar hoy        (2)  │
│  • Ana Demo · Lavarropas  ›  │
│  • Bruno Demo · Heladera  ›  │
│ Facturas por cargar     (1)  │
│                              │
│ [Operar][Historial][Pagos]   │
└──────────────────────────────┘
```

### C2 · Identificar afiliado

Se abre la cámara con un marco de escaneo grande. Si el QR es válido, la pantalla muestra **foto, nombre y estado** del afiliado y el botón «Nueva cotización». No se muestran DNI, sueldo ni deudas. Si el afiliado está suspendido o dado de baja, el mensaje es «Esta credencial no está activa» sin más detalle. Alternativa: buscar por DNI (limitada a 60 consultas por hora y auditada).

### C3 · Nueva cotización

Lista de ítems con descripción, cantidad y precio. Total siempre visible abajo. Botón «Enviar al afiliado» que deja la cotización disponible en su celular y por enlace de WhatsApp. Estado «Esperando al afiliado» con avisos cuando cambia.

### C4 · Retiro y validación de identidad

```
┌──────────────────────────────┐
│ Retiro · Lavarropas          │
│ ┌────────┐                   │
│ │ [foto] │  Ana Demo         │
│ └────────┘  Autorizada ✔     │
│                              │
│ Pedile el DNI y escribilo:   │
│ [ ____________ ]             │
│ ¿Retira un familiar? ▾       │
│                              │
│ [ Validar identidad ]        │
└──────────────────────────────┘
```

Reglas: el DNI se escribe, no se muestra. Si no coincide: «El DNI no coincide. Quedan 4 intentos». Después de 5 intentos: «Bloqueado por seguridad. Probá de nuevo en 15 minutos o consultá a la mutual». Una vez validado, pasa a la pantalla de entrega y factura.

### C5 · Entrega y factura

Campos: número de factura, fecha (hoy por defecto), importe (precargado con el monto financiado) y foto de la factura con la cámara (o subir archivo). Si el importe difiere, aviso amarillo «El importe es distinto del financiado. La mutual lo revisará antes de pagar». Al confirmar: «Entrega registrada. La mutual te paga el [fecha de vencimiento]».

## 8. Pantallas del panel de la mutual

### P1 · Tablero

Cuatro tarjetas con números: **Por aprobar**, **Por pagar a comercios (vencen hoy y mañana)**, **Liquidaciones abiertas** y **Autorizaciones por vencer**. Debajo, la lista de lo urgente. Cada tarjeta lleva directo a su lista filtrada.

### P2 · Cola de aprobación (pantalla principal de la secretaría)

```
┌─────────────────────┬────────────────────────────────┐
│ Por aprobar (6)     │ Operación Nº 1042               │
│ ▸ 1042 Ana · Hogar  │ Ana Demo · Hogar Demo (Centro)  │
│   1043 Carla · Tecno│ Lavarropas · $ 600.000          │
│   1044 Bruno · Hogar│ 6 cuotas de $ 130.000           │
│                     │                                 │
│                     │ Controles                       │
│                     │ ✔ Afiliado activo               │
│                     │ ✔ Recibo vigente                │
│                     │ ✔ Capacidad mensual             │
│                     │   (130.000 de 160.000)          │
│                     │ ✔ Plan habilitado               │
│                     │ ⚠ Sin diferencias pendientes    │
│                     │                                 │
│                     │ [Aprobar] [Contraoferta][Rechazar]
└─────────────────────┴────────────────────────────────┘
```

Reglas:
- Lista a la izquierda, detalle a la derecha, sin cambiar de pantalla.
- Los controles usan semáforo con texto. Un control que bloquea deshabilita «Aprobar» y explica por qué.
- «Contraoferta» abre las alternativas calculadas, listas para ofrecer con un clic.
- Atajos de teclado: A aprobar, C contraoferta, R rechazar, flechas para moverse. Aprobar un caso normal no requiere escribir.
- El rechazo exige un motivo, con motivos frecuentes predefinidos.

### P3 · Operaciones y búsqueda por fecha

Barra de filtros: **Hoy · Ayer · Esta semana · Este mes · Rango**, estado, comercio, afiliado y empresa. Tabla paginada de 25 filas con número, fecha, afiliado, comercio, monto, cuotas y estado. Exportar a Excel y PDF respetando los filtros. Cada fila abre un panel lateral con la línea de tiempo completa (historial de estados y quién hizo cada cosa).

### P4 · Liquidaciones por empresa

Una fila por empresa para el mes elegido, con estado (borrador, enviada, depositada, conciliada, con diferencias), esperado y depositado. Detalle: líneas por afiliado con esperado, depositado y diferencia editable. Botones en orden: Generar → Revisar → Enviar → Registrar depósito → Conciliar. El botón de conciliar muestra la suma de lo informado contra lo depositado y no se habilita si no coinciden.

### P5 · Planes y simulador (configuración)

Lista de planes con estado y vigencia. Editor de plan con tramos en una tabla simple (desde cuántas cuotas, hasta cuántas, tasa mensual). A la derecha, **simulador lado a lado**: se ingresa un precio y se ven cuota y total con el método actual y con el método alternativo. Botón «Enviar a aprobación» con motivo y fecha de inicio.

### P6 · Cambios pendientes

Lista de cambios propuestos con quién los propuso y cuándo. Cada uno muestra «antes y después» resaltando lo que cambia. Solo quien tiene la capacidad de aprobar ve los botones. Quien propuso ve «Esperando a otra persona». Al aprobar se elige la fecha de inicio.

## 9. Textos de error en lenguaje humano

La base devuelve códigos que empiezan con `MUTUAL_`. La aplicación los traduce con esta tabla. Todo código sin traducción muestra «No se pudo completar la acción. Probá de nuevo o consultá a la mutual» y registra el detalle técnico.

| Código | Texto para el usuario |
|---|---|
| `MUTUAL_NO_AUTENTICADO` | Tu sesión terminó. Volvé a ingresar. |
| `MUTUAL_SIN_PERMISO` | No tenés permiso para hacer esto. |
| `MUTUAL_ESTADO_INVALIDO` | Esta operación ya cambió de estado. Actualizá la pantalla. |
| `MUTUAL_AUTORIZACION_VENCIDA` | La autorización venció. Hay que pedir una nueva cotización. |
| `MUTUAL_AFILIADO_INACTIVO` | Esta credencial no está activa. |
| `MUTUAL_AFILIADO_SIN_EMPRESA` | Falta cargar la empresa del afiliado. Avisá a la mutual. |
| `MUTUAL_COMERCIO_INACTIVO` | El comercio o la sucursal no están habilitados. |
| `MUTUAL_SIN_ITEMS` | Agregá al menos un producto a la cotización. |
| `MUTUAL_PRECIO_INVALIDO` | Revisá el precio: tiene que ser mayor que cero. |
| `MUTUAL_PRECIO_CONGELADO` | La cotización ya fue enviada. Para cambiarla, creá una nueva. |
| `MUTUAL_PLAN_NO_DISPONIBLE` | Ese plan no está disponible en este comercio. |
| `MUTUAL_CUOTAS_FUERA_DE_RANGO` | Esa cantidad de cuotas no está disponible. |
| `MUTUAL_MONTO_FUERA_DE_RANGO` | El monto no está dentro de lo que se puede financiar con este plan. |
| `MUTUAL_ANTICIPO_INSUFICIENTE` | El anticipo es menor al mínimo requerido. |
| `MUTUAL_ANTICIPO_NO_PERMITIDO` | Este plan no admite anticipo. |
| `MUTUAL_PROMO_SIN_CUPO` | La promoción ya no tiene cupos disponibles. |
| `MUTUAL_CONTROL_BLOQUEANTE` | No se puede aprobar: hay controles que no se cumplen. Revisá la lista. |
| `MUTUAL_CONTRAOFERTA_NO_ENTRA_EN_CAPACIDAD` | Esa propuesta tampoco entra en el límite mensual. Probá con otra. |
| `MUTUAL_FALTA_VALIDAR_IDENTIDAD` | Primero validá la identidad de quien retira. |
| `MUTUAL_FAMILIAR_NO_HABILITADO` | Ese familiar no está habilitado para retirar. |
| `MUTUAL_FACTURA_INCOMPLETA` | Completá número, importe y foto de la factura. |
| `MUTUAL_PAGO_NO_PENDIENTE` | Este pago no se puede registrar: puede estar retenido por una diferencia en la factura. |
| `MUTUAL_DEPOSITO_NO_COINCIDE` | Lo informado por afiliado no coincide con lo depositado. Revisá los importes. |
| `MUTUAL_LINEAS_INCOMPLETAS` | Faltan líneas por informar. |
| `MUTUAL_LIQUIDACION_YA_ENVIADA` | La planilla ya fue enviada y no se puede regenerar. |
| `MUTUAL_DOBLE_CONTROL` | Otra persona tiene que aprobar este cambio. |
| `MUTUAL_VALOR_INVALIDO` | El valor ingresado no es válido para este parámetro. |
| `MUTUAL_PLAN_TRAMOS_INCOMPLETOS` | Hay cantidades de cuotas sin tasa definida. Completá los tramos. |
| `MUTUAL_REGLA_PROTEGIDA` | Este control no se puede desactivar. |
| `MUTUAL_DEMASIADAS_CONSULTAS` | Llegaste al límite de consultas por hora. Probá más tarde. |
| `MUTUAL_MOTIVO_OBLIGATORIO` | Escribí un motivo. |
| `MUTUAL_MODULO_DESACTIVADO` | Esta función todavía no está habilitada. |
| `MUTUAL_TICKET_OBLIGATORIO` | Sacale una foto al ticket para registrar la compra. |
| `MUTUAL_FALTA_SUCURSAL` | Elegí la sucursal desde la que operás. |

Resultados que no son errores y se muestran como mensajes normales: código incorrecto de firma (`CODIGO_INCORRECTO`, con intentos restantes), código vencido (`CODIGO_EXPIRADO_O_INEXISTENTE`, con botón «Reenviar»), DNI que no coincide (`DNI_NO_COINCIDE`) y bloqueo temporal (`BLOQUEADO_TEMPORALMENTE`).

## 10. Estados vacíos, carga, conexión y cámara

- **Vacíos:** siempre con una frase amable y el siguiente paso. «Todavía no tenés compras. Cuando un comercio te mande una cotización, la vas a ver acá.»
- **Carga:** esqueletos (bloques grises) con la forma del contenido, nunca pantalla en blanco ni ruedas infinitas. Si algo tarda más de 5 segundos, aparece «Está tardando más de lo normal» con la opción de reintentar.
- **Sin conexión:** barra amarilla «Sin conexión. Reintentando…». Las acciones que mueven dinero (aprobar, firmar, entregar, pagar) nunca se encolan: se bloquean hasta recuperar la señal y se avisa.
- **Doble toque:** todo botón que ejecuta una acción se deshabilita mientras procesa, para no duplicar operaciones.
- **Cámara:** se pide permiso con una explicación previa («Necesitamos la cámara para escanear la credencial»). Si se rechaza, se ofrece escribir el DNI o subir un archivo. La foto de la factura se comprime antes de subir (máximo 1600 px de lado).
- **Sesión:** vendedores y afiliados quedan conectados 30 días en el dispositivo. El panel pide reingreso tras 8 horas de inactividad y doble factor.

## 11. Accesibilidad

- Contraste mínimo AA en todos los textos y estados.
- Letra que respete el tamaño elegido en el sistema (hasta 200%).
- Botones y filas tocables de al menos 48 × 48 px, con separación suficiente.
- Etiquetas legibles por lector de pantalla en campos, íconos y estados.
- Foco visible y orden de tabulación lógico en el panel.
- Formularios con errores junto al campo y resumen arriba.
- No depender solo del color: texto e ícono en cada estado.

## 12. Presupuesto de rendimiento

| Medida | Objetivo |
|---|---|
| Carga inicial de la app del afiliado y del comercio en 4G | Menos de 2,5 segundos |
| JavaScript inicial de las apps móviles | Menos de 170 KB comprimidos |
| JavaScript inicial del panel | Menos de 250 KB comprimidos |
| Acción de botón (aprobar, solicitar) con respuesta visible | Menos de 1 segundo |
| Listas | Paginadas de a 25, con filtros indexados |
| Imágenes | WebP o AVIF, con tamaño correcto y carga diferida |
| Librerías | Sin librerías de componentes pesadas ni de animación |
| Gráficos | Ninguno en v1, salvo números y barras simples en CSS |

## 13. Pruebas de usabilidad (antes de lanzar)

Participantes: 5 afiliados de distintas edades, con teléfonos distintos; 3 vendedores de comercios distintos; la secretaria; el tesorero.

| Tarea | Éxito |
|---|---|
| El afiliado encuentra su credencial y la muestra | Sin ayuda, en menos de 20 segundos |
| El afiliado elige un plan y pide autorización | Sin ayuda, en menos de 2 minutos |
| El afiliado firma con el código | Sin ayuda, en menos de 1 minuto |
| El vendedor identifica al afiliado y arma una cotización de dos productos | Sin ayuda, en menos de 2 minutos |
| El vendedor valida el DNI, entrega y carga la factura | Sin ayuda, en menos de 3 minutos |
| La secretaria aprueba 5 solicitudes seguidas | Menos de 30 segundos cada una |
| La secretaria arma una contraoferta | Menos de 1 minuto |
| Tesorería registra un pago y concilia una liquidación | Sin ayuda |

Se observa en silencio, se anota dónde se traban y se corrige antes de tocar el siguiente módulo. Cualquier tarea que requiera explicación se rediseña, no se documenta.

## 14. Próximo entregable de diseño

Maquetación visual de alta fidelidad de las pantallas A1 a A6, C1 a C5 y P1 a P6, usando el logo y los colores de la mutual. Se hace después de elegir el color institucional y antes de construir cada módulo en Antigravity.
