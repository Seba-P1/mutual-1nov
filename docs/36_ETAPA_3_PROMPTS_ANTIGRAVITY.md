# 36 · Etapa 3 — Prompts para Antigravity

Versión 2 · diciembre de 2026 · **Ajustados a los archivos de la mutual (documento 39).** Ocho prompts, en orden, para construir la Etapa 3 sobre la base ya probada (SQL 13). Usan las reglas de `AGENTS.md` y el **bloque complementario de la Etapa 2** del documento 25 (sección 2): evidencia obligatoria, nada de cálculos de dinero fuera de la base, el vendedor no ve datos del afiliado.

**Antes de empezar:** haber hecho los prompts G0, G1 y G4 del documento 31 (ingreso, roles) y E2-A del documento 25 (contratos de la Etapa 2), con el SQL 10 versión 2 aplicado. Los prompts E3-A a E3-H pueden empezar apenas esté aplicado el **SQL 13**.

---

## E3-A · Base de datos y contratos

```text
[Leer AGENTS.md, documentos 04, 33 y 35]

Objetivo: incorporar la migración de la Etapa 3 y dejar listos los contratos de acceso a datos.

Contexto: el SQL 13 (documento 33) agrega: columnas del padrón (afiliados.cuil, domicilio, localidad,
ficha_afiliacion_path; empresas.razon_social, domicilio, localidad), la tabla mutual_datos, tres roles (comision,
gestor_comercios, empresa), seis capacidades, usuario_rol.empresa_id, la cuota social (tabla cuota_social_reparto,
operaciones de tipo cuota_social), operacion_documentos y estas funciones:
  rpc_asignar_rol_empresa, rpc_generar_cuotas_sociales, rpc_distribucion_cuota_social, rpc_empresa_liquidaciones,
  rpc_empresa_liquidacion_detalle, rpc_empresa_convenios, rpc_generar_documentos, rpc_facturacion_comercios,
  rpc_facturacion_detalle, rpc_resolver_empresas, rpc_agregar_alias_empresa, y fn_vincular_usuario_empresa (solo
  servidor). También: afiliados.fecha_baja, la tabla empresa_alias y mutual_datos con banco, cuenta, CBU,
  representante y sitio web.

Tareas:
1. Copiar el SQL del documento 33 a supabase/migrations/009_etapa3.sql SIN modificarlo, y el del 34 a
   supabase/demo/014_pruebas_etapa3.sql, y el del documento 38 (SQL 15) a supabase/seed/015_datos_mutual.sql.
   No ejecutar nada.
2. Actualizar los scripts de verificación: ahora deben esperar 53 tablas con RLS, 60 funciones rpc_*, 44 capacidades,
   11 roles, 44 parámetros y 9 buckets.
3. Actualizar src/types/db.types.ts con las columnas, tablas y funciones nuevas.
4. Envoltorios en src/lib/rpc: cuotaSocial.ts, empresas.ts, documentos.ts, facturacion.ts, y usuarios.ts
   (rpc_asignar_rol_empresa). Esquemas zod de entrada y respuesta en lib/validacion.
5. Agregar los códigos de error nuevos al diccionario y a los mensajes (MUTUAL_EMPRESA_INEXISTENTE,
   MUTUAL_USUARIO_INEXISTENTE, MUTUAL_NO_APLICA, MUTUAL_LIQUIDACION_YA_ENVIADA, MUTUAL_VALOR_INVALIDO).
6. Pruebas unitarias de cada envoltorio con el cliente simulado.
7. Redactar los comandos exactos (para ejecutar yo) para aplicar la migración 009 y las pruebas 009 y 011 y 014 en
   un proyecto de prueba, y el resultado esperado (222, 69 y 95 verificaciones).

Evidencia requerida: pnpm verificar en verde; lista de envoltorios con su función y su esquema; los comandos.
```

## E3-B · Roles, zonas e invitaciones

