# 27 · Etapa 2 — Operación, soporte, capacitación y aspectos legales

Versión 2 · diciembre de 2026 · **Actualizada con la reunión con Claudio (documento 30).** Cómo se usa el sistema todos los días, qué se hace cuando algo sale del camino, cómo se capacita a cada persona y qué tiene que resolver la mutual con su asesor antes de salir.

**Aviso:** los apartados legales son una lista de lo que hay que consultar y validar con un abogado. No son asesoramiento jurídico, y las referencias normativas deben ser confirmadas por el asesor de la mutual.

---

## 1. Quién hace qué

| Rol | Persona | Responsabilidades |
|---|---|---|
| Super administrador (mínimo dos personas) | A definir por la comisión | Aprobar cambios críticos, anular operaciones, administrar usuarios y roles |
| Secretaría | A definir | Afiliaciones, verificación de recibos, aprobación de operaciones, presupuestos y firmas en papel, importación de compromisos |
| Tesorería | A definir | Calendario, planes y parámetros (propone), liquidaciones, depósitos y conciliación |
| Administrador de plataforma | Ariel | Comercios, contenido público y actividad. **No ve** sueldos, recibos, montos de contado ni solicitudes de afiliación |
| Contador | Estudio contable | Lectura de liquidaciones y cuotas |
| Soporte técnico | Seba | Mantenimiento, correcciones, respaldos, monitoreo |
| Comercios | Administrador y vendedores de cada uno | Cotizar, entregar, registrar contado y órdenes |

**Principio de separación de tareas:** quien propone un cambio crítico no lo aprueba; quien verifica un recibo no tendría por qué cargar los sueldos en otra parte; el administrador de plataforma no accede a datos de personas.

## 2. Calendario operativo

### Todos los días

| Quién | Qué |
|---|---|
| Secretaría | Revisar la cola de aprobación y la de recibos; atender solicitudes de afiliación y de comercios; mirar «por vencer» |
| Comercios | Cotizar, entregar y, si corresponde, registrar contado |
| Seba | Revisar los avisos de monitoreo (errores, tareas programadas, WhatsApp con errores) |

### Todas las semanas

| Quién | Qué |
|---|---|
| Secretaría | Revisar el reporte de anomalías y los avisos de WhatsApp que quedaron en error |
| Tesorería | Revisar capacidad utilizada y operaciones entregadas sin factura (si el módulo de pagos está activo) |
| Seba | Revisar dependencias con vulnerabilidades y el estado de los respaldos |

### Cada mes (ejemplo con cierre de recibos el día 25)

| Cuándo | Quién | Qué |
|---|---|---|
| Hasta el cierre de cada empresa | Secretaría | Aprobar todo lo pendiente que deba entrar en el mes |
| Día de cierre (+1) | Tesorería | Generar la planilla de cada empresa y revisar las líneas |
| Ese mismo día | Tesorería y secretaría | Segunda persona revisa totales y casos grandes |
| Después | Tesorería | **Enviar** la planilla (confirmación explícita: bloquea las cuotas) y exportar Excel o PDF para la empresa |
| Cuando la empresa deposita | Tesorería | Registrar el depósito con su comprobante |
| Dentro de los 3 días hábiles | Tesorería | Conciliar por afiliado; las diferencias pasan al mes siguiente |
| Último día hábil | Tesorería | Revisar planillas con diferencias y casos de mora |
| Todos los meses | Secretaría | Revisar los recibos por vencer (45 días) y avisar a los afiliados |

### Cada año o cuando cambie algo

- Cargar los feriados del año siguiente.
- Revisar las tasas y los parámetros (se proponen y aprueba otra persona).
- Revisar los accesos: quién tiene qué rol, bajas de personal y de vendedores.
- Probar una restauración del respaldo.

## 3. Procedimientos

