# 26 · Etapa 2 — Pruebas y aceptación

Versión 2 · diciembre de 2026 · **Actualizada con la reunión con Claudio (documento 30).** Define cómo se demuestra que la Etapa 2 funciona antes de tocar el dinero de nadie: qué se prueba, con qué datos, quién firma y cuándo se puede pasar de una ola a la siguiente.

La regla es la del documento 22: **compilar no es funcionar**. Cada prueba pasa o falla, con evidencia.

---

## 1. Niveles de prueba

| Nivel | Qué cubre | Cómo | Quién | Cuándo |
|---|---|---|---|---|
| 1. Base de datos | Cálculo, flujo completo, seguridad, permisos, órdenes por monto, compromisos anteriores, WhatsApp, simulador | SQL 09 (222 verificaciones) y SQL 11 (69) en un proyecto de prueba | Seba | Antes de cada despliegue de base |
| 2. Unitarias | Formato de pesos, conversión de montos, errores, validación, guardas | Vitest (`pnpm verificar`) | Antigravity | En cada cambio |
| 3. Integración | Envoltorios de las funciones, funciones de borde | Vitest con cliente simulado y pruebas de las funciones | Antigravity | En cada módulo |
| 4. Punta a punta | Los 12 recorridos de la sección 4 | Playwright (Chromium) contra el entorno de ensayo | Antigravity | Al terminar cada ola de construcción |
| 5. Aceptación (UAT) | Los casos de la sección 3 con las personas reales | Papel y celulares reales | Secretaría, tesorería, comercios piloto | Ola 0 |
| 6. Ensayo en paralelo | Planillas del sistema contra el Excel | Sección 5 | Tesorería | Olas 1 y 2 |
| 7. Seguridad | Acceso, datos, secretos, límites | Sección 7 | Auditor y Seba | Antes de la Ola 1 |
| 8. Rendimiento y accesibilidad | Peso, tiempos, uso real con personas mayores | Sección 8 | Seba | Antes de la Ola 1 |

## 2. Datos de prueba

Todo el ensayo se hace en un **proyecto de Supabase aparte** (staging) con la demo cargada (SQL 08) y `demo_etapa(2)`. **Nunca con datos reales de afiliados** en el entorno de ensayo.

| Dato | Valor |
|---|---|
| Afiliados | Ana (DNI 90000001, neto $800.000, límite $160.000), Bruno (90000002, $700.000, $140.000), Carla (90000003, $900.000, $180.000), Diego (90000004, $650.000, $130.000), Elena y Fabián (sin recibo verificado) |
| Familiar | Luis Demo (90100001), hijo de Ana, habilitado para retirar |
| Empresas | Transportes Demo S.A. y Limpieza Demo S.R.L. |
| Comercios | Hogar Demo (2 sucursales), Tecno Demo, Corralón Demo, Moda Demo, Óptica Demo |
| Usuarios | `demo.superadmin`, `demo.secretaria`, `demo.tesoreria`, `demo.plataforma`, `demo.admin.hogar`, `demo.vendedor.hogar`, `demo.vendedor.tecno`, `demo.afiliado1` a `demo.afiliado3` (todos con `@demo.local`) |
| Plan | GENERAL: 3% mensual hasta 3 cuotas, 5% hasta 6 y 7% hasta 12 (interés simple); versión 2 en borrador con cuota fija para comparar |
| Escenarios | `demo_cargar_escenarios()` deja tres casos listos (abajo) |

**Plan de las pruebas:** la demo (SQL 08) trae su propio plan de demostración (3% hasta 3 cuotas, 5% hasta 6, 7% hasta 12). Los números de la tabla siguiente son los de ese plan. **Para ensayar con el plan real de la mutual**, en el proyecto de ensayo ejecutar esto después de cargar la demo (es el mismo plan del SQL 12):

