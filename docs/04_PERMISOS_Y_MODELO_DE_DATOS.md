# 04 · Permisos y modelo de datos — Plataforma Mutual Unidad 1º de Noviembre

Versión 3.1 · diciembre de 2026 · Describe lo que implementan los módulos `05_SQL_01` a `11_SQL_07`, `28_SQL_10_ETAPA_2` y `33_SQL_13_ETAPA_3` y `38_SQL_15_DATOS_DE_LA_MUTUAL` (producción). Todo lo que figura acá está probado con 386 verificaciones automáticas (`13_SQL_09_PRUEBAS.md`).

---

## 1. Roles y capacidades

Once roles (los ocho originales más comisión, responsable de comercios y empresa). Cada rol es un conjunto de capacidades. El super admin puede agregar o quitar capacidades a los demás roles (con auditoría) con `rpc_set_capacidad_rol`, pero nunca puede quitarse las suyas.

La matriz siguiente sale directamente de la base de datos (datos de referencia del módulo SQL 01):

| Capacidad | Descripción | Super admin | Secretaría | Tesorería | Admin. plataforma | Admin. comercio | Vendedor | Afiliado | Contador | Comisión | Resp. comercios | Empresa |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `actividad.ver` | Ver la actividad de credenciales (escaneos) | ● | ● | ● | ● |  |  |  |  | ● | ● |  |
| `afiliado.solicitar` | Solicitar y aceptar operaciones (afiliado) | ● |  |  |  |  |  | ● |  |  |  |  |
| `afiliados.editar` | Alta y edición de afiliados | ● | ● |  |  |  |  |  |  |  |  |  |
| `afiliados.ver` | Ver padrón de afiliados | ● | ● | ● |  |  |  |  |  | ● |  |  |
| `auditoria.ver` | Ver el registro de auditoría | ● |  |  |  |  |  |  |  |  |  |  |
| `comercio.cotizar` | Crear cotizaciones (comercio) | ● |  |  |  | ● | ● |  |  |  |  |  |
| `comercio.facturar` | Cargar facturas (comercio) | ● |  |  |  | ● | ● |  |  |  |  |  |
| `comercio.gestionar_vendedores` | Gestionar vendedores del comercio | ● |  |  |  | ● |  |  |  |  |  |  |
| `comercio.retiro` | Validar identidad y entregar (comercio) | ● |  |  |  | ● | ● |  |  |  |  |  |
| `comercios.editar` | Editar comercios, sucursales y condiciones | ● | ● |  | ● |  |  |  |  |  | ● |  |
| `comercios.ver` | Ver comercios y sucursales | ● | ● | ● | ● |  |  |  |  | ● | ● |  |
| `compromisos.importar` | Importar compromisos vigentes de operaciones anteriores a la plataforma | ● | ● |  |  |  |  |  |  |  |  |  |
| `config.calendario.editar` | Editar empresas, cierres y feriados | ● | ● | ● |  |  |  |  |  |  |  |  |
| `config.cambios.aprobar` | Aprobar cambios críticos de configuración | ● |  | ● |  |  |  |  |  | ● |  |  |
| `config.parametros.editar` | Proponer cambios de parámetros | ● |  | ● |  |  |  |  |  |  |  |  |
| `config.planes.editar` | Proponer cambios de planes y promociones | ● |  | ● |  |  |  |  |  |  |  |  |
| `config.plantillas.editar` | Proponer cambios de plantillas | ● |  |  |  |  |  |  |  |  |  |  |
| `config.reglas.editar` | Editar reglas de control | ● |  |  |  |  |  |  |  |  |  |  |
| `config.roles.editar` | Editar capacidades de los roles | ● |  |  |  |  |  |  |  |  |  |  |
| `config.ver` | Ver la configuración | ● | ● | ● | ● |  |  |  |  | ● | ● |  |
| `contenido.editar` | Editar rubros y contenido público | ● | ● |  | ● |  |  |  |  |  | ● |  |
| `cuota_social.gestionar` | Generar la cuota social de un mes | ● | ● | ● |  |  |  |  |  |  |  |  |
| `cuota_social.ver` | Ver la cuota social y su distribución | ● | ● | ● |  |  |  |  | ● | ● |  |  |
| `datos.sueldo.ver` | Ver sueldos y capacidad de afiliados | ● | ● | ● |  |  |  |  |  |  |  |  |
| `documentos.generar` | Generar los documentos de una operación | ● | ● |  |  |  |  |  |  |  |  |  |
| `empresa.liquidaciones.ver` | Ver las liquidaciones enviadas de la propia empresa |  |  |  |  |  |  |  |  |  |  | ● |
| `facturacion.ver` | Ver el control de facturas por comercio | ● | ● | ● |  |  |  |  | ● | ● | ● |  |
| `liquidaciones.conciliar` | Registrar depósitos y conciliar | ● |  | ● |  |  |  |  |  |  |  |  |
| `liquidaciones.generar` | Generar y enviar liquidaciones | ● | ● | ● |  |  |  |  |  |  |  |  |
| `liquidaciones.ver` | Ver liquidaciones por empresa | ● | ● | ● |  |  |  |  | ● | ● |  |  |
| `mutual.datos.editar` | Editar los datos de la mutual que se usan en los documentos | ● | ● |  |  |  |  |  |  |  |  |  |
| `operaciones.anular` | Anular operaciones | ● |  |  |  |  |  |  |  |  |  |  |
| `operaciones.aprobar` | Aprobar o rechazar operaciones | ● | ● |  |  |  |  |  |  |  |  |  |
| `operaciones.contraoferta` | Proponer contraofertas | ● | ● |  |  |  |  |  |  |  |  |  |
| `operaciones.crear` | Cargar presupuestos y solicitudes en la oficina | ● | ● |  |  |  |  |  |  |  |  |  |
| `operaciones.ver_todas` | Ver todas las operaciones | ● | ● | ● |  |  |  |  |  | ● |  |  |
| `pagos.registrar` | Registrar pagos a comercios | ● |  | ● |  |  |  |  |  |  |  |  |
| `pagos.ver` | Ver pagos a comercios | ● | ● | ● |  |  |  |  | ● | ● |  |  |
| `recibos.ver` | Ver recibos y sueldos verificados | ● | ● | ● |  |  |  |  |  |  |  |  |
| `recibos.verificar` | Verificar recibos de sueldo | ● | ● |  |  |  |  |  |  |  |  |  |
| `reportes.ver` | Ver y exportar reportes | ● | ● | ● |  |  |  |  | ● | ● | ● |  |
| `solicitudes.afiliacion.gestionar` | Revisar y resolver solicitudes de afiliación | ● | ● |  |  |  |  |  |  |  |  |  |
| `solicitudes.comercio.gestionar` | Revisar y resolver solicitudes de adhesión de comercios | ● | ● |  | ● |  |  |  |  |  | ● |  |
| `usuarios.gestionar` | Gestionar usuarios y roles | ● |  |  |  |  |  |  |  |  |  |  |


