# 00 · Índice — Plataforma digital de la Mutual Unidad 1º de Noviembre

Versión 3.0 · diciembre de 2026

Paquete completo de planificación: plan funcional, configuración, pantallas, modelo de datos, SQL de Supabase probado, prompts para Antigravity, análisis comercial y guía para Stitch. Todos los archivos están numerados en el orden en que se leen o se usan.

## Archivos (en orden)

| N.º | Archivo | Para qué sirve |
|---|---|---|
| 00 | `00_INDICE.md` | Este índice y el orden de uso |
| 01 | `01_PLAN_FUNCIONAL_V1.md` | Qué hace la plataforma, para quién, reglas de negocio, flujos, alcance y riesgos |
| 02 | `02_MOTOR_DE_CONFIGURACION.md` | Qué se configura desde el panel, con doble control, y los escenarios de demostración |
| 03 | `03_UX_Y_PANTALLAS.md` | Principios de experiencia, sistema visual, pantallas, textos de error y pruebas de usabilidad |
| 04 | `04_PERMISOS_Y_MODELO_DE_DATOS.md` | Matriz de roles y capacidades, 53 tablas, estados, 60 funciones RPC, interruptores de módulo, storage |
| 05 | `05_SQL_01_BASE.md` | SQL de producción: tipos, personas, comercios, roles y auditoría |
| 06 | `06_SQL_02_CONFIGURACION.md` | SQL de producción: parámetros, planes, reglas, plantillas y control de cambios |
| 07 | `07_SQL_03_OPERACIONES.md` | SQL de producción: operaciones, cuotas, liquidaciones, facturas y pagos |
| 08 | `08_SQL_04_MOTOR.md` | SQL de producción: cálculo de planes, capacidad mensual, pre-evaluación y contraoferta |
| 09 | `09_SQL_05_FLUJO_RPC.md` | SQL de producción: las funciones que usa la aplicación |
| 10 | `10_SQL_06_SEGURIDAD.md` | SQL de producción: RLS, permisos, storage y directorio público |
| 11 | `11_SQL_07_MODULOS.md` | SQL de producción: interruptores de módulo, contado, uso de credencial, presupuesto por la secretaría, perfil público ampliado y solicitudes de registro |
| 12 | `12_SQL_08_DEMO.md` | SQL solo para demostración: datos ficticios y botones de etapa |
| 13 | `13_SQL_09_PRUEBAS.md` | SQL solo para pruebas: 222 verificaciones automáticas (también pasan con el módulo de la Etapa 2 aplicado) |
| 14 | `14_PROMPTS_ANTIGRAVITY.md` | Regla global, agente auditor y 15 prompts por módulo |
| 15 | `15_AUDITORIA_CRUZADA.md` | Defectos encontrados y corregidos, riesgos abiertos y recomendaciones |
| 16 | `16_ANALISIS_Y_PLAN_COMERCIAL.md` | Análisis del audio de la mutual, plan en dos etapas, interruptores, riesgos comerciales y preguntas para la próxima charla |
| 17 | `17_GUIA_PROMPTS_STITCH.md` | Prompts para armar las pantallas de demostración y guion de presentación |
| 18 | `18_ARRANQUE_ETAPA_1.md` | **Para empezar ya:** alcance de la Etapa 1, registro con aprobación, extracción de comercios, prompts E1-A a E1-E y lista de salida |
| 19 | `19_ARQUITECTURA_DEL_PROYECTO.md` | **Cómo se construye:** carpetas, capas, mapa de rutas, contratos de archivos, funciones de borde, variables de entorno y qué prompt completa qué carpeta |
| 19a | `19a_crear_estructura.mjs` | Script (Node, sin dependencias) que crea toda la estructura del proyecto con sus README y las reglas para Antigravity (probado) |
| 22 | `22_CORRECCIONES_Y_CONTINUACION_ETAPA_1.md` | **Revisión de lo construido** contra lo prometido, medidas de diseño, prompts F1 a F7 para terminar la Etapa 1 y pruebas de aceptación en celular. Nota: tu carpeta `docs/` ya tiene 20 y 21 creados por Antigravity |
| 22a | `22a_verificar_datos_comercios.sql` | SQL de solo lectura para verificar la cantidad de comercios, duplicados e imágenes faltantes en Storage |
| 23 | `23_ETAPA_2_ARRANQUE.md` | **Para empezar la Etapa 2:** alcance, decisiones de la mutual con sus valores por defecto, datos iniciales, activación por olas, riesgos, contingencia y lista de salida |
| 24 | `24_ETAPA_2_ESPECIFICACION_FUNCIONAL.md` | Especificación funcional completa, módulo por módulo: pantallas, reglas, funciones, avisos, errores, planillas y permisos |
| 25 | `25_ETAPA_2_PROMPTS_ANTIGRAVITY.md` | Prompts E2-A a E2-K para construir la Etapa 2, con evidencia obligatoria |
| 26 | `26_ETAPA_2_PRUEBAS_Y_ACEPTACION.md` | 69 casos de aceptación (62 aplicables), 12 recorridos automáticos, ensayo en paralelo con el Excel, seguridad y criterios de pasaje de cada ola |
| 27 | `27_ETAPA_2_OPERACION_Y_LEGAL.md` | Calendario y procedimientos de operación, soporte, capacitación, aspectos legales a validar, contrato por etapa y limitaciones conocidas |
| 28 | `28_SQL_10_ETAPA_2.md` | **SQL de producción de la Etapa 2, versión 2** (migración 008): órdenes por monto, compromisos anteriores, cola de WhatsApp, avisos, simulador, **período de gracia, factura obligatoria, solicitud desde el comercio y aviso de retiro** |
| 29 | `29_SQL_11_PRUEBAS_ETAPA_2.md` | SQL solo para pruebas de la Etapa 2: 69 verificaciones automáticas |
| 31 | `31_CORRECCIONES_ETAPA_1_V2.md` | **Hacer primero:** correcciones de la Etapa 1 que encontró el inventario (error grave de ingreso, importador, permisos, textos), con prompts G0 a G6 |
| 32 | `32_SQL_12_CONFIGURACION_INICIAL.md` | SQL de producción: carga el plan de la mutual con los tramos de Claudio y los parámetros acordados (no enciende módulos) |
| 33 | `33_SQL_13_ETAPA_3.md` | **SQL de producción de la Etapa 3** (migración 009): padrón ampliado, roles nuevos, portal de empresas, cuota social (apagada), documentos y reportes de facturación |
| 34 | `34_SQL_14_PRUEBAS_ETAPA_3.md` | SQL solo para pruebas de la Etapa 3: 95 verificaciones automáticas (requiere el 38) |
| 35 | `35_ETAPA_3_ESPECIFICACION_Y_ARRANQUE.md` | Etapa 3: alcance, cuota social, portal de empresas, roles, documentos, control de facturas, activación y lista de salida |
| 36 | `36_ETAPA_3_PROMPTS_ANTIGRAVITY.md` | Prompts E3-A a E3-H para construir la Etapa 3 |
| **37** | **`37_GUIA_DESCARGA_Y_EJECUCION.md`** | **Empezá por acá:** qué descargar, qué descartar y en qué orden ejecutar cada archivo (prueba y producción) |
| 37a | `37a_extraer_sql.mjs` | Script (Node) que convierte los documentos SQL en archivos `.sql` listos para pegar |
| 37b | `37b_verificar_descargas.mjs` | Script (Node) que compara tu carpeta de descargas con el manifiesto y dice qué está al día, qué está desactualizado y qué falta |
| 38 | `38_SQL_15_DATOS_DE_LA_MUTUAL.md` | **SQL de producción:** datos de la mutual, 33 empresas, 10 alias y los tres textos de los documentos como propuesta pendiente de aprobación |
| 39 | `39_ARCHIVOS_DE_LA_MUTUAL_ANALISIS.md` | Análisis de los cinco archivos de la mutual: documentos, padrón, empresas, contradicciones del contrato y preguntas nuevas |
| — | `00_MANIFIESTO_DESCARGAS.md` y `manifiesto.json` | Lista de todos los archivos vigentes con su huella, para comprobar que descargaste las versiones correctas |
| 30 | `30_REUNION_CLAUDIO_ANALISIS_Y_PLAN.md` | **Adenda de la reunión con Claudio:** qué cambia, qué es nuevo, riesgos, etapas, preguntas, archivos a pedir y cómo seguir. Manda sobre los documentos 01 a 29 donde difiera |
| 18a | `18a_comercios_hogar_referencia.json` | Comercios de la categoría Hogar verificados (11): referencia y prueba del extractor |
| 18b | `18b_generar_sql_comercios.py` | Convierte el JSON de comercios en SQL de carga y en el manifiesto de imágenes (probado) |
| 18c | `18c_comercios_hogar_seed.sql` | SQL listo para cargar los 11 comercios de Hogar (probado, idempotente) |
| 18d | `18d_imagenes_hogar_manifest.json` | Imágenes de Hogar: miniatura, original y destino en Storage |