```sql
set app.seed = 'on';
delete from plan_tramos where plan_id = (select id from planes where codigo = 'GENERAL' and version = 1);
insert into plan_tramos (plan_id, cuotas_desde, cuotas_hasta, tasa_bps)
select p.id, t.desde, t.hasta, t.bps
from planes p, (values (1, 3, 0), (4, 6, 300), (7, 9, 500), (10, 12, 700)) as t(desde, hasta, bps)
where p.codigo = 'GENERAL' and p.version = 1;
set app.seed = 'off';
```

Con el plan real, los tres escenarios dan:

| # | Caso | Resultado con el plan real |
|---|---|---|
| 1 | Lavarropas de $600.000 en 6 cuotas, Ana | 3%: total $708.000, cuota $118.000. **Entra** (límite $160.000) |
| 2 | Notebook de $1.500.000 en 12 cuotas, Carla | 7%: total $2.760.000, cuota $230.000. **No entra** (límite $180.000) |
| 3 | Juego de living de $400.000 en 6 cuotas, Bruno, que ya tiene una heladera de $250.000 en 3 cuotas | Heladera sin interés: cuota $83.333. Living al 3%: total $472.000, cuota $78.667. Meses 1 a 3: $162.000 contra $140.000, **no entra**; meses 4 a 6 sí |

**Los tres escenarios precargados**

| # | Caso | Cuenta | Resultado esperado |
|---|---|---|---|
| 1 | Lavarropas de $600.000 en 6 cuotas, afiliada Ana | cuota $130.000 | Entra (límite $160.000): aprobable |
| 2 | Notebook de $1.500.000 en 12 cuotas, afiliada Carla | cuota $230.000 | **No entra** (límite $180.000): rechazo sugerido y contraoferta |
| 3 | Juego de living de $400.000 en 6 cuotas, afiliado Bruno, que ya tiene una heladera de $250.000 en 3 cuotas | cuotas de $90.833 y $86.667 | **No entra los meses 1 a 3** (suman $177.500 contra $140.000), sí del 4 al 6: el control mes a mes |

## 3. Pruebas de aceptación (UAT)

Cada caso lo ejecuta la persona de la columna «Quién», en el entorno de ensayo, y se registra «pasó» o «falló» con una captura.

### 3.1 Recibos y capacidad

| ID | Quién | Pasos | Resultado esperado |
|---|---|---|---|
| U-01 | Elena | Subir un recibo desde el celular | Estado «En revisión» |
| U-02 | Secretaría | Verificar el recibo con neto $500.000 | Elena ve un límite de $100.000 y un aviso |
| U-03 | Secretaría | Rechazar un recibo con el motivo «borroso» | Elena recibe el aviso con el motivo |
| U-04 | Un vendedor | Intentar abrir un recibo | No puede; ni siquiera existe el acceso |

### 3.2 Cotización y solicitud

| ID | Quién | Pasos | Resultado esperado |
|---|---|---|---|
| U-05 | Vendedor de Hogar | Escanear a Ana y cotizar un lavarropas de $600.000 | Ana recibe un aviso; el vendedor no ve datos financieros |
| U-06 | Ana | Elegir 6 cuotas | Ve cuota, total, meses y «Entra en tu límite» |
| U-07 | Ana | Cambiar a 12 cuotas | La cuota y el total cambian; el costo financiero se muestra si está activo |
| U-08 | Carla | Pedir 12 cuotas de $1.500.000 | Ve «Supera tu límite» y las alternativas |
| U-09 | Elena (sin recibo) | Intentar solicitar | «Falta verificar tu recibo» y acceso a subirlo |
| U-10 | Vendedor | Intentar cambiar el precio de una cotización enviada | No puede; debe crear otra |

### 3.3 Aprobación

