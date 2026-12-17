# Manifiesto de descargas

Versión del 14/12/2026 · Lista de **todos los archivos vigentes** (46), con una marca que indica qué cambió en la última ronda.

| Marca | Significa |
|---|---|
| 🆕 | **Nuevo** (3): descargalo |
| 🔄 | **Cambió** en esta ronda (12): descargalo de nuevo si tu copia es anterior |
| ✔ | Sin cambios en esta ronda (31) |

**La forma segura de saber qué te falta:** descargá `manifiesto.json` y `37b_verificar_descargas.mjs` junto con los demás y, en la carpeta donde guardás todo, corré:

```powershell
node 37b_verificar_descargas.mjs
```

Te dice archivo por archivo si está **al día**, **DESACTUALIZADO** o **FALTA**. Eso es más confiable que las marcas de abajo, porque compara el contenido real de lo que tenés.

## Todos los archivos

| Marca | Archivo | Qué es | Etapa |
|---|---|---|---|
| 🔄 | `00_INDICE.md` | Índice general | Todas |
| ✔ | `01_PLAN_FUNCIONAL_V1.md` | Plan funcional (referencia) | 1 |
| ✔ | `02_MOTOR_DE_CONFIGURACION.md` | Motor de configuración (referencia) | 1 |
| ✔ | `03_UX_Y_PANTALLAS.md` | UX y pantallas (referencia) | 1 |
| 🔄 | `04_PERMISOS_Y_MODELO_DE_DATOS.md` | Permisos y modelo de datos (v3.1) | 2 y 3 |
| ✔ | `05_SQL_01_BASE.md` | SQL 01 | 1 |
| ✔ | `06_SQL_02_CONFIGURACION.md` | SQL 02 | 1 |
| ✔ | `07_SQL_03_OPERACIONES.md` | SQL 03 | 1 |
| ✔ | `08_SQL_04_MOTOR.md` | SQL 04 | 1 |
| ✔ | `09_SQL_05_FLUJO_RPC.md` | SQL 05 | 1 |
| ✔ | `10_SQL_06_SEGURIDAD.md` | SQL 06 | 1 |
| ✔ | `11_SQL_07_MODULOS.md` | SQL 07 | 1 |
| ✔ | `12_SQL_08_DEMO.md` | SQL demo (solo pruebas) | Pruebas |
| ✔ | `13_SQL_09_PRUEBAS.md` | 222 pruebas (solo pruebas) | Pruebas |
| ✔ | `14_PROMPTS_ANTIGRAVITY.md` | Prompts de la Etapa 1 (referencia) | 1 |
| 🔄 | `15_AUDITORIA_CRUZADA.md` | Auditoría cruzada | Todas |
| ✔ | `16_ANALISIS_Y_PLAN_COMERCIAL.md` | Análisis y plan comercial | Todas |
| ✔ | `17_GUIA_PROMPTS_STITCH.md` | Guía de pantallas (Stitch) | 1 |
| ✔ | `18_ARRANQUE_ETAPA_1.md` | Arranque Etapa 1 | 1 |
| ✔ | `18a_comercios_hogar_referencia.json` | Datos de referencia | 1 |
| ✔ | `18b_generar_sql_comercios.py` | Herramienta | 1 |
| ✔ | `18c_comercios_hogar_seed.sql` | Datos de Hogar | 1 |
| ✔ | `18d_imagenes_hogar_manifest.json` | Datos | 1 |
| ✔ | `19_ARQUITECTURA_DEL_PROYECTO.md` | Arquitectura | Todas |
| ✔ | `19a_crear_estructura.mjs` | Herramienta | 1 |
| ✔ | `22_CORRECCIONES_Y_CONTINUACION_ETAPA_1.md` | Correcciones Etapa 1 (F1 a F7) | 1 |
| ✔ | `22a_verificar_datos_comercios.sql` | Consulta de verificación | 1 |
| 🔄 | `23_ETAPA_2_ARRANQUE.md` | Etapa 2: arranque | 2 |
| ✔ | `24_ETAPA_2_ESPECIFICACION_FUNCIONAL.md` | Etapa 2: especificación | 2 |
| ✔ | `25_ETAPA_2_PROMPTS_ANTIGRAVITY.md` | Etapa 2: prompts | 2 |
| ✔ | `26_ETAPA_2_PRUEBAS_Y_ACEPTACION.md` | Etapa 2: pruebas y aceptación | 2 |
| 🔄 | `27_ETAPA_2_OPERACION_Y_LEGAL.md` | Etapa 2: operación y aspectos legales | 2 |
| ✔ | `28_SQL_10_ETAPA_2.md` | SQL de producción: Etapa 2 | 2 |
| ✔ | `29_SQL_11_PRUEBAS_ETAPA_2.md` | 69 pruebas (solo pruebas) | Pruebas |
| 🔄 | `30_REUNION_CLAUDIO_ANALISIS_Y_PLAN.md` | Adenda de la reunión con Claudio | 2 y 3 |
| 🔄 | `31_CORRECCIONES_ETAPA_1_V2.md` | Correcciones urgentes (G0 a G6) | 1 |
| ✔ | `32_SQL_12_CONFIGURACION_INICIAL.md` | SQL de producción: plan y parámetros | 2 |
| 🔄 | `33_SQL_13_ETAPA_3.md` | SQL de producción: Etapa 3 | 3 |
| 🔄 | `34_SQL_14_PRUEBAS_ETAPA_3.md` | 95 pruebas (solo pruebas) | Pruebas |
| 🔄 | `35_ETAPA_3_ESPECIFICACION_Y_ARRANQUE.md` | Etapa 3: especificación | 3 |
| 🔄 | `36_ETAPA_3_PROMPTS_ANTIGRAVITY.md` | Etapa 3: prompts | 3 |
| 🔄 | `37_GUIA_DESCARGA_Y_EJECUCION.md` | GUÍA: qué ejecutar y en qué orden | Todas |
| ✔ | `37a_extraer_sql.mjs` | Herramienta: convierte los .md en .sql | Todas |
| 🆕 | `37b_verificar_descargas.mjs` | Herramienta: verifica tus descargas | Todas |
| 🆕 | `38_SQL_15_DATOS_DE_LA_MUTUAL.md` | SQL de producción: datos de la mutual, empresas y plantillas | 3 |
| 🆕 | `39_ARCHIVOS_DE_LA_MUTUAL_ANALISIS.md` | Análisis de los archivos de la mutual | 2 y 3 |

## Los imprescindibles para las Etapas 2 y 3

Si solo querés lo necesario para construir y poner en marcha las Etapas 2 y 3, además de la guía y las herramientas:

| Para | Archivos |
|---|---|
| **Leer primero** | `37`, `31`, `30`, `39` |
| **Etapa 2** | `23`, `24`, `25`, `26`, `27` |
| **Etapa 3** | `35`, `36` |
| **SQL de producción, en orden** | `28`, `33`, `32`, `38` (después de los SQL 01 a 07, que ya ejecutaste) |
| **SQL de prueba** | `12`, `13`, `29`, `34` |
| **Modelo de datos y permisos** | `04` |
| **Herramientas** | `37a` (extraer SQL) y `37b` (verificar descargas) |