Notas de diseño:

- Capacidades nuevas de la v1.1: `actividad.ver` (ver los escaneos de credenciales: secretaría, tesorería, administrador de plataforma y super admin) y `operaciones.crear` (cargar presupuestos y solicitudes en la oficina: secretaría y super admin).
- El administrador de plataforma (Ariel) ve la **actividad** de credenciales, pero no los montos de las compras de contado (`reportes.ver`), ni sueldos ni recibos.
- Capacidades de la v1.2: `solicitudes.afiliacion.gestionar` (secretaría y super admin) y `solicitudes.comercio.gestionar` (secretaría, administrador de plataforma y super admin). El administrador de plataforma **no** ve las solicitudes de afiliación, porque son datos de personas.
- El **vendedor y el administrador de comercio** nunca tienen `datos.sueldo.ver`, `recibos.ver` ni `afiliados.ver`. Identifican a un afiliado solo por `rpc_identificar_afiliado` (nombre, foto y estado) y verifican su DNI tipeándolo en `rpc_validar_retiro`.
- El **administrador de plataforma** (Ariel) no ve recibos, sueldos ni cuotas. Gestiona comercios, rubros y contenido. Si la mutual decide darle más acceso, se hace sumando capacidades, sin tocar código.
- La **secretaría** puede aprobar, pero no puede registrar pagos ni aprobar cambios críticos de configuración.
- **Tesorería** puede aprobar cambios críticos de configuración (distinto de quien los propuso) y registrar pagos, pero no aprueba operaciones.
- Solo el **super admin** ve la auditoría, porque guarda copias de filas que incluyen datos personales y sueldos.
- Un administrador de comercio agrega o quita vendedores de sus propias sucursales con `rpc_asignar_rol` y `rpc_quitar_rol`.

## 2. Acceso a los datos (RLS)

Toda tabla tiene RLS activado. La regla general es **cero acceso por defecto**; cada política abre solo lo necesario.

| Quién | Qué lee | Qué escribe directamente |
|---|---|---|
| Anónimo | Solo `directorio_publico` y `rubros_publicos` | Nada |
| Afiliado | Su ficha, su grupo familiar, sus recibos, sus operaciones, condiciones, cuotas y autorizaciones, sus avisos | Subir su recibo (queda pendiente), actualizar su teléfono, marcar avisos como leídos |
| Vendedor / admin de comercio | Operaciones de sus sucursales, sus ítems, historial, facturas y pagos de su comercio | Nada (todo por RPC) |
| Secretaría | Padrón, recibos, operaciones, cuotas, liquidaciones, configuración | Afiliados, familiares, comercios, empresas, calendario |
| Tesorería | Operaciones, pagos, liquidaciones, configuración | Planes y parámetros en borrador (aprobación aparte) |
| Super admin | Todo, incluida la auditoría | Todo lo anterior más roles |