| ID | Quién | Pasos | Resultado esperado |
|---|---|---|---|
| U-11 | Secretaría | Abrir el caso de Ana | Todos los controles en verde; botón «Aprobar» |
| U-12 | Secretaría | Aprobar | Estado «aprobada»; aviso a Ana |
| U-13 | Secretaría | Abrir el caso de Carla | Control de capacidad en rojo; «Rechazo sugerido» |
| U-14 | Secretaría | Hacer una contraoferta con anticipo | Vista previa de la nueva cuota; Carla recibe el aviso |
| U-15 | Carla | Aceptar la contraoferta | Pasa a «aprobada» |
| U-16 | Secretaría | Abrir el caso de Bruno (escenario 3) | Detalle mes a mes con el rojo en los meses 1 a 3 |
| U-17 | Secretaría | Rechazar con motivo | Bruno recibe el aviso con el motivo |
| U-18 | Secretaría | Aprobar sin motivo un caso «requiere revisión» | La pantalla exige el motivo |

### 3.4 Firma

> **Cambio:** la firma principal es **en papel, en la mutual** (U-23). Los casos U-19 a U-22 (código por WhatsApp) se ejecutan solo si se activa esa alternativa.

| ID | Quién | Pasos | Resultado esperado |
|---|---|---|---|
| U-19 | Ana | Firmar con el código recibido | «Autorizada» |
| U-20 | Ana | Escribir un código incorrecto | Mensaje con intentos restantes |
| U-21 | Ana | Pedir un código nuevo | El anterior deja de servir |
| U-22 | Ana | Esperar más de 10 minutos | «Código vencido», con botón de reenvío |
| U-23 | Secretaría | Registrar una firma en papel | «Autorizada» y el escaneo guardado |

### 3.5 Retiro y entrega

| ID | Quién | Pasos | Resultado esperado |
|---|---|---|---|
| U-24 | Vendedor | Abrir el retiro de Ana | Ve foto, nombre y estado; el botón de confirmar está deshabilitado |
| U-25 | Vendedor | Escribir un DNI equivocado | «El DNI no coincide. Quedan 4 intentos» |
| U-26 | Vendedor | Escribir el DNI correcto y confirmar | «Entregada»; la secretaría recibe un aviso |
| U-27 | Vendedor | Equivocarse cinco veces | Bloqueo de 15 minutos |
| U-28 | Luis (familiar) | Retirar con su DNI | Permitido solo con el DNI del familiar |
| U-29 | Vendedor de otro comercio | Intentar entregar la operación de Ana | No puede |
| U-30 | Vendedor | Dejar pasar más de 60 minutos y confirmar | Pide validar la identidad de nuevo |

### 3.6 Órdenes de compra por monto

| ID | Quién | Pasos | Resultado esperado |
|---|---|---|---|
| U-31 | Secretaría | Crear una orden de $100.000 para Ana en un comercio que no recibe órdenes | Rechazada: el comercio no está habilitado |
| U-32 | Secretaría | Habilitar el comercio y crear la orden | Orden creada; seguir aprobación y firma |
| U-33 | Vendedor | Cerrar la orden con $80.000 y el ticket | Cuotas recalculadas (total $104.000); se informa «recalculada» |
| U-34 | Vendedor | Intentar cerrarla con $105.000 | «El monto supera lo autorizado» |
| U-35 | Vendedor | Cerrarla con la entrega común | Rechazado |
| U-36 | Vendedor | Cerrarla sin ticket | «Sacale una foto al ticket» |

### 3.7 Contado (FUERA DE ALCANCE)

> La mutual no registra compras en efectivo. **No se ejecutan U-37 a U-39.**

| ID | Quién | Pasos | Resultado esperado |
|---|---|---|---|
| U-37 | Vendedor | Registrar $50.000 con ticket | Registrado con el descuento vigente |
| U-38 | Vendedor | Anular a los 10 minutos con motivo | Anulada |
| U-39 | Administrador de plataforma | Abrir el reporte de contado | **No ve los montos** |

### 3.8 Liquidaciones