### 3.1 Alta de un afiliado
1. El afiliado se registra o la mutual lo carga (`/panel/afiliados`).
2. La secretaría verifica la identidad en persona o por videollamada y toma la foto.
3. Asigna la empresa y activa el acceso (clave temporal por WhatsApp o en mano; cambio obligatorio en el primer ingreso).
4. El afiliado sube el recibo; la secretaría lo verifica.

### 3.2 Compra con financiación (circuito normal)
El afiliado va al comercio → el vendedor lo identifica (QR o DNI), carga la compra, elige la financiación con él y la envía a la mutual → la secretaría aprueba, rechaza o modifica → el afiliado pasa por la mutual a firmar el convenio (ya generado) → al firmarse, el comercio recibe el aviso «Retiro habilitado» → el comercio valida el DNI, **carga la factura de la operación** y marca «Entregado». Cada paso genera su aviso.

**Si el afiliado llega a la mutual con un producto y el precio:** la secretaría carga la operación en la oficina (presupuesto) y sigue el mismo circuito.

**Afiliados en período de espera:** durante los primeros 3 meses desde el alta no figuran activos para financiar. La secretaría los puede ver con su fecha de habilitación.

### 3.3 Afiliado sin celular o sin la aplicación
No hace falta: el comercio lo identifica por DNI y gestiona la compra. Para una compra que se origina en la oficina, la secretaría carga el presupuesto, elige el plan en su nombre, imprime el convenio, lo hace firmar y sube el escaneo.

### 3.4 Recibo de sueldo vencido
A los 45 días el afiliado ve «Falta actualizar tu recibo» y no puede solicitar. La secretaría avisa por WhatsApp y verifica el nuevo recibo.

### 3.5 Qué pasa si una operación se aprueba y no se retira
Vence con el plazo de la autorización. Se liberan las cuotas reservadas y el afiliado recibe el aviso. Para reintentar hay que pedir una cotización nueva.

### 3.6 Cambio de producto o devolución

| Situación | Qué se hace |
|---|---|
| Antes de retirar | Se anula la operación (el vendedor descarta un borrador; una aprobada la anula quien tenga el permiso) con motivo. Se liberan las cuotas |
| Después de entregar y **antes** de enviar la primera planilla | Se anula (super admin) con motivo. Se liberan las cuotas programadas |
| Después de haber descontado cuotas | La anulación **libera solo las cuotas todavía no liquidadas**. Lo ya descontado **se resuelve fuera del sistema** (devolución al afiliado o compensación) y se deja constancia en las observaciones de la operación |

**Limitación a saber:** la versión actual no tiene una función de reintegros. Si las devoluciones con cuotas ya descontadas son frecuentes, hay que pedir ese cambio (sección 7).

### 3.7 Baja laboral o cambio de empresa con cuotas pendientes
Las cuotas ya generadas **permanecen asociadas a la empresa original**. El cambio de empresa del afiliado afecta solo a las operaciones nuevas.

| Situación | Qué se hace |
|---|---|
| El afiliado cambia de empresa con convenio | La secretaría actualiza su empresa y registra la situación; se coordina con ambas empresas el traspaso del descuento. Las cuotas anteriores se cobran por el medio que acuerde la mutual |
| El afiliado queda sin empleo | Cobro directo por un plan de pagos acordado, fuera del sistema; se registra en observaciones. Suspender nuevas operaciones |

**Limitación:** hoy el sistema no mueve cuotas de una empresa a otra ni gestiona el cobro directo. Es un tema para definir con la mutual (documento 23, decisión 15) y, si se vuelve frecuente, pedir el desarrollo.

### 3.7 bis. Control de las facturas de los comercios

Antes, el comercio mandaba una factura única por el total de lo que compraron varios afiliados y la mutual no podía saber quién compró qué. Ahora **cada operación entregada tiene su factura individual** (número, fecha, importe y archivo), cargada por el comercio al entregar.

1. El comercio factura **el valor del producto** (que es lo financiado, si no hay anticipo).
2. El sistema compara el importe de la factura con lo financiado. Si coincide queda «conforme»; si no, «con diferencia» y se resuelve con el comercio.
3. Al final del período, el responsable de comercios revisa el reporte «Facturación por comercio» y lo cruza con la factura global que el comercio presente. **Las dos sumas deben coincidir.**
4. Una operación sin factura no puede marcarse como entregada: no hay operaciones entregadas sin respaldo.

