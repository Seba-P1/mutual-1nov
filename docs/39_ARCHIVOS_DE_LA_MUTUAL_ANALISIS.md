# 39 · Los archivos de la mutual: análisis, contradicciones y qué se hizo con cada uno

Versión 1 · diciembre de 2026 · Resume lo que contienen los cinco archivos que entregó la mutual, lo que se incorporó al sistema y lo que **hay que resolver con ellos**. Manda sobre los documentos 30 y 35 donde difiera.

**Sobre el interés:** la mutual dijo que todavía no está confirmado. **No se modificó nada**: queda cargado el plan de Claudio (SQL 12) y es **totalmente configurable** desde el panel (sección 6). Se vuelve a ver al final, como pediste.

---

## 1. Qué se recibió y qué se hizo

| Archivo | Qué es | Qué se hizo |
|---|---|---|
| `AUTORIZACION_DE_COMPRA.docx` | La orden que lleva el afiliado al comercio | Plantilla `autorizacion_compra` (SQL 15) |
| `MUTUO_con_el_asociado.docx` | El contrato de mutuo, con la autorización de descuento y las tasas | Plantilla `mutuo_asociado` (SQL 15) |
| `...PLANILLA_DE_DEBITO_DE_EMPRESA.docx` | La autorización del afiliado a su empleador, con el depósito a la mutual | Plantilla `debito_empresa` (SQL 15) |
| `Datos_de_las_empresas.xlsx` | 28 empresas con su CUIT | Cargadas (SQL 15) |
| `PLANILLA_ACTUAL_-_ASOC_MUTUAL.xlsx` | El padrón: 799 afiliados con su empresa, su CUIL y su fecha de ingreso | Analizado. **Se importa con el importador de la aplicación**, no con un archivo SQL con datos personales |

**Una decisión de método:** no generé un SQL con los 799 afiliados. Los datos personales no tienen que viajar dentro de archivos de SQL: se importan desde el panel, con vista previa y errores por fila (documento 31, G2, y documento 36, E3-C).

## 2. Los tres documentos

### 2.1 Cómo quedaron

| Documento | Código | Lo que reproduce el sistema (probado con el caso del archivo) |
|---|---|---|
| Autorización de compra | `autorizacion_compra` | Afiliado, DNI con puntos, N.º de afiliado de 4 dígitos, empresa, producto, monto y local con su dirección |
| Mutuo con el asociado | `mutuo_asociado` | Importes **en letras y en números** («Pesos trescientos ochenta y seis mil ($386.000)»), cuotas en letras («TRES (3)»), las tasas del plan, los datos de la mutual, de la empresa y del comercio con todas sus sucursales |
| Autorización de débito a la empresa | `debito_empresa` | El total, las cuotas, el día de depósito de la empresa y la cuenta bancaria de la mutual |

**Prueba:** con el caso de los archivos (Jordan Milagros, $386.000 en 3 cuotas, Bahía Ambiental) el sistema da **$420.740 en 3 cuotas de $140.246,67**, igual que el documento, y escribe los importes en letras con el mismo formato. El plan de pruebas usa los tramos del contrato (3%, 5% y 7%).

### 2.2 Los textos se transcribieron sin cambios

Quedan cargados como **propuesta pendiente de aprobación**. Los tiene que revisar el asesor y aprobarlos otra persona desde el panel. **Erratas detectadas** (para que el asesor decida):

| Documento | Texto original | Probable |
|---|---|---|
| Mutuo | «contienen en celebrar» | «convienen en celebrar» |
| Mutuo | «de la misma la ciudad» | «de la misma ciudad» |
| Mutuo, cláusula séptima | «OTRAS GANANTIAS» | «OTRAS GARANTÍAS» |
| Mutuo, última cláusula | «OCTAVO» | «OCTAVA» |
| Mutuo | «a los 1 del mes» | Concordancia de la fecha |
| Débito | «mi empleado» | «mi empleador» |
| Débito | «en la Calle Avda. Parchappe» | «en la Avda.» |
| Débito | «de la remuneración bruta mensuales» | Concordancia, y ver 3.3 |

## 3. Contradicciones que hay que resolver con la mutual y el asesor

### 3.1 El interés: los documentos dicen otra cosa que Claudio

| Fuente | Tasas |
|---|---|
| **El contrato de mutuo** (y su ejemplo) | 3% mensual hasta 3 cuotas, 5% hasta 6 y 7% hasta 12 |
| **Claudio** (de palabra) | 1 a 3 cuotas **sin interés**; 4 a 6, 3%; 7 a 9, 5%; 10 a 12, 7% |
| El ejemplo del contrato | $386.000 en 3 cuotas → $420.740: es **3% por mes por 3 meses** (9%), **no** sin interés |

La mutual dijo que lo está definiendo. Mientras tanto **el contrato y la configuración tienen que coincidir**: el texto del mutuo toma las tasas del plan configurado, así que si cambia el plan cambia el documento.