| ID | Quién | Pasos | Resultado esperado |
|---|---|---|---|
| U-40 | Tesorería | Generar la planilla del mes de una empresa | Incluye solo cuotas de operaciones autorizadas, entregadas o pagadas |
| U-41 | Tesorería | Exportar a Excel y a PDF | Archivos con las columnas del documento 24, sección 10.4 |
| U-42 | Tesorería | Enviar la planilla | Las cuotas pasan a «liquidada» y no se puede regenerar |
| U-43 | Tesorería | Registrar el depósito exacto y conciliar | «Conciliada»; las operaciones sin cuotas pendientes se cierran |
| U-44 | Tesorería | Conciliar con una suma que no coincide | El botón no se habilita |
| U-45 | Tesorería | Depositar menos que lo esperado | «Con diferencias»; lo que falta se arrastra al mes siguiente |
| U-46 | Tesorería | Generar la planilla del mes siguiente | Incluye el arrastre con el motivo |

### 3.9 Compromisos anteriores

| ID | Quién | Pasos | Resultado esperado |
|---|---|---|---|
| U-47 | Secretaría | Importar un archivo con un DNI inexistente, un monto en cero y un mes pasado | Tres errores por fila; no se aplica nada |
| U-48 | Secretaría | Importar el archivo corregido | Aplicado; resumen por empresa |
| U-49 | Secretaría | Repetir la importación | No duplica |
| U-50 | Secretaría | Solicitar una compra que supera el límite solo por el compromiso importado | Rechazo sugerido por capacidad |
| U-51 | Tesorería | Generar la planilla | Incluye los compromisos importados |

### 3.10 Configuración

| ID | Quién | Pasos | Resultado esperado |
|---|---|---|---|
| U-52 | Tesorería | Proponer un cambio de tasa | Queda pendiente |
| U-53 | Tesorería | Intentar aprobar su propio cambio | Rechazado |
| U-54 | Super admin | Aprobar con fecha futura | Entra en vigencia en esa fecha; las operaciones solicitadas conservan sus condiciones |
| U-55 | Tesorería | Simular el plan en borrador contra el activo | Comparación lado a lado |
| U-56 | Super admin | Activar el módulo de pagos | Advertencia por las operaciones entregadas sin factura |

### 3.11 Avisos

| ID | Quién | Pasos | Resultado esperado |
|---|---|---|---|
| U-57 | Ana | Recibir los avisos de cotización, aprobación y vencimiento | Aparecen en la app |
| U-58 | Ana | Con WhatsApp activo, recibir la plantilla | Sin montos ni datos personales más que el nombre |
| U-59 | Tesorería | Apagar el servicio de WhatsApp | Los avisos siguen dentro de la app |

### 3.12 Cambios de la reunión con Claudio

| ID | Quién | Pasos | Resultado esperado |
|---|---|---|---|
| U-60 | Vendedor | Escanear a un afiliado dado de alta hace menos de 3 meses | «Afiliado en período de espera», con la fecha de habilitación y sin datos personales |
| U-61 | Vendedor | Intentar cotizar a ese afiliado | Rechazado: en período de espera |
| U-62 | Vendedor | Escanear a un afiliado con 3 meses y un día | Aparece activo con foto, nombre y estado |
| U-63 | Vendedor | Cargar la compra, elegir 6 cuotas y enviar | Pasa a «solicitada»; el afiliado no tuvo que usar la aplicación |
| U-64 | Vendedor | Mirar la simulación | Ve cuota y total; **no** ve el límite ni el sueldo |
| U-65 | Secretaría | Aprobar | El afiliado recibe «Pasá por la mutual a firmar tu convenio»; el comercio todavía no recibe aviso |
| U-66 | Secretaría | Imprimir el convenio y registrar la firma en papel | «Autorizada»; **el vendedor y el administrador del comercio reciben «Retiro habilitado»** y nadie más |
| U-67 | Vendedor | Intentar marcar «Entregado» sin factura | No puede |
| U-68 | Vendedor | Cargar la factura por el valor del producto y entregar | Entregada; factura «conforme» y sin ningún pago |
| U-69 | Secretaría | Registrar en la oficina la aceptación de una contraoferta | Pasa a «aprobada» |

## 4. Recorridos de punta a punta (automáticos)

Playwright, Chromium, contra el entorno de ensayo, con los usuarios de prueba.

