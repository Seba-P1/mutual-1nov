# SQL 09 · Pruebas automáticas

222 verificaciones del cálculo, el flujo completo, la seguridad, el control de cambios, los interruptores de módulo, el contado, el uso de credencial, las solicitudes de registro y los permisos. Ejecutar solo en una base de prueba. Con el módulo 10 (Etapa 2) aplicado también pasan todas. Versión 2: la prueba de liquidaciones apagadas ya no depende de la fecha de hoy.

- Orden de ejecución: SQL 01 a 07 (Etapa 1), SQL 10 (Etapa 2) y después SQL 12 (configuración inicial) son de producción y se ejecutan en ese orden. SQL 08 (demo), SQL 09 y SQL 11 (pruebas) son solo para proyectos de prueba o demostración.
- Cómo correrlo: Supabase → SQL Editor → pegar el bloque completo → Run. Si el editor corta por tamaño, ejecutarlo por secciones (cada sección está separada por una línea de guiones).
- Estado: probado en PostgreSQL 16 con simulación de `auth` y `storage`. Tamaño: 1027 líneas.

```sql
-- =====================================================================
-- MÓDULO 09 · PRUEBAS AUTOMÁTICAS
-- Ejecutar en una base de PRUEBA con los módulos 01 a 08 ya aplicados.
-- Cada prueba imprime "OK ..." o aborta con "FALLÓ ...".
-- En Supabase, crear antes los usuarios demo en Auth (ver módulo 07).
-- Si se corre sobre Supabase, borrar el bloque 0 (usuarios de prueba) y crear los usuarios por Auth.
-- =====================================================================

-- Auxiliares de prueba
create or replace function t_ok(p boolean, m text) returns void
language plpgsql as $$
begin
  if not coalesce(p, false) then raise exception 'FALLÓ: %', m; end if;
  raise notice 'OK  %', m;
end $$;

create or replace function t_falla(p_sql text, p_patron text, p_msg text) returns void
language plpgsql as $$
begin
  begin
    execute p_sql;
  exception when others then
    if sqlerrm ilike '%' || p_patron || '%' then
      raise notice 'OK  % (error esperado: %)', p_msg, p_patron;
      return;
    end if;
    raise exception 'FALLÓ (%): error inesperado: %', p_msg, sqlerrm;
  end;
  raise exception 'FALLÓ (%): se esperaba un error con "%"', p_msg, p_patron;
end $$;

grant execute on function t_ok(boolean, text), t_falla(text, text, text) to anon, authenticated;

-- Ejecuta el circuito completo hasta "pagada" para un afiliado demo (1, 2 o 3)
create or replace function t_flujo(
  p_afiliado_n int, p_precio bigint, p_cuotas int, p_promo uuid default null, p_sucursal text default 'Centro')
returns uuid
language plpgsql as $$
declare
  v_dni text := '9000000' || p_afiliado_n; v_af uuid; v_suc uuid; v_plan uuid; v_op uuid;
  v_cod text; v_res jsonb; v_fin bigint;
begin
  select id into v_af from afiliados where dni = v_dni;
  select s.id into v_suc from sucursales s join comercios c on c.id = s.comercio_id
   where c.nombre_fantasia = 'Hogar Demo' and s.nombre = p_sucursal;
  select id into v_plan from planes where codigo = 'GENERAL' and estado = 'aprobado' limit 1;

  perform demo_como('demo.vendedor.hogar@demo.local');
  v_op := rpc_crear_operacion(v_af, v_suc,
            jsonb_build_array(jsonb_build_object('descripcion','Producto de prueba','cantidad',1,'precio_unitario_centavos',p_precio)));
  perform demo_como('demo.afiliado' || p_afiliado_n || '@demo.local');
  perform rpc_solicitar(v_op, v_plan, p_cuotas, 0, p_promo);
  perform demo_como('demo.secretaria@demo.local');
  perform rpc_aprobar(v_op, 'prueba');
  v_cod := (fn_generar_otp(v_op) ->> 'codigo');
  perform demo_como('demo.afiliado' || p_afiliado_n || '@demo.local');
  v_res := rpc_firmar_autorizacion(v_op, v_cod);
  if not (v_res ->> 'ok')::boolean then raise exception 'La firma falló: %', v_res; end if;
  perform demo_como('demo.vendedor.hogar@demo.local');
  v_res := rpc_validar_retiro(v_op, v_dni);
  if not (v_res ->> 'ok')::boolean then raise exception 'El retiro falló: %', v_res; end if;
  select monto_financiado_centavos into v_fin from operacion_condiciones
   where id = (select condicion_vigente_id from operaciones where id = v_op);
  perform rpc_confirmar_entrega(v_op, 'A-0001-' || v_op::text, current_date, v_fin, 'facturas/prueba.pdf');
  perform demo_como('demo.tesoreria@demo.local');
  perform rpc_registrar_pago(v_op, 'pagos/prueba.pdf');
  return v_op;
end $$;

-- ---------------------------------------------------------------------
-- 0. Usuarios de prueba (solo en la base local; en Supabase se crean por Auth)
-- ---------------------------------------------------------------------
insert into auth.users (email)
select e from unnest(array[
  'demo.superadmin@demo.local','demo.secretaria@demo.local','demo.tesoreria@demo.local',
  'demo.plataforma@demo.local','demo.admin.hogar@demo.local','demo.vendedor.hogar@demo.local',
  'demo.vendedor.tecno@demo.local','demo.afiliado1@demo.local','demo.afiliado2@demo.local',
  'demo.afiliado3@demo.local']) e;
select demo_preparar_usuarios();
select demo_verificar_recibos();

-- ---------------------------------------------------------------------
-- 1. Cálculo de planes
-- ---------------------------------------------------------------------
do $$
declare p uuid; r resultado_plan;
begin
  perform set_config('app.seed', 'on', true);
  select id into p from planes where codigo = 'GENERAL' and version = 1;

  r := fn_calcular_plan(p, 100000000, 3);
  perform t_ok(r.total_a_pagar_centavos = 109000000 and r.cuota_estandar_centavos = 36333333
               and r.cuotas_centavos[3] = 36333334, 'simple, 3 cuotas al 3%: total y última cuota');
  r := fn_calcular_plan(p, 100000000, 6);
  perform t_ok(r.total_a_pagar_centavos = 130000000 and r.cuota_estandar_centavos = 21666667
               and r.cuotas_centavos[6] = 21666665, 'simple, 6 cuotas al 5%');
  r := fn_calcular_plan(p, 100000000, 12);
  perform t_ok(r.total_a_pagar_centavos = 184000000 and r.cuotas_centavos[12] = 15333337, 'simple, 12 cuotas al 7%');
  perform t_ok(r.cft_tea > 0.5 and r.cft_tea < 3, 'el CFT efectivo anual queda en un rango razonable');

  -- cuota fija francesa (plan de prueba con los mismos tramos)
  insert into plan_familias (codigo, nombre) values ('TEST_FR', 'Prueba francés');
  insert into planes (codigo, version, metodo, cuotas_max, estado, vigente_desde)
    values ('TEST_FR', 1, 'cuota_fija_francesa', 12, 'aprobado', '2026-01-01');
  insert into plan_tramos (plan_id, cuotas_desde, cuotas_hasta, tasa_bps)
    select id, t.d, t.h, t.b from planes, (values (1,3,300),(4,6,500),(7,12,700)) as t(d,h,b) where codigo = 'TEST_FR';
  select id into p from planes where codigo = 'TEST_FR';
  r := fn_calcular_plan(p, 100000000, 3);
  perform t_ok(r.total_a_pagar_centavos = 106059109 and r.cuota_estandar_centavos = 35353036
               and r.cuotas_centavos[3] = 35353037, 'francés, 3 cuotas al 3%');
  r := fn_calcular_plan(p, 100000000, 6);
  perform t_ok(r.total_a_pagar_centavos = 118210481 and r.cuota_estandar_centavos = 19701747, 'francés, 6 cuotas al 5%');
  r := fn_calcular_plan(p, 100000000, 12);
  perform t_ok(r.total_a_pagar_centavos = 151082386 and r.cuotas_centavos[12] = 12590197, 'francés, 12 cuotas al 7%');

  -- sin interés, recargo único, cargos y redondeo a pesos
  insert into plan_familias (codigo, nombre) values ('TEST_SI','sin interés'), ('TEST_RU','recargo'), ('TEST_CG','cargos'), ('TEST_PE','pesos');
  insert into planes (codigo, version, metodo, cuotas_max, estado, vigente_desde) values
    ('TEST_SI', 1, 'sin_interes', 6, 'aprobado', '2026-01-01');
  insert into planes (codigo, version, metodo, cuotas_max, estado, vigente_desde) values
    ('TEST_RU', 1, 'recargo_unico', 6, 'aprobado', '2026-01-01');
  insert into plan_tramos (plan_id, cuotas_desde, cuotas_hasta, tasa_bps) select id, 1, 6, 1500 from planes where codigo = 'TEST_RU';
  insert into planes (codigo, version, metodo, cuotas_max, cargo_fijo_centavos, cargo_pct_bps, estado, vigente_desde) values
    ('TEST_CG', 1, 'simple_sobre_lista', 12, 10000, 100, 'aprobado', '2026-01-01');
  insert into plan_tramos (plan_id, cuotas_desde, cuotas_hasta, tasa_bps) select id, 1, 12, 300 from planes where codigo = 'TEST_CG';
  insert into planes (codigo, version, metodo, cuotas_max, redondeo, estado, vigente_desde) values
    ('TEST_PE', 1, 'simple_sobre_lista', 12, 'pesos', 'aprobado', '2026-01-01');
  insert into plan_tramos (plan_id, cuotas_desde, cuotas_hasta, tasa_bps) select id, 1, 12, 300 from planes where codigo = 'TEST_PE';

  r := fn_calcular_plan((select id from planes where codigo = 'TEST_SI'), 100000000, 4);
  perform t_ok(r.total_a_pagar_centavos = 100000000 and r.cft_tea = 0, 'sin interés: total igual al precio y CFT 0');
  r := fn_calcular_plan((select id from planes where codigo = 'TEST_RU'), 100000000, 5);
  perform t_ok(r.total_a_pagar_centavos = 115000000, 'recargo único del 15%');
  r := fn_calcular_plan((select id from planes where codigo = 'TEST_CG'), 100000000, 3);
  perform t_ok(r.cargos_centavos = 1010000 and r.total_a_pagar_centavos = 110010000, 'cargos fijo y porcentual se suman al total');
  r := fn_calcular_plan((select id from planes where codigo = 'TEST_PE'), 100000000, 3);
  perform t_ok(r.cuota_estandar_centavos = 36333300 and r.cuotas_centavos[3] = 36333400, 'redondeo a pesos enteros, la última absorbe');

  -- límites
  select id into p from planes where codigo = 'GENERAL' and version = 1;
  perform t_falla(format('select fn_calcular_plan(%L, 100000000, 13)', p), 'CUOTAS_FUERA_DE_RANGO', 'rechaza más cuotas que el máximo');
  perform t_falla(format('select fn_calcular_plan(%L, 500000, 3)', p), 'MONTO_FUERA_DE_RANGO', 'rechaza montos menores al mínimo del plan');
  perform t_falla(format('select fn_calcular_plan(%L, 100000000, 3, 100000000)', p), 'ANTICIPO_INVALIDO', 'el anticipo no puede igualar al precio');
end $$;

-- La suma de las cuotas siempre es igual al total, y todas son positivas
do $$
declare p uuid; r resultado_plan; v_precio bigint; n int; v_malas int := 0;
begin
  select id into p from planes where codigo = 'GENERAL' and version = 1;
  foreach v_precio in array array[1000000, 1234567, 9999999, 10000001, 98765432, 987654321] loop
    for n in 1..12 loop
      r := fn_calcular_plan(p, v_precio, n);
      if (select sum(x) from unnest(r.cuotas_centavos) x) <> r.total_a_pagar_centavos
         or exists (select 1 from unnest(r.cuotas_centavos) x where x <= 0) then v_malas := v_malas + 1; end if;
    end loop;
  end loop;
  perform t_ok(v_malas = 0, 'las cuotas suman el total en 72 combinaciones de precio y cantidad');
end $$;

-- ---------------------------------------------------------------------
-- 2. Calendario y capacidad
-- ---------------------------------------------------------------------
do $$
begin
  perform t_ok(fn_sumar_horas_habiles('2026-11-27 10:00:00-03', 48) = '2026-12-01 10:00:00-03'::timestamptz,
               '48 horas hábiles desde un viernes llegan al martes');
  perform t_ok(fn_sumar_horas_habiles('2026-12-04 10:00:00-03', 48) = '2026-12-09 10:00:00-03'::timestamptz,
               '48 horas hábiles saltan el feriado del 8 de diciembre');
  perform t_ok(fn_sumar_horas_habiles('2026-11-28 10:00:00-03', 48) = '2026-12-02 10:00:00-03'::timestamptz,
               'si arranca un sábado, el reloj empieza el lunes');
  perform t_ok(fn_mes_liquidacion_inicial((select id from empresas where nombre = 'Transportes Demo S.A.'), '2026-10-20') = '2026-10-01', 'antes o en el cierre entra en el mes');
  perform t_ok(fn_mes_liquidacion_inicial((select id from empresas where nombre = 'Transportes Demo S.A.'), '2026-10-21') = '2026-11-01', 'después del cierre pasa al mes siguiente');
  perform t_ok(fn_capacidad_centavos((select id from afiliados where dni = '90000001')) = 16000000, 'capacidad = 20% de 800.000 = 160.000');
  perform t_ok(fn_capacidad_centavos((select id from afiliados where dni = '90000005')) is null, 'sin recibo verificado no hay capacidad');
end $$;

-- ---------------------------------------------------------------------
-- 3. Escenarios de demostración
-- ---------------------------------------------------------------------
create temp table t_ctx (clave text primary key, valor text);
grant all on t_ctx to public;

do $$
declare v jsonb; e1 uuid; e2 uuid; e3 uuid; pre jsonb; co jsonb; cap jsonb; v_ant bigint; v_i int; v_ok_meses text;
begin
  v := demo_cargar_escenarios();
  e1 := (v ->> 'escenario_1_aprobable')::uuid; e2 := (v ->> 'escenario_2_no_entra')::uuid; e3 := (v ->> 'escenario_3_mes_a_mes')::uuid;
  insert into t_ctx values ('e1', e1::text), ('e2', e2::text), ('e3', e3::text);

  perform demo_como('demo.secretaria@demo.local');
  pre := rpc_preevaluar(e1);
  perform t_ok(pre ->> 'veredicto' = 'aprobable', 'escenario 1: aprobable (cuota 130.000 dentro de 160.000)');

  pre := rpc_preevaluar(e2);
  perform t_ok(pre ->> 'veredicto' = 'rechazo_sugerido', 'escenario 2: rechazo sugerido por capacidad');
  co := rpc_sugerir_contraoferta(e2);
  v_ant := (co -> 'anticipo_minimo' ->> 'anticipo')::bigint;
  perform t_ok(co ->> 'necesaria' = 'true' and v_ant between 32608600 and 32630000,
               'escenario 2: contraoferta por anticipo de unos 326.087 (' || v_ant || ' centavos)');
  perform t_ok(co -> 'mas_cuotas' = 'null'::jsonb or co -> 'mas_cuotas' is null, 'escenario 2: con 12 cuotas no hay más cuotas para ofrecer');

  pre := rpc_preevaluar(e3);
  perform t_ok(pre ->> 'veredicto' = 'rechazo_sugerido', 'escenario 3: rechazo por compromiso previo');
  select c -> 'datos' into cap from jsonb_array_elements(pre -> 'controles') c where c ->> 'codigo' = 'capacidad_mensual';
  select string_agg((m ->> 'ok'), ',' order by (m ->> 'mes')) into v_ok_meses from jsonb_array_elements(cap -> 'meses') m;
  perform t_ok(v_ok_meses = 'false,false,false,true,true,true', 'escenario 3: falla los meses 1 a 3 y cumple del 4 al 6 (' || v_ok_meses || ')');
  co := rpc_sugerir_contraoferta(e3);
  perform t_ok(co -> 'anticipo_minimo' is not null and co -> 'anticipo_minimo' <> 'null'::jsonb, 'escenario 3: se ofrece un anticipo que sí entra');
end $$;

-- Contraoferta del escenario 2: la secretaría propone, el afiliado acepta
do $$
declare e2 uuid := (select valor::uuid from t_ctx where clave = 'e2'); co jsonb; v_plan uuid; r jsonb;
begin
  select id into v_plan from planes where codigo = 'GENERAL' and estado = 'aprobado' limit 1;
  perform demo_como('demo.secretaria@demo.local');
  co := rpc_sugerir_contraoferta(e2);
  perform t_falla(format('select rpc_proponer_contraoferta(%L, %L, 12, 0)', e2, v_plan), 'CONTRAOFERTA_NO_ENTRA', 'no se puede proponer una contraoferta que no entra en la capacidad');
  perform rpc_proponer_contraoferta(e2, v_plan, 12, (co -> 'anticipo_minimo' ->> 'anticipo')::bigint, null, 'Entra con anticipo');
  perform t_ok((select estado from operaciones where id = e2) = 'contraoferta', 'la operación pasa a contraoferta');
  perform demo_como('demo.afiliado3@demo.local');
  r := rpc_responder_contraoferta(e2, true);
  perform t_ok(r ->> 'estado' = 'aprobada' and (select count(*) from cuotas where operacion_id = e2) = 12,
               'el afiliado acepta: queda aprobada con 12 cuotas reservadas');
  perform t_ok((select count(*) from autorizaciones_descuento where operacion_id = e2 and estado = 'generada') = 1, 'se genera la autorización');
end $$;

-- ---------------------------------------------------------------------
-- 4. Circuito completo del escenario 1 (aprobación → firma → retiro → pago)
-- ---------------------------------------------------------------------
do $$
declare e1 uuid := (select valor::uuid from t_ctx where clave = 'e1'); r jsonb; v_cod text; v_aut text; v_fin bigint; pg pagos_comercio;
begin
  perform demo_como('demo.secretaria@demo.local');
  r := rpc_aprobar(e1, 'Cumple todos los controles');
  perform t_ok((select estado from operaciones where id = e1) = 'aprobada', 'la secretaría aprueba el escenario 1');
  perform t_ok((select count(*) from cuotas where operacion_id = e1) = 6
               and (select sum(monto_centavos) from cuotas where operacion_id = e1) = 78000000, '6 cuotas reservadas que suman 780.000');
  select contenido into v_aut from autorizaciones_descuento where operacion_id = e1;
  perform t_ok(v_aut like '%$ 600.000,00%' and v_aut like '%6 cuotas de $ 130.000,00%' and v_aut like '%Ana%',
               'la autorización usa la plantilla con los datos de la operación');
  perform t_falla(format('select rpc_aprobar(%L)', e1), 'ESTADO_INVALIDO', 'no se puede aprobar dos veces');

  perform demo_como('demo.vendedor.hogar@demo.local');
  perform t_falla(format('select rpc_ver_identidad(%L)', e1), 'ESTADO_INVALIDO', 'sin firma no se puede ver la identidad en el retiro');

  -- Firma con código por WhatsApp
  v_cod := fn_generar_otp(e1) ->> 'codigo';
  perform demo_como('demo.afiliado1@demo.local');
  r := rpc_firmar_autorizacion(e1, case when v_cod = '000000' then '111111' else '000000' end);
  perform t_ok(r ->> 'ok' = 'false' and r ->> 'motivo' = 'CODIGO_INCORRECTO', 'un código incorrecto no firma');
  perform t_ok((select intentos from otp_codigos where operacion_id = e1 and usado_en is null order by created_at desc limit 1) = 1,
               'el intento fallido queda registrado');
end $$;

do $$
declare e1 uuid := (select valor::uuid from t_ctx where clave = 'e1'); r jsonb; v_cod text; v_fin bigint; pg pagos_comercio; i int;
begin
  -- Firma correcta: regenerar un código (el anterior se invalida)
  v_cod := fn_generar_otp(e1) ->> 'codigo';
  perform demo_como('demo.afiliado1@demo.local');
  r := rpc_firmar_autorizacion(e1, v_cod);
  perform t_ok(r ->> 'ok' = 'true' and (select estado from operaciones where id = e1) = 'autorizada', 'el código correcto firma y deja la operación autorizada');
  perform t_falla(format('select rpc_firmar_autorizacion(%L, %L)', e1, v_cod), 'ESTADO_INVALIDO', 'no se puede firmar dos veces');

  -- Identidad y retiro
  perform demo_como('demo.vendedor.hogar@demo.local');
  r := rpc_ver_identidad(e1);
  perform t_ok(r ->> 'nombre' = 'Ana' and not (r ? 'dni'), 'el vendedor ve nombre y foto, nunca el DNI');
  perform t_ok(jsonb_array_length(r -> 'familiares_autorizados') = 1, 've la lista de familiares habilitados para retirar');
  r := rpc_validar_retiro(e1, '11111111');
  perform t_ok(r ->> 'ok' = 'false' and r ->> 'motivo' = 'DNI_NO_COINCIDE', 'un DNI incorrecto no habilita el retiro');
  select monto_financiado_centavos into v_fin from operacion_condiciones where id = (select condicion_vigente_id from operaciones where id = e1);
  perform t_falla(format('select rpc_confirmar_entrega(%L, ''A-1'', current_date, %s, ''facturas/x.pdf'')', e1, v_fin),
                  'FALTA_VALIDAR_IDENTIDAD', 'no se entrega sin validar la identidad');
  r := rpc_validar_retiro(e1, '90100001', (select id from grupo_familiar where dni = '90100001'));
  perform t_ok(r ->> 'ok' = 'true', 'un familiar habilitado retira con su propio DNI');
  r := rpc_confirmar_entrega(e1, 'A-0001-00000001', current_date, v_fin, 'facturas/e1.pdf');
  perform t_ok(r ->> 'pago_estado' = 'pendiente' and (select estado from operaciones where id = e1) = 'entregada', 'entrega con factura conforme: pago pendiente');
  select * into pg from pagos_comercio where operacion_id = e1;
  perform t_ok(pg.importe_bruto_centavos = 60000000 and pg.descuento_pronto_pago_bps = 500 and pg.importe_neto_centavos = 57000000
               and pg.vence_en > now(), 'pago neto = 600.000 menos 5% de pronto pago, con vencimiento a 48 horas hábiles');

  -- Un vendedor de otro comercio no puede operar sobre esta operación
  perform demo_como('demo.vendedor.tecno@demo.local');
  perform t_falla(format('select rpc_validar_retiro(%L, ''90000001'')', e1), 'SIN_PERMISO', 'un vendedor de otro comercio no opera la operación');

  perform demo_como('demo.secretaria@demo.local');
  perform t_falla(format('select rpc_registrar_pago(%L)', e1), 'SIN_PERMISO', 'la secretaría no registra pagos a comercios');
  perform demo_como('demo.tesoreria@demo.local');
  perform rpc_registrar_pago(e1, 'pagos/e1.pdf');
  perform t_ok((select estado from operaciones where id = e1) = 'pagada', 'tesorería registra el pago: operación pagada');
end $$;

-- Factura con diferencia: el pago queda retenido hasta resolverla
do $$
declare v_af uuid; v_suc uuid; v_plan uuid; v_op uuid; v_cod text; r jsonb; v_fin bigint;
begin
  select id into v_af from afiliados where dni = '90000001';
  select s.id into v_suc from sucursales s join comercios c on c.id = s.comercio_id where c.nombre_fantasia = 'Hogar Demo' and s.nombre = 'Centro';
  select id into v_plan from planes where codigo = 'GENERAL' and estado = 'aprobado' limit 1;
  perform demo_como('demo.vendedor.hogar@demo.local');
  v_op := rpc_crear_operacion(v_af, v_suc, '[{"descripcion":"Microondas","cantidad":1,"precio_unitario_centavos":2000000}]');
  perform demo_como('demo.afiliado1@demo.local');
  perform rpc_solicitar(v_op, v_plan, 1);
  perform demo_como('demo.secretaria@demo.local');
  perform rpc_aprobar(v_op);
  v_cod := fn_generar_otp(v_op) ->> 'codigo';
  perform demo_como('demo.afiliado1@demo.local');
  perform rpc_firmar_autorizacion(v_op, v_cod);
  perform demo_como('demo.vendedor.hogar@demo.local');
  perform rpc_validar_retiro(v_op, '90000001');
  select monto_financiado_centavos into v_fin from operacion_condiciones where id = (select condicion_vigente_id from operaciones where id = v_op);
  r := rpc_confirmar_entrega(v_op, 'A-9999', current_date, v_fin + 50000, 'facturas/dif.pdf');
  perform t_ok(r ->> 'pago_estado' = 'retenido' and (r ->> 'diferencia_centavos')::bigint = 50000, 'factura mayor a lo financiado: pago retenido');
  perform t_ok((select importe_bruto_centavos from pagos_comercio where operacion_id = v_op) = v_fin, 'nunca se paga más de lo financiado');
  perform demo_como('demo.tesoreria@demo.local');
  perform t_falla(format('select rpc_registrar_pago(%L)', v_op), 'PAGO_NO_PENDIENTE', 'un pago retenido no se puede registrar');
  perform rpc_resolver_factura(v_op, 'La diferencia es un cargo del comercio, se paga lo financiado');
  perform rpc_registrar_pago(v_op);
  perform t_ok((select estado from operaciones where id = v_op) = 'pagada', 'resuelta la diferencia se puede pagar');
  insert into t_ctx values ('op2', v_op::text);
end $$;

-- ---------------------------------------------------------------------
-- 5. Liquidación mensual por empresa, depósito y conciliación
-- ---------------------------------------------------------------------
do $$
declare e1 uuid := (select valor::uuid from t_ctx where clave = 'e1'); op2 uuid := (select valor::uuid from t_ctx where clave = 'op2');
        v_emp uuid; m1 date; l uuid; v_esp bigint; r jsonb; v_af uuid;
begin
  select a.empresa_id, a.id into v_emp, v_af from afiliados a where a.dni = '90000001';
  select mes_liquidacion_inicial into m1 from operaciones where id = e1;
  perform demo_como('demo.tesoreria@demo.local');
  l := rpc_generar_liquidacion(v_emp, m1);
  select total_esperado_centavos into v_esp from liquidaciones where id = l;
  perform t_ok(v_esp = 13000000 + 2000000 * 103 / 100 and v_esp = 15060000, 'planilla del mes: cuota 130.000 + cuota 20.600 = 150.600 (' || v_esp || ')');
  perform t_ok((select count(*) from liquidacion_lineas where liquidacion_id = l) = 1, 'una línea por afiliado');
  perform rpc_enviar_liquidacion(l);
  perform t_ok((select count(*) from cuotas where liquidacion_id = l and estado = 'liquidada') = 2, 'al enviar, las cuotas quedan liquidadas');
  perform t_falla(format('select rpc_generar_liquidacion(%L, %L)', v_emp, m1), 'LIQUIDACION_YA_ENVIADA', 'una planilla enviada no se regenera');
  perform t_falla(format('select rpc_conciliar_liquidacion(%L, ''[]'')', l), 'ESTADO_INVALIDO', 'no se concilia sin depósito');
  perform rpc_registrar_deposito(l, current_date, 15060000, 'depositos/m1.pdf');
  perform t_falla(format('select rpc_conciliar_liquidacion(%L, %L::jsonb)', l,
                  jsonb_build_array(jsonb_build_object('afiliado_id', v_af, 'depositado_centavos', 15000000))),
                  'DEPOSITO_NO_COINCIDE', 'lo informado por línea debe coincidir con lo depositado');
  r := rpc_conciliar_liquidacion(l, jsonb_build_array(jsonb_build_object('afiliado_id', v_af, 'depositado_centavos', 15060000)));
  perform t_ok((select estado from liquidaciones where id = l) = 'conciliada', 'depósito completo: liquidación conciliada');
  perform t_ok((select estado from operaciones where id = op2) = 'cerrada', 'la operación de 1 cuota queda cerrada');
  perform t_ok((select estado from operaciones where id = e1) = 'pagada', 'la operación de 6 cuotas sigue pagada');
end $$;

-- Segundo mes: faltante de 100 centavos, queda como diferencia y se arrastra
do $$
declare e1 uuid := (select valor::uuid from t_ctx where clave = 'e1'); v_emp uuid; m1 date; m2 date; m3 date; l uuid; v_af uuid; v_esp bigint; r jsonb;
begin
  select a.empresa_id, a.id into v_emp, v_af from afiliados a where a.dni = '90000001';
  select mes_liquidacion_inicial into m1 from operaciones where id = e1;
  m2 := (m1 + interval '1 month')::date; m3 := (m1 + interval '2 month')::date;
  perform demo_como('demo.tesoreria@demo.local');
  l := rpc_generar_liquidacion(v_emp, m2);
  perform rpc_enviar_liquidacion(l);
  perform rpc_registrar_deposito(l, current_date, 12999900);
  perform rpc_conciliar_liquidacion(l, jsonb_build_array(jsonb_build_object('afiliado_id', v_af, 'depositado_centavos', 12999900, 'motivo', 'Faltante de la empresa')));
  perform t_ok((select estado from liquidaciones where id = l) = 'con_diferencias', 'faltante: liquidación con diferencias');
  perform t_ok((select count(*) from cuotas where operacion_id = e1 and estado = 'diferencia' and cobrado_centavos = 12999900) = 1, 'la cuota queda en diferencia con lo cobrado');
  l := rpc_generar_liquidacion(v_emp, m3);
  select total_esperado_centavos into v_esp from liquidaciones where id = l;
  perform t_ok(v_esp = 13000100, 'la planilla del mes siguiente arrastra el faltante: cuota 130.000 + 1 (' || v_esp || ' centavos)');
end $$;

-- ---------------------------------------------------------------------
-- 6. Bloqueo por intentos de DNI, promociones y anulaciones
-- ---------------------------------------------------------------------
do $$
declare op uuid; v_cod text; i int; r jsonb; v_plan uuid; v_af uuid; v_suc uuid;
begin
  -- operación del afiliado 2 aprobada (la compra previa del escenario 3)
  select o.id into op from operaciones o join afiliados a on a.id = o.afiliado_id
   where a.dni = '90000002' and o.estado = 'aprobada' limit 1;
  v_cod := fn_generar_otp(op) ->> 'codigo';
  perform demo_como('demo.afiliado2@demo.local');
  perform rpc_firmar_autorizacion(op, v_cod);
  perform demo_como('demo.vendedor.hogar@demo.local');
  for i in 1..5 loop r := rpc_validar_retiro(op, '1000000' || i); end loop;
  r := rpc_validar_retiro(op, '90000002');
  perform t_ok(r ->> 'ok' = 'false' and r ->> 'motivo' = 'BLOQUEADO_TEMPORALMENTE', 'tras 5 DNI incorrectos se bloquea, aunque el sexto sea correcto');
end $$;

select demo_set_modulo('promociones', true);

do $$
declare v_plan uuid; v_af uuid; v_suc uuid; v_promo uuid; op_a uuid; op_b uuid; v_bps int; v_cupo int;
begin
  -- El motor de promociones se prueba con una promoción creada solo para la prueba (no hay promociones en la demo)
  perform set_config('app.seed', 'on', true);
  insert into promociones (nombre, metodo, cuotas_max, financia, descuento_extra_pronto_pago_bps, cupo_operaciones, estado, vigente_desde)
    values ('Prueba: sin interés hasta 3 cuotas en Art. Hogar', 'sin_interes', 3, 'comercio', 300, 10, 'aprobado', '2026-01-01')
    returning id into v_promo;
  insert into promocion_alcance (promocion_id, rubro_id) select v_promo, id from rubros where slug = 'art-hogar';
  perform set_config('app.seed', 'off', true);
  select id into v_af from afiliados where dni = '90000001';
  select s.id into v_suc from sucursales s join comercios c on c.id = s.comercio_id where c.nombre_fantasia = 'Hogar Demo' and s.nombre = 'Centro';
  select id into v_plan from planes where codigo = 'GENERAL' and estado = 'aprobado' limit 1;

  op_a := t_flujo(1, 1200000, 3, v_promo);
  perform t_ok((select total_a_pagar_centavos from operacion_condiciones where operacion_id = op_a) = 1200000, 'promoción sin interés: total igual al precio');
  select descuento_pronto_pago_bps into v_bps from pagos_comercio where operacion_id = op_a;
  perform t_ok(v_bps = 800, 'la promoción financiada por el comercio suma 3% al descuento de pronto pago (500 + 300 = 800)');
  select cupo_usado into v_cupo from promociones where id = v_promo;
  perform t_ok(v_cupo = 1, 'la promoción consumió 1 del cupo');

  perform demo_como('demo.vendedor.hogar@demo.local');
  op_b := rpc_crear_operacion(v_af, v_suc, '[{"descripcion":"Pava eléctrica","cantidad":1,"precio_unitario_centavos":1200000}]');
  perform demo_como('demo.afiliado1@demo.local');
  perform rpc_solicitar(op_b, v_plan, 3, 0, v_promo);
  perform demo_como('demo.secretaria@demo.local');
  perform rpc_aprobar(op_b);
  perform t_ok((select cupo_usado from promociones where id = v_promo) = 2, 'aprobar consume otro cupo');
  perform demo_como('demo.superadmin@demo.local');
  perform rpc_anular_operacion(op_b, 'Prueba de anulación');
  perform t_ok((select cupo_usado from promociones where id = v_promo) = 1, 'anular antes de la entrega devuelve el cupo');
  perform t_ok((select count(*) from cuotas where operacion_id = op_b and estado = 'anulada') = 3, 'anular libera las cuotas reservadas');
  perform t_falla(format('select rpc_anular_operacion(%L, ''x'')', op_b), 'TRANSICION_INVALIDA', 'una operación anulada no se anula otra vez');
end $$;
select demo_set_modulo('promociones', false);

-- ---------------------------------------------------------------------
-- 7. Inmutabilidad, máquina de estados y reglas protegidas
-- ---------------------------------------------------------------------
do $$
declare e3 uuid := (select valor::uuid from t_ctx where clave = 'e3'); v_plan uuid;
begin
  select id into v_plan from planes where codigo = 'GENERAL' and version = 1;
  perform t_falla('update operacion_condiciones set cuotas_n = cuotas_n', 'TABLA_INMUTABLE', 'las condiciones congeladas no se modifican');
  perform t_falla('delete from auditoria', 'TABLA_INMUTABLE', 'la auditoría no se borra');
  perform t_falla('delete from operacion_historial', 'TABLA_INMUTABLE', 'el historial no se borra');
  perform t_falla('update planes set cuotas_max = 6 where codigo = ''GENERAL'' and version = 1', 'VERSION_INMUTABLE', 'un plan aprobado no se edita');
  perform t_falla(format('insert into plan_tramos (plan_id, cuotas_desde, cuotas_hasta, tasa_bps) values (%L, 20, 24, 100)', v_plan), 'VERSION_INMUTABLE', 'no se agregan tramos a un plan aprobado');
  perform t_falla(format('select fn_cambiar_estado(%L, ''pagada'')', e3), 'TRANSICION_INVALIDA', 'no se salta de solicitada a pagada');
  perform t_falla(format('insert into operacion_items (operacion_id, descripcion, precio_unitario_centavos) values (%L, ''x'', 100)', e3), 'PRECIO_CONGELADO', 'no se tocan los ítems después de solicitar');
  perform t_falla('update reglas_control set activa = false where codigo = ''capacidad_mensual''', 'REGLA_PROTEGIDA', 'el control de capacidad no se desactiva');
  perform t_falla('update reglas_control set severidad = ''advierte'' where codigo = ''capacidad_mensual''', 'REGLA_PROTEGIDA', 'el control de capacidad no se relaja');
  perform t_falla('insert into plantillas (tipo, codigo, version, cuerpo) values (''autorizacion_descuento'', ''x'', 1, ''Hola {{secreto}}'')',
                  'VARIABLE_NO_PERMITIDA', 'las plantillas solo usan variables de la lista cerrada');

  -- vigencias solapadas
  perform set_config('app.seed', 'on', true);
  perform t_falla('insert into planes (codigo, version, metodo, cuotas_max, estado, vigente_desde) values (''GENERAL'', 9, ''simple_sobre_lista'', 12, ''aprobado'', ''2026-06-01'')',
                  'exclusion', 'dos versiones aprobadas del mismo plan no pueden solaparse');
  perform set_config('app.seed', 'off', true);
  perform t_falla('insert into planes (codigo, version, metodo, cuotas_max, estado, vigente_desde) values (''GENERAL'', 9, ''simple_sobre_lista'', 12, ''aprobado'', ''2030-01-01'')',
                  'FALTA_APROBADOR', 'no se inserta un plan aprobado sin aprobador');
end $$;

-- ---------------------------------------------------------------------
-- 8. Seguridad por filas (RLS)
-- ---------------------------------------------------------------------
do $$
declare n int;
begin
  perform demo_como('demo.vendedor.hogar@demo.local');
  set local role authenticated;
  select count(*) into n from cuotas;            perform t_ok(n = 0, 'RLS: el vendedor no ve cuotas');
  select count(*) into n from recibos_sueldo;    perform t_ok(n = 0, 'RLS: el vendedor no ve recibos ni sueldos');
  select count(*) into n from afiliados;         perform t_ok(n = 0, 'RLS: el vendedor no ve el padrón');
  select count(*) into n from parametros_valor;  perform t_ok(n = 0, 'RLS: el vendedor no ve la configuración');
  select count(*) into n from planes;            perform t_ok(n = 0, 'RLS: el vendedor no ve tasas');
  select count(*) into n from autorizaciones_descuento; perform t_ok(n = 0, 'RLS: el vendedor no ve autorizaciones');
  select count(*) into n from operaciones;       perform t_ok(n > 0, 'RLS: el vendedor ve las operaciones de su sucursal');
  select count(*) into n from operaciones where sucursal_id not in (select fn_sucursales_del_usuario());
  perform t_ok(n = 0, 'RLS: el vendedor no ve operaciones de otras sucursales');
  reset role;

  perform demo_como('demo.vendedor.tecno@demo.local');
  set local role authenticated;
  select count(*) into n from operaciones where comercio_id = (select id from comercios where nombre_fantasia = 'Hogar Demo');
  perform t_ok(n = 0, 'RLS: un vendedor no ve las operaciones de otro comercio');
  reset role;

  perform demo_como('demo.afiliado1@demo.local');
  set local role authenticated;
  select count(*) into n from afiliados;         perform t_ok(n = 1, 'RLS: el afiliado ve solo su ficha');
  select count(*) into n from operaciones where afiliado_id <> fn_afiliado_actual();
  perform t_ok(n = 0, 'RLS: el afiliado no ve operaciones ajenas');
  select count(*) into n from cuotas where afiliado_id <> fn_afiliado_actual();
  perform t_ok(n = 0, 'RLS: el afiliado no ve cuotas ajenas');
  select count(*) into n from recibos_sueldo;    perform t_ok(n = 1, 'RLS: el afiliado ve su propio recibo');
  select count(*) into n from auditoria;         perform t_ok(n = 0, 'RLS: el afiliado no ve la auditoría');
  reset role;

  perform demo_como('demo.secretaria@demo.local');
  set local role authenticated;
  select count(*) into n from afiliados;         perform t_ok(n = 6, 'RLS: la secretaría ve el padrón');
  select count(*) into n from auditoria;         perform t_ok(n = 0, 'RLS: la secretaría no ve la auditoría (solo super admin)');
  reset role;

  perform demo_como('demo.superadmin@demo.local');
  set local role authenticated;
  select count(*) into n from auditoria;         perform t_ok(n > 0, 'RLS: el super admin ve la auditoría');
  reset role;

  perform demo_como('demo.plataforma@demo.local');
  set local role authenticated;
  select count(*) into n from recibos_sueldo;    perform t_ok(n = 0, 'RLS: el administrador de plataforma no ve recibos');
  select count(*) into n from cuotas;            perform t_ok(n = 0, 'RLS: el administrador de plataforma no ve cuotas');
  select count(*) into n from comercios;         perform t_ok(n >= 5, 'RLS: el administrador de plataforma ve los comercios');
  reset role;
end $$;

do $$
declare n int; v_sup uuid;
begin
  set local role anon;
  perform t_falla('select count(*) from afiliados', 'permission denied', 'anónimo: no accede a afiliados');
  perform t_falla('select count(*) from operaciones', 'permission denied', 'anónimo: no accede a operaciones');
  perform t_falla('select rpc_aprobar(gen_random_uuid())', 'permission denied', 'anónimo: no ejecuta RPC');
  select count(*) into n from directorio_publico; perform t_ok(n = 5, 'anónimo: ve el directorio público de comercios');
  select count(*) into n from rubros_publicos;    perform t_ok(n = 18, 'anónimo: ve los 18 rubros');
  reset role;

  v_sup := (select id from auth.users where email = 'demo.superadmin@demo.local');
  perform demo_como('demo.tesoreria@demo.local');
  set local role authenticated;
  perform t_falla('insert into planes (codigo, version, metodo, cuotas_max, estado) values (''GENERAL'', 8, ''sin_interes'', 6, ''aprobado'')',
                  'APROBADOR', 'no se inserta un plan aprobado sin aprobador');
  perform t_falla(format('insert into planes (codigo, version, metodo, cuotas_max, estado, aprobado_por) values (''GENERAL'', 8, ''sin_interes'', 6, ''aprobado'', %L)', v_sup),
                  'row-level security', 'ni siquiera con un aprobador falso: solo borradores y pendientes por escritura directa');
  perform t_falla('select fn_generar_otp(gen_random_uuid())', 'permission denied', 'el generador de códigos no es público');
  perform t_falla('select fn_cambiar_estado(gen_random_uuid(), ''pagada'')', 'permission denied', 'la máquina de estados no es pública');
  reset role;

  -- Storage: el afiliado solo escribe en su carpeta
  perform demo_como('demo.afiliado1@demo.local');
  set local role authenticated;
  insert into storage.objects (bucket_id, name) values ('recibos', fn_afiliado_actual()::text || '/recibo.pdf');
  perform t_ok(true, 'storage: el afiliado sube su recibo a su carpeta');
  perform t_falla(format('insert into storage.objects (bucket_id, name) values (''recibos'', %L)',
                         (select id::text from afiliados where dni = '90000002') || '/recibo.pdf'),
                  'row-level security', 'storage: no puede subir a la carpeta de otro afiliado');
  reset role;
end $$;

-- ---------------------------------------------------------------------
-- 9. Doble control de configuración
-- ---------------------------------------------------------------------
do $$
declare v_id uuid;
begin
  perform demo_como('demo.superadmin@demo.local');
  v_id := rpc_proponer_parametro('afectacion.porcentaje_maximo', '25'::jsonb, null, 'Prueba de doble control');
  perform t_falla(format('select rpc_aprobar_cambio(''parametros_valor'', %L)', v_id), 'DOBLE_CONTROL', 'nadie aprueba su propio cambio crítico');
  perform t_falla('select rpc_proponer_parametro(''afectacion.porcentaje_maximo'', ''150''::jsonb)', 'VALOR_INVALIDO', 'el valor se valida contra su rango (máximo 100)');
  perform t_falla('select rpc_proponer_parametro(''aprobacion.modo'', ''"inventado"''::jsonb)', 'VALOR_INVALIDO', 'las opciones se validan contra la lista');
  perform demo_como('demo.secretaria@demo.local');
  perform t_falla(format('select rpc_aprobar_cambio(''parametros_valor'', %L)', v_id), 'SIN_PERMISO', 'la secretaría no aprueba cambios críticos');
  perform demo_como('demo.tesoreria@demo.local');
  perform rpc_aprobar_cambio('parametros_valor', v_id);
  perform t_ok(fn_param_num('afectacion.porcentaje_maximo') = 25, 'otro usuario aprueba y el parámetro entra en vigencia');
  perform t_ok(fn_capacidad_centavos((select id from afiliados where dni = '90000001')) = 20000000, 'la capacidad se recalcula con el nuevo porcentaje (25% de 800.000)');
end $$;

do $$
declare v_id uuid; v_op uuid := (select id from operaciones order by created_at limit 1);
begin
  -- volver al 20% (la versión anterior se cierra sola y no hay vigencias solapadas)
  perform demo_como('demo.superadmin@demo.local');
  v_id := rpc_proponer_parametro('afectacion.porcentaje_maximo', '20'::jsonb, null, 'Restaurar');
  perform demo_como('demo.tesoreria@demo.local');
  perform rpc_aprobar_cambio('parametros_valor', v_id);
  perform t_ok(fn_param_num('afectacion.porcentaje_maximo') = 20, 'se restaura el 20% sin solapar vigencias');
  perform t_ok((select count(*) from parametros_valor where clave = 'afectacion.porcentaje_maximo' and estado = 'aprobado') = 2, 'quedan las dos versiones en el historial');
  perform t_ok((select count(*) from auditoria where accion = 'APROBAR_CAMBIO') >= 2, 'las aprobaciones quedan auditadas');

  -- un parámetro no crítico puede aprobarlo quien lo propuso
  perform demo_como('demo.superadmin@demo.local');
  v_id := rpc_proponer_parametro('recibo.vigencia_dias', '30'::jsonb, null, 'Prueba no crítico');
  perform rpc_aprobar_cambio('parametros_valor', v_id);
  perform t_ok(fn_param_int('recibo.vigencia_dias') = 30, 'parámetro no crítico: lo aprueba el mismo usuario');
end $$;

-- La operación que cambió de configuración no se altera: las condiciones siguen congeladas
do $$
declare e1 uuid := (select valor::uuid from t_ctx where clave = 'e1');
begin
  perform t_ok((select (parametros ->> 'afectacion_porcentaje')::numeric from operacion_condiciones where operacion_id = e1 order by version desc limit 1) = 20,
               'la operación aprobada conserva el 20% con que se aprobó, aunque la configuración cambie');
end $$;

-- ---------------------------------------------------------------------
-- 10. Identificación de afiliados: límite por hora y auditoría
-- ---------------------------------------------------------------------
do $$
declare i int; r jsonb;
begin
  perform demo_como('demo.vendedor.tecno@demo.local');
  r := rpc_identificar_afiliado('90000001');
  perform t_ok(r ->> 'encontrado' = 'true' and r ->> 'nombre' = 'Ana' and not (r ? 'dni'), 'identificar por DNI devuelve nombre y foto, sin DNI');
  r := rpc_identificar_afiliado('12345678');
  perform t_ok(r ->> 'encontrado' = 'false', 'un DNI inexistente devuelve "no encontrado" sin error');
  perform t_ok((select count(*) from auditoria where accion = 'CONSULTA_AFILIADO' and actor_id = (select id from auth.users where email = 'demo.vendedor.tecno@demo.local')) = 2,
               'las consultas, incluso las fallidas, quedan auditadas');
  for i in 1..58 loop perform rpc_identificar_afiliado('90000002'); end loop;
  perform t_falla('select rpc_identificar_afiliado(''90000003'')', 'DEMASIADAS_CONSULTAS', 'a la consulta 61 en una hora se bloquea');
end $$;

-- ---------------------------------------------------------------------
-- 11. Interruptores de módulo
-- ---------------------------------------------------------------------
select demo_set_modulo('financiacion', false);

do $$
declare v_af uuid; v_suc uuid; v_suc_t uuid; v_id uuid; v_com uuid;
begin
  select id into v_af from afiliados where dni = '90000002';
  select s.id into v_suc from sucursales s join comercios c on c.id = s.comercio_id where c.nombre_fantasia = 'Hogar Demo' and s.nombre = 'Centro';
  select s.id into v_suc_t from sucursales s join comercios c on c.id = s.comercio_id where c.nombre_fantasia = 'Tecno Demo';
  select id into v_com from comercios where nombre_fantasia = 'Hogar Demo';
  perform demo_como('demo.vendedor.hogar@demo.local');
  perform t_falla(format('select rpc_crear_operacion(%L, %L, ''[{"descripcion":"x","cantidad":1,"precio_unitario_centavos":1000000}]'')', v_af, v_suc),
                  'MODULO_DESACTIVADO', 'financiación apagada: el comercio no puede crear cotizaciones');
  perform demo_como('demo.secretaria@demo.local');
  perform t_falla(format('select rpc_crear_operacion_mutual(%L, %L, ''[{"descripcion":"x","cantidad":1,"precio_unitario_centavos":1000000}]'')', v_af, v_suc),
                  'MODULO_DESACTIVADO', 'financiación apagada: la secretaría tampoco puede cargar presupuestos');
  perform t_falla(format('select rpc_set_modulo_comercio(%L, ''financiacion'', true)', v_com), 'SIN_PERMISO', 'la secretaría no cambia módulos por comercio');

  perform demo_como('demo.tesoreria@demo.local');
  perform rpc_set_modulo_comercio(v_com, 'financiacion', true, 'Piloto');
  perform demo_como('demo.vendedor.hogar@demo.local');
  v_id := rpc_crear_operacion(v_af, v_suc, '[{"descripcion":"Prueba piloto","cantidad":1,"precio_unitario_centavos":1000000}]');
  perform t_ok(v_id is not null, 'activación por comercio: el comercio piloto opera aunque el módulo global esté apagado');
  perform t_ok(rpc_modulos_activos() ->> 'financiacion' = 'true', 'la interfaz del comercio piloto ve el módulo activo');
  perform demo_como('demo.vendedor.tecno@demo.local');
  perform t_falla(format('select rpc_crear_operacion(%L, %L, ''[{"descripcion":"x","cantidad":1,"precio_unitario_centavos":1000000}]'')', v_af, v_suc_t),
                  'MODULO_DESACTIVADO', 'el resto de los comercios sigue sin poder operar');
  perform t_ok(rpc_modulos_activos() ->> 'financiacion' = 'false' and rpc_modulos_activos() ->> 'credencial_qr' = 'true', 'la interfaz de otro comercio ve el módulo apagado y la credencial encendida');
  perform demo_como('demo.tesoreria@demo.local');
  perform rpc_set_modulo_comercio(v_com, 'financiacion', null);
  perform demo_como('demo.vendedor.hogar@demo.local');
  perform t_falla(format('select rpc_crear_operacion(%L, %L, ''[{"descripcion":"x","cantidad":1,"precio_unitario_centavos":1000000}]'')', v_af, v_suc),
                  'MODULO_DESACTIVADO', 'al quitar la excepción el comercio vuelve al valor global');
  perform rpc_anular_operacion(v_id, 'Prueba piloto descartada');
end $$;
select demo_set_modulo('financiacion', true);

-- Pagos a comercios apagados: la entrega no pide factura y la operación se cierra al cobrar las cuotas
select demo_set_modulo('pagos_comercio', false);

do $$
declare v_af uuid; v_suc uuid; v_plan uuid; v_op uuid; v_cod text; r jsonb;
begin
  select id into v_af from afiliados where dni = '90000002';
  select s.id into v_suc from sucursales s join comercios c on c.id = s.comercio_id where c.nombre_fantasia = 'Hogar Demo' and s.nombre = 'Centro';
  select id into v_plan from planes where codigo = 'GENERAL' and estado = 'aprobado' limit 1;
  perform demo_como('demo.vendedor.hogar@demo.local');
  v_op := rpc_crear_operacion(v_af, v_suc, '[{"descripcion":"Cocina","cantidad":1,"precio_unitario_centavos":2000000}]');
  perform demo_como('demo.afiliado2@demo.local');
  perform rpc_solicitar(v_op, v_plan, 1);
  perform demo_como('demo.secretaria@demo.local');
  perform rpc_aprobar(v_op);
  v_cod := fn_generar_otp(v_op) ->> 'codigo';
  perform demo_como('demo.afiliado2@demo.local');
  perform rpc_firmar_autorizacion(v_op, v_cod);
  perform demo_como('demo.vendedor.hogar@demo.local');
  perform rpc_validar_retiro(v_op, '90000002');
  r := rpc_confirmar_entrega(v_op);
  perform t_ok((select estado from operaciones where id = v_op) = 'entregada' and r ->> 'pago_estado' is null,
               'pagos apagados: la entrega se confirma sin factura');
  perform t_ok((select count(*) from pagos_comercio where operacion_id = v_op) = 0, 'pagos apagados: no se crea ningún pago');
  perform demo_como('demo.tesoreria@demo.local');
  perform t_falla(format('select rpc_registrar_pago(%L)', v_op), 'MODULO_DESACTIVADO', 'pagos apagados: no se registran pagos');
  perform t_falla(format('select rpc_resolver_factura(%L, ''x'')', v_op), 'MODULO_DESACTIVADO', 'pagos apagados: no se resuelven facturas');
  insert into t_ctx values ('op_sinpago', v_op::text);
end $$;

do $$
declare op uuid := (select valor::uuid from t_ctx where clave = 'op_sinpago'); v_emp uuid; v_af uuid; m1 date; l uuid; v_esp bigint;
begin
  select a.empresa_id, a.id into v_emp, v_af from afiliados a where a.dni = '90000002';
  select mes_liquidacion_inicial into m1 from operaciones where id = op;
  perform demo_como('demo.tesoreria@demo.local');
  l := rpc_generar_liquidacion(v_emp, m1);
  select total_esperado_centavos into v_esp from liquidaciones where id = l;
  perform rpc_enviar_liquidacion(l);
  perform rpc_registrar_deposito(l, current_date, v_esp);
  perform rpc_conciliar_liquidacion(l, jsonb_build_array(jsonb_build_object('afiliado_id', v_af, 'depositado_centavos', v_esp)));
  perform t_ok((select estado from operaciones where id = op) = 'cerrada',
               'pagos apagados: la operación entregada se cierra al cobrar sus cuotas, sin pasar por pagos');
  perform t_ok((select count(*) from operaciones o where o.afiliado_id = v_af and o.estado = 'autorizada') >= 1,
               'las demás operaciones del afiliado no se tocan');
end $$;
select demo_set_modulo('pagos_comercio', true);

-- Liquidaciones apagadas
select demo_set_modulo('liquidaciones', false);
do $$
begin
  perform demo_como('demo.tesoreria@demo.local');
  perform t_falla(format('select rpc_generar_liquidacion(%L, ''2031-01-01'')', (select id from empresas where nombre = 'Limpieza Demo S.R.L.')),
                  'MODULO_DESACTIVADO', 'liquidaciones apagadas: no se generan planillas');
end $$;
select demo_set_modulo('liquidaciones', true);

-- Promociones apagadas: no se ofrecen ni se pueden usar
do $$
declare v_af uuid; v_suc uuid; v_plan uuid; op uuid; r jsonb; v_promo uuid;
begin
  select id into v_af from afiliados where dni = '90000001';
  select s.id into v_suc from sucursales s join comercios c on c.id = s.comercio_id where c.nombre_fantasia = 'Hogar Demo' and s.nombre = 'Centro';
  select id into v_plan from planes where codigo = 'GENERAL' and estado = 'aprobado' limit 1;
  select id into v_promo from promociones where nombre like 'Prueba: sin interés%';
  perform demo_como('demo.vendedor.hogar@demo.local');
  op := rpc_crear_operacion(v_af, v_suc, '[{"descripcion":"Prueba de promoción","cantidad":1,"precio_unitario_centavos":1200000}]');
  perform demo_como('demo.afiliado1@demo.local');
  r := rpc_planes_disponibles(op);
  perform t_ok(jsonb_array_length(r -> 0 -> 'promociones') = 0, 'promociones apagadas: no se ofrecen al afiliado');
  perform t_falla(format('select rpc_simular(%L, %L, 3, 0, %L)', op, v_plan, v_promo), 'MODULO_DESACTIVADO', 'promociones apagadas: no se pueden simular');
  perform rpc_anular_operacion(op, 'Prueba');
end $$;

-- ---------------------------------------------------------------------
-- 12. Uso de la credencial y descuento de contado
-- ---------------------------------------------------------------------
do $$
declare r jsonb; v_n int;
begin
  perform demo_como('demo.vendedor.hogar@demo.local');
  select count(*) into v_n from uso_credencial;
  r := rpc_identificar_afiliado('90000001');
  perform t_ok(r ->> 'descuento_contado_bps' = '1000' and r ->> 'descuento_contado_detalle' like '10%',
               'el escaneo muestra el descuento de contado del comercio');
  perform t_ok((select count(*) from uso_credencial) = v_n + 1 and (select resultado from uso_credencial order by id desc limit 1) = 'valida'
               and (select via from uso_credencial order by id desc limit 1) = 'dni', 'cada consulta queda en el registro de uso (por DNI)');
  r := rpc_identificar_afiliado(null, (select id from afiliados where dni = '90000001'));
  perform t_ok((select via from uso_credencial order by id desc limit 1) = 'qr', 'el escaneo por QR se registra como QR');
  r := rpc_identificar_afiliado('12345679');
  perform t_ok((select resultado from uso_credencial order by id desc limit 1) = 'no_encontrada', 'una consulta de DNI inexistente también se registra');
  update afiliados set estado = 'suspendido' where dni = '90000005';
  r := rpc_identificar_afiliado('90000005');
  perform t_ok(r ->> 'estado' = 'suspendido' and not (r ? 'nombre') and not (r ? 'afiliado_id')
               and (select resultado from uso_credencial order by id desc limit 1) = 'inactiva',
               'una credencial inactiva no muestra datos personales y se registra como inactiva');
  update afiliados set estado = 'activo' where dni = '90000005';
  perform t_falla('update uso_credencial set resultado = ''valida''', 'TABLA_INMUTABLE', 'el registro de uso no se puede modificar');
end $$;

select demo_set_modulo('registro_uso_credencial', false);
do $$
declare v_n int;
begin
  perform demo_como('demo.vendedor.hogar@demo.local');
  select count(*) into v_n from uso_credencial;
  perform rpc_identificar_afiliado('90000001');
  perform t_ok((select count(*) from uso_credencial) = v_n, 'registro de uso apagado: el escaneo funciona pero no se guarda');
end $$;
select demo_set_modulo('registro_uso_credencial', true);

select demo_set_modulo('credencial_qr', false);
do $$
begin
  perform demo_como('demo.vendedor.hogar@demo.local');
  perform t_falla('select rpc_identificar_afiliado(''90000001'')', 'MODULO_DESACTIVADO', 'credencial apagada: no se puede escanear');
end $$;
select demo_set_modulo('credencial_qr', true);

-- ---------------------------------------------------------------------
-- 13. Compras de contado
-- ---------------------------------------------------------------------
do $$
declare v_af uuid; v_suc uuid; v_suc_t uuid; r jsonb; v_id uuid;
begin
  select id into v_af from afiliados where dni = '90000001';
  select s.id into v_suc from sucursales s join comercios c on c.id = s.comercio_id where c.nombre_fantasia = 'Hogar Demo' and s.nombre = 'Centro';
  select s.id into v_suc_t from sucursales s join comercios c on c.id = s.comercio_id where c.nombre_fantasia = 'Tecno Demo';
  perform demo_como('demo.vendedor.hogar@demo.local');
  r := rpc_registrar_compra_contado(v_af, v_suc, 5000000, 'T-0001', 'tickets-contado/x.jpg');
  v_id := (r ->> 'id')::uuid;
  perform t_ok((r ->> 'descuento_bps')::int = 1000 and (select monto_pagado_centavos from compras_contado where id = v_id) = 5000000,
               'compra de contado registrada con el descuento vigente del comercio');
  perform t_falla(format('select rpc_registrar_compra_contado(%L, %L, 1000)', v_af, v_suc_t), 'SIN_PERMISO_SUCURSAL', 'un vendedor no registra ventas de otro comercio');
  perform t_falla(format('select rpc_registrar_compra_contado(%L, %L, 0)', v_af, v_suc), 'PRECIO_INVALIDO', 'el monto debe ser mayor que cero');
  perform rpc_anular_compra_contado(v_id, 'Error de carga');
  perform t_ok((select anulada from compras_contado where id = v_id), 'el vendedor anula su propio registro dentro de los 30 minutos');
  perform t_falla(format('select rpc_anular_compra_contado(%L, ''otra vez'')', v_id), 'ESTADO_INVALIDO', 'no se anula dos veces');
  r := rpc_registrar_compra_contado(v_af, v_suc, 7000000);
  perform t_ok(r ->> 'id' is not null, 'el ticket es opcional por defecto');
  insert into t_ctx values ('contado1', r ->> 'id');
  perform demo_como('demo.vendedor.tecno@demo.local');
  perform t_falla(format('select rpc_anular_compra_contado(%L, ''ajeno'')', r ->> 'id'), 'SIN_PERMISO', 'otro comercio no anula registros ajenos');
end $$;

do $$
declare v_id uuid;
begin
  perform demo_como('demo.superadmin@demo.local');
  v_id := rpc_proponer_parametro('contado.ticket_obligatorio', 'true'::jsonb, null, 'Prueba');
  perform rpc_aprobar_cambio('parametros_valor', v_id);
end $$;
do $$
declare v_af uuid; v_suc uuid; r jsonb;
begin
  select id into v_af from afiliados where dni = '90000001';
  select s.id into v_suc from sucursales s join comercios c on c.id = s.comercio_id where c.nombre_fantasia = 'Hogar Demo' and s.nombre = 'Centro';
  perform demo_como('demo.vendedor.hogar@demo.local');
  perform t_falla(format('select rpc_registrar_compra_contado(%L, %L, 1000000)', v_af, v_suc), 'TICKET_OBLIGATORIO', 'con ticket obligatorio no se registra sin foto');
  r := rpc_registrar_compra_contado(v_af, v_suc, 1000000, 'T-0003', 'tickets-contado/y.jpg');
  perform t_ok(r ->> 'id' is not null, 'con ticket obligatorio se registra con la foto');
end $$;
do $$
declare v_id uuid;
begin
  perform demo_como('demo.superadmin@demo.local');
  v_id := rpc_proponer_parametro('contado.ticket_obligatorio', 'false'::jsonb, null, 'Restaurar');
  perform rpc_aprobar_cambio('parametros_valor', v_id);
end $$;

select demo_set_modulo('compras_contado', false);
do $$
begin
  perform demo_como('demo.vendedor.hogar@demo.local');
  perform t_falla(format('select rpc_registrar_compra_contado(%L, %L, 1000000)', (select id from afiliados where dni = '90000001'),
                  (select s.id from sucursales s join comercios c on c.id = s.comercio_id where c.nombre_fantasia = 'Hogar Demo' and s.nombre = 'Centro')),
                  'MODULO_DESACTIVADO', 'contado apagado: no se registran compras de contado');
end $$;
select demo_set_modulo('compras_contado', true);

-- Visibilidad de la actividad y de los montos
do $$
declare n int;
begin
  perform demo_como('demo.afiliado1@demo.local'); set local role authenticated;
  select count(*) into n from uso_credencial where afiliado_id <> fn_afiliado_actual();
  perform t_ok(n = 0, 'RLS: el afiliado solo ve los escaneos de su credencial');
  select count(*) into n from uso_credencial;    perform t_ok(n > 0, 'RLS: el afiliado ve dónde se usó su credencial');
  select count(*) into n from compras_contado;   perform t_ok(n >= 2, 'RLS: el afiliado ve sus compras de contado');
  reset role;
  perform demo_como('demo.plataforma@demo.local'); set local role authenticated;
  select count(*) into n from uso_credencial;    perform t_ok(n > 0, 'RLS: el administrador de plataforma ve la actividad de credenciales');
  select count(*) into n from compras_contado;   perform t_ok(n = 0, 'RLS: el administrador de plataforma no ve los montos de las compras');
  reset role;
  perform demo_como('demo.vendedor.tecno@demo.local'); set local role authenticated;
  select count(*) into n from compras_contado;   perform t_ok(n = 0, 'RLS: un comercio no ve las compras de otro');
  select count(*) into n from uso_credencial where comercio_id = (select id from comercios where nombre_fantasia = 'Hogar Demo');
  perform t_ok(n = 0, 'RLS: un comercio no ve los escaneos de otro');
  reset role;
  perform demo_como('demo.secretaria@demo.local'); set local role authenticated;
  select count(*) into n from compras_contado;   perform t_ok(n >= 2, 'RLS: la secretaría ve las compras de contado');
  reset role;
  set local role anon;
  select count(*) into n from directorio_publico where descuento_credencial_bps is not null;
  perform t_ok(n = 5, 'el directorio público muestra el descuento de la credencial');
  reset role;
end $$;

-- ---------------------------------------------------------------------
-- 14. Presupuesto cargado por la secretaría y retiros pendientes
-- ---------------------------------------------------------------------
do $$
declare v_af uuid; v_suc uuid; v_plan uuid; v_op uuid; v_op2 uuid; v_cod text; r jsonb; v_fin bigint; v_sec uuid;
begin
  select id into v_af from afiliados where dni = '90000002';
  select s.id into v_suc from sucursales s join comercios c on c.id = s.comercio_id where c.nombre_fantasia = 'Hogar Demo' and s.nombre = 'Centro';
  select id into v_plan from planes where codigo = 'GENERAL' and estado = 'aprobado' limit 1;
  select id into v_sec from auth.users where email = 'demo.secretaria@demo.local';

  perform demo_como('demo.vendedor.hogar@demo.local');
  perform t_falla(format('select rpc_crear_operacion_mutual(%L, %L, ''[]'')', v_af, v_suc), 'SIN_PERMISO', 'el vendedor no carga presupuestos como mutual');
  v_op2 := rpc_crear_operacion(v_af, v_suc, '[{"descripcion":"Cotización del comercio","cantidad":1,"precio_unitario_centavos":1000000}]');

  perform demo_como('demo.secretaria@demo.local');
  perform t_falla(format('select rpc_solicitar_en_oficina(%L, %L, 1)', v_op2, v_plan), 'ESTADO_INVALIDO', 'la oficina no toma una cotización creada por el comercio');
  v_op := rpc_crear_operacion_mutual(v_af, v_suc,
            '[{"descripcion":"Presupuesto en papel","cantidad":1,"precio_unitario_centavos":1000000}]', 'presupuestos/demo.pdf');
  perform t_ok((select origen from operaciones where id = v_op) = 'mutual' and (select presupuesto_path from operaciones where id = v_op) is not null,
               'el presupuesto cargado por la secretaría guarda su origen y el archivo');
  r := rpc_solicitar_en_oficina(v_op, v_plan, 1);
  perform t_ok((select estado from operaciones where id = v_op) = 'solicitada', 'la secretaría pide el plan en nombre del afiliado presente');
  perform t_ok((select count(*) from notificaciones where destinatario_id = v_sec and tipo = 'solicitud_nueva' and operacion_id = v_op) = 1,
               'el personal recibe un aviso de solicitud nueva');
  perform rpc_aprobar(v_op);
  perform rpc_registrar_firma_papel(v_op, 'autorizaciones/papel.pdf');
  perform t_ok((select estado from operaciones where id = v_op) = 'autorizada', 'firma en papel registrada: lista para retirar');

  perform demo_como('demo.vendedor.tecno@demo.local');
  r := rpc_pendientes_retiro();
  perform t_ok(r::text not like '%' || v_op::text || '%', 'otro comercio no ve los retiros pendientes ajenos');
  perform demo_como('demo.vendedor.hogar@demo.local');
  r := rpc_pendientes_retiro(v_af);
  perform t_ok(r::text like '%' || v_op::text || '%' and r::text like '%Bruno%', 'el comercio ve el retiro pendiente aunque no creó el presupuesto');
  perform rpc_validar_retiro(v_op, '90000002');
  select monto_financiado_centavos into v_fin from operacion_condiciones where id = (select condicion_vigente_id from operaciones where id = v_op);
  perform rpc_confirmar_entrega(v_op, 'A-0077', current_date, v_fin, 'facturas/oficina.pdf');
  perform t_ok((select estado from operaciones where id = v_op) = 'entregada', 'el comercio confirma el retiro de una operación cargada en la oficina');
  perform t_ok((select count(*) from notificaciones where destinatario_id = v_sec and tipo = 'retiro_confirmado' and operacion_id = v_op) = 1,
               'el personal recibe un aviso cuando el comercio confirma el retiro');
  perform rpc_anular_operacion(v_op2, 'Prueba');
end $$;


-- Storage del presupuesto en papel
do $$
declare v_com uuid := (select id from comercios where nombre_fantasia = 'Hogar Demo');
begin
  perform demo_como('demo.secretaria@demo.local'); set local role authenticated;
  insert into storage.objects (bucket_id, name) values ('presupuestos', v_com::text || '/presupuesto.pdf');
  perform t_ok(true, 'storage: la secretaría sube el presupuesto en papel');
  reset role;
  perform demo_como('demo.vendedor.hogar@demo.local'); set local role authenticated;
  perform t_falla(format('insert into storage.objects (bucket_id, name) values (''presupuestos'', %L)', v_com::text || '/otro.pdf'),
                  'row-level security', 'storage: el comercio no sube presupuestos como si fuera la mutual');
  reset role;
end $$;

-- ---------------------------------------------------------------------
-- 15. Registro con aprobación: solicitudes de afiliación
-- ---------------------------------------------------------------------
do $$
declare v_id uuid; v_id2 uuid; r jsonb; v_emp uuid; v_sec uuid;
begin
  select id into v_sec from auth.users where email = 'demo.secretaria@demo.local';
  select id into v_emp from empresas where nombre = 'Transportes Demo S.A.';
  v_id := fn_crear_solicitud_afiliacion('Gabriela', 'Prueba', '91000001', '2914000001', 'gabi@example.com', 'Transportes Demo', 'v1');
  perform t_ok(v_id is not null, 'una solicitud de afiliación entra por la función de borde');
  v_id2 := fn_crear_solicitud_afiliacion('Gabriela', 'Prueba', '91000001', '2914000001');
  perform t_ok(v_id2 = v_id, 'otra solicitud pendiente con el mismo DNI devuelve la misma, sin revelar nada');
  perform t_falla($q$select fn_crear_solicitud_afiliacion('X', 'Y', '12', '2914000001')$q$, 'check', 'un DNI inválido se rechaza');
  perform t_falla($q$select fn_crear_solicitud_afiliacion(' ', 'Y', '91000002', '2914000001')$q$, 'check', 'el nombre no puede quedar vacío');
  perform t_ok((select count(*) from notificaciones where destinatario_id = v_sec and tipo = 'solicitud_afiliacion') = 1,
               'el personal recibe un aviso de solicitud nueva');

  perform demo_como('demo.secretaria@demo.local');
  r := rpc_aprobar_solicitud_afiliacion(v_id, v_emp);
  perform t_ok((select estado from afiliados where id = (r ->> 'afiliado_id')::uuid) = 'activo'
               and (select empresa_id from afiliados where id = (r ->> 'afiliado_id')::uuid) = v_emp
               and r ->> 'ya_existia' = 'false' and r ->> 'tiene_cuenta' = 'false',
               'al aprobar se crea el afiliado activo con su empresa, todavía sin cuenta de acceso');
  perform t_falla(format('select rpc_aprobar_solicitud_afiliacion(%L)', v_id), 'ESTADO_INVALIDO', 'una solicitud resuelta no se aprueba de nuevo');

  v_id2 := fn_crear_solicitud_afiliacion('Fabián', 'Demo', '90000006', '2910000006');
  r := rpc_aprobar_solicitud_afiliacion(v_id2);
  perform t_ok(r ->> 'ya_existia' = 'true' and (select count(*) from afiliados where dni = '90000006') = 1,
               'si el DNI ya estaba en el padrón se vincula sin duplicar al afiliado');

  v_id := fn_crear_solicitud_afiliacion('Hugo', 'Rechazo', '91000003', '2914000003');
  perform t_falla(format('select rpc_rechazar_solicitud(''afiliacion'', %L, '' '')', v_id), 'MOTIVO_OBLIGATORIO', 'rechazar exige un motivo');
  perform rpc_rechazar_solicitud('afiliacion', v_id, 'No trabaja en una empresa adherida');
  perform t_ok((select estado from solicitudes_afiliacion where id = v_id) = 'rechazada', 'la solicitud rechazada queda con su motivo');

  v_id := fn_crear_solicitud_afiliacion('Ines', 'Permiso', '91000004', '2914000004');
  perform demo_como('demo.plataforma@demo.local');
  perform t_falla(format('select rpc_aprobar_solicitud_afiliacion(%L)', v_id), 'SIN_PERMISO', 'el administrador de plataforma no aprueba afiliaciones');
  perform demo_como('demo.vendedor.hogar@demo.local');
  perform t_falla(format('select rpc_aprobar_solicitud_afiliacion(%L)', v_id), 'SIN_PERMISO', 'un vendedor no aprueba afiliaciones');
end $$;

-- Solicitudes de adhesión de comercios y perfil público ampliado
do $$
declare v_id uuid; v_id2 uuid; r jsonb; v_rubro uuid; c comercios; v_uid uuid; n int;
begin
  select id into v_rubro from rubros where slug = 'art-hogar';
  v_id := fn_crear_solicitud_comercio('Zapatería Solicitud S.R.L.', 'Zapatería Solicitud', '30-12345678-9', v_rubro, null,
            'Calle Falsa 123', 'Bahía Blanca', '2914111111', '2914111111', 'contacto@example.com', null, '@zapsol', null,
            'Pedro', 'Contacto', '92000001', '2914222222', 'v1');
  perform demo_como('demo.plataforma@demo.local');
  r := rpc_aprobar_solicitud_comercio(v_id);
  select * into c from comercios where id = (r ->> 'comercio_id')::uuid;
  perform t_ok(not c.perfil_publico and c.origen_datos = 'solicitud' and c.slug = 'zapateria-solicitud',
               'el administrador de plataforma aprueba el comercio: se crea sin publicar y con su slug');
  perform t_ok((select count(*) from sucursales where comercio_id = c.id and nombre = 'Principal') = 1, 'se crea la sucursal principal');
  perform t_ok(not exists (select 1 from directorio_publico where comercio_id = c.id), 'no aparece en el directorio hasta publicarlo');
  update comercios set perfil_publico = true, instagram = 'https://www.instagram.com/zapsol', condiciones = array['Solo efectivo'],
         financiacion_texto = 'Hasta 12 cuotas por la mutual', mostrar_financiacion = false where id = c.id;
  insert into comercio_imagenes (comercio_id, path, descripcion, orden) values (c.id, 'zapateria-solicitud/1.webp', 'Vidriera', 1);
  perform t_ok(exists (select 1 from directorio_publico where slug = 'zapateria-solicitud' and imagenes -> 0 ->> 'path' = 'zapateria-solicitud/1.webp'
                       and condiciones = array['Solo efectivo']), 'publicado: aparece con sus imágenes y condiciones');
  perform t_ok((select financiacion_texto from directorio_publico where slug = 'zapateria-solicitud') is null,
               'la financiación no se publica mientras no se active mostrar_financiacion');
  update comercios set mostrar_financiacion = true where id = c.id;
  perform t_ok((select financiacion_texto from directorio_publico where slug = 'zapateria-solicitud') = 'Hasta 12 cuotas por la mutual',
               'al activar mostrar_financiacion se publica');

  insert into auth.users (email) values ('92000001@comercios.mutual.local') returning id into v_uid;
  perform fn_vincular_admin_comercio(v_uid, c.id, 'Pedro', 'Contacto', '92000001');
  perform t_ok(exists (select 1 from usuario_rol where usuario_id = v_uid and rol = 'admin_comercio' and comercio_id = c.id),
               'el contacto queda como administrador de su comercio');

  v_id2 := fn_crear_solicitud_comercio('Otra Zapatería S.R.L.', 'Zapatería Solicitud', null, v_rubro, null, null, null, null, null, null, null, null, null,
            'Rosa', 'Otra', '92000002', '2914333333');
  perform demo_como('demo.secretaria@demo.local');
  r := rpc_aprobar_solicitud_comercio(v_id2, null, true);
  perform t_ok((select slug from comercios where id = (r ->> 'comercio_id')::uuid) like 'zapateria-solicitud-%',
               'dos comercios con el mismo nombre reciben slugs distintos');

  perform demo_como('demo.vendedor.hogar@demo.local');
  v_id := fn_crear_solicitud_comercio('Tercera S.A.', 'Tercera', null, null, 'Otro rubro', null, null, null, null, null, null, null, null, 'Tito', 'Tercero', '92000003', '2914444444');
  perform t_falla(format('select rpc_aprobar_solicitud_comercio(%L)', v_id), 'SIN_PERMISO', 'un vendedor no aprueba comercios');
  perform t_falla(format('select rpc_rechazar_solicitud(''comercio'', %L, ''x'')', v_id), 'SIN_PERMISO', 'un vendedor no rechaza solicitudes');
end $$;

do $$
declare n int;
begin
  perform demo_como('demo.vendedor.hogar@demo.local'); set local role authenticated;
  select count(*) into n from solicitudes_afiliacion; perform t_ok(n = 0, 'RLS: el vendedor no ve solicitudes de afiliación');
  select count(*) into n from solicitudes_comercio;   perform t_ok(n = 0, 'RLS: el vendedor no ve solicitudes de comercios');
  perform t_falla($q$select fn_crear_solicitud_afiliacion('A', 'B', '93000001', '2914000001')$q$, 'permission denied', 'un usuario no crea solicitudes directamente');
  perform t_falla(format('select fn_vincular_admin_comercio(%L, %L, ''X'', ''Y'', ''93000009'')', gen_random_uuid(), gen_random_uuid()),
                  'permission denied', 'un usuario no puede darse el rol de administrador de un comercio');
  perform t_falla($q$select fn_notificar_personal('operaciones.aprobar', 'x', 'spam')$q$, 'permission denied', 'un usuario no puede enviar avisos al personal');
  reset role;
  perform demo_como('demo.plataforma@demo.local'); set local role authenticated;
  select count(*) into n from solicitudes_comercio;   perform t_ok(n >= 1, 'RLS: el administrador de plataforma ve las solicitudes de comercios');
  select count(*) into n from solicitudes_afiliacion; perform t_ok(n = 0, 'RLS: pero no las de afiliación (datos de personas)');
  reset role;
  perform demo_como('demo.secretaria@demo.local'); set local role authenticated;
  select count(*) into n from solicitudes_afiliacion; perform t_ok(n >= 3, 'RLS: la secretaría ve las solicitudes de afiliación');
  reset role;
  set local role anon;
  perform t_falla('select count(*) from solicitudes_afiliacion', 'permission denied', 'anónimo: sin acceso a solicitudes');
  perform t_falla($q$select fn_crear_solicitud_comercio('A','B',null,null,null,null,null,null,null,null,null,null,null,'C','D','93000002','2914000001')$q$, 'permission denied', 'anónimo: no crea solicitudes sin pasar por la función de borde');
  reset role;
end $$;

drop function t_flujo(int, bigint, int, uuid, text);
drop function t_ok(boolean, text);
drop function t_falla(text, text, text);
```