```text
[Leer AGENTS.md, documentos 30 (H-03), 31 (G1 y G4) y 35 (secciones 4 y 5)]

Objetivo: los tres roles nuevos y el ingreso por invitación.

Tareas:
1. Agregar los roles comision, gestor_comercios y empresa a la ÚNICA definición de ROLES_POR_ZONA. comision y
   gestor_comercios entran a /panel; empresa entra a una zona nueva /empresa (layout propio, sin barra del panel).
2. El menú del panel se arma con las CAPACIDADES de la persona, no con el nombre del rol: cada persona ve solo las
   pantallas que puede usar. No crear paneles separados.
3. Alta de personas de empresa desde /panel/usuarios (capacidad usuarios.gestionar): crear la cuenta con el DNI de
   la persona (mismo correo sintético que el resto, G1), clave temporal, fn_vincular_usuario_empresa y
   sincronización de app_metadata.roles. Cambio de contraseña obligatorio en el primer ingreso.
4. NO hay registro abierto por CUIT ni por DNI para comercios ni empresas: solo activación por el personal.
5. Segundo factor obligatorio para el personal y para los administradores de empresa.
6. Prueba de punta a punta: crear una persona de empresa, ingresar, cambiar la contraseña, entrar a /empresa y no
   poder entrar a /panel ni a /comercio; una persona de otra empresa no ve nada de la primera.

Evidencia requerida: matriz de roles contra rutas con el resultado esperado y obtenido; capturas del ingreso y del
menú de cada rol.
```

## E3-C · Padrón ampliado y datos de la mutual

```text
[Leer AGENTS.md y documentos 31 (G2), 35 (sección 7) y 39 (secciones 4 y 5)]

Objetivo: cargar y editar los datos nuevos del padrón, las empresas y los datos de la mutual.

La planilla real de la mutual (hoja «BALANCE 2025») tiene estas columnas, que el importador debe reconocer:
  «N° de Afiliado» → nro_afiliado · «Fecha de ingreso» → fecha_alta (OBLIGATORIA) · «CUIT» (es el CUIL de la persona)
  → cuil · «Apellido y Nombre» (un solo texto, apellido primero) → apellido y nombre · «DNI» → dni · «Empresa» →
  empresa_id · «Condición» (ACTIVO o DESVINCULADO) → estado (activo o baja) · «Fecha desvinculación» → fecha_baja.
  Las columnas «Cuota (INAES)», «Prestaciones», «TOTAL» y las de meses se IGNORAN (la cuota social es un parámetro).
La hoja trae filas de totales al pie y la fecha de ingreso mezcla fechas y texto: ignorar las filas que no sean de
afiliados y normalizar las fechas (DD/MM/AAAA y AAAA-MM-DD).

Tareas:
1. Importador: leer el .xlsx en el servidor (librería liviana), elegir la hoja, mostrar el mapeo y la vista previa con
   errores y advertencias por fila. FECHA DE ALTA obligatoria (G2): la fila sin fecha válida no se importa salvo
   opción explícita con advertencia. Los DESVINCULADOS se importan como «baja» con su fecha de baja; no deben tener
   empresa obligatoria.
2. «Apellido y Nombre»: separar con la regla «primera palabra = apellido» y marcar la fila para revisión cuando haya
   más de dos palabras; permitir corregir apellido y nombre en la vista previa.
3. Empresas: para cada nombre de empresa llamar a rpc_resolver_empresas. Los nombres no reconocidos se muestran en
   una lista para elegir la empresa correcta (o crear una nueva) y guardar el nombre como alias con
   rpc_agregar_alias_empresa. Nunca crear empresas en silencio.
4. Informe previo: cuántos afiliados se crean, cuántos se actualizan, cuántos quedarían EN PERÍODO DE ESPERA
   (alta en los últimos meses según afiliado.meses_gracia), cuántos tienen error y cuántos activos no tienen fecha.
   No confirmar si hay errores.
5. Ficha del afiliado: ver y editar CUIL, domicilio y localidad; subir y ver el escaneo de la ficha de afiliación
   firmada (bucket fichas-afiliacion, URL firmada de 60 segundos, solo con afiliados.editar).
6. Ficha de la empresa: razón social, CUIT, domicilio, localidad, día de cierre y de depósito, contacto, nombres
   alternativos (alias) y la marca «cierre a confirmar» (formato_planilla.cierre_a_confirmar) para completarla.
7. /panel/configuracion/mutual: editar los datos de la mutual (razón social, CUIT, domicilio, localidad, matrícula
   del INAES, teléfono, correo, representante, cargo y DNI del representante, banco, cuenta, CBU y sitio web).
   Capacidad mutual.datos.editar.
8. Importador de empresas con vista previa (nombre, CUIT, domicilio, cierre, depósito).

Reglas: los datos personales no se pegan en prompts ni en archivos del repositorio; el archivo se procesa solo en
el servidor y no se guarda.

Evidencia requerida: capturas; prueba del importador con un archivo de 800 filas con errores mezclados (fechas
mixtas, filas de totales, empresas con nombre distinto); prueba de que quien no tiene afiliados.editar no ve ni
descarga las fichas escaneadas.
```