| # | Recorrido |
|---|---|
| 1 | Aprobación directa completa (escenario 1): cotizar, solicitar, aprobar, firmar, retirar y entregar |
| 2 | No entra, contraoferta aceptada, firma y entrega |
| 3 | No entra, contraoferta rechazada |
| 4 | Mes a mes (escenario 3): rechazo por capacidad |
| 5 | Presupuesto en la oficina y firma en papel |
| 6 | Orden por monto con recálculo |
| 7 | Compra de contado y anulación |
| 8 | Liquidación completa con depósito exacto: se cierran las operaciones |
| 9 | Liquidación con diferencia y arrastre al mes siguiente |
| 10 | Compromisos anteriores: validar con errores, confirmar y repetir |
| 11 | Doble control de configuración |
| 12 | Matriz de permisos: cada rol contra cada ruta y cada función; accesos cruzados bloqueados |

## 5. Ensayo en paralelo con el Excel

**Es la prueba más importante.** Antes de dejar que el sistema genere la planilla que va a las empresas, se demuestra que da lo mismo que el Excel.

### 5.1 Procedimiento (dos ciclos completos)

| Paso | Qué | Quién |
|---|---|---|
| 1 | Cargar en el sistema las operaciones nuevas del mes, igual que en el Excel | Secretaría |
| 2 | Al cierre, generar la planilla del sistema para cada empresa piloto | Tesorería |
| 3 | Armar la planilla en el Excel como siempre | Tesorería |
| 4 | Completar la **planilla de control** (abajo) | Tesorería |
| 5 | Enviar a las empresas **la del Excel** (durante la Ola 1) | Tesorería |
| 6 | Con el depósito, conciliar en el sistema y en el Excel | Tesorería |
| 7 | Revisar todas las diferencias y su causa | Tesorería y Seba |

### 5.2 Planilla de control

| Afiliado | DNI | Importe en el Excel | Importe en el sistema | Diferencia | Causa | ¿Quién tenía razón? |
|---|---|---|---|---|---|---|

Causas frecuentes: una cuota que no estaba cargada en el Excel, un redondeo, una fecha de cierre distinta, un compromiso anterior mal importado, una operación anulada o rechazada.

**Regla de redondeo:** el sistema redondea la cuota estándar y absorbe la diferencia en **la última cuota**. Si el Excel redondea cada cuota, pueden aparecer diferencias de centavos. Se acuerda **antes** del piloto que el criterio del sistema es el de referencia.

### 5.3 Criterio de aprobación

- **Cero diferencias sin explicar** en dos ciclos seguidos.
- Todas las diferencias explicadas tienen una causa corregida (o aceptada por escrito).
- Los totales por empresa coinciden con una tolerancia de **cero** salvo redondeo documentado.

## 6. Validación de los compromisos anteriores

| Control | Cómo | Aprobado cuando |
|---|---|---|
| Cantidad de filas | Contar filas del archivo y operaciones importadas | Coinciden (descontando las ya importadas) |
| Total por empresa | Sumar las cuotas importadas del mes y compararlas con la planilla anterior | Diferencia cero |
| Muestra manual | Tomar 20 afiliados al azar y comparar uno por uno | 20 de 20 correctos |
| Afiliados sin empresa | Revisar los rechazos por `AFILIADO_SIN_EMPRESA` | Resueltos |
| Capacidad | Revisar los afiliados cuyo compromiso supera el 20% | Casos explicados |
| Meses | Revisar la última cuota de cada compromiso | Coincide con el Excel |

## 7. Seguridad