### 3.8 Planilla con un error después de enviada
No se regenera. Se corrige con la **diferencia que se arrastra** a la planilla siguiente, se avisa a la empresa y se deja constancia. La auditoría guarda todo.

### 3.9 Diferencias de conciliación
Si la empresa depositó menos o descontó mal:
1. Conciliar con lo realmente depositado, afiliado por afiliado.
2. Las cuotas se aplican de la más antigua a la más reciente.
3. Lo que falta queda como diferencia con su motivo y pasa a la planilla del mes siguiente.
4. Tesorería reclama a la empresa con el reporte de la liquidación.

### 3.10 Cambio de tasas o de reglas
Tesorería **propone**, otra persona **aprueba** y se elige la fecha de entrada en vigencia. Las operaciones ya solicitadas conservan sus condiciones. Se simula antes con el simulador del panel.

### 3.11 Un comercio nuevo o que se da de baja
- Alta: solicitud pública → aprobación del administrador de plataforma o la secretaría → publicación → activación de la cuenta del contacto → habilitar planes y topes.
- Baja: se pone en estado «baja» (deja de ofrecerse y de recibir operaciones nuevas). Las operaciones en curso se completan o se anulan con motivo.

### 3.12 Cierre de una empresa o fin de un convenio
Se deshabilita la empresa para nuevas operaciones y se mantiene la liquidación de las cuotas pendientes hasta cobrarlas.

### 3.13 Sospecha de fraude
1. Suspender al afiliado o al comercio (la base rechaza nuevas operaciones).
2. Revisar la auditoría y la actividad de credenciales.
3. Anular las operaciones sospechosas con motivo.
4. Conservar la evidencia y consultar al asesor.

## 4. Incidentes y soporte

### 4.1 Gravedad y tiempos de respuesta

| Gravedad | Ejemplo | Primera respuesta | Resolución objetivo |
|---|---|---|---|
| **Crítica** | No se puede operar, un dato se muestra a quien no corresponde, un cálculo es incorrecto | 2 horas hábiles | El mismo día o contención inmediata |
| **Alta** | Una función principal no anda (firma, conciliación) | 4 horas hábiles | 1 día hábil |
| **Media** | Un rodeo posible | 1 día hábil | 5 días hábiles |
| **Baja** | Texto, estética, consulta | 2 días hábiles | Próxima actualización |

Estos tiempos son una propuesta para incluir en el contrato; fuera del horario hábil, la atención es a criterio de la mutual y de Seba.

### 4.2 Canal de soporte
Un único canal (WhatsApp de soporte o correo) con un formulario simple: quién, qué pantalla, qué hizo, qué esperaba, captura. La primera línea es la secretaría (consultas de uso); Seba atiende lo técnico.

### 4.3 Respaldos y recuperación
- Plan de Supabase con **respaldos diarios y recuperación a un punto en el tiempo**.
- Probar una restauración en un proyecto aparte al menos una vez por trimestre, y registrar el resultado.
- Los comprobantes, recibos y facturas viven en Storage: confirmar que están incluidos en la política de respaldo.
- Tener a mano una **copia mensual exportada** de las planillas y las conciliaciones, en una carpeta de la mutual.

### 4.4 Seguridad operativa
- Segundo factor obligatorio para todo el personal.
- Revisión mensual de accesos y baja inmediata al terminar un vínculo.
- Rotación de claves de servicio y de secretos ante cualquier sospecha.
- Las cuentas de Supabase, el dominio y el hosting **a nombre de la mutual**, con Seba como colaborador.
- Nunca compartir contraseñas por WhatsApp.

### 4.5 Indicadores para mirar cada mes
Tiempo de aprobación; porcentaje de solicitudes aprobadas, rechazadas y vencidas; cuotas cobradas contra esperadas por empresa; diferencias de liquidación; avisos de WhatsApp fallidos; incidentes y su tiempo de resolución.

