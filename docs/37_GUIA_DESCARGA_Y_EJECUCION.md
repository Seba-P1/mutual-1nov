# 37 · Guía: qué descargar y cómo ejecutarlo, en orden

Versión 2 · diciembre de 2026 · **Actualizada con los archivos de la mutual** (SQL 15, documentos 38 y 39). Es la única guía que necesitás para saber **qué archivos usar y en qué orden**. Todo lo demás está en el índice (`00_INDICE.md`).

**Dónde estás hoy:** ya ejecutaste los SQL 01 a 07 en tu Supabase. Todavía no ejecutaste nada de la Etapa 2 ni de la Etapa 3.

---

## 1. En una pantalla

| Paso | Qué hacés | Archivos |
|---|---|---|
| 1 | **Descargá todo de nuevo** (sección 2) y descartá las versiones viejas | 00 a 37 |
| 2 | Copiá los documentos a `docs/` del repositorio y corré `G0` con Antigravity | `31` |
| 3 | **Arreglá el ingreso** con Antigravity (`G1`), después `G4`, `G2`, `G5`, `G3` parte A y `G6` | `31` |
| 4 | Creá un **proyecto de Supabase de PRUEBA** y ejecutá los SQL en orden (sección 4) | 05 a 11, 12, 28, 33, 38 |
| 5 | Corré las pruebas en ese proyecto: **222, 69 y 95 «OK»** | 13, 29, 34 |
| 6 | Ejecutá en **PRODUCCIÓN**: 28, 33, 32 y 38, en ese orden (sección 5) | 28, 33, 32, 38 |
| 7 | Seguí con los prompts de la Etapa 2 y la 3 con Antigravity (sección 7) | 25, 36 |
| 8 | Cuando lleguen los archivos de la mutual, completá lo que falta (sección 8) | — |

## 2. Qué descargar

**Descargá todo de nuevo.** Varios archivos se reemplazaron con el mismo nombre; si usás una versión vieja, vas a tener errores.

### Para ejecutar (SQL)

| Archivo | Qué es | Dónde se ejecuta |
|---|---|---|
| `05` a `11` (`SQL 01` a `SQL 07`) | La Etapa 1 | **Producción y prueba.** En producción **ya los ejecutaste** |
| `12_SQL_08_DEMO.md` | Datos de demostración | **Solo prueba** |
| `13_SQL_09_PRUEBAS.md` | 222 verificaciones | **Solo prueba** (versión nueva) |
| `28_SQL_10_ETAPA_2.md` | La Etapa 2, versión 2 | Producción y prueba (**reemplaza al anterior**) |
| `29_SQL_11_PRUEBAS_ETAPA_2.md` | 69 verificaciones | **Solo prueba** (versión nueva) |
| `32_SQL_12_CONFIGURACION_INICIAL.md` | El plan y los parámetros de la mutual | Producción y prueba (opcional en prueba) |
| `33_SQL_13_ETAPA_3.md` | La Etapa 3, versión 2 (**reemplaza al anterior**) | Producción y prueba |
| `34_SQL_14_PRUEBAS_ETAPA_3.md` | 95 verificaciones (**requiere haber ejecutado el 38**) | **Solo prueba** |
| `38_SQL_15_DATOS_DE_LA_MUTUAL.md` | Datos de la mutual, 33 empresas, 10 alias y los tres documentos como propuesta | Producción y prueba |

### Para trabajar con Antigravity y con la mutual

| Archivo | Para qué |
|---|---|
| `31_CORRECCIONES_ETAPA_1_V2.md` | **Hacer primero.** Arregla el ingreso y el importador |
| `30_REUNION_CLAUDIO_ANALISIS_Y_PLAN.md` | La adenda de la reunión con Claudio. Preguntas y archivos a pedir |
| `23` a `27` | Etapa 2: arranque, especificación, prompts, pruebas y operación |
| `35` y `36` | Etapa 3: especificación y prompts |
| `22`, `19`, `18`, `14`, `04`, `15`, `16`, `17` | Referencia (Etapa 1, arquitectura, permisos, auditoría) |
| `01` a `03` | Referencia de diseño. Valen salvo donde los pise el documento 30 |

### Herramientas

| Archivo | Para qué |
|---|---|
| `37a_extraer_sql.mjs` | Convierte los documentos `.md` en archivos `.sql` listos para pegar (sección 3) |
| `19a_crear_estructura.mjs`, `22a_verificar_datos_comercios.sql`, `18a` a `18d` | De la Etapa 1 |