## Orden de uso recomendado

**Paso 1 · Entender (lectura):** `01`, `02`, `16` y `15`. Después `03` y `04` como referencia.

**Paso 2 · Mostrar a la mutual:** `17` (Stitch). Elegir el color institucional con el logo que pasó Ariel y armar las pantallas de la etapa 1.

**Paso 3 · Verificar el SQL en un Supabase real:**
1. Crear un proyecto de Supabase **de prueba**.
2. Pegar en el SQL Editor, en orden y de a uno: `05`, `06`, `07`, `08`, `09`, `10`, `11`.
3. Crear en Auth los 10 usuarios demo (la lista está al comienzo de `12`).
4. Pegar `12` (demo) y correr `demo_preparar_usuarios()`, `demo_verificar_recibos()` y `demo_cargar_escenarios()`.
5. Pegar `13` (pruebas), pero antes borrar el bloque 0 (el `insert into auth.users`). Debe imprimir 222 «OK» y ningún «FALLÓ».
6. Si algo falla, frenar y revisar el error exacto antes de seguir.

**Paso 4 · Proyecto de desarrollo:** crear otro proyecto de Supabase, pegar `05` a `11` (producción) y `12` (demo). No correr `13` ahí.

**Para empezar ya con la Etapa 1:** seguir `18` (sitio con comercios, registro con aprobación y credencial QR).