## 5. Capacitación

| Quién | Qué aprende | Formato | Duración | Material |
|---|---|---|---|---|
| Secretaría | Recibos, aprobación, contraoferta, presupuesto en la oficina, firma en papel, compromisos anteriores | Práctica guiada en el entorno de ensayo con los escenarios del documento 26 | 2 sesiones de 2 horas | Guía de 4 páginas con capturas; tarjeta de atajos |
| Tesorería | Planes y tasas, calendario, liquidación, depósito, conciliación, diferencias | Práctica con una liquidación completa | 2 sesiones de 2 horas | Guía paso a paso del cierre mensual |
| Comercios | Escanear, cotizar, validar DNI, entregar, contado, órdenes | Presencial, en el mostrador | 45 minutos por comercio | Cartel con el QR y cuatro pasos; videos de 2 minutos; contacto de soporte |
| Afiliados | Credencial, elegir cuotas, firmar, ver sus cuotas | Video de 2 minutos por WhatsApp; atención en la oficina | — | Guía de una página con capturas y preguntas frecuentes |
| Ariel | Comercios, contenido, actividad, solicitudes de comercios | Práctica | 1 sesión de 1 hora | Guía corta |

**Regla práctica:** nadie opera en producción sin haber hecho antes el escenario completo en el entorno de ensayo.

## 6. Aspectos legales a validar

Cada punto debe quedar resuelto, por escrito, con el asesor legal de la mutual (que hoy no existe y hay que contratar).

### 6.1 Servicio de financiación
- **Contradicciones del contrato de mutuo:** las tasas, el cálculo «sobre saldos de capital» y el «84% nominal anual» no coinciden con lo que se calcula (documento 39, sección 3). **No aprobar las plantillas de los documentos hasta que el asesor las revise.**
- **Costo financiero:** con el esquema informado por la mutual (interés simple mensual de 3%, 5% y 7% según el tramo), el costo mensual efectivo llega a cerca de 11% en 12 cuotas (documento 30, H-01). Es el punto que más conviene validar con el asesor.
- **Encuadre del servicio** como ayuda económica mutual y requisitos de la autoridad de control (INAES): autorización, reglamentos aprobados, informes.
- **Tasas, costo financiero total e información previa** al afiliado: qué debe mostrarse y cómo, conforme a la normativa de defensa del consumidor sobre operaciones de crédito para consumo (la Ley 24.240 trata la información obligatoria en financiaciones).
- **Publicidad:** la mutual no puede publicar «cuotas sin interés»; el sistema ya evita mencionar financiación en las pantallas públicas durante la Etapa 1.
- **Interés y método de cálculo** elegidos (documento 23, decisión 1) y su coherencia con lo informado al afiliado.
- **Obligaciones ante la UIF** (prevención de lavado de activos) si las hubiera para la mutual.

### 6.2 Descuento por recibo de sueldo
- **Convenio con cada empresa** (agente de retención): formato de la planilla, plazos de depósito y responsabilidad por errores.
- **Autorización de descuento:** texto del documento, que el afiliado acepta y la empresa reconoce.
- **Límites legales a los descuentos sobre remuneraciones** y la base de cálculo del 20% (documento 23, decisión 2).
- **Firma electrónica:** valor probatorio de la aceptación con código por WhatsApp frente a la firma en papel, y aceptación de cada empresa. Mientras no esté resuelto, se usa el papel.

### 6.3 Datos personales (Ley 25.326)
- Aviso de privacidad ampliado a los datos de **sueldo, recibos y deuda**, con finalidad, destinatarios (empresas, comercios, contador), derechos de acceso y rectificación.
- **Inscripción de la base de datos** en el registro de la autoridad de aplicación, si corresponde.
- **Plazos de conservación:** recibos, solicitudes rechazadas, registros de uso, auditoría.
- **Planilla para la empresa:** contiene el DNI y los importes; debe estar contemplada en el consentimiento.
- **Encargado del tratamiento:** el contrato con Seba debe incluir las obligaciones de confidencialidad y seguridad como encargado de los datos de la mutual.
- Mensajes de WhatsApp sin datos sensibles (ya cumplido por diseño).