Las escrituras que mueven estados o dinero **no tienen política de escritura directa**: solo se hacen con los RPC, que validan rol, estado y reglas.

**Storage (buckets privados):**

| Bucket | Ruta | Quién sube | Quién lee |
|---|---|---|---|
| `recibos` | `{afiliado_id}/{archivo}` | El afiliado o la secretaría | El afiliado y quienes tienen `recibos.ver` |
| `fotos-afiliados` | `{afiliado_id}/{archivo}` | Quien tiene `afiliados.editar` | El afiliado y quienes tienen `afiliados.ver`. Los vendedores la ven por enlace firmado de corta vida que genera el servidor después de `rpc_ver_identidad` |
| `facturas` | `{comercio_id}/{operacion_id}/{archivo}` | Vendedores del comercio | El comercio y quienes tienen `pagos.ver` |
| `autorizaciones` | `{afiliado_id}/{archivo}` | La secretaría (papel firmado) o el servidor | El afiliado y quienes tienen `operaciones.ver_todas` |
| `depositos` | `{liquidacion_id}/{archivo}` | Quien tiene `liquidaciones.conciliar` | Quien tiene `liquidaciones.ver` |
| `logos-comercios` | `{comercio_id}/{archivo}` | Quien tiene `comercios.editar` | Público |
| `tickets-contado` | `{comercio_id}/{archivo}` | Vendedores del comercio | El comercio y quienes tienen `reportes.ver` |
| `presupuestos` | `{comercio_id}/{archivo}` | Quien tiene `operaciones.crear` (secretaría) | El comercio y quienes tienen `operaciones.ver_todas` |

## 3. Máquina de estados de la operación

Fija en el sistema (`operacion_transiciones`). Ninguna configuración la cambia.

| Desde | Hacia | Quién la dispara |
|---|---|---|
| borrador | solicitada | Afiliado (`rpc_solicitar`) |
| borrador | anulada | Vendedor o afiliado (`rpc_anular_operacion`) |
| solicitada | aprobada | Secretaría (`rpc_aprobar`) |
| solicitada | contraoferta | Secretaría (`rpc_proponer_contraoferta`) |
| solicitada | rechazada | Secretaría (`rpc_rechazar`) |
| contraoferta | aprobada | Afiliado acepta (`rpc_responder_contraoferta`) |
| contraoferta | rechazada | Afiliado rechaza o secretaría |
| aprobada | autorizada | Afiliado firma (`rpc_firmar_autorizacion`) o secretaría registra papel (`rpc_registrar_firma_papel`) |
| autorizada | entregada | Vendedor (`rpc_confirmar_entrega`) |
| entregada | pagada | Tesorería (`rpc_registrar_pago`) |
| pagada | cerrada | Sistema, cuando se cobra la última cuota (`rpc_conciliar_liquidacion`) |
| entregada | cerrada | Sistema, al cobrarse la última cuota **cuando el módulo de pagos a comercios está apagado** (no hay factura ni pago que esperar) |
| solicitada, contraoferta, aprobada, autorizada | vencida | Sistema (`fn_vencer_operaciones`, programada) |
| cualquiera hasta pagada | anulada | Quien tiene `operaciones.anular` |

Efectos automáticos: al aprobar se reservan las cuotas y se consume el cupo de la promoción; al rechazar, vencer o anular se liberan las cuotas programadas, el cupo (si no se entregó) y la autorización.

## 4. Tablas (53)

**Seguridad y auditoría:** `perfiles`, `roles`, `capacidades`, `rol_capacidad`, `usuario_rol`, `auditoria` (solo inserción).

**Personas y organización:** `empresas`, `afiliados`, `grupo_familiar`, `recibos_sueldo`, `rubros`, `comercios`, `sucursales`, `comercio_imagenes` (galería de cada comercio).

**Etapa 3 (módulo 13):** `empresa_alias` (los nombres alternativos con que aparece una empresa en los archivos, para el importador), `mutual_datos` (una sola fila con los datos de la mutual para los documentos: razón social, CUIT, domicilio, matrícula del INAES, representante con su DNI, banco, cuenta, CBU y sitio web), `cuota_social_reparto` (cuánto de cada cuota social es para el INAES y cuánto para la mutual) y `operacion_documentos` (los tres documentos generados por operación). Columnas nuevas: `afiliados.cuil`, `domicilio`, `localidad`, `ficha_afiliacion_path`, `fecha_baja`; `cuota_social_reparto.base_centavos` (la parte «cuota» de la cuota social); `empresas.razon_social`, `domicilio`, `localidad`; `usuario_rol.empresa_id` (obligatorio para el rol `empresa`). El tipo de operación admite `cuota_social` y el origen `sistema`. Bucket nuevo: `fichas-afiliacion` (privado).

**Solicitudes de registro (v1.2):** `solicitudes_afiliacion`, `solicitudes_comercio`. Entran por una función de borde con captcha y las resuelve el personal.