| # | Prueba | Resultado esperado |
|---|---|---|
| 1 | Cada rol contra cada ruta y función | Solo lo permitido por el documento 04 |
| 2 | Un afiliado intenta leer la operación de otro | No la ve |
| 3 | Un vendedor intenta ver DNI, sueldo, límite o cuotas de un afiliado | No puede |
| 4 | El administrador de plataforma intenta ver sueldos, recibos, montos de contado y solicitudes de afiliación | No puede |
| 5 | Un usuario llama directamente a una función interna (`fn_*`) | «Permiso denegado» |
| 6 | Se modifica un parámetro crítico sin segunda aprobación | No entra en vigencia |
| 7 | Una operación se aprueba con un control bloqueante en rojo | `MUTUAL_CONTROL_BLOQUEANTE` |
| 8 | Dos aprobaciones simultáneas del mismo afiliado | La segunda respeta el tope |
| 9 | Códigos de firma: 6 intentos incorrectos | Bloqueado a los 5 |
| 10 | Intentar usar el QR de otra operación o uno vencido | Rechazado |
| 11 | Búsqueda de la clave `service_role`, de códigos y de DNI en el paquete del cliente y en los registros | Nada |
| 12 | Mensajes de WhatsApp | Sin montos ni datos personales |
| 13 | Límite de intentos persistente en el ingreso y en los formularios | Se mantiene al reiniciar el servidor |
| 14 | Cabeceras de seguridad y política de contenido | Activas |
| 15 | Restaurar un respaldo de la base | Funciona y los datos coinciden |

## 8. Rendimiento, accesibilidad y uso real

### 8.1 Mediciones

| Medición | Objetivo |
|---|---|
| JavaScript inicial en afiliado y comercio | Menos de 170 KB |
| JavaScript inicial del panel | Menos de 250 KB |
| Carga en 4G | Menos de 2,5 segundos |
| Generar una planilla de 600 líneas | Menos de 5 segundos |
| Simulación (`rpc_simular`) | Menos de 1 segundo |
| Exportar un Excel de 5.000 filas | Menos de 10 segundos, sin llegar al cliente |
| Accesibilidad automática | Sin violaciones graves |

La carga esperada es baja (unos 620 afiliados, 70 comercios y 60 autorizaciones por mes): no hace falta una prueba de estrés, pero sí probar con **5.000 operaciones sintéticas** para detectar consultas lentas.

### 8.2 Prueba con personas

Con **5 afiliados de más de 50 años** (en celulares propios, sin ayuda) y **3 vendedores**:

| Tarea | Éxito |
|---|---|
| Mostrar la credencial | 5 de 5 |
| Elegir las cuotas y entender cuánto paga por mes | 4 de 5 |
| Firmar con el código | 4 de 5 |
| Entender cuánto paga en total | 4 de 5 |
| Vendedor: escanear y cotizar | 3 de 3 |
| Vendedor: validar el DNI y entregar | 3 de 3 |

Lo que falle en más de una persona se corrige antes de la Ola 1.

## 9. Defectos y criterio de pasaje

| Gravedad | Definición | Ejemplo | Regla |
|---|---|---|---|
| **Crítica** | Afecta dinero o seguridad | Una cuota mal calculada, un dato visible para quien no corresponde | Frena todo hasta corregirse y probarse |
| **Alta** | Una función principal no se puede usar | No se puede firmar, no se puede conciliar | No se pasa de ola |
| **Media** | Se puede evitar con un rodeo | Un filtro que no filtra | Se corrige en la ola siguiente, con fecha |
| **Baja** | Estético o de texto | Una palabra | Se acumula |

**Criterio para pasar a la Ola 1:** cero críticos y cero altos abiertos; los 62 casos UAT aplicables pasados (los 69 de la lista, menos los 7 fuera de alcance o diferidos); 12 recorridos automáticos en verde; ensayo de la sección 5 preparado; las pruebas SQL en verde; seguridad de la sección 7 aprobada.

**Criterio para pasar de la Ola 1 a la 2:** dos ciclos de liquidación sin diferencias sin explicar; cero incidentes críticos o altos; tiempo de aprobación aceptado por la secretaría; los comercios piloto sin quejas graves.

## 10. Conformidad

| Ola | Fecha | Aprobado por (nombre y rol) | Observaciones | Firma |
|---|---|---|---|---|
| 0 → 1 | | Secretaría | | |
| | | Tesorería | | |
| | | Presidencia o comisión directiva | | |
| | | Seba (desarrollo) | | |
| | | Ariel (plataforma) | | |
| 1 → 2 | | (idem) | | |