**Paso 5 · Construir:** crear el proyecto con `19` (sección 13), copiar todos los archivos a `/docs` del repositorio y correr los prompts de `14` en orden, uno por vez. Antes de cada módulo pegar la regla global; después de cada módulo, pasar el agente auditor.

## Qué se enciende en cada etapa

| Módulo | Etapa 1 | Etapa 2 | Apagado hasta que la mutual lo pida |
|---|---|---|---|
| Credencial QR y escaneo | Sí | Sí | |
| Registro de uso de la credencial | Sí | Sí | |
| Registro de compras de contado | | Sí | |
| Financiación (presupuesto, aprobación, firma, retiro) | | Sí | |
| Liquidaciones por empresa | | Sí | |
| Pagos y contratos con comercios | | | Sí |
| Promociones | | | Sí |
| Órdenes de compra por monto | | | Reservado |

Los interruptores los aplica la base de datos. Para la demostración: `select demo_etapa(1);` o `select demo_etapa(2);`.

## Qué quedó probado y qué no

**Probado:** el SQL completo en PostgreSQL 16, con 386 verificaciones (222 de las Etapas 1 y 2 en conjunto, 69 propias de la Etapa 2 y 95 de la Etapa 3): cálculo de los 4 métodos, capacidad mes a mes, contraoferta, circuito completo hasta conciliar, seguridad por filas, doble control, inmutabilidad, bloqueos, interruptores de módulo, contado, uso de credencial y presupuesto por la secretaría.

**No probado todavía:** ejecución en un proyecto real de Supabase, las pantallas y funciones de borde de la Etapa 2 (WhatsApp, PDF, QR de orden; todavía no existen), el ensayo en paralelo con el Excel y la concurrencia real.

## Lo que debe resolver la mutual antes de producción

1. **Fórmula de interés:** interés simple sobre el precio de lista o cuota fija. Ambas están implementadas.
2. **Firma digital:** si las empresas aceptan el PDF con código en lugar del papel firmado.
3. **Marco legal:** abogado que valide tasas, información al afiliado, datos personales y requisitos del INAES.
4. **Base del 20%:** sobre qué sueldo se calcula, si se restan otros descuentos y cuánto dura un recibo.
5. **Órdenes de compra por monto:** monto exacto o tope, uso en varias visitas, vencimiento, cobro del comercio.
6. **Contratos con comercios:** qué es hoy el convenio y qué incluye.
7. **Padrón y Excel de control:** ejemplos anonimizados para el importador.
8. **Quiénes ocupan los roles de super admin y aprobador de cambios** (al menos dos personas).

La arquitectura completa del proyecto (carpetas, capas y rutas) está en `19`. Las 14 preguntas para la próxima charla con la mutual están en `16`, sección 9.

## Cómo seguir: empezá por `37`

La guía `37_GUIA_DESCARGA_Y_EJECUCION.md` reemplaza a los pasos de abajo en lo que se refiere a descargar y ejecutar.

## Etapa 2: cómo seguir

1. Leer `23` (alcance, decisiones y olas) y `24` (especificación).
2. Cerrar con la mutual las decisiones de la sección 3.1 de `23` y empezar ya el trámite de WhatsApp oficial.
3. En un proyecto de **prueba**: correr `28` (después de 01 a 07 y 12) y las pruebas `13` y `29`. Deben dar 222 y 69 «OK».
4. En producción (cuando corresponda): correr `28` después de `05` a `11` y después `32`. El 28 va en tu repositorio como `supabase/migrations/008_etapa2.sql`.
5. Construir con los prompts de `25`, uno por vez, con evidencia.
6. Ensayar con `26` y operar con `27`.