**Configuración:** `parametros_def`, `parametros_valor` (versionado), `plan_familias`, `planes` (versionado), `plan_tramos`, `plan_elegibilidad`, `comercio_planes`, `comercio_condiciones`, `promociones`, `promocion_alcance`, `reglas_control`, `feriados`, `plantillas` (versionado), `comercio_modulos` (activación de módulos por comercio).

**Operaciones:** `operaciones`, `operacion_items`, `operacion_condiciones` (solo inserción), `operacion_transiciones`, `operacion_historial` (solo inserción), `autorizaciones_descuento`, `excepciones`, `excepcion_confirmaciones`.

**Credencial y contado (v1.1):** `uso_credencial` (cada escaneo, solo inserción), `compras_contado`.

**Dinero y cobro:** `cuotas`, `liquidaciones`, `liquidacion_lineas`, `depositos_empresa`, `facturas_comercio`, `pagos_comercio`.

**Seguridad operativa y avisos:** `otp_codigos`, `dni_intentos` (solo inserción), `notificaciones`.

Columnas nuevas de la v1.1: `operaciones.origen` (`comercio` o `mutual`) y `operaciones.presupuesto_path`; `comercios.descuento_credencial_bps` y `descuento_credencial_detalle`.

Columnas nuevas de la v1.2 en `comercios`: `slug`, `subtitulo`, `whatsapp`, `facebook`, `instagram`, `es_online`, `condiciones`, `financiacion_texto`, `mostrar_financiacion` (falso por defecto: la financiación no se publica), `imagen_principal_path`, `origen_datos` y `url_origen`. En `sucursales`: `whatsapp`. La vista `directorio_publico` expone todo esto.

Columnas nuevas de la Etapa 2 (módulo 10; sin tablas nuevas): `operaciones.tipo` (`financiada` u `orden_consumo`), `monto_utilizado_centavos`, `ticket_numero`, `ticket_path`, `referencia_externa` (única, para importar sin duplicar); `comercios.acepta_ordenes_consumo`; `notificaciones.whatsapp_estado` (`no_aplica`, `pendiente`, `enviada`, `error`), `whatsapp_enviado_en`, `whatsapp_error`, `whatsapp_intentos`. El origen de una operación admite `migracion` y el de las condiciones `sistema` y `migracion`. **No hay tablas nuevas.**

Datos internos: el comercio «Cuota social» (`slug = cuota-social`, estado `baja`, no público) y su sucursal agrupan las operaciones internas de cuota social, una por afiliado. La interfaz debe excluir las operaciones de tipo `cuota_social` y de origen `migracion` de las listas habituales.

Datos internos de migración: el comercio «Operaciones anteriores» (`slug = operaciones-anteriores`, estado `baja`, no público), su sucursal «Migración» y el plan `MIGRACION` (sin interés, uso interno). La interfaz debe ocultar ese comercio en los listados del panel.

Vistas: `v_cambios_pendientes` (junta lo pendiente de aprobación), `directorio_publico`, `rubros_publicos`.

### Relaciones principales

```
empresas 1──n afiliados 1──n grupo_familiar
                   │ 1──n recibos_sueldo
                   │ 1──n operaciones n──1 sucursales n──1 comercios n──1 rubros
operaciones 1──n operacion_items
operaciones 1──n operacion_condiciones   (versión 1 del afiliado, 2 de la secretaría…)
operaciones 1──n cuotas n──1 liquidaciones n──1 empresas
operaciones 1──1 facturas_comercio 1──1 pagos_comercio
operaciones 1──n autorizaciones_descuento n──1 plantillas
planes n──1 plan_familias ; planes 1──n plan_tramos
comercios 1──n comercio_planes (por comercio o por sucursal) ; 1──n comercio_condiciones
```

### Convenciones técnicas

- Dinero en `bigint` de centavos. Tasas en puntos básicos enteros (300 = 3,00%).
- Mes de liquidación siempre como el primer día del mes (`2026-10-01`).
- Versionado de configuración: `version` + `vigente_desde` + `vigente_hasta` + `estado`, con restricción de exclusión para que no haya dos versiones aprobadas solapadas.
- Una versión aprobada no se edita ni se borra: solo se cierra su vigencia.
- Las tablas de solo inserción tienen un trigger que bloquea `UPDATE` y `DELETE`.
- Cada operación guarda una copia congelada de sus condiciones (incluidos los parámetros vigentes) en `operacion_condiciones`.
- Auditoría automática por trigger en las tablas sensibles, más registros de negocio desde los RPC.

### Índices para las búsquedas por fecha

`operaciones (created_at desc)`, `(afiliado_id, created_at desc)`, `(comercio_id, created_at desc)`, `(sucursal_id, created_at desc)` y `(estado, created_at desc)`; `cuotas (afiliado_id, mes_liquidacion)` y `(empresa_id, mes_liquidacion, estado)`; `auditoria (entidad, entidad_id, ts desc)` y `(actor_id, ts desc)`; `pagos_comercio (estado, vence_en)`.