### Qué descartar

- Las versiones **anteriores** de `13`, `23` a `29`, `04`, `15` y `00` (si las bajaste antes de este mensaje).
- **No ejecutes nunca el `28` viejo**: la versión vigente es la que dice «versión 2».

### Cómo saber si lo que descargaste está al día

Con el manifiesto (`manifiesto.json`) y el script `37b_verificar_descargas.mjs` podés comprobar **qué archivos de tu carpeta están desactualizados, cuáles faltan y cuáles están al día**. En PowerShell, en la carpeta donde bajaste todo:

```powershell
node 37b_verificar_descargas.mjs
```

Muestra una línea por archivo: «al día», «DESACTUALIZADO» o «FALTA». Descargá de nuevo solo los que no estén al día.

## 3. Cómo preparar los archivos SQL

Los documentos son `.md` (texto con el SQL adentro). Hay dos formas de usarlos:

**Forma A (recomendada): extraer los `.sql`.** Con Node instalado (ya lo tenés), en la carpeta donde guardaste los documentos, en PowerShell:

```powershell
node 37a_extraer_sql.mjs
```

Crea una carpeta `sql_listos` con un archivo `.sql` por cada documento. Abrís el que corresponda, copiás todo y lo pegás en el SQL Editor de Supabase.

**Forma B: a mano.** Abrís el `.md`, copiás **solo** lo que está entre ` ```sql ` y el cierre ` ``` `, y lo pegás.

**Cómo se ejecuta en Supabase:** SQL Editor → «New query» → pegar → **Run**. Si el editor se queja del tamaño, ejecutalo por secciones (cada una está separada por una línea de guiones `-- ---`).

**Reglas importantes**
1. **Respetá el orden.** Cada archivo depende de los anteriores.
2. **No ejecutes dos veces el mismo archivo** (salvo el `32`, que es repetible). Si falla a la mitad, **no lo vuelvas a correr**: mandame el mensaje de error.
3. Si el proyecto ya tiene datos, hacé primero un respaldo (Supabase → Database → Backups).

## 4. Proyecto de PRUEBA (hacelo primero)

**Para qué sirve:** comprobar que todo funciona antes de tocar la base real. Usá un proyecto de Supabase **aparte** y nuevo.

### 4.1 Ejecutar, en este orden

| Orden | Archivo | Qué hace |
|---|---|---|
| 1 | `05_SQL_01_BASE` | Estructura básica |
| 2 | `06_SQL_02_CONFIGURACION` | Parámetros, planes, reglas |
| 3 | `07_SQL_03_OPERACIONES` | Operaciones y cuotas |
| 4 | `08_SQL_04_MOTOR` | Cálculo y control |
| 5 | `09_SQL_05_FLUJO_RPC` | Funciones del circuito |
| 6 | `10_SQL_06_SEGURIDAD` | Seguridad |
| 7 | `11_SQL_07_MODULOS` | Módulos, comercios, solicitudes |
| 8 | `12_SQL_08_DEMO` | Datos de demostración |
| 9 | `28_SQL_10_ETAPA_2` | Etapa 2 (versión 2) |
| 10 | `33_SQL_13_ETAPA_3` | Etapa 3 (versión 2) |
| 11 | `38_SQL_15_DATOS_DE_LA_MUTUAL` | Datos de la mutual, empresas y plantillas |

### 4.2 Verificar la estructura

Pegá esto. Debe dar exactamente estos números:

```sql
select
  (select count(*) from pg_tables where schemaname = 'public')                          as tablas,       -- 53
  (select count(*) from pg_tables where schemaname = 'public' and rowsecurity)          as con_rls,      -- 53
  (select count(*) from pg_proc where pronamespace = 'public'::regnamespace
                                  and proname like 'rpc\_%')                            as funciones_rpc,-- 60
  (select count(*) from capacidades)                                                    as capacidades,  -- 44
  (select count(*) from roles)                                                          as roles,        -- 11
  (select count(*) from parametros_def)                                                 as parametros,   -- 44
  (select count(*) from reglas_control)                                                 as reglas,       -- 11
  (select count(*) from operacion_transiciones)                                         as transiciones, -- 22
  (select count(*) from storage.buckets)                                                as buckets;      -- 9
```

