# SQL 08 · Datos de demostración (ficticios)

Rubros, empresas, comercios con su descuento de credencial, plan con las tasas informadas, afiliados, funciones para cargar los escenarios y funciones para prender y apagar módulos en la demostración (`demo_etapa(1)` y `demo_etapa(2)`). No incluye promociones. No usar en producción real.

- Orden de ejecución: SQL 01 a 07 son de producción y se ejecutan en orden. SQL 08 (demo) y SQL 09 (pruebas) son solo para proyectos de prueba o demostración.
- Cómo correrlo: Supabase → SQL Editor → pegar el bloque completo → Run. Si el editor corta por tamaño, ejecutarlo por secciones (cada sección está separada por una línea de guiones).
- Estado: probado en PostgreSQL 16 con simulación de `auth` y `storage` (ver `15_AUDITORIA_CRUZADA.md`). Tamaño: 312 líneas.

```sql
-- =====================================================================
-- MÓDULO 08 · DATOS DE DEMOSTRACIÓN (TODOS FICTICIOS)
-- No ejecutar en producción real. Sirve para mostrar el sistema a la mutual.
-- Pasos:
--   1) Ejecutar este módulo.
--   2) Crear en Supabase Auth los usuarios demo (lista en demo_preparar_usuarios).
--   3) select demo_preparar_usuarios();   -- asigna roles y vincula afiliados
--   4) select demo_verificar_recibos();   -- la secretaría demo verifica 4 recibos
--   5) select demo_cargar_escenarios();   -- crea 3 solicitudes de ejemplo
-- Requiere módulos 01 a 07.
-- =====================================================================

set app.seed = 'on';     -- carga inicial: omite el doble control solo durante este script

-- ---------------------------------------------------------------------
-- 1. Catálogos: rubros (tomados del sitio actual), empresas, calendario
-- ---------------------------------------------------------------------
insert into rubros (nombre, slug, orden) values
  ('Art. Hogar','art-hogar',1), ('Automotor - Motos','automotor-motos',2), ('Camping - Pesca','camping-pesca',3),
  ('Salones y Fiestas','salones-fiestas',4), ('Construcción','construccion',5), ('Deportes','deportes',6),
  ('Educación','educacion',7), ('Gastronomía','gastronomia',8), ('Indumentaria','indumentaria',9),
  ('Joyerías','joyerias',10), ('Librerías','librerias',11), ('Ópticas','opticas',12),
  ('Profesionales','profesionales',13), ('Salud - Belleza','salud-belleza',14), ('Servicios','servicios',15),
  ('Tecnología','tecnologia',16), ('Turismo','turismo',17), ('Varios','varios',18)
on conflict do nothing;

insert into empresas (nombre, cierre_dia, deposito_dia, contacto_nombre) values
  ('Transportes Demo S.A.', 20, 5, 'Contacto Demo'),
  ('Limpieza Demo S.R.L.',  25, 5, 'Contacto Demo');

insert into feriados (fecha, descripcion) values
  ('2026-12-08','Inmaculada Concepción (demo)'),
  ('2026-12-25','Navidad (demo)'),
  ('2027-01-01','Año Nuevo (demo)');

-- ---------------------------------------------------------------------
-- 2. Comercios ficticios y sus sucursales
-- ---------------------------------------------------------------------
insert into comercios (razon_social, nombre_fantasia, rubro_id, descripcion, telefono) values
  ('Hogar Demo S.A.',  'Hogar Demo',  (select id from rubros where slug = 'art-hogar'),    'Electrodomésticos y muebles (comercio ficticio)', '0291-0000001'),
  ('Tecno Demo S.R.L.','Tecno Demo',  (select id from rubros where slug = 'tecnologia'),   'Computación y celulares (comercio ficticio)',     '0291-0000002'),
  ('Corralón Demo',    'Corralón Demo',(select id from rubros where slug = 'construccion'),'Materiales de construcción (comercio ficticio)',   '0291-0000003'),
  ('Moda Demo S.A.',   'Moda Demo',   (select id from rubros where slug = 'indumentaria'), 'Ropa y calzado (comercio ficticio)',              '0291-0000004'),
  ('Óptica Demo',      'Óptica Demo', (select id from rubros where slug = 'opticas'),      'Anteojos y lentes (comercio ficticio)',           '0291-0000005');

insert into sucursales (comercio_id, nombre, direccion) values
  ((select id from comercios where nombre_fantasia = 'Hogar Demo'),    'Centro',       'Calle Demo 100'),
  ((select id from comercios where nombre_fantasia = 'Hogar Demo'),    'Norte',        'Avenida Demo 2000'),
  ((select id from comercios where nombre_fantasia = 'Tecno Demo'),    'Casa central', 'Calle Demo 200'),
  ((select id from comercios where nombre_fantasia = 'Corralón Demo'), 'Principal',    'Ruta Demo km 5'),
  ((select id from comercios where nombre_fantasia = 'Moda Demo'),     'Centro',       'Calle Demo 300'),
  ((select id from comercios where nombre_fantasia = 'Moda Demo'),     'Shopping',     'Shopping Demo, local 12'),
  ((select id from comercios where nombre_fantasia = 'Óptica Demo'),   'Única',        'Calle Demo 400');

-- ---------------------------------------------------------------------
-- 3. Parámetros de demostración y plan con las tasas informadas por la mutual
-- ---------------------------------------------------------------------
insert into parametros_valor (clave, valor, version, estado, vigente_desde, motivo) values
  ('anticipo.habilitado',   'true'::jsonb, 1, 'aprobado', '2026-01-01', 'Demo: permite ver la contraoferta por anticipo'),
  ('modulo.financiacion',   'true'::jsonb, 1, 'aprobado', '2026-01-01', 'Demo: etapa 2 encendida'),
  ('modulo.compras_contado','true'::jsonb, 1, 'aprobado', '2026-01-01', 'Demo: etapa 2 encendida'),
  ('modulo.liquidaciones',  'true'::jsonb, 1, 'aprobado', '2026-01-01', 'Demo: etapa 2 encendida'),
  ('modulo.pagos_comercio', 'true'::jsonb, 1, 'aprobado', '2026-01-01', 'Demo: pagos a comercios encendidos para la prueba');

insert into plan_familias (codigo, nombre, descripcion) values
  ('GENERAL', 'Plan general', 'Tasas informadas por la mutual: 3%, 5% y 7% mensual según cantidad de cuotas');

-- Versión 1 (activa): interés simple sobre el precio de lista
insert into planes (codigo, version, metodo, monto_min_centavos, cuotas_min, cuotas_max,
                    anticipo_permitido, estado, vigente_desde, motivo)
values ('GENERAL', 1, 'simple_sobre_lista', 1000000, 1, 12, true, 'aprobado', '2026-01-01',
        'Demo: interés simple sobre el precio de lista');
insert into plan_tramos (plan_id, cuotas_desde, cuotas_hasta, tasa_bps)
select p.id, t.d, t.h, t.b from planes p,
  (values (1,3,300), (4,6,500), (7,12,700)) as t(d, h, b)
where p.codigo = 'GENERAL' and p.version = 1;

-- Versión 2 (borrador): cuota fija francesa, para compararla lado a lado en la demo
insert into planes (codigo, version, metodo, monto_min_centavos, cuotas_min, cuotas_max,
                    anticipo_permitido, estado, vigente_desde, motivo)
values ('GENERAL', 2, 'cuota_fija_francesa', 1000000, 1, 12, true, 'borrador', '2026-01-01',
        'Demo: alternativa para comparar métodos');
insert into plan_tramos (plan_id, cuotas_desde, cuotas_hasta, tasa_bps)
select p.id, t.d, t.h, t.b from planes p,
  (values (1,3,300), (4,6,500), (7,12,700)) as t(d, h, b)
where p.codigo = 'GENERAL' and p.version = 2;

-- Descuento de contado con credencial (se muestra en el escaneo y en el sitio público)
update comercios set descuento_credencial_bps = d.bps, descuento_credencial_detalle = d.det
from (values ('Hogar Demo', 1000, '10% pagando en efectivo'), ('Tecno Demo', 800, '8% pagando en efectivo'),
             ('Corralón Demo', 500, '5% en efectivo'), ('Moda Demo', 1500, '15% pagando en efectivo'),
             ('Óptica Demo', 1000, '10% en armazones')) as d(nombre, bps, det)
where comercios.nombre_fantasia = d.nombre;

-- ---------------------------------------------------------------------
-- 4. Opciones de pago por comercio (herencia comercio → sucursal)
-- ---------------------------------------------------------------------
insert into comercio_planes (comercio_id, plan_codigo, habilitado)
select id, 'GENERAL', true from comercios;
update comercio_planes set cuotas_max = 6
 where comercio_id = (select id from comercios where nombre_fantasia = 'Moda Demo');
update comercio_planes set tope_operacion_centavos = 200000000
 where comercio_id = (select id from comercios where nombre_fantasia = 'Corralón Demo');
-- Ejemplo de sobrescritura por sucursal: la sucursal Norte de Hogar Demo ofrece hasta 6 cuotas
insert into comercio_planes (comercio_id, sucursal_id, plan_codigo, habilitado, cuotas_max)
select c.id, s.id, 'GENERAL', true, 6 from comercios c join sucursales s on s.comercio_id = c.id
 where c.nombre_fantasia = 'Hogar Demo' and s.nombre = 'Norte';

insert into comercio_condiciones (comercio_id, descuento_pronto_pago_bps, tope_mensual_centavos, vigente_desde)
select c.id, d.bps, d.tope, '2026-01-01'
from comercios c join (values ('Hogar Demo', 500, null::bigint), ('Tecno Demo', 600, null),
                              ('Corralón Demo', 400, 500000000), ('Moda Demo', 800, null),
                              ('Óptica Demo', 700, null)) as d(nombre, bps, tope)
  on d.nombre = c.nombre_fantasia;

-- ---------------------------------------------------------------------
-- 5. Promociones: NO se cargan datos de ejemplo.
-- La mutual informó que no puede publicitar cuotas sin interés. El motor de
-- promociones existe, pero queda sin uso hasta que la mutual lo pida.
-- ---------------------------------------------------------------------

-- ---------------------------------------------------------------------
-- 6. Plantilla legal DE DEMOSTRACIÓN (la debe reemplazar el asesor legal)
-- ---------------------------------------------------------------------
insert into plantillas (tipo, codigo, version, cuerpo, estado, vigente_desde, motivo) values
('autorizacion_descuento', 'default', 1,
$tpl$AUTORIZACIÓN DE DESCUENTO POR RECIBO DE SUELDO
*** TEXTO DE DEMOSTRACIÓN: debe ser reemplazado por el texto que apruebe el asesor legal de la mutual ***

Operación N.º {{nro_operacion}} — {{fecha}}

Yo, {{afiliado_nombre}}, DNI {{afiliado_dni}}, empleado/a de {{empresa}}, autorizo a la Asociación Mutual Unidad 1º de Noviembre a descontar de mis haberes {{cuotas_n}} cuotas de {{cuota_estandar}} (total a pagar {{total_a_pagar}}), desde la liquidación {{mes_primera_cuota}} hasta la liquidación {{mes_ultima_cuota}}, por la compra realizada en {{comercio}} ({{sucursal}}): {{descripcion}}.

Precio de lista: {{precio_lista}}. Anticipo: {{anticipo}}. Monto financiado: {{monto_financiado}}.
Tasa mensual: {{tasa_mensual_pct}}%. Costo financiero total efectivo anual: {{cft_tea_pct}}%.

Esta autorización vence el {{vencimiento}} si no se utiliza.$tpl$,
'aprobado', '2026-01-01', 'Texto de demostración');

-- ---------------------------------------------------------------------
-- 7. Afiliados ficticios (DNI 90000001 a 90000006) y un familiar
-- ---------------------------------------------------------------------
insert into afiliados (nro_afiliado, dni, nombre, apellido, telefono_whatsapp, empresa_id, fecha_alta)
select 'D-000' || n, '9000000' || n, nom, 'Demo', '29100000' || lpad(n::text, 2, '0'),
       (select id from empresas where nombre = case when n % 2 = 1 then 'Transportes Demo S.A.' else 'Limpieza Demo S.R.L.' end),
       current_date - 400
from (values (1,'Ana'), (2,'Bruno'), (3,'Carla'), (4,'Diego'), (5,'Elena'), (6,'Fabián')) as v(n, nom);

insert into grupo_familiar (afiliado_id, nombre, apellido, dni, parentesco, puede_retirar)
select id, 'Luis', 'Demo', '90100001', 'Hijo', true from afiliados where dni = '90000001';

-- Recibos pendientes de verificación (la secretaría demo verifica 4 de los 6)
insert into recibos_sueldo (afiliado_id, empresa_id, periodo, archivo_path)
select a.id, a.empresa_id, date_trunc('month', current_date)::date, 'demo/recibo-' || a.dni || '.pdf'
from afiliados a where a.dni like '9000000%';

set app.seed = 'off';

-- ---------------------------------------------------------------------
-- 8. Funciones de demostración
-- ---------------------------------------------------------------------
-- Usuarios que hay que crear antes en Supabase Auth (cualquier contraseña):
--   demo.superadmin@demo.local   demo.secretaria@demo.local   demo.tesoreria@demo.local
--   demo.plataforma@demo.local   demo.admin.hogar@demo.local  demo.vendedor.hogar@demo.local
--   demo.vendedor.tecno@demo.local
--   demo.afiliado1@demo.local (DNI 90000001)  demo.afiliado2@demo.local (90000002)
--   demo.afiliado3@demo.local (90000003)
create or replace function demo_como(p_email text) returns uuid
language plpgsql as $$
declare v uuid;
begin
  select id into v from auth.users where email = p_email;
  if v is null then raise exception 'DEMO_USUARIO_FALTANTE: cree % en Supabase Auth', p_email; end if;
  perform set_config('request.jwt.claim.sub', v::text, true);
  perform set_config('request.jwt.claims', json_build_object('sub', v, 'role', 'authenticated')::text, true);
  return v;
end $$;

create or replace function demo_preparar_usuarios() returns text
language plpgsql security definer set search_path = public, pg_temp as $$
declare r record; v uuid; v_n int := 0;
begin
  for r in select * from (values
      ('demo.superadmin@demo.local',      'Sofía',  'Superadmin', 'super_admin',      null, null),
      ('demo.secretaria@demo.local',      'Sara',   'Secretaría', 'secretaria',       null, null),
      ('demo.tesoreria@demo.local',       'Tomás',  'Tesorería',  'tesoreria',        null, null),
      ('demo.plataforma@demo.local',      'Ariel',  'Plataforma', 'admin_plataforma', null, null),
      ('demo.admin.hogar@demo.local',     'Hugo',   'Hogar',      'admin_comercio',   'Hogar Demo', null),
      ('demo.vendedor.hogar@demo.local',  'Valeria','Hogar',      'vendedor',         'Hogar Demo', 'Centro'),
      ('demo.vendedor.tecno@demo.local',  'Tadeo',  'Tecno',      'vendedor',         'Tecno Demo', 'Casa central')
    ) as t(email, nombre, apellido, rol, comercio, sucursal)
  loop
    select id into v from auth.users where email = r.email;
    continue when v is null;
    insert into perfiles (id, nombre, apellido) values (v, r.nombre, r.apellido) on conflict (id) do nothing;
    insert into usuario_rol (usuario_id, rol, comercio_id, sucursal_id)
    values (v, r.rol,
            (select id from comercios where nombre_fantasia = r.comercio),
            (select s.id from sucursales s join comercios c on c.id = s.comercio_id
              where c.nombre_fantasia = r.comercio and s.nombre = r.sucursal))
    on conflict do nothing;
    v_n := v_n + 1;
  end loop;

  for r in select * from (values
      ('demo.afiliado1@demo.local','90000001'), ('demo.afiliado2@demo.local','90000002'),
      ('demo.afiliado3@demo.local','90000003')) as t(email, dni)
  loop
    select id into v from auth.users where email = r.email;
    continue when v is null;
    perform fn_vincular_afiliado((select id from afiliados where dni = r.dni), v);
    v_n := v_n + 1;
  end loop;
  return v_n || ' usuarios demo preparados';
end $$;

create or replace function demo_verificar_recibos() returns text
language plpgsql security definer set search_path = public, pg_temp as $$
declare r record; v_n int := 0;
begin
  perform demo_como('demo.secretaria@demo.local');
  for r in select rs.id, a.dni from recibos_sueldo rs join afiliados a on a.id = rs.afiliado_id
           where rs.estado = 'pendiente' and a.dni in ('90000001','90000002','90000003','90000004') loop
    perform rpc_verificar_recibo(r.id, case r.dni
      when '90000001' then 80000000 when '90000002' then 70000000
      when '90000003' then 90000000 else 65000000 end);
    v_n := v_n + 1;
  end loop;
  return v_n || ' recibos verificados (quedan 2 pendientes de ejemplo)';
end $$;

create or replace function demo_cargar_escenarios() returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
declare
  v_suc_hogar uuid; v_suc_tecno uuid; v_plan uuid; v_op uuid; v_prev uuid; v_res jsonb := '{}'::jsonb;
  a1 uuid; a2 uuid; a3 uuid;
begin
  select id into v_plan from planes where codigo = 'GENERAL' and estado = 'aprobado' limit 1;
  select s.id into v_suc_hogar from sucursales s join comercios c on c.id = s.comercio_id
   where c.nombre_fantasia = 'Hogar Demo' and s.nombre = 'Centro';
  select s.id into v_suc_tecno from sucursales s join comercios c on c.id = s.comercio_id
   where c.nombre_fantasia = 'Tecno Demo';
  select id into a1 from afiliados where dni = '90000001';
  select id into a2 from afiliados where dni = '90000002';
  select id into a3 from afiliados where dni = '90000003';

  -- Escenario 2 previo (afiliado 2): compra anterior de 250.000 en 3 cuotas, ya aprobada
  perform demo_como('demo.vendedor.hogar@demo.local');
  v_prev := rpc_crear_operacion(a2, v_suc_hogar, '[{"descripcion":"Heladera (compra anterior)","cantidad":1,"precio_unitario_centavos":25000000}]');
  perform demo_como('demo.afiliado2@demo.local');
  perform rpc_solicitar(v_prev, v_plan, 3);
  perform demo_como('demo.secretaria@demo.local');
  perform rpc_aprobar(v_prev, 'Demo: compra anterior');

  -- Escenario 1: aprobación directa (afiliado 1, 600.000 en 6 cuotas)
  perform demo_como('demo.vendedor.hogar@demo.local');
  v_op := rpc_crear_operacion(a1, v_suc_hogar, '[{"descripcion":"Lavarropas","cantidad":1,"precio_unitario_centavos":60000000}]');
  perform demo_como('demo.afiliado1@demo.local');
  perform rpc_solicitar(v_op, v_plan, 6);
  v_res := v_res || jsonb_build_object('escenario_1_aprobable', v_op);

  -- Escenario 2: rechazo por capacidad con contraoferta (afiliado 3, 1.500.000 en 12 cuotas)
  perform demo_como('demo.vendedor.tecno@demo.local');
  v_op := rpc_crear_operacion(a3, v_suc_tecno, '[{"descripcion":"Notebook","cantidad":1,"precio_unitario_centavos":150000000}]');
  perform demo_como('demo.afiliado3@demo.local');
  perform rpc_solicitar(v_op, v_plan, 12);
  v_res := v_res || jsonb_build_object('escenario_2_no_entra', v_op);

  -- Escenario 3: compromiso previo mes a mes (afiliado 2, 400.000 en 6 cuotas)
  perform demo_como('demo.vendedor.hogar@demo.local');
  v_op := rpc_crear_operacion(a2, v_suc_hogar, '[{"descripcion":"Juego de living","cantidad":1,"precio_unitario_centavos":40000000}]');
  perform demo_como('demo.afiliado2@demo.local');
  perform rpc_solicitar(v_op, v_plan, 6);
  v_res := v_res || jsonb_build_object('escenario_3_mes_a_mes', v_op);

  perform set_config('request.jwt.claim.sub', '', true);
  perform set_config('request.jwt.claims', '', true);
  return v_res;
end $$;

-- ---------------------------------------------------------------------
-- 9. Interruptores de la demostración
-- Cambia un módulo al instante (sin doble control: solo para la demo).
--   select demo_set_modulo('financiacion', false);
--   select demo_etapa(1);   -- solo identidad y credencial (financiación, pagos y liquidaciones apagados)
--   select demo_etapa(2);   -- financiación, contado y liquidaciones encendidos; pagos a comercios apagados
-- ---------------------------------------------------------------------
create or replace function demo_set_modulo(p_modulo text, p_valor boolean) returns void
language plpgsql security definer set search_path = public, pg_temp as $$
declare v_clave text := 'modulo.' || p_modulo; v_ver int;
begin
  perform set_config('app.seed', 'on', true);
  select coalesce(max(version), 0) + 1 into v_ver from parametros_valor where clave = v_clave;
  update parametros_valor set vigente_hasta = now()
   where clave = v_clave and estado = 'aprobado' and vigente_hasta is null;
  insert into parametros_valor (clave, valor, version, estado, vigente_desde, motivo)
  values (v_clave, to_jsonb(p_valor), v_ver, 'aprobado', now(), 'Demo');
  perform set_config('app.seed', 'off', true);
end $$;

create or replace function demo_etapa(p_etapa int) returns text
language plpgsql security definer set search_path = public, pg_temp as $$
begin
  perform demo_set_modulo('credencial_qr', true);
  perform demo_set_modulo('registro_uso_credencial', true);
  perform demo_set_modulo('financiacion', p_etapa >= 2);
  perform demo_set_modulo('compras_contado', p_etapa >= 2);
  perform demo_set_modulo('liquidaciones', p_etapa >= 2);
  perform demo_set_modulo('pagos_comercio', false);
  perform demo_set_modulo('promociones', false);
  return 'Demo en etapa ' || p_etapa;
end $$;
```