## 5. Catálogo de RPC (60)

La aplicación solo habla con la base por estas funciones para todo lo que mueve estados o dinero.

| Función | Quién | Estado requerido | Qué hace |
|---|---|---|---|
| `rpc_identificar_afiliado` | Comercio | — | Por DNI o por QR. Devuelve nombre, foto, estado y el descuento de contado del comercio; una credencial inactiva no muestra datos personales. Registra el uso de la credencial y audita. Límite de 60 consultas por hora |
| `rpc_crear_operacion` | Comercio | — | Crea la cotización con sus ítems (borrador) |
| `rpc_planes_disponibles` | Afiliado, comercio, staff | — | Planes y promociones que ofrece el comercio a ese afiliado, sin tasas |
| `rpc_simular` | Afiliado, comercio, staff | borrador, solicitada, contraoferta | Cuota, total, CFT y, solo para el afiliado, capacidad mes a mes |
| `rpc_solicitar` | Afiliado | borrador | Congela condiciones y pasa a solicitada |
| `rpc_preevaluar` | Secretaría | — | Resultado de cada control y veredicto sugerido |
| `rpc_sugerir_contraoferta` | Secretaría, afiliado | — | Más cuotas, anticipo mínimo y monto máximo financiable |
| `rpc_aprobar` | Secretaría | solicitada | Aprueba, reserva cuotas, genera la autorización |
| `rpc_rechazar` | Secretaría | solicitada, contraoferta | Rechaza con motivo |
| `rpc_proponer_contraoferta` | Secretaría | solicitada | Nueva versión de condiciones que sí entra |
| `rpc_responder_contraoferta` | Afiliado | contraoferta | Acepta (aprueba) o rechaza |
| `rpc_firmar_autorizacion` | Afiliado | aprobada | Verifica el código y firma. Devuelve el resultado, no un error, si el código falla |
| `rpc_registrar_firma_papel` | Secretaría | aprobada | Registra la firma en papel escaneada |
| `rpc_ver_identidad` | Comercio | autorizada | Nombre, foto, estado y familiares habilitados. Nunca el DNI |
| `rpc_validar_retiro` | Comercio | autorizada | Valida el DNI tipeado. 5 fallos en 15 minutos bloquean |
| `rpc_confirmar_entrega` | Comercio | autorizada | Con pagos a comercios activos: exige la factura y crea el pago pendiente. Con pagos apagados: la factura es opcional y no se crea pago |
| `rpc_resolver_factura` | Tesorería | entregada | Libera un pago retenido por diferencia |
| `rpc_registrar_pago` | Tesorería | entregada | Registra el pago al comercio |
| `rpc_anular_operacion` | Varios | según caso | Anula con motivo y libera reservas |
| `rpc_verificar_recibo` | Secretaría | — | Registra el sueldo neto verificado |
| `rpc_rechazar_recibo` | Secretaría | — | Rechaza un recibo con motivo |
| `rpc_generar_liquidacion` | Tesorería, secretaría | — | Arma o refresca la planilla de una empresa y un mes |
| `rpc_enviar_liquidacion` | Tesorería, secretaría | borrador | Bloquea las cuotas y envía |
| `rpc_registrar_deposito` | Tesorería | enviada, depositada | Registra el depósito de la empresa |
| `rpc_conciliar_liquidacion` | Tesorería | depositada | Reparte lo depositado, marca diferencias y cierra operaciones |
| `rpc_proponer_parametro` | Config | — | Propone un valor nuevo de un parámetro |
| `rpc_aprobar_cambio` | Config | pendiente | Aprueba un cambio (doble control) y programa su vigencia |
| `rpc_rechazar_cambio` | Config | pendiente | Rechaza un cambio |
| `rpc_habilitar_familiar` | Afiliado | — | Habilita o deshabilita a un familiar para retirar |
| `rpc_asignar_rol` | Usuarios | — | Asigna un rol (con restricciones por rol) |
| `rpc_quitar_rol` | Usuarios | — | Desactiva un rol |
| `rpc_set_capacidad_rol` | Super admin | — | Suma o quita una capacidad de un rol |
| `rpc_modulos_activos` | Cualquier usuario | — | Qué módulos están activos (con la excepción del comercio, si la hay). La interfaz lo usa para ocultar lo apagado |
| `rpc_set_modulo_comercio` | Tesorería, super admin | — | Activa o desactiva un módulo para un comercio (piloto). `null` vuelve al valor global |
| `rpc_registrar_compra_contado` | Comercio | — | Registra una compra de contado con monto y ticket (módulo `compras_contado`) |
| `rpc_anular_compra_contado` | Comercio, personal | — | Anula quien la registró (hasta 30 minutos) o el personal con permiso |
| `rpc_crear_operacion_mutual` | Secretaría | — | Carga el presupuesto en papel del comercio (origen `mutual`) |
| `rpc_solicitar_en_oficina` | Secretaría | borrador | Elige el plan en nombre del afiliado presente en la oficina |
| `rpc_pendientes_retiro` | Comercio | autorizada | Retiros pendientes de las sucursales del usuario (lista «para retirar hoy») |
| `rpc_aprobar_solicitud_afiliacion` | Secretaría | pendiente | Crea el afiliado (o lo vincula si el DNI ya estaba en el padrón) y resuelve la solicitud |
| `rpc_aprobar_solicitud_comercio` | Secretaría, administrador de plataforma | pendiente | Crea el comercio (sin publicar, salvo que se indique) y su sucursal principal |
| `rpc_rechazar_solicitud` | Según el tipo | pendiente | Rechaza con motivo obligatorio |
| `rpc_crear_orden_consumo` | Secretaría | — | Crea una orden de compra por monto en un comercio habilitado (módulo `ordenes_consumo`) |
| `rpc_registrar_uso_orden` | Comercio | autorizada | Cierra la orden con lo realmente gastado; recalcula las cuotas si se gastó menos |
| `rpc_importar_compromisos_previos` | Secretaría | — | Valida o aplica la importación de compromisos vigentes de operaciones anteriores |
| `rpc_simular_plan` | Personal con `config.ver` | — | Calcula cualquier plan (también en borrador) para un precio y una cantidad de cuotas |
| `rpc_mi_habilitacion` | Afiliado | — | Devuelve el estado de su credencial: `activo`, `en_espera` (con la fecha de habilitación), `suspendido` o `baja` |
| `rpc_solicitar_en_comercio` | Comercio | borrador | El comercio solicita la financiación en nombre del afiliado presente (las condiciones guardan origen `comercio`) |
| `rpc_responder_contraoferta_en_oficina` | Secretaría | contraoferta | Registra en la oficina que el afiliado aceptó o rechazó la contraoferta |
| `rpc_asignar_rol_empresa` | Quien administra usuarios | — | Vincula a una persona con una empresa (rol `empresa`) |
| `rpc_generar_cuotas_sociales` | Personal con `cuota_social.gestionar` | — | Genera la cuota social de una empresa y un mes (repetible mientras la planilla esté en borrador) |
| `rpc_distribucion_cuota_social` | Personal con `cuota_social.ver` | — | Por mes: cuotas, devengado, cobrado, parte de la mutual y del INAES |
| `rpc_empresa_liquidaciones` | Empresa; personal con `liquidaciones.ver` | — | Lista las planillas ya enviadas de la empresa |
| `rpc_empresa_liquidacion_detalle` | Empresa; personal con `liquidaciones.ver` | — | Una línea por afiliado con cuota social, prestaciones, arrastre y total; sin productos ni comercios |
| `rpc_empresa_convenios` | Empresa; personal con `liquidaciones.ver` | — | Rutas de los convenios firmados que respaldan los descuentos |
| `rpc_generar_documentos` | Secretaría, super admin | aprobada o posterior | Genera los tres documentos de la operación con las plantillas aprobadas e informa cuáles faltan |
| `rpc_facturacion_comercios` | Personal con `facturacion.ver` | — | Resumen por comercio y período: entregado contra facturado |
| `rpc_facturacion_detalle` | Personal con `facturacion.ver` | — | Cada operación con su factura, su sucursal y el afiliado |
| `rpc_resolver_empresas` | Quien edita el padrón | — | Para el importador: reconoce una lista de nombres de empresa (por nombre y por alias) e informa los que no reconoce |
| `rpc_agregar_alias_empresa` | Quien edita el padrón | — | Guarda un nombre alternativo de una empresa |