### 6.4 Comercios
- **Convenio de adhesión** digital o en papel: descuento, condiciones, uso de la credencial, obligación de validar el DNI, manejo de datos.
- Si se activa el módulo de pagos: plazo de pago, facturación, retenciones y descuento por pronto pago.

### 6.5 Contrato entre Seba y la mutual (por etapa)

| Tema | Qué debe decir |
|---|---|
| Alcance | La lista de entregables de la etapa (documentos 23 a 29) y lo que queda afuera |
| Aceptación | Se acepta con el documento 26 firmado (UAT y ensayo en paralelo) |
| Precio y pagos | Un precio por etapa, con pago **antes** de activar los módulos de dinero real |
| Mantenimiento | Cuota mensual, qué incluye (hosting técnico, respaldos, soporte, correcciones) y qué no |
| Soporte | Horarios, tiempos de respuesta por gravedad (sección 4.1) |
| Titularidad | Las cuentas (Supabase, dominio, hosting, WhatsApp) **a nombre de la mutual** |
| Propiedad intelectual | Licencia de uso del sistema a la mutual y qué pasa con el código |
| Cambios de alcance | Por escrito, con su presupuesto |
| Confidencialidad y datos | Encargado del tratamiento, medidas de seguridad, avisos de incidentes |
| Responsabilidad | Límites razonables; el cálculo es auditable y probado, pero la decisión de aprobar es de la mutual |
| Salida | Entrega del código y de la documentación si el contrato termina |
| Acuerdo entre las partes | Un acuerdo escrito entre Seba, Ariel y la mutual sobre roles y compensación |

## 7. Limitaciones conocidas y posibles pedidos

| # | Limitación | Impacto | Cuándo pedir el cambio |
|---|---|---|---|
| 1 | No hay función de reintegros de cuotas ya descontadas | Las devoluciones tardías se resuelven fuera del sistema | Si son frecuentes |
| 2 | Las cuotas no cambian de empresa ni hay cobro directo | Bajas laborales y cambios de empresa se gestionan a mano | Si son frecuentes |
| 3 | La aprobación automática no existe (solo manual y «un clic») | Más trabajo para la secretaría | Tras 2 o 3 meses de operación estable |
| 4 | Las órdenes por monto usan el plazo común de las autorizaciones | Sin plazo propio | Si la mutual lo pide |
| 5 | No hay intereses punitorios ni gestión de mora | Las diferencias solo se arrastran | Si la mutual quiere gestionar mora |
| 6 | El pago a comercios y las promociones están apagados | Se manejan por fuera | Cuando la mutual lo defina |
| 7 | **Cancelación anticipada con descuento por los servicios no prestados** (cláusula quinta del mutuo) | No hay función: se calcula a mano | Si la mutual la quiere en el sistema |
| 8 | **Mora con interés punitorio** (tasa activa del Banco Nación) y **desvinculación laboral** (cláusula sexta) | No hay función: seguimiento manual | Idem |

## 8. Lista de lo que debe estar firmado antes de la Ola 1

- [ ] Contrato por etapa entre Seba y la mutual.
- [ ] Acuerdo entre Seba, Ariel y la mutual.
- [ ] Cuentas de Supabase, dominio y WhatsApp a nombre de la mutual.
- [ ] Asesor legal contratado, con el texto de la autorización y las tasas validados.
- [ ] Aviso de privacidad ampliado publicado.
- [ ] Convenio con cada empresa del piloto (descuento, planilla, plazos).
- [ ] Convenio de adhesión de los comercios del piloto.
- [ ] Decisiones del documento 23 (sección 3.1) confirmadas por escrito.
- [ ] Documento 26 de conformidad firmado para pasar de la Ola 0 a la 1.