Si algún número no coincide, frená y mandame el resultado.

### 4.3 Crear los usuarios de prueba

Las pruebas necesitan 14 usuarios. En el panel de Supabase: **Authentication → Users → Add user → Create new user**, con «Auto Confirm User» activado y la contraseña que quieras (la misma para todos), para cada uno de estos correos:

```text
demo.superadmin@demo.local      demo.secretaria@demo.local     demo.tesoreria@demo.local
demo.plataforma@demo.local      demo.admin.hogar@demo.local    demo.vendedor.hogar@demo.local
demo.vendedor.tecno@demo.local  demo.afiliado1@demo.local      demo.afiliado2@demo.local
demo.afiliado3@demo.local       demo.comision@demo.local       demo.gestor@demo.local
demo.empresa1@demo.local        demo.empresa2@demo.local
```

### 4.4 Correr las pruebas (una por una, cada una en su propia consulta)

En cada archivo de pruebas, **borrá el «bloque 0»** (el que empieza con `insert into auth.users`), porque los usuarios ya los creaste a mano.

**Cada archivo de pruebas tiene que correr sobre una base «limpia»:** deja datos de prueba cargados y está pensado para empezar desde cero. Por eso hay dos caminos:

- **Más simple:** usar **un proyecto de prueba por cada archivo** (repetís 4.1, 4.2 y 4.3 en cada uno).
- **Con un solo proyecto:** correr un archivo, borrar el proyecto y crear uno nuevo para el siguiente.

| Archivo | Resultado esperado |
|---|---|
| `13_SQL_09_PRUEBAS` | **222** mensajes «OK» |
| `29_SQL_11_PRUEBAS_ETAPA_2` | **69** mensajes «OK» |
| `34_SQL_14_PRUEBAS_ETAPA_3` | **95** mensajes «OK» (**ejecutar antes el `38`**) |

Las pruebas se corrieron completas en un PostgreSQL local, **no en Supabase**. Es posible que alguna prueba de archivos (la subida a `storage.objects`) se comporte distinto en Supabase: si alguna falla por eso, avisame con el mensaje.

Si alguno termina con la palabra `FALLÓ`, copiá el mensaje completo y mandámelo.

## 5. PRODUCCIÓN

**Ya ejecutaste** los SQL 01 a 07 (`05` a `11`). Lo que sigue, **en este orden**:

| Orden | Archivo | Qué hace | Cuándo |
|---|---|---|---|
| 1 | `28_SQL_10_ETAPA_2` | Etapa 2: gracia, factura obligatoria, órdenes, compromisos, WhatsApp | Después de pasar las pruebas |
| 2 | `33_SQL_13_ETAPA_3` | Etapa 3: cuota social (apagada), roles, empresas, documentos | Junto con el anterior |
| 3 | `32_SQL_12_CONFIGURACION_INICIAL` | Carga el plan de Claudio y los parámetros (**el interés queda configurable**) | Después del anterior |
| 4 | `38_SQL_15_DATOS_DE_LA_MUTUAL` | Datos de la mutual, 33 empresas, 10 alias y los tres textos como propuesta | Al final |

**Qué NO ejecutar en producción:** `12` (demo), `13`, `29` y `34` (pruebas).

### 5.1 Verificar producción

Después del orden 1 y 2, el mismo control de la sección 4.2 debe dar **53, 53, 60, 44, 11, 44, 11, 22, 9**.

Después del orden 3, esto debe dar la tabla de costos de Claudio (8 cuotas = $1.400.000):

```sql
select n as cuotas,
       (fn_calcular_plan((select id from planes where codigo = 'GENERAL' and version = 1), 100000000, n)).total_a_pagar_centavos / 100 as total_en_pesos
from generate_series(1, 12) n
order by n;
```

Resultado esperado: 1 a 3 cuotas → 1.000.000; 4 → 1.120.000; 6 → 1.180.000; 7 → 1.350.000; 8 → **1.400.000**; 9 → 1.450.000; 10 → 1.700.000; 12 → 1.840.000.

Después del orden 4, esto debe dar **33 empresas, 10 alias, 3 plantillas y el CUIT 33-71481153-9**:

```sql
select (select count(*) from empresas) as empresas,
       (select count(*) from empresa_alias) as alias,
       (select count(*) from plantillas where codigo in ('autorizacion_compra','mutuo_asociado','debito_empresa')) as plantillas,
       (select cuit from mutual_datos where id = 1) as cuit_mutual;
```