**Funciones que solo puede ejecutar el servidor (`service_role`):** `fn_generar_otp` (genera el código de 6 dígitos, guarda solo su hash y lo devuelve a la función de borde que lo envía por WhatsApp), `fn_vencer_operaciones` (vence lo que no tuvo respuesta; programarla cada hora) `fn_vincular_afiliado` (vincula la cuenta de acceso con la ficha del afiliado), `fn_crear_solicitud_afiliacion` y `fn_crear_solicitud_comercio` (reciben las solicitudes del sitio público desde la función de borde con captcha; si ya hay una pendiente con ese DNI devuelven la misma, sin revelar nada) y `fn_vincular_admin_comercio` (vincula la cuenta del contacto de un comercio aprobado). Desde la Etapa 2: `fn_whatsapp_pendientes` (avisos pendientes de envío con el teléfono del afiliado) y `fn_whatsapp_marcar` (resultado del envío; tres fallos dejan el aviso en error).

## 6. Resultados que no son errores

Para que el registro del intento no se pierda por el rollback de una transacción, estas funciones devuelven un resultado en lugar de lanzar un error:

- `rpc_firmar_autorizacion`: `{ok: false, motivo: CODIGO_INCORRECTO | CODIGO_EXPIRADO_O_INEXISTENTE | CODIGO_BLOQUEADO}`.
- `rpc_validar_retiro`: `{ok: false, motivo: DNI_NO_COINCIDE | BLOQUEADO_TEMPORALMENTE}`.
- `rpc_identificar_afiliado`: `{encontrado: false}` cuando no existe.