### 3.2 «Sobre los saldos de capital» no es lo que se calcula

La cláusula segunda dice que el cargo se calcula **sobre los saldos de capital adeudado**. La cuenta que hace la mutual (y el ejemplo del propio contrato) es **interés simple sobre el capital total**:

| Método | Total por $386.000 en 3 cuotas al 3% |
|---|---|
| **Lo que cobra la mutual** (3% × 3 meses sobre todo el capital) | **$420.740** |
| Lo que dice la cláusula (3% sobre el saldo que va quedando) | $409.160 a $409.390 |

Es una diferencia de unos **$11.400** (3%). Además, la cláusula dice «84% nominal anual», que corresponde solo al tramo del 7% (7% × 12); el tramo del 3% es 36% nominal anual. **Es un punto para el asesor legal**: el texto del contrato y el cálculo real tienen que decir lo mismo.

### 3.3 Otros desencuentros

| Tema | Un documento dice | Otro dice |
|---|---|---|
| Base del tope | Mutuo: «veinte por ciento del **haber neto**» | Débito: descuento «de la **remuneración bruta**» |
| Primera cuota | Mutuo: «a los **30 días** de la entrega del bien» | El sistema asigna la cuota a la **planilla del mes** según el cierre de la empresa (puede ser antes o después de los 30 días) |
| Cuota social | La planilla actual: **$3.000 + $2.000 = $5.000** | Claudio: **$6.000** (3.000 + 3.000) |
| Quién aprueba | Mutuo: «solicitud **aprobada por la Comisión Directiva**» | El sistema: aprueba la secretaría |
| Sitio web | Documentos: `www.unidadprimerodenoviembre.com` | El sitio que estamos usando: `ascmutualunidad1nov.com.ar` |

### 3.4 Cláusulas del contrato que el sistema todavía no hace

| Cláusula | Qué pide | Estado |
|---|---|---|
| Quinta | **Cancelación anticipada** con descuento «por los servicios no prestados» | **No existe.** Se necesita una función con el cálculo del descuento |
| Sexta | **Desvinculación laboral**: cancelar con la indemnización; si no alcanza, el resto como cancelación | No existe (procedimiento manual) |
| Sexta | **Mora**: interés punitorio igual a la tasa activa del Banco Nación | No existe |
| Séptima | Refuerzo de garantías | Fuera del sistema |

Está en la lista de limitaciones del documento 27. Si la mutual las quiere dentro del sistema, es una etapa nueva.

## 4. El padrón (799 filas)

### 4.1 Estructura

| Columna del archivo | Va a | Observación |
|---|---|---|
| N° de Afiliado | `nro_afiliado` | Único del 1 al 799 |
| Fecha de ingreso | `fecha_alta` | **Obligatoria**: fija el período de espera |
| CUIT | `cuil` | Es el CUIL de la persona (así se llama la columna) |
| Apellido y Nombre | `apellido` y `nombre` | En un solo texto, apellido primero. **Revisar:** los apellidos compuestos se separan mal |
| DNI | `dni` | |
| Empresa | `empresa_id` | Se reconoce por nombre y por alias (sección 5) |
| Condición | `estado` | ACTIVO → activo; DESVINCULADO → baja |
| Fecha desvinculación | `fecha_baja` | Columna nueva |
| Cuota (INAES), Prestaciones, TOTAL | No se importan | Es la cuota social, que es un parámetro (3.3) |

El importador debe mostrar «Nombre» y «Apellido» para corregir a mano, y marcar los casos dudosos.

### 4.2 Calidad de los datos (solo cantidades)

| Hallazgo | Cantidad | Qué hacer |
|---|---|---|
| Afiliados **activos** | 606 | Coincide con «unos 620» |
| Desvinculados | 192 | Se importan como «baja» para conservar la numeración |
| Activos **sin fecha de ingreso válida** | **10** | **Hay que completarla**: sin ella no se puede calcular el período de espera |
| Activos con ingreso en los últimos 3 meses (quedarían **en período de espera**) | **54** | Es lo esperado: 21 ingresaron en octubre, 30 en noviembre y 3 en diciembre |
| DNI repetido | 1 | Revisar |
| Sin condición | 1 | Completar |
| Activos sin cuota informada | 5 | Revisar |
| Desvinculados con cuota | 12 | Revisar |
| Sin CUIL | 2 | Completar |

### 4.3 Qué hace falta de la mutual
La fecha de ingreso de los 10 afiliados que no la tienen y la aclaración de los demás casos.

## 5. Las empresas

| Dato | Cantidad |
|---|---|
| Empresas del archivo de la mutual | 28 (27 con CUIT; falta el de **Expreso el Vasquito**) |
| Nombres en el padrón que **coinciden** con el archivo | 28 |
| Nombres que son **la misma empresa escrita distinto** | 10 (cargados como alias) |
| Empresas **con afiliados activos que no figuran** en el archivo | **5** |
| Empresas que solo tienen afiliados desvinculados | 8 (no hace falta cargarlas) |