**Lo que tenés que hacer después del orden 4:** las tres plantillas quedan como **propuesta pendiente**. Hasta que las revise el asesor y las apruebe otra persona desde el panel, no se pueden generar los documentos. Las empresas quedan con el **día de cierre provisorio en 25** y marcadas «a confirmar»: completalo con la mutual.

### 5.2 Qué queda apagado después de ejecutar todo

Nada se enciende solo. Quedan **apagados**: financiación, liquidaciones, órdenes por monto, pagos a comercios, promociones, la cuota social y WhatsApp. Se encienden desde el panel con doble control, cuando corresponda. **No los enciendas hasta cumplir la lista de salida del documento 23.**

## 6. En el repositorio (carpeta `supabase`)

Guardá los SQL así:

| Archivo | Ubicación y nombre |
|---|---|
| SQL 10 (Etapa 2) | `supabase/migrations/008_etapa2.sql` |
| SQL 13 (Etapa 3) | `supabase/migrations/009_etapa3.sql` |
| SQL 12 (configuración inicial) | `supabase/seed/012_config_inicial.sql` |
| Pruebas | `supabase/demo/` (`011_pruebas_etapa2.sql`, `014_pruebas_etapa3.sql`) |

## 7. Con Antigravity, en este orden

| Orden | Qué | Documento |
|---|---|---|
| 1 | `G0`: copiar los documentos nuevos al repositorio | 31 |
| 2 | **`G1`: arreglar el ingreso** (las cuentas activadas hoy no pueden entrar) | 31 |
| 3 | `G4`: permisos y roles | 31 |
| 4 | `G2`: importador con fecha de alta, **antes de importar el padrón real** | 31 |
| 5 | `G5`: textos públicos | 31 |
| 6 | `G3` parte A: estados de la credencial | 31 |
| 7 | `G6`: seguridad (intentos persistentes, captcha, segundo factor) | 31 y 22 (F5) |
| 8 | Aplicar en producción los SQL 28, 33 y 32 (sección 5) | 37 |
| 9 | `G3` parte B: período de espera | 31 |
| 10 | `E2-A` a `E2-K`: la Etapa 2 | 25 |
| 11 | `E3-A` a `E3-H`: la Etapa 3 | 36 |

**Pendientes de la Etapa 1 (documento 22):** F1 a F4 (imágenes, diseño, directorio, landing) y F6 (pantallas faltantes) siguen siendo necesarios. Se pueden hacer en paralelo con el resto.

## 8. Lo que falta recibir de la mutual

| Archivo | Qué desbloquea |
|---|---|
| Padrón de afiliados (con **fecha de alta**) | Importación (después de `G2`) |
| Lista de empresas con cierre y depósito | Planillas y portal de empresas |
| Listado de cuotas pendientes anteriores | Compromisos anteriores (Etapa 2) |
| PDF de los tres convenios | Plantillas de los documentos (`E3-F`) |
| Un Excel real de una empresa | Formato de la planilla (`E3-D`) |
| Respuestas de Claudio (documento 30, sección 7) | Decisiones pendientes |
| Un asesor legal | Costo financiero, convenio, firma, privacidad |

## 9. Si algo falla

| Síntoma | Qué hacer |
|---|---|
| Un SQL da error | **No lo repitas.** Copiá el mensaje completo y mandámelo |
| El control de la sección 4.2 no da los números | Falta ejecutar un archivo o se ejecutó incompleto: mandame el resultado |
| «relation … already exists» | Ese archivo ya se ejecutó. No lo repitas |
| «permission denied» al correr pruebas | Estás en producción o sin usuarios: las pruebas son solo para el proyecto de prueba |
| Una prueba da `FALLÓ` | Copiá el mensaje y mandámelo con el nombre del archivo |

## 10. Qué probé y qué no

**Probado** en PostgreSQL 16 con simulación de las cuentas de acceso y del almacenamiento de archivos: los 386 controles (222 + 69 + 95) pasan con todos los módulos aplicados.

**No probado todavía:**
- La ejecución en un proyecto **real** de Supabase (por eso conviene hacerla primero en el de prueba).
- Las pantallas y funciones del servidor de las Etapas 2 y 3: **no existen todavía**; se construyen con los prompts.
- El ensayo en paralelo con el Excel de la mutual y el contenido de los tres documentos.