## E3-D · Cuota social y planilla

```text
[Leer AGENTS.md y documento 35 (sección 3)]

Objetivo: la cuota social en el panel y la planilla para las empresas con los conceptos separados.

Tareas:
1. /panel/cuota-social: estado (activa o no, valor, base y porcentaje del INAES, mes de inicio), «Generar el mes»
   por empresa (rpc_generar_cuotas_sociales) con vista de lo generado, y el reporte de distribución por mes
   (rpc_distribucion_cuota_social: devengado, cobrado, parte de la mutual y del INAES).
2. Los parámetros cuota_social.* y afectacion.incluye_cuota_social se editan en /panel/configuracion/parametros con
   doble control (ya existe). Mostrar un aviso al activar: «Desde este mes la cuota social entra en las planillas».
3. Planilla de liquidación (extender la de la Etapa 2): por afiliado, columnas N.º, apellido y nombre, DNI, CUIL,
   «Cuota» y «Prestaciones» (las dos partes de la cuota social, como la planilla actual de la mutual), órdenes de
   compra, arrastre y total; exportar a Excel, CSV y PDF desde un route handler del servidor.
   Los importes salen de la base; no se suman en la pantalla.
4. En la lista de operaciones del panel, EXCLUIR por defecto las de tipo cuota_social y las de origen migracion
   (con un filtro para verlas).

Evidencia requerida: capturas; archivos de ejemplo exportados; prueba de que una planilla con cuota social y
órdenes de compra suma exactamente lo que devuelve la base; prueba de que regenerar una planilla enviada falla.
```

## E3-E · Portal de empresas

```text
[Leer AGENTS.md y documento 35 (sección 4)]

Objetivo: la zona /empresa.

Pantallas: «Mis planillas» (rpc_empresa_liquidaciones), «Detalle de una planilla» (rpc_empresa_liquidacion_detalle:
una línea por afiliado con la cuota social en sus dos partes («cuota» y «prestaciones»), las órdenes de compra,
el arrastre y el total, y el detalle por cuota «n de m»),
«Convenios» (rpc_empresa_convenios: la ruta del escaneo firmado; el SERVIDOR genera un enlace temporal de 60
segundos) y descargas en Excel y PDF.

Reglas:
- Nunca mostrar productos, comercios, sueldos, recibos ni datos de otras empresas. Si algún dato nuevo aparece en
  una respuesta, no mostrarlo.
- El personal con liquidaciones.ver puede abrir la misma vista (para dar soporte).
- Diseño sobrio, textos simples, botones de 48 px; funciona bien en una computadora de oficina y en el celular.
- Las exportaciones se generan en el servidor.

Evidencia requerida: capturas con dos empresas distintas; prueba de aislamiento (la empresa 2 no accede a nada de
la 1, ni por pantalla ni llamando directamente a la función); prueba de que no se ven borradores.
```

## E3-F · Documentos por operación