**Las cinco empresas que faltan** (con sus afiliados activos): Limpiasl SRL (11), Ocasa (11), Gestión Laboral (3), Bai Export (1) y Don Mario S.A. (1). Quedaron cargadas **sin CUIT ni domicilio** y marcadas «datos a completar». **Hay que pedir los datos.**

**El día de cierre de cada empresa** no vino en el archivo. Quedó **provisorio en 25** y todas las empresas aparecen marcadas «cierre a confirmar». El día de depósito (hasta el 10) sale del documento de débito.

**Datos que usan los documentos y que faltan:** domicilio de casi todas las empresas (solo se conoce el de Bahía Ambiental) y la matrícula del INAES de la mutual.

## 6. El interés es configurable (y cómo cambiarlo)

Nada del interés está escrito en el código. Todo sale del **plan**, que se edita desde el panel con **doble control** (lo propone una persona y lo aprueba otra):

| Qué | Dónde |
|---|---|
| Los tramos (desde y hasta cuántas cuotas, y la tasa de cada uno) | Plan GENERAL en el panel de planes |
| El método (interés simple sobre el precio de lista, o cuota fija) | Plan GENERAL |
| Mínimo y máximo de cuotas, anticipo, cargos | Plan GENERAL |
| El texto del contrato | Se actualiza solo: toma las tasas del plan |
| Probar antes de decidir | **Simulador** (compara dos planes lado a lado) |

Como cada plan aprobado no se modifica, un cambio es **una versión nueva** con fecha de entrada en vigencia; las operaciones ya solicitadas conservan sus condiciones.

**Para dejar los tramos del contrato** (3% hasta 3 cuotas, 5% hasta 6, 7% hasta 12) en el entorno de pruebas, antes de que el panel esté listo:

```sql
set app.seed = 'on';
delete from plan_tramos where plan_id = (select id from planes where codigo = 'GENERAL' and version = 1);
insert into plan_tramos (plan_id, cuotas_desde, cuotas_hasta, tasa_bps)
select p.id, t.desde, t.hasta, t.bps
from planes p, (values (1, 3, 300), (4, 6, 500), (7, 12, 700)) as t(desde, hasta, bps)
where p.codigo = 'GENERAL' and p.version = 1;
set app.seed = 'off';
```

**En producción no se edita así**: se carga una versión nueva desde el panel, con aprobación.

## 7. La cuota social

| Dato | Archivo | Claudio | Sistema |
|---|---|---|---|
| «Cuota (INAES)» | $3.000 | $3.000 «para la mutual» | Parte «cuota», sobre la que se calcula el aporte al INAES |
| «Prestaciones» | $2.000 | $3.000 | Resto de la cuota |
| **Total** | **$5.000** | **$6.000** | Parámetro `cuota_social.valor_centavos` (hoy 6000) |
| Aporte al INAES | — | 1% de $3.000 = $30 | `cuota_social.inaes_bps` = 100 |

**Pregunta pendiente:** ¿la cuota actual es de $5.000 o de $6.000? Se carga el valor correcto al activarla. La planilla de la empresa muestra las dos partes («cuota» y «prestaciones») igual que la planilla actual.

**Ojo con la palabra «prestaciones»:** en su planilla es una parte de la cuota social ($2.000), mientras que Claudio la usa para las compras financiadas. En el sistema las compras financiadas se llaman **«órdenes de compra»** para evitar el choque.

## 8. Preguntas nuevas para la mutual

| # | Pregunta | Por defecto |
|---|---|---|
| Q-24 | ¿Cuál es el interés definitivo (sección 3.1)? | El de Claudio, configurable |
| Q-25 | ¿El contrato se corrige para decir «interés sobre el capital» (sección 3.2)? ¿Lo valida el asesor? | Pendiente del asesor |
| Q-26 | ¿El tope del 20% es sobre el haber neto o sobre la remuneración bruta? | Neto |
| Q-27 | ¿La primera cuota vence a los 30 días de la entrega o en la planilla del mes del cierre? | Planilla del mes |
| Q-28 | ¿La cuota social actual es de $5.000 o de $6.000? | $6.000 |
| Q-29 | ¿Quién aprueba formalmente: la comisión o la secretaría? | Secretaría en nombre de la comisión |
| Q-30 | ¿Cuál es el sitio web vigente? | El de los documentos |
| Q-31 | ¿Quieren la cancelación anticipada, la desvinculación y la mora dentro del sistema? | No por ahora |
| Q-32 | La fecha de ingreso de los 10 activos sin fecha; el día de cierre de cada empresa; el CUIT y el domicilio de las empresas que faltan; la matrícula del INAES | Pendientes |
| Q-33 | El «Reglamento del Servicio de Órdenes de Compra» al que remite el contrato | Pedirlo |
