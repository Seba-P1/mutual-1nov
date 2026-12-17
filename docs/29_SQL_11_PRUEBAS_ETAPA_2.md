# SQL 11 · Pruebas de la Etapa 2 (versión 2)

69 verificaciones de las órdenes por monto, los compromisos previos, la cola de WhatsApp, los avisos, el simulador, el período de gracia, la solicitud desde el comercio, la factura obligatoria, la aceptación de la contraoferta en la oficina y los permisos. Ejecutar solo en una base de prueba con los módulos 01 a 07, la demo (08) y el módulo 10 aplicados.

- Orden de ejecución: SQL 01 a 07 (Etapa 1), SQL 10 (Etapa 2) y después SQL 12 (configuración inicial) son de producción y se ejecutan en ese orden. SQL 08 (demo), SQL 09 y SQL 11 (pruebas) son solo para proyectos de prueba o demostración.
- Cómo correrlo: Supabase → SQL Editor → pegar el bloque completo → Run. Si el editor corta por tamaño, ejecutarlo por secciones (cada sección está separada por una línea de guiones).
- Estado: probado en PostgreSQL 16 con simulación de `auth` y `storage`. Tamaño: 497 líneas.

```sql
-- =====================================================================
-- PRUEBAS DE LA ETAPA 2 (módulo SQL 10)
-- Ejecutar en una base de PRUEBA con los módulos 01 a 07, la demo (08) y el módulo 10 ya aplicados.
-- Si se corre en Supabase, borrar el bloque 0 (usuarios de prueba) y crear los usuarios por Auth.
-- Cada prueba imprime "OK ..." o aborta con "FALLÓ ...".
-- =====================================================================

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

-- Cambia un parámetro al instante (solo pruebas). Llamar en su propia sentencia.
create or replace function t_set_param(p_clave text, p_valor jsonb) returns void
language plpgsql as $$
declare v_ver int;
begin
  perform set_config('app.seed', 'on', true);
  select coalesce(max(version), 0) + 1 into v_ver from parametros_valor where clave = p_clave;
  update parametros_valor set vigente_hasta = now() where clave = p_clave and estado = 'aprobado' and vigente_hasta is null;
  insert into parametros_valor (clave, valor, version, estado, vigente_desde, motivo)
  values (p_clave, p_valor, v_ver, 'aprobado', now(), 'prueba');
  perform set_config('app.seed', 'off', true);
end $$;

-- Lleva una orden de compra por monto hasta "autorizada" y valida la identidad del afiliado 1
create or replace function t_orden_autorizada(p_monto bigint, p_cuotas int default 6) returns uuid
language plpgsql as $$
declare v_af uuid; v_suc uuid; v_plan uuid; v_op uuid;
begin
  select id into v_af from afiliados where dni = '90000001';
  select s.id into v_suc from sucursales s join comercios c on c.id = s.comercio_id where c.nombre_fantasia = 'Hogar Demo' and s.nombre = 'Centro';
  select id into v_plan from planes where codigo = 'GENERAL' and estado = 'aprobado' limit 1;
  perform demo_como('demo.secretaria@demo.local');
  v_op := rpc_crear_orden_consumo(v_af, v_suc, p_monto);
  perform rpc_solicitar_en_oficina(v_op, v_plan, p_cuotas);
  perform rpc_aprobar(v_op);
  perform rpc_registrar_firma_papel(v_op, 'autorizaciones/orden.pdf');
  perform demo_como('demo.vendedor.hogar@demo.local');
  perform rpc_validar_retiro(v_op, '90000001');
  return v_op;
end $$;

-- ---------------------------------------------------------------------
-- 0. Usuarios de prueba (solo en la base local)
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
-- 1. Órdenes de compra por monto: reglas de entrada
-- ---------------------------------------------------------------------
do $$
declare v_af uuid; v_suc uuid;
begin
  select id into v_af from afiliados where dni = '90000001';
  select s.id into v_suc from sucursales s join comercios c on c.id = s.comercio_id where c.nombre_fantasia = 'Hogar Demo' and s.nombre = 'Centro';
  perform demo_como('demo.secretaria@demo.local');
  perform t_falla(format('select rpc_crear_orden_consumo(%L, %L, 10000000)', v_af, v_suc), 'MODULO_DESACTIVADO', 'órdenes apagadas: no se pueden crear');
end $$;

select demo_set_modulo('ordenes_consumo', true);

do $$
declare v_af uuid; v_suc uuid;
begin
  select id into v_af from afiliados where dni = '90000001';
  select s.id into v_suc from sucursales s join comercios c on c.id = s.comercio_id where c.nombre_fantasia = 'Hogar Demo' and s.nombre = 'Centro';
  perform demo_como('demo.secretaria@demo.local');
  perform t_falla(format('select rpc_crear_orden_consumo(%L, %L, 10000000)', v_af, v_suc), 'NO_ACEPTA_ORDENES', 'un comercio sin habilitar no acepta órdenes por monto');
  update comercios set acepta_ordenes_consumo = true where nombre_fantasia = 'Hogar Demo';
  perform t_falla(format('select rpc_crear_orden_consumo(%L, %L, 500000)', v_af, v_suc), 'MONTO_FUERA_DE_RANGO', 'el monto no puede ser menor al mínimo');
  perform demo_como('demo.vendedor.hogar@demo.local');
  perform t_falla(format('select rpc_crear_orden_consumo(%L, %L, 10000000)', v_af, v_suc), 'SIN_PERMISO', 'el comercio no crea órdenes: las crea la mutual');
end $$;

-- ---------------------------------------------------------------------
-- 2. Orden por monto con uso por un monto menor (tope + recálculo)
-- ---------------------------------------------------------------------
do $$
declare v_op uuid; r jsonb; v_pend jsonb; n int;
begin
  v_op := t_orden_autorizada(10000000);
  perform t_ok((select tipo from operaciones where id = v_op) = 'orden_consumo'
               and (select origen from operaciones where id = v_op) = 'mutual'
               and (select precio_lista_centavos from operaciones where id = v_op) = 10000000
               and (select estado from operaciones where id = v_op) = 'autorizada',
               'la secretaría crea una orden de $100.000 y recorre el circuito hasta autorizada');
  v_pend := rpc_pendientes_retiro();
  perform t_ok((select e ->> 'tipo' from jsonb_array_elements(v_pend) e where e ->> 'operacion_id' = v_op::text) = 'orden_consumo'
               and (select (e ->> 'monto_centavos')::bigint from jsonb_array_elements(v_pend) e where e ->> 'operacion_id' = v_op::text) = 10000000,
               'el comercio ve la orden pendiente con su tipo y su monto autorizado');

  perform t_falla(format('select rpc_confirmar_entrega(%L, ''A-1'', current_date, 1000, ''f.pdf'')', v_op), 'USAR_ORDEN', 'una orden no se cierra con la entrega común');
  perform t_falla(format('select rpc_registrar_uso_orden(%L, 10500000, ''T-1'', ''t.jpg'')', v_op), 'MONTO_EXCEDIDO', 'no se puede gastar más que lo autorizado');
  perform t_falla(format('select rpc_registrar_uso_orden(%L, 8000000)', v_op), 'TICKET_OBLIGATORIO', 'el ticket es obligatorio por defecto');
  perform demo_como('demo.vendedor.tecno@demo.local');
  perform t_falla(format('select rpc_registrar_uso_orden(%L, 8000000, ''T-1'', ''t.jpg'')', v_op), 'SIN_PERMISO', 'otro comercio no cierra la orden');
  perform demo_como('demo.vendedor.hogar@demo.local');

  r := rpc_registrar_uso_orden(v_op, 8000000, 'T-2', 'tickets-contado/t.jpg', 'A-0001-1', current_date, 8000000, 'facturas/o.pdf');
  perform t_ok(r ->> 'recalculada' = 'true' and (r ->> 'monto_utilizado')::bigint = 8000000 and (r ->> 'monto_autorizado')::bigint = 10000000,
               'se usa la orden por $80.000: se informa lo autorizado, lo usado y que se recalculó');
  perform t_ok((select estado from operaciones where id = v_op) = 'entregada'
               and (select precio_lista_centavos from operaciones where id = v_op) = 8000000
               and (select monto_utilizado_centavos from operaciones where id = v_op) = 8000000
               and (select ticket_numero from operaciones where id = v_op) = 'T-2',
               'la orden queda entregada con el monto usado y su ticket');
  select count(*) into n from cuotas where operacion_id = v_op and estado = 'programada';
  perform t_ok(n = 6 and (select sum(monto_centavos) from cuotas where operacion_id = v_op) = 10400000,
               'las 6 cuotas se recalculan sobre lo gastado: 80.000 al 5% simple = 104.000 en total');
  perform t_ok((select max(version) from operacion_condiciones where operacion_id = v_op) = 2
               and (select origen from operacion_condiciones where operacion_id = v_op and version = 2) = 'sistema'
               and (select total_a_pagar_centavos from operacion_condiciones where id = (select condicion_vigente_id from operaciones where id = v_op)) = 10400000,
               'se guarda una nueva versión de condiciones (sistema) y la original queda en el historial');
  perform t_ok((select importe_bruto_centavos from pagos_comercio where operacion_id = v_op) = 8000000
               and (select importe_neto_centavos from pagos_comercio where operacion_id = v_op) = 7600000
               and (select estado from pagos_comercio where operacion_id = v_op) = 'pendiente',
               'el pago al comercio se calcula sobre lo realmente gastado (menos 5% de pronto pago)');
end $$;

-- ---------------------------------------------------------------------
-- 3. Modo «monto exacto» y recálculo desactivado
-- ---------------------------------------------------------------------
select t_set_param('ordenes.modo_monto', '"exacto"'::jsonb);
do $$
declare v_op uuid; r jsonb;
begin
  v_op := t_orden_autorizada(10000000);
  perform t_falla(format('select rpc_registrar_uso_orden(%L, 8000000, ''T-3'', ''t.jpg'', ''A-2'', current_date, 8000000, ''f.pdf'')', v_op),
                  'MONTO_NO_COINCIDE', 'modo exacto: no se acepta un monto menor');
  r := rpc_registrar_uso_orden(v_op, 10000000, 'T-4', 't.jpg', 'A-3', current_date, 10000000, 'f.pdf');
  perform t_ok(r ->> 'recalculada' = 'false' and (select count(*) from operacion_condiciones where operacion_id = v_op) = 1
               and (select sum(monto_centavos) from cuotas where operacion_id = v_op) = 13000000,
               'modo exacto: con el monto exacto no se recalcula y se mantienen las condiciones');
end $$;
select t_set_param('ordenes.modo_monto', '"tope"'::jsonb);

select t_set_param('ordenes.recalcular_si_menor', 'false'::jsonb);
do $$
declare v_op uuid;
begin
  v_op := t_orden_autorizada(10000000);
  perform t_falla(format('select rpc_registrar_uso_orden(%L, 9000000, ''T-5'', ''t.jpg'', ''A-4'', current_date, 9000000, ''f.pdf'')', v_op),
                  'MONTO_NO_COINCIDE', 'recálculo desactivado: tampoco se acepta un monto menor');
  perform demo_como('demo.secretaria@demo.local');
  perform t_falla(format('select rpc_anular_operacion(%L, ''x'')', v_op), 'SIN_PERMISO', 'la secretaría no anula operaciones autorizadas (solo quien tiene el permiso)');
  perform demo_como('demo.superadmin@demo.local');
  perform rpc_anular_operacion(v_op, 'Prueba');
  perform t_ok((select estado from operaciones where id = v_op) = 'anulada' and (select count(*) from cuotas where operacion_id = v_op and estado = 'anulada') = 6,
               'una orden sin usar se anula y libera sus cuotas');
end $$;
select t_set_param('ordenes.recalcular_si_menor', 'true'::jsonb);

-- ---------------------------------------------------------------------
-- 4. Compromisos vigentes de operaciones anteriores
-- ---------------------------------------------------------------------
do $$
declare v_mes date; v_filas jsonb; r jsonb; v_mal jsonb;
begin
  v_mes := fn_mes_liquidacion_inicial((select empresa_id from afiliados where dni = '90000002'), fn_hoy());
  perform demo_como('demo.vendedor.hogar@demo.local');
  perform t_falla($q$select rpc_importar_compromisos_previos('[{"referencia":"X"}]')$q$, 'SIN_PERMISO', 'un vendedor no importa compromisos');

  perform demo_como('demo.secretaria@demo.local');
  v_mal := jsonb_build_array(
    jsonb_build_object('referencia','R-1','dni','90000002','descripcion','Heladera (sistema anterior)','monto_cuota_centavos',9000000,'cuotas_restantes',4,'mes_proxima_cuota',v_mes),
    jsonb_build_object('referencia','R-2','dni','99999999','descripcion','x','monto_cuota_centavos',1000,'cuotas_restantes',2,'mes_proxima_cuota',v_mes),
    jsonb_build_object('referencia','R-3','dni','90000002','descripcion','y','monto_cuota_centavos',0,'cuotas_restantes',2,'mes_proxima_cuota',v_mes),
    jsonb_build_object('referencia','R-4','dni','90000002','descripcion','z','monto_cuota_centavos',1000,'cuotas_restantes',2,'mes_proxima_cuota',(v_mes - interval '3 months')::date));
  r := rpc_importar_compromisos_previos(v_mal);
  perform t_ok(jsonb_array_length(r -> 'errores') = 3 and r ->> 'aplicadas' = '0' and r ->> 'validas' = '1',
               'la validación informa los errores por fila (DNI inexistente, monto inválido, mes pasado)');
  r := rpc_importar_compromisos_previos(v_mal, true);
  perform t_ok(r ->> 'aplicadas' = '0' and (select count(*) from operaciones where origen = 'migracion') = 0,
               'con errores no se aplica nada, aunque se confirme');

  v_filas := jsonb_build_array(
    jsonb_build_object('referencia','R-1','dni','90000002','descripcion','Heladera (sistema anterior)','monto_cuota_centavos',9000000,'cuotas_restantes',4,'mes_proxima_cuota',v_mes),
    jsonb_build_object('referencia','R-5','dni','90000004','descripcion','Notebook (sistema anterior)','monto_cuota_centavos',3000000,'cuotas_restantes',6,'mes_proxima_cuota',v_mes));
  r := rpc_importar_compromisos_previos(v_filas, true);
  perform t_ok(r ->> 'aplicadas' = '2' and (select count(*) from operaciones where origen = 'migracion' and estado = 'pagada') = 2
               and (select count(*) from cuotas c join operaciones o on o.id = c.operacion_id where o.origen = 'migracion') = 10
               and (select sum(c.monto_centavos) from cuotas c join operaciones o on o.id = c.operacion_id where o.origen = 'migracion') = 54000000,
               'se importan 2 compromisos como operaciones pagadas con sus 10 cuotas (540.000 en total)');
  r := rpc_importar_compromisos_previos(v_filas, true);
  perform t_ok(r ->> 'aplicadas' = '0' and r ->> 'ya_importadas' = '2' and (select count(*) from operaciones where origen = 'migracion') = 2,
               'la importación es repetible: no duplica lo ya importado');
  perform t_ok(fn_compromiso_mes((select id from afiliados where dni = '90000002'), v_mes) >= 9000000,
               'los compromisos importados cuentan en el compromiso mensual del afiliado');
  perform t_ok(not exists (select 1 from directorio_publico where nombre_fantasia = 'Operaciones anteriores'),
               'el comercio interno de migración no aparece en el directorio público');
end $$;

-- El compromiso importado ya limita las aprobaciones nuevas (20% de 700.000 = 140.000; ya hay 90.000 por mes)
do $$
declare v_af uuid; v_suc uuid; v_plan uuid; v_op uuid; r jsonb;
begin
  select id into v_af from afiliados where dni = '90000002';
  select s.id into v_suc from sucursales s join comercios c on c.id = s.comercio_id where c.nombre_fantasia = 'Hogar Demo' and s.nombre = 'Centro';
  select id into v_plan from planes where codigo = 'GENERAL' and estado = 'aprobado' limit 1;
  perform demo_como('demo.vendedor.hogar@demo.local');
  v_op := rpc_crear_operacion(v_af, v_suc, '[{"descripcion":"Microondas","cantidad":1,"precio_unitario_centavos":5000000}]');
  perform demo_como('demo.afiliado2@demo.local');
  perform rpc_solicitar(v_op, v_plan, 1);
  perform demo_como('demo.secretaria@demo.local');
  r := rpc_preevaluar(v_op);
  perform t_ok(r ->> 'veredicto' = 'rechazo_sugerido',
               'una compra de $51.500 se rechaza por capacidad porque ya hay $90.000 comprometidos de antes (sin esa importación habría pasado)');
  perform rpc_rechazar(v_op, 'Prueba');
end $$;

do $$
declare v_emp uuid; v_mes date; l uuid; v_esp bigint; n int;
begin
  select empresa_id into v_emp from afiliados where dni = '90000002';
  v_mes := fn_mes_liquidacion_inicial(v_emp, fn_hoy());
  perform demo_como('demo.tesoreria@demo.local');
  l := rpc_generar_liquidacion(v_emp, v_mes);
  select total_esperado_centavos into v_esp from liquidaciones where id = l;
  select count(*) into n from liquidacion_lineas where liquidacion_id = l;
  perform t_ok(v_esp = 12000000 and n = 2, 'la planilla del mes incluye los compromisos importados (90.000 + 30.000 = 120.000, 2 afiliados)');

  perform demo_como('demo.afiliado2@demo.local'); set local role authenticated;
  select count(*) into n from operaciones where origen = 'migracion';
  perform t_ok(n = 1, 'RLS: el afiliado ve sus operaciones anteriores y ninguna ajena');
  reset role;
  perform demo_como('demo.vendedor.tecno@demo.local'); set local role authenticated;
  select count(*) into n from operaciones where origen = 'migracion';
  perform t_ok(n = 0, 'RLS: un comercio no ve las operaciones anteriores');
  reset role;
end $$;

-- ---------------------------------------------------------------------
-- 5. Cola de WhatsApp
-- ---------------------------------------------------------------------
do $$
declare v_u uuid := (select id from auth.users where email = 'demo.afiliado1@demo.local'); v_id uuid;
begin
  perform fn_notificar(v_u, 'operacion_aprobada', 'Tu solicitud fue aprobada', 'Firmá la autorización', null);
  perform t_ok((select whatsapp_estado from notificaciones where destinatario_id = v_u and tipo = 'operacion_aprobada' order by created_at desc limit 1) = 'no_aplica',
               'WhatsApp apagado: el aviso queda solo dentro de la app');
  perform demo_como('demo.superadmin@demo.local');
  v_id := rpc_proponer_parametro('notificaciones.whatsapp_oficial', 'true'::jsonb, null, 'Prueba');
  perform rpc_aprobar_cambio('parametros_valor', v_id);
end $$;

do $$
declare v_u uuid := (select id from auth.users where email = 'demo.afiliado1@demo.local'); v_id uuid; r record; n int;
begin
  perform fn_notificar(v_u, 'operacion_aprobada', 'Tu solicitud fue aprobada', 'Firmá la autorización', null);
  perform fn_notificar((select id from auth.users where email = 'demo.secretaria@demo.local'), 'solicitud_nueva', 'Nueva solicitud', null, null);
  perform t_ok((select whatsapp_estado from notificaciones where destinatario_id = v_u and tipo = 'operacion_aprobada' order by created_at desc limit 1) = 'pendiente',
               'WhatsApp activo: el aviso al afiliado queda pendiente de envío');
  perform t_ok((select whatsapp_estado from notificaciones where tipo = 'solicitud_nueva' order by created_at desc limit 1) = 'no_aplica',
               'los avisos al personal no salen por WhatsApp');
  select * into r from fn_whatsapp_pendientes(10) where tipo = 'operacion_aprobada' limit 1;
  perform t_ok(r.telefono = '2910000001' and r.titulo = 'Tu solicitud fue aprobada', 'la función de envío recibe el teléfono y el texto del aviso pendiente');
  perform fn_whatsapp_marcar(r.id, true);
  perform t_ok((select whatsapp_estado from notificaciones where id = r.id) = 'enviada' and (select whatsapp_enviado_en from notificaciones where id = r.id) is not null,
               'un envío exitoso queda marcado como enviado');
  perform fn_notificar(v_u, 'contraoferta', 'La mutual te propone otras condiciones', null, null);
  select id into v_id from fn_whatsapp_pendientes(10) where tipo = 'contraoferta' limit 1;
  perform fn_whatsapp_marcar(v_id, false, 'sin conexión');
  perform fn_whatsapp_marcar(v_id, false, 'sin conexión');
  perform t_ok((select whatsapp_estado from notificaciones where id = v_id) = 'pendiente', 'un envío fallido se reintenta');
  perform fn_whatsapp_marcar(v_id, false, 'sin conexión');
  perform t_ok((select whatsapp_estado from notificaciones where id = v_id) = 'error' and (select whatsapp_intentos from notificaciones where id = v_id) = 3,
               'a los 3 intentos fallidos queda en error');
  set local role authenticated;
  perform t_falla('select * from fn_whatsapp_pendientes(5)', 'permission denied', 'los teléfonos de los afiliados no son accesibles para usuarios');
  reset role;
end $$;

do $$
declare v_id uuid;
begin
  perform demo_como('demo.superadmin@demo.local');
  v_id := rpc_proponer_parametro('notificaciones.whatsapp_oficial', 'false'::jsonb, null, 'Restaurar');
  perform rpc_aprobar_cambio('parametros_valor', v_id);
end $$;

-- ---------------------------------------------------------------------
-- 6. Simulador de planes del panel
-- ---------------------------------------------------------------------
do $$
declare v_p2 uuid; r jsonb;
begin
  select id into v_p2 from planes where codigo = 'GENERAL' and version = 2;
  perform demo_como('demo.tesoreria@demo.local');
  r := rpc_simular_plan(v_p2, 100000000, 6);
  perform t_ok((r ->> 'cuota')::bigint = 19701747 and (r ->> 'total_a_pagar')::bigint = 118210481 and r ->> 'estado' = 'borrador',
               'el simulador calcula un plan en borrador (cuota fija, 6 cuotas al 5%)');
  perform t_falla(format('select fn_calcular_plan(%L, 100000000, 6)', v_p2), 'PLAN_NO_VIGENTE', 'las operaciones reales no pueden usar un plan en borrador');
  r := rpc_simular_plan((select id from planes where codigo = 'GENERAL' and version = 1), 100000000, 6);
  perform t_ok((r ->> 'total_a_pagar')::bigint = 130000000 and r ->> 'estado' = 'aprobado', 'el simulador también calcula el plan activo (interés simple)');
  perform demo_como('demo.vendedor.hogar@demo.local');
  perform t_falla(format('select rpc_simular_plan(%L, 100000000, 6)', v_p2), 'SIN_PERMISO', 'un vendedor no usa el simulador de planes');
end $$;

-- ---------------------------------------------------------------------
-- 7. Permisos de ejecución
-- ---------------------------------------------------------------------
do $$
declare n int;
begin
  select count(*) into n from pg_proc p
  where p.pronamespace = 'public'::regnamespace
    and not exists (select 1 from pg_depend d where d.objid = p.oid and d.deptype = 'e')
    and (has_function_privilege('anon', p.oid, 'execute')
         or (has_function_privilege('authenticated', p.oid, 'execute')
             and p.proname not like 'rpc\_%' and p.proname not like 't\_%'
             and p.proname not in ('fn_tiene_capacidad','fn_afiliado_actual','fn_comercios_del_usuario',
                                   'fn_sucursales_del_usuario','fn_es_afiliado_de','fn_es_vendedor_de','fn_puede_ver_operacion')))
    and p.proname not in ('t_ok', 't_falla');
  perform t_ok(n = 0, 'ninguna función interna es ejecutable por el público ni por usuarios autenticados');
end $$;

-- ---------------------------------------------------------------------
-- 8. Avisos al afiliado: recibos y vencimientos
-- ---------------------------------------------------------------------
do $$
declare v_u uuid := (select id from auth.users where email = 'demo.afiliado1@demo.local'); v_af uuid; v_rec uuid; v_op uuid; v_suc uuid; r jsonb; v_n int;
begin
  perform t_ok((select count(*) from notificaciones where destinatario_id = v_u and tipo = 'recibo_verificado') = 1,
               'verificar un recibo avisa al afiliado');
  select id into v_af from afiliados where dni = '90000001';
  insert into recibos_sueldo (afiliado_id, empresa_id, periodo, archivo_path)
  values (v_af, (select empresa_id from afiliados where id = v_af), (date_trunc('month', current_date) - interval '1 month')::date, 'recibos/prueba.pdf')
  returning id into v_rec;
  perform demo_como('demo.secretaria@demo.local');
  perform rpc_rechazar_recibo(v_rec, 'La foto está borrosa');
  perform t_ok((select cuerpo from notificaciones where destinatario_id = v_u and tipo = 'recibo_rechazado' order by created_at desc limit 1) = 'La foto está borrosa',
               'rechazar un recibo avisa al afiliado con el motivo');

  select s.id into v_suc from sucursales s join comercios c on c.id = s.comercio_id where c.nombre_fantasia = 'Hogar Demo' and s.nombre = 'Centro';
  perform demo_como('demo.vendedor.hogar@demo.local');
  v_op := rpc_crear_operacion(v_af, v_suc, '[{"descripcion":"Prueba de vencimiento","cantidad":1,"precio_unitario_centavos":1000000}]');
  perform demo_como('demo.afiliado1@demo.local');
  perform rpc_solicitar(v_op, (select id from planes where codigo = 'GENERAL' and estado = 'aprobado' limit 1), 1);
  update operaciones set vence_en = now() - interval '1 hour' where id = v_op;
  v_n := fn_vencer_operaciones();
  perform t_ok(v_n >= 1 and (select estado from operaciones where id = v_op) = 'vencida',
               'la tarea programada vence las solicitudes sin respuesta');
  perform t_ok((select count(*) from notificaciones where destinatario_id = v_u and tipo = 'operacion_vencida' and operacion_id = v_op) = 1,
               'al vencer una solicitud se avisa al afiliado');
end $$;

-- ---------------------------------------------------------------------
-- 9. Período de gracia de los afiliados nuevos
-- ---------------------------------------------------------------------
select t_set_param('afiliado.meses_gracia', '3'::jsonb);
do $$
declare v_af uuid; v_suc uuid; r jsonb;
begin
  select id into v_af from afiliados where dni = '90000001';
  select s.id into v_suc from sucursales s join comercios c on c.id = s.comercio_id where c.nombre_fantasia = 'Hogar Demo' and s.nombre = 'Centro';
  update afiliados set fecha_alta = current_date where id = v_af;
  perform demo_como('demo.vendedor.hogar@demo.local');
  r := rpc_identificar_afiliado('90000001');
  perform t_ok(r ->> 'estado' = 'en_espera' and (r ->> 'habilitado_desde')::date = (current_date + interval '3 months' + interval '1 day')::date
               and not (r ? 'nombre') and not (r ? 'foto_path'),
               'un afiliado en período de gracia no figura activo para el comercio y no se muestran sus datos');
  perform t_falla(format('select rpc_crear_operacion(%L, %L, ''[{"descripcion":"x","cantidad":1,"precio_unitario_centavos":1000000}]'')', v_af, v_suc),
                  'AFILIADO_EN_ESPERA', 'no se puede cotizar financiación a un afiliado en período de gracia');
  perform demo_como('demo.afiliado1@demo.local');
  r := rpc_mi_habilitacion();
  perform t_ok(r ->> 'estado' = 'en_espera', 'el afiliado ve en su credencial que está en período de espera');

  -- bordes: a los 3 meses exactos todavía espera; al día siguiente queda habilitado
  update afiliados set fecha_alta = (current_date - interval '3 months')::date where id = v_af;
  perform demo_como('demo.vendedor.hogar@demo.local');
  perform t_ok(rpc_identificar_afiliado('90000001') ->> 'estado' = 'en_espera', 'a los 3 meses exactos sigue en espera (inclusive)');
  update afiliados set fecha_alta = (current_date - interval '3 months' - interval '1 day')::date where id = v_af;
  r := rpc_identificar_afiliado('90000001');
  perform t_ok(r ->> 'estado' = 'activo' and r ->> 'apellido' is not null, 'al día siguiente queda habilitado y se muestran sus datos');
  perform t_ok((select resultado from uso_credencial where afiliado_id = v_af order by id desc limit 1) = 'valida', 'el registro de escaneo guarda el resultado');
  update afiliados set fecha_alta = (current_date - interval '1 year')::date where dni in ('90000001','90000002','90000003','90000004');
end $$;
select t_set_param('afiliado.meses_gracia', '0'::jsonb);

-- ---------------------------------------------------------------------
-- 10. El comercio solicita en nombre del afiliado presente; firma en la mutual; factura obligatoria
-- ---------------------------------------------------------------------
select demo_set_modulo('pagos_comercio', false);
select t_set_param('entrega.factura_obligatoria', 'true'::jsonb);
do $$
declare v_af uuid; v_suc uuid; v_plan uuid; v_op uuid; r jsonb; v_u1 uuid; v_vh uuid; v_ah uuid; v_vt uuid;
begin
  select id into v_af from afiliados where dni = '90000001';
  select s.id into v_suc from sucursales s join comercios c on c.id = s.comercio_id where c.nombre_fantasia = 'Hogar Demo' and s.nombre = 'Centro';
  select id into v_plan from planes where codigo = 'GENERAL' and estado = 'aprobado' limit 1;
  v_vh := (select id from auth.users where email = 'demo.vendedor.hogar@demo.local');
  v_ah := (select id from auth.users where email = 'demo.admin.hogar@demo.local');
  v_vt := (select id from auth.users where email = 'demo.vendedor.tecno@demo.local');
  v_u1 := (select id from auth.users where email = 'demo.afiliado1@demo.local');

  perform demo_como('demo.vendedor.hogar@demo.local');
  v_op := rpc_crear_operacion(v_af, v_suc, '[{"descripcion":"Microondas","cantidad":1,"precio_unitario_centavos":30000000}]');
  r := rpc_simular(v_op, v_plan, 6);
  perform t_ok(r -> 'capacidad' is null or r ->> 'capacidad' is null, 'el comercio simula la financiación sin ver la capacidad del afiliado');
  perform t_ok((r ->> 'cuota')::bigint = 6500000 and (r ->> 'total_a_pagar')::bigint = 39000000, 'la simulación del comercio da la cuota y el total ($65.000 por mes, $390.000 en total)');

  perform demo_como('demo.vendedor.tecno@demo.local');
  perform t_falla(format('select rpc_solicitar_en_comercio(%L, %L, 6)', v_op, v_plan), 'SIN_PERMISO', 'otro comercio no solicita sobre una operación ajena');
  perform demo_como('demo.vendedor.hogar@demo.local');
  r := rpc_solicitar_en_comercio(v_op, v_plan, 6);
  perform t_ok(r ->> 'estado' = 'solicitada'
               and (select origen from operacion_condiciones where operacion_id = v_op and version = 1) = 'comercio',
               'el comercio solicita la financiación con el afiliado presente y queda registrado el origen de la elección');
  perform t_falla(format('select rpc_solicitar_en_comercio(%L, %L, 6)', v_op, v_plan), 'ESTADO_INVALIDO', 'no se puede solicitar dos veces');

  perform demo_como('demo.secretaria@demo.local');
  perform rpc_aprobar(v_op);
  perform t_ok((select cuerpo from notificaciones where destinatario_id = v_u1 and tipo = 'operacion_aprobada' order by created_at desc limit 1) like 'Pasá por la mutual%',
               'al aprobar se avisa al afiliado que pase por la mutual a firmar su convenio');
  perform t_ok((select count(*) from notificaciones where destinatario_id in (v_vh, v_ah) and tipo = 'retiro_habilitado' and operacion_id = v_op) = 0,
               'aprobada pero sin firmar: el comercio todavía no recibe aviso de retiro');
  perform rpc_registrar_firma_papel(v_op, 'autorizaciones/convenio.pdf');
  perform t_ok((select count(*) from notificaciones where destinatario_id in (v_vh, v_ah) and tipo = 'retiro_habilitado' and operacion_id = v_op) = 2
               and (select count(*) from notificaciones where destinatario_id = v_vt and tipo = 'retiro_habilitado' and operacion_id = v_op) = 0,
               'al firmarse el convenio se avisa al vendedor y al administrador del comercio, y a nadie más');

  perform demo_como('demo.vendedor.hogar@demo.local');
  perform rpc_validar_retiro(v_op, '90000001');
  perform t_falla(format('select rpc_confirmar_entrega(%L)', v_op), 'FACTURA_INCOMPLETA', 'con la factura obligatoria no se puede marcar entregado sin cargarla (aunque no haya pagos)');
  r := rpc_confirmar_entrega(v_op, 'A-0001-9', current_date, 30000000, 'facturas/a-9.pdf');
  perform t_ok((select estado from operaciones where id = v_op) = 'entregada'
               and (select estado from facturas_comercio where operacion_id = v_op) = 'conforme'
               and (select count(*) from pagos_comercio where operacion_id = v_op) = 0,
               'entregado con su factura individual conforme (el precio) y sin crear ningún pago');
end $$;
select t_set_param('entrega.factura_obligatoria', 'false'::jsonb);

-- ---------------------------------------------------------------------
-- 11. Contraoferta resuelta en la oficina
-- ---------------------------------------------------------------------
do $$
declare v_af uuid; v_suc uuid; v_plan uuid; v_op uuid; r jsonb; v_op2 uuid;
begin
  select id into v_af from afiliados where dni = '90000003';
  select s.id into v_suc from sucursales s join comercios c on c.id = s.comercio_id where c.nombre_fantasia = 'Hogar Demo' and s.nombre = 'Centro';
  select id into v_plan from planes where codigo = 'GENERAL' and estado = 'aprobado' limit 1;

  -- primero el rechazo (no reserva capacidad), después la aceptación
  perform demo_como('demo.vendedor.hogar@demo.local');
  v_op2 := rpc_crear_operacion(v_af, v_suc, '[{"descripcion":"Tablet","cantidad":1,"precio_unitario_centavos":150000000}]');
  perform rpc_solicitar_en_comercio(v_op2, v_plan, 12);
  perform demo_como('demo.secretaria@demo.local');
  perform t_ok(rpc_preevaluar(v_op2) ->> 'veredicto' = 'rechazo_sugerido', 'una cuota de $230.000 no entra en el límite de $180.000');
  perform rpc_proponer_contraoferta(v_op2, v_plan, 12, 33000000, null, 'Con un anticipo de $330.000 entra en el límite');
  r := rpc_responder_contraoferta_en_oficina(v_op2, false);
  perform t_ok(r ->> 'estado' = 'rechazada', 'la secretaría registra que el afiliado rechazó la contraoferta');

  perform demo_como('demo.vendedor.hogar@demo.local');
  v_op := rpc_crear_operacion(v_af, v_suc, '[{"descripcion":"Notebook","cantidad":1,"precio_unitario_centavos":150000000}]');
  perform rpc_solicitar_en_comercio(v_op, v_plan, 12);
  perform demo_como('demo.secretaria@demo.local');
  perform rpc_proponer_contraoferta(v_op, v_plan, 12, 33000000, null, 'Con un anticipo de $330.000 entra en el límite');
  perform demo_como('demo.vendedor.hogar@demo.local');
  perform t_falla(format('select rpc_responder_contraoferta_en_oficina(%L, true)', v_op), 'SIN_PERMISO', 'el comercio no registra la aceptación de la contraoferta');
  perform demo_como('demo.secretaria@demo.local');
  r := rpc_responder_contraoferta_en_oficina(v_op, true);
  perform t_ok(r ->> 'estado' = 'aprobada' and r ->> 'autorizacion_id' is not null, 'la secretaría registra en la oficina que el afiliado aceptó la contraoferta');
  perform t_ok((select cuota_estandar_centavos from operacion_condiciones where id = (select condicion_vigente_id from operaciones where id = v_op)) = 17940000,
               'las condiciones aprobadas son las de la contraoferta: cuota de $179.400 con $330.000 de anticipo');
end $$;
select demo_set_modulo('pagos_comercio', true);

drop function t_orden_autorizada(bigint, int);
drop function t_set_param(text, jsonb);
drop function t_ok(boolean, text);
drop function t_falla(text, text, text);
```