## 7. Qué parámetros tienen efecto en la base y cuáles en la aplicación

| Parámetro | Dónde actúa |
|---|---|
| `afectacion.porcentaje_maximo`, `afectacion.restar_otros_descuentos` | Base (capacidad) |
| `recibo.vigencia_dias`, `autorizacion.vigencia_dias` | Base |
| `cuotas.maximo_global`, `primera_cuota.meses_desde_liquidacion`, `redondeo.modo` | Base (cálculo y calendario) |
| `pago_comercio.plazo_horas_habiles` | Base (vencimiento del pago) |
| `anticipo.habilitado`, `anticipo.minimo_porcentaje` | Base (cálculo y contraoferta) |
| `cft.mostrar` | Base (`rpc_simular`) |
| `familiares.pueden_retirar` | Base (retiro) |
| `dni.intentos_maximos`, `retiro.validez_minutos` | Base |
| `excepciones.habilitadas`, `excepciones.confirmaciones_requeridas` | **Reservado**: las tablas existen, pero v1 no implementa excepciones |
| `familiares.pueden_comprar` | **Reservado**: v1 solo permite comprar al titular |
| `aprobacion.modo`, `aprobacion.automatica_monto_maximo` | **Aplicación**: la base siempre exige que alguien confirme con `rpc_aprobar`. El modo semiautomático se implementa en la interfaz (un clic) |
| `qr.rotacion_segundos` | **Aplicación** (función de borde que firma el QR) |
| `notificaciones.whatsapp_oficial` | **Aplicación** (función de borde) |
| `afectacion.base` | Reservado (una sola opción en v1) |
| `modulo.*` (8 interruptores) | **Base y aplicación**: la base rechaza lo apagado con `MUTUAL_MODULO_DESACTIVADO` y la interfaz lo oculta leyendo `rpc_modulos_activos` (sección siguiente). `modulo.ordenes_consumo` está **reservado**: no tiene lógica en esta versión |
| `contado.ticket_obligatorio` | Base (compras de contado) |

### Interruptores de módulo

| Interruptor | Etapa 1 | Etapa 2 | Qué controla en la base |
|---|---|---|---|
| `modulo.credencial_qr` | Sí | Sí | Identificar afiliados (`rpc_identificar_afiliado`) |
| `modulo.registro_uso_credencial` | Sí | Sí | Guardar cada escaneo en `uso_credencial` |
| `modulo.compras_contado` | No | Sí | Registrar compras de contado |
| `modulo.financiacion` | No | Sí | Crear operaciones financieras (comercio y secretaría). Lo que ya está en curso termina normalmente |
| `modulo.ordenes_consumo` | No | Reservado | Sin lógica todavía |
| `modulo.liquidaciones` | No | Sí | Todas las escrituras de liquidaciones (por trigger) |
| `modulo.pagos_comercio` | No | No | Facturas obligatorias, pagos a comercios y descuento por pronto pago |
| `modulo.promociones` | No | No | Ofrecer y usar promociones |

Los tres primeros con comercio (`compras_contado`, `financiacion`, `pagos_comercio`) admiten una excepción por comercio (`comercio_modulos`) para el piloto: la fila manda sobre el valor global. Cambiar un interruptor es un cambio crítico con doble control. Activar `pagos_comercio` con operaciones ya entregadas sin factura exige cargarles la factura antes de poder pagarlas.

## 8. Decisiones de diseño tomadas al construir

Cambios respecto de los documentos 01 y 02 que quedaron incorporados en ellos:

1. **No existe una tabla `cambios_config`.** Cada versión pendiente de parámetros, planes, plantillas o promociones es en sí el registro del cambio, y la vista `v_cambios_pendientes` los junta. Menos tablas, menos inconsistencias.
2. **Se agrega el estado `autorizada`.** `aprobada` significa que la mutual aprobó y falta la firma del afiliado; `autorizada` es lista para retirar.
3. **La primera cuota entra en la liquidación vigente.** El parámetro se llama `primera_cuota.meses_desde_liquidacion` y vale 0 por defecto, porque la mutual cobra a principios del mes siguiente con el recibo del mes de la planilla.
4. **El código de firma se verifica dentro de la base** (hash con sal, 10 minutos de validez, 5 intentos). Una función de borde solo lo envía; no puede firmar por el afiliado.
5. **El pago al comercio nunca supera lo financiado.** Si la factura es mayor, el pago queda retenido y se paga lo financiado una vez resuelta.
6. **Las aprobaciones del mismo afiliado se serializan** con un bloqueo por afiliado, para que dos operaciones simultáneas no superen el tope entre ambas.
7. **El control de capacidad mensual está protegido**: no se puede desactivar ni relajar.
8. **El doble control de permisos por rol queda para v2**; hoy cada cambio de capacidades queda auditado y solo lo hace el super admin.
9. **Los interruptores se aplican en la base**, con funciones y triggers, no solo en la pantalla. Un módulo apagado no se usa ni llamando a la función directamente.
10. **El registro de uso de credencial guarda quién escaneó a quién y cuándo, sin montos.** El resultado puede ser `valida`, `inactiva`, `no_encontrada` o `vencida` (esta última la registra la función de borde, porque el vencimiento del QR se valida allí).
11. **El descuento de contado es informativo**: la base lo muestra y lo guarda como dato dla compra, pero no lo aplica ni lo verifica; lo aplica el comercio.
12. **Los avisos al personal salen por trigger** del historial de estados: nueva solicitud y retiro confirmado llegan a quienes pueden aprobar.
13. **La entrada por la secretaría** (`origen = mutual`) permite operar aunque el comercio todavía no use la app; después el comercio retira y confirma como siempre.
14. **El registro es una solicitud con aprobación**, no un alta automática: la credencial QR da descuentos, así que la mutual verifica antes de emitirla y un comercio solo se publica cuando alguien lo decide.
15. **Ninguna función es ejecutable por el público por defecto.** Se revoca el permiso global de PUBLIC (la forma por esquema no alcanza) y al final de cada módulo se vuelven a cerrar los permisos; solo quedan abiertas las `rpc_*` y las funciones que usan las políticas de acceso. Una prueba lo verifica.
16. **Los compromisos de operaciones anteriores se importan como operaciones pagadas con sus cuotas.** Así entran en el control del 20% y en las planillas sin tocar el motor, y se pueden importar de nuevo sin duplicar.
17. **Una orden de compra por monto no se cierra con la entrega común.** Un indicador de sesión lo impide: solo `rpc_registrar_uso_orden` puede cerrarla, y valida el monto contra lo autorizado antes de recalcular.
18. **El recálculo de una orden conserva las condiciones aceptadas** (misma tasa y cantidad de cuotas, con la fecha de la solicitud) y guarda una versión nueva de condiciones con origen `sistema`; la original queda en el historial.
19. **WhatsApp es una cola en la base**, no una llamada desde la base: el envío lo hace una función de borde que marca cada resultado. Los mensajes no llevan montos ni datos personales.
20. **El período de gracia es un parámetro** (`afiliado.meses_gracia`; 0 = sin espera; 3 en la mutual). Un afiliado figura activo para financiar el día siguiente al cumplir el plazo desde `fecha_alta`; antes, el escaneo devuelve `en_espera` sin datos personales y no se pueden cotizar operaciones.
21. **La factura obligatoria es independiente de los pagos** (`entrega.factura_obligatoria`): no se marca «entregada» sin factura individual aunque el módulo de pagos esté apagado. Con pagos apagados no se crea ningún pago.
22. **Cuando el comercio solicita, el afiliado queda obligado por la firma del convenio en la mutual**, no por haber usado la aplicación. Por eso el comercio puede solicitar sin que el afiliado intervenga.
23. **Al quedar autorizada una operación se avisa al personal del comercio** (vendedores de la sucursal y administrador del comercio) con `retiro_habilitado`.
24. **La cuota social es una cuota de una operación interna por afiliado.** Así entra sin cambios en las planillas, la conciliación y el arrastre de diferencias. Al conciliar se cierra la operación y el mes siguiente la reabre. Cada cuota guarda su reparto con los valores de ese mes.
25. **La cuota social no cuenta para el tope del 20%** salvo que `afectacion.incluye_cuota_social` lo diga; el cálculo del compromiso mensual excluye esas operaciones.
26. **Una empresa accede solo por funciones** (`rpc_empresa_*`), que verifican la pertenencia y devuelven datos mínimos. No hay políticas de lectura directa sobre las tablas para ese rol.
27. **La comisión aprueba cambios críticos pero no los propone**, para que el doble control sea real; tampoco ve sueldos ni recibos.
28. **Los documentos usan una lista cerrada de variables** (ampliada en la Etapa 3 con datos del afiliado, la empresa y la mutual) y se generan solo con plantillas aprobadas.
29. **Los tres documentos de cada operación** son `autorizacion_compra`, `mutuo_asociado` y `debito_empresa`. Los importes salen en letras y en números, las tasas se toman del plan configurado (el texto del contrato cambia si cambia el plan) y el comercio aparece con todas sus sucursales.
30. **Las empresas se reconocen por nombre normalizado y por alias.** El importador nunca crea empresas en silencio: lo no reconocido se resuelve a mano y se guarda como alias.
31. **La cuota social se muestra en dos partes** («cuota», base del aporte al INAES, y «prestaciones»), como la planilla actual de la mutual; las compras financiadas se llaman «órdenes de compra» para no confundirse con las «prestaciones» de esa planilla.