```text
[Leer AGENTS.md, documentos 35 (sección 6) y 39 (sección 2)]

Objetivo: generar e imprimir los tres documentos de cada operación.

Los tres textos reales de la mutual ya están cargados como PROPUESTA pendiente de aprobación (SQL 15):
  autorizacion_compra (la orden que lleva el afiliado al comercio), mutuo_asociado (el mutuo, con la autorización de
  descuento y las tasas) y debito_empresa (la autorización del afiliado a su empleador).

Tareas:
1. Editor de plantillas (/panel/configuracion/plantillas): ver las tres propuestas, editarlas, lista cerrada de
   variables con ayuda para insertarlas (incluye importes en letras, datos de la mutual, de la empresa, del comercio
   y las tasas del plan), vista previa con una operación de ejemplo y rechazo de variables desconocidas. Se aprueba
   con otra persona (el circuito ya existe). No modificar el texto: lo revisa el asesor.
2. En el detalle de una operación aprobada (/panel/operaciones/[id]): botón «Generar convenios»
   (rpc_generar_documentos). Mostrar cuáles se generaron y cuáles faltan por no tener plantilla aprobada.
3. Descarga en PDF (función de borde o route handler): los tres documentos en un solo archivo para imprimir, uno por
   página, con los espacios de firma tal como están en el texto. Sin encabezados inventados.
4. «Registrar firma» sube el escaneo del convenio firmado (rpc_registrar_firma_papel, ya existe).
5. El comercio ve solo la autorización de compra de sus operaciones; el afiliado ve los tres (RLS ya aplicada).

Evidencia requerida: capturas; PDF de ejemplo generado con el caso Jordan Milagros ($386.000 en 3 cuotas); prueba de
que una operación sin plantillas aprobadas informa lo que falta; prueba de que el comercio no ve el mutuo ni el
débito.
```

## E3-G · Control de facturas por comercio

```text
[Leer AGENTS.md y documento 35 (sección 8)]

Objetivo: el reporte de facturas para el responsable de comercios.

Tareas:
1. /panel/comercios/facturacion: filtros por período y comercio; resumen por comercio
   (rpc_facturacion_comercios) con operaciones entregadas, financiado, facturado, conformes, con diferencia, sin
   factura y diferencia; y detalle por operación (rpc_facturacion_detalle) con fecha y hora, sucursal y
   dirección, afiliado y datos de la factura.
2. Resaltar las filas con diferencia o sin factura. Botón de exportación a Excel del lado del servidor.
3. Campo para comparar con la factura global del comercio: el usuario carga el importe de la factura global y la
   pantalla muestra la diferencia contra la suma de las individuales (cálculo en el servidor).
4. Capacidad facturacion.ver: el administrador de plataforma y los comercios no ven esta pantalla.

Evidencia requerida: capturas; archivo exportado; prueba de permisos.
```

## E3-H · Paneles por rol, seguridad y pruebas de punta a punta

```text
[Leer AGENTS.md y documentos 22, 26 y 35]

Objetivo: cerrar la Etapa 3.

Tareas:
1. Tableros por rol (el mismo panel, con lo que cada capacidad permite): secretaría (aprobaciones, recibos,
   convenios para imprimir), responsable de comercios (altas, facturas por controlar), comisión (indicadores de
   gestión, cuota social, facturas, cambios pendientes de aprobar), tesorería (planillas del mes).
2. Matriz de permisos automatizada con los roles nuevos: cada rol contra cada ruta y función.
3. Pruebas de punta a punta: invitar a una empresa; generar y enviar una planilla con cuota social y órdenes de compra;
   la empresa la ve y descarga; conciliar; generar el mes siguiente; generar los tres convenios de una operación.
4. Revisión de seguridad con el Agente Auditor: aislamiento entre empresas, datos mínimos del portal, secretos,
   registros sin datos personales, límites de intentos persistentes.
5. Informe final con evidencia: qué pasó, qué falló, qué queda pendiente.

Evidencia requerida: el informe con capturas, salidas de pruebas y lista de hallazgos por gravedad.
```

## Orden de ejecución

E3-A → E3-B → E3-C → E3-D → E3-E → E3-F → E3-G → E3-H.

E3-F queda **construido pero sin contenido** hasta recibir los PDF de la mutual. El resto puede completarse y probarse con datos de ensayo.
