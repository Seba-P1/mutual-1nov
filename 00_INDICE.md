# 00 · Índice — Plataforma digital de la Mutual Unidad 1º de Noviembre

Versión 1.2 · 15 de octubre de 2026

Paquete completo de planificación: plan funcional, configuración, pantallas, modelo de datos, SQL de Supabase probado, prompts para Antigravity, análisis comercial y guía para Stitch. Todos los archivos están numerados en el orden en que se leen o se usan.

## Archivos (en orden)

| N.º | Archivo | Para qué sirve |
|---|---|---|
| 00 | `00_INDICE.md` | Este índice y el orden de uso |
| 01 | `01_PLAN_FUNCIONAL_V1.md` | Qué hace la plataforma, para quién, reglas de negocio, flujos, alcance y riesgos |
| 02 | `02_MOTOR_DE_CONFIGURACION.md` | Qué se configura desde el panel, con doble control, y los escenarios de demostración |
| 03 | `03_UX_Y_PANTALLAS.md` | Principios de experiencia, sistema visual, pantallas, textos de error y pruebas de usabilidad |
| 04 | `04_PERMISOS_Y_MODELO_DE_DATOS.md` | Matriz de roles y capacidades, 49 tablas, estados, 42 funciones RPC, interruptores de módulo, storage |
| 05 | `05_SQL_01_BASE.md` | SQL de producción: tipos, personas, comercios, roles y auditoría |
| 06 | `06_SQL_02_CONFIGURACION.md` | SQL de producción: parámetros, planes, reglas, plantillas y control de cambios |
| 07 | `07_SQL_03_OPERACIONES.md` | SQL de producción: operaciones, cuotas, liquidaciones, facturas y pagos |
| 08 | `08_SQL_04_MOTOR.md` | SQL de producción: cálculo de planes, capacidad mensual, pre-evaluación y contraoferta |
| 09 | `09_SQL_05_FLUJO_RPC.md` | SQL de producción: las funciones que usa la aplicación |
| 10 | `10_SQL_06_SEGURIDAD.md` | SQL de producción: RLS, permisos, storage y directorio público |
| 11 | `11_SQL_07_MODULOS.md` | SQL de producción: interruptores de módulo, contado, uso de credencial, presupuesto por la secretaría, perfil público ampliado y solicitudes de registro |
| 12 | `12_SQL_08_DEMO.md` | SQL solo para demostración: datos ficticios y botones de etapa |
| 13 | `13_SQL_09_PRUEBAS.md` | SQL solo para pruebas: 222 verificaciones automáticas |
| 14 | `14_PROMPTS_ANTIGRAVITY.md` | Regla global, agente auditor y 15 prompts por módulo |
| 15 | `15_AUDITORIA_CRUZADA.md` | Defectos encontrados y corregidos, riesgos abiertos y recomendaciones |
| 16 | `16_ANALISIS_Y_PLAN_COMERCIAL.md` | Análisis del audio de la mutual, plan en dos etapas, interruptores, riesgos comerciales y preguntas para la próxima charla |
| 17 | `17_GUIA_PROMPTS_STITCH.md` | Prompts para armar las pantallas de demostración y guion de presentación |
| 18 | `18_ARRANQUE_ETAPA_1.md` | **Para empezar ya:** alcance de la Etapa 1, registro con aprobación, extracción de comercios, prompts E1-A a E1-E y lista de salida |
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

**Paso 5 · Construir:** copiar todos los archivos a `/docs` del repositorio y correr los prompts de `14` en orden, uno por vez. Antes de cada módulo pegar la regla global; después de cada módulo, pasar el agente auditor.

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

**Probado:** el SQL completo en PostgreSQL 16, con 222 verificaciones: cálculo de los 4 métodos, capacidad mes a mes, contraoferta, circuito completo hasta conciliar, seguridad por filas, doble control, inmutabilidad, bloqueos, interruptores de módulo, contado, uso de credencial y presupuesto por la secretaría.

**No probado todavía:** ejecución en un proyecto real de Supabase, la aplicación (no existe aún), las funciones de borde (WhatsApp, QR firmado, QR de orden, PDF) y la concurrencia real.

## Lo que debe resolver la mutual antes de producción

1. **Fórmula de interés:** interés simple sobre el precio de lista o cuota fija. Ambas están implementadas.
2. **Firma digital:** si las empresas aceptan el PDF con código en lugar del papel firmado.
3. **Marco legal:** abogado que valide tasas, información al afiliado, datos personales y requisitos del INAES.
4. **Base del 20%:** sobre qué sueldo se calcula, si se restan otros descuentos y cuánto dura un recibo.
5. **Órdenes de compra por monto:** monto exacto o tope, uso en varias visitas, vencimiento, cobro del comercio.
6. **Contratos con comercios:** qué es hoy el convenio y qué incluye.
7. **Padrón y Excel de control:** ejemplos anonimizados para el importador.
8. **Quiénes ocupan los roles de super admin y aprobador de cambios** (al menos dos personas).

Las 14 preguntas para la próxima charla con la mutual están en `16`, sección 9.
