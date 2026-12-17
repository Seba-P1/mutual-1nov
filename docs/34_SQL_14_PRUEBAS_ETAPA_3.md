# SQL 14 · Pruebas de la Etapa 3 (versión 2)

95 verificaciones del padrón ampliado, los roles nuevos, la cuota social (generación, reparto, planilla, envío, conciliación y mes siguiente), el portal de empresas, **los tres documentos reproduciendo el caso real de los documentos de la mutual** (Jordan Milagros, $386.000 en 3 cuotas), los números en letras, las empresas y sus alias, la facturación por comercio y los permisos. **Requiere haber ejecutado antes el SQL 15 (documento 38).** Ejecutar solo en una base de prueba con los módulos 01 a 07, la demo (08), el módulo 10, el módulo 13 y el SQL 15 aplicados.

- Orden de ejecución en producción: SQL 01 a 07, SQL 10 (documento 28), SQL 13 (documento 33), SQL 12 (documento 32) y SQL 15 (documento 38). Ver la guía `37_GUIA_DESCARGA_Y_EJECUCION.md`.
- Cómo correrlo: Supabase → SQL Editor → pegar el bloque completo → Run. Si el editor corta por tamaño, ejecutarlo por secciones (cada sección está separada por una línea de guiones).
- Estado: probado en PostgreSQL 16 con simulación de `auth` y `storage`. Tamaño: 579 líneas.

```sql
-- =====================================================================
-- PRUEBAS DE LA ETAPA 3 (módulo SQL 13)
-- Ejecutar en una base de PRUEBA con los módulos 01 a 07, la demo (08), el módulo 10 y el módulo 13 aplicados.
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

-- Lleva una compra financiada hasta "entregada" con su factura (precio y diferencia opcional sobre la factura)
create or replace function t_entregada(p_dni text, p_precio bigint, p_cuotas int, p_dif bigint default 0) returns uuid
language plpgsql as $$
declare v_af uuid; v_suc uuid; v_plan uuid; v_op uuid; r jsonb;
begin
  select id into v_af from afiliados where dni = p_dni;
  select s.id into v_suc from sucursales s join comercios c on c.id = s.comercio_id where c.nombre_fantasia = 'Hogar Demo' and s.nombre = 'Centro';
  select id into v_plan from planes where codigo = 'GENERAL' and estado = 'aprobado' limit 1;
  perform demo_como('demo.vendedor.hogar@demo.local');
  v_op := rpc_crear_operacion(v_af, v_suc, jsonb_build_array(jsonb_build_object('descripcion', 'Producto de prueba', 'cantidad', 1, 'precio_unitario_centavos', p_precio)));
  perform rpc_solicitar_en_comercio(v_op, v_plan, p_cuotas);
  perform demo_como('demo.secretaria@demo.local');
  perform rpc_aprobar(v_op);
  perform rpc_registrar_firma_papel(v_op, 'autorizaciones/convenio-' || p_dni || '.pdf');
  perform demo_como('demo.vendedor.hogar@demo.local');
  perform rpc_validar_retiro(v_op, p_dni);
  r := rpc_confirmar_entrega(v_op, 'A-0001-' || substr(v_op::text, 1, 6), current_date, p_precio + p_dif, 'facturas/' || substr(v_op::text, 1, 6) || '.pdf');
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
  'demo.afiliado3@demo.local',
  'demo.comision@demo.local','demo.gestor@demo.local','demo.empresa1@demo.local','demo.empresa2@demo.local']) e;
select demo_preparar_usuarios();
select demo_verificar_recibos();

do $$
declare u uuid; e1 uuid; e2 uuid;
begin
  select empresa_id into e1 from afiliados where dni = '90000001';
  select empresa_id into e2 from afiliados where dni = '90000002';
  u := (select id from auth.users where email = 'demo.comision@demo.local');
  insert into perfiles (id, nombre, apellido) values (u, 'Comisión', 'Demo');
  insert into usuario_rol (usuario_id, rol) values (u, 'comision');
  u := (select id from auth.users where email = 'demo.gestor@demo.local');
  insert into perfiles (id, nombre, apellido) values (u, 'Gestor', 'Demo');
  insert into usuario_rol (usuario_id, rol) values (u, 'gestor_comercios');
  perform fn_vincular_usuario_empresa((select id from auth.users where email = 'demo.empresa1@demo.local'), e1, 'Empresa', 'Uno', '40000001');
  perform fn_vincular_usuario_empresa((select id from auth.users where email = 'demo.empresa2@demo.local'), e2, 'Empresa', 'Dos', '40000002');
  perform t_ok(e1 <> e2, 'los afiliados de la demo pertenecen a dos empresas distintas');
end $$;

-- ---------------------------------------------------------------------
-- 1. Padrón ampliado y datos de la mutual
-- ---------------------------------------------------------------------
do $$
declare v_af uuid; n int;
begin
  select id into v_af from afiliados where dni = '90000001';
  perform t_falla(format('update afiliados set cuil = ''123'' where id = %L', v_af), 'afiliados_cuil_check', 'el CUIL debe tener 11 dígitos');
  update afiliados set cuil = '20900000015', domicilio = 'Alsina 100', localidad = 'Bahía Blanca' where id = v_af;
  perform t_ok((select cuil from afiliados where id = v_af) = '20900000015', 'el padrón guarda CUIL, domicilio y localidad');
  perform t_ok((select not public from storage.buckets where id = 'fichas-afiliacion'), 'el bucket de fichas de afiliación es privado');
  perform t_ok((select razon_social from mutual_datos where id = 1) like 'Asociación Mutual%', 'los datos de la mutual vienen precargados');

  perform demo_como('demo.secretaria@demo.local'); set local role authenticated;
  update mutual_datos set telefono = '2914000000' where id = 1;
  perform t_ok((select telefono from mutual_datos) = '2914000000' and (select cuit from mutual_datos) = '33-71481153-9', 'la secretaría edita los datos de la mutual');
  insert into storage.objects (bucket_id, name) values ('fichas-afiliacion', v_af::text || '/ficha.pdf');
  perform t_ok(true, 'la secretaría sube la ficha de afiliación firmada');
  reset role;

  perform demo_como('demo.vendedor.hogar@demo.local'); set local role authenticated;
  select count(*) into n from mutual_datos;
  perform t_ok(n = 0, 'RLS: un vendedor no lee los datos de la mutual');
  perform t_falla($q$insert into storage.objects (bucket_id, name) values ('fichas-afiliacion', 'x/y.pdf')$q$, 'row-level security', 'un vendedor no sube fichas de afiliación');
  reset role;
end $$;

-- ---------------------------------------------------------------------
-- 2. Roles nuevos
-- ---------------------------------------------------------------------
do $$
declare n int; v_id uuid; e1 uuid; u_sec uuid;
begin
  select count(*) into n from roles where codigo in ('comision','gestor_comercios','empresa');
  perform t_ok(n = 3, 'existen los roles comisión, responsable de comercios y empresa');
  perform t_ok((select count(*) from rol_capacidad where rol = 'empresa') = 1, 'el rol de empresa tiene una sola capacidad');
  perform t_ok(exists (select 1 from rol_capacidad where rol = 'comision' and capacidad = 'config.cambios.aprobar')
               and not exists (select 1 from rol_capacidad where rol = 'comision' and capacidad in ('datos.sueldo.ver','recibos.ver','afiliados.editar')),
               'la comisión aprueba cambios críticos pero no ve sueldos ni recibos');

  -- la comisión ve la gestión y no los sueldos
  perform demo_como('demo.comision@demo.local'); set local role authenticated;
  select count(*) into n from recibos_sueldo;
  perform t_ok(n = 0, 'RLS: la comisión no ve los recibos de sueldo');
  select count(*) into n from afiliados;
  perform t_ok(n > 0, 'la comisión ve el padrón');
  reset role;
  perform demo_como('demo.secretaria@demo.local'); set local role authenticated;
  select count(*) into n from recibos_sueldo;
  perform t_ok(n > 0, 'la secretaría sí ve los recibos');
  reset role;

  -- el responsable de comercios gestiona comercios y no ve afiliados
  perform demo_como('demo.gestor@demo.local'); set local role authenticated;
  update comercios set descripcion = 'Editado por el responsable de comercios' where nombre_fantasia = 'Hogar Demo';
  perform t_ok((select descripcion from comercios where nombre_fantasia = 'Hogar Demo') like 'Editado%', 'el responsable de comercios edita comercios');
  select count(*) into n from afiliados;
  perform t_ok(n = 0, 'RLS: el responsable de comercios no ve el padrón');
  reset role;

  -- doble control: tesorería propone y la comisión aprueba
  perform demo_como('demo.tesoreria@demo.local');
  v_id := rpc_proponer_parametro('recibo.vigencia_dias', '50'::jsonb, null, 'Prueba de doble control');
  perform demo_como('demo.comision@demo.local');
  perform rpc_aprobar_cambio('parametros_valor', v_id);
  perform t_ok(fn_param_num('recibo.vigencia_dias') = 50, 'tesorería propone y la comisión aprueba un cambio de configuración');

  -- usuarios de empresa
  select empresa_id into e1 from afiliados where dni = '90000001';
  u_sec := (select id from auth.users where email = 'demo.secretaria@demo.local');
  perform demo_como('demo.secretaria@demo.local');
  perform t_falla(format('select rpc_asignar_rol_empresa(%L, %L)', u_sec, e1), 'SIN_PERMISO', 'la secretaría no asigna roles de empresa');
  perform demo_como('demo.superadmin@demo.local');
  v_id := rpc_asignar_rol_empresa(u_sec, e1);
  perform t_ok(v_id is not null, 'el super administrador asigna una persona a una empresa');
  delete from usuario_rol where id = v_id;
  perform t_falla(format('insert into usuario_rol (usuario_id, rol) values (%L, ''empresa'')', u_sec), 'usuario_rol_empresa_chk', 'un rol de empresa exige indicar la empresa');
end $$;
select t_set_param('recibo.vigencia_dias', '45'::jsonb);

-- ---------------------------------------------------------------------
-- 3. Cuota social: apagada por defecto
-- ---------------------------------------------------------------------
do $$
declare v_e1 uuid;
begin
  select empresa_id into v_e1 from afiliados where dni = '90000001';
  perform t_ok(fn_generar_cuotas_sociales(v_e1, date_trunc('month', current_date)::date) = 0
               and not exists (select 1 from operaciones where tipo = 'cuota_social'),
               'con la cuota social apagada no se genera nada');
  update afiliados set fecha_alta = (current_date - interval '1 year')::date;
end $$;

-- Dos compras entregadas (una conforme y otra con diferencia en la factura) para armar la planilla del mes
do $$
declare v_op1 uuid; v_op2 uuid; v_mes date;
begin
  v_op1 := t_entregada('90000001', 30000000, 3);
  v_op2 := t_entregada('90000001', 10000000, 3, 100000);
  v_mes := (select mes_liquidacion_inicial from operaciones where id = v_op1);
  perform t_ok((select estado from operaciones where id = v_op1) = 'entregada'
               and (select cuota_estandar_centavos from operacion_condiciones where id = (select condicion_vigente_id from operaciones where id = v_op1)) = 10900000,
               'compra de $300.000 en 3 cuotas (3%): cuota de $109.000');
  perform t_ok((select estado::text from facturas_comercio where operacion_id = v_op1) = 'conforme'
               and (select estado::text from facturas_comercio where operacion_id = v_op2) <> 'conforme',
               'la factura por el valor del producto queda conforme y la que difiere queda marcada');
end $$;

select t_set_param('cuota_social.activa', 'true'::jsonb);
select t_set_param('cuota_social.desde_mes', to_jsonb(date_trunc('month', current_date - interval '1 month')::date::text));

do $$
declare
  v_e1 uuid; v_e2 uuid; v_mes date; v_n int; v_n_esperado int; r jsonb; v_op uuid; v_cuota uuid;
begin
  select empresa_id into v_e1 from afiliados where dni = '90000001';
  select empresa_id into v_e2 from afiliados where dni = '90000002';
  v_mes := (select min(o.mes_liquidacion_inicial) from operaciones o where o.tipo = 'financiada' and o.estado = 'entregada');
  select count(*) into v_n_esperado from afiliados where empresa_id = v_e1 and estado = 'activo';

  perform demo_como('demo.vendedor.hogar@demo.local');
  perform t_falla(format('select rpc_generar_cuotas_sociales(%L, %L)', v_e1, v_mes), 'SIN_PERMISO', 'un vendedor no genera la cuota social');
  perform demo_como('demo.secretaria@demo.local');
  v_n := rpc_generar_cuotas_sociales(v_e1, v_mes);
  perform t_ok(v_n = v_n_esperado and v_n >= 2, 'se genera una cuota social por cada afiliado activo de la empresa');
  select c.id into v_cuota from cuotas c join operaciones o on o.id = c.operacion_id
   where o.tipo = 'cuota_social' and c.mes_liquidacion = v_mes limit 1;
  perform t_ok((select monto_centavos from cuotas where id = v_cuota) = 600000
               and (select inaes_centavos from cuota_social_reparto where cuota_id = v_cuota) = 3000
               and (select mutual_centavos from cuota_social_reparto where cuota_id = v_cuota) = 597000,
               'la cuota social es de $6.000: $30 para el INAES y $5.970 para la mutual');
  v_n := rpc_generar_cuotas_sociales(v_e1, v_mes);
  perform t_ok((select count(*) from cuotas c join operaciones o on o.id = c.operacion_id
                 where o.tipo = 'cuota_social' and c.mes_liquidacion = v_mes and c.empresa_id = v_e1) = v_n_esperado,
               'generar de nuevo no duplica las cuotas');
  perform t_ok(rpc_generar_cuotas_sociales(v_e1, (v_mes - interval '2 months')::date) = 0,
               'no se genera cuota social para meses anteriores al de inicio');

  -- un afiliado dado de alta el mes siguiente no paga este mes; uno suspendido tampoco
  update afiliados set fecha_alta = (v_mes + interval '1 month' + interval '3 days')::date where dni = '90000005';
  update afiliados set estado = 'suspendido' where dni = '90000006';
  v_n := rpc_generar_cuotas_sociales(v_e1, v_mes);
  perform t_ok(v_n = (select count(*) from afiliados where empresa_id = v_e1 and estado = 'activo' and fecha_alta <= (v_mes + interval '1 month' - interval '1 day')::date),
               'no pagan los afiliados dados de alta después del mes ni los suspendidos');
  update afiliados set fecha_alta = (current_date - interval '1 year')::date, estado = 'activo' where dni in ('90000005','90000006');

  -- el compromiso del 20% no incluye la cuota social salvo que la mutual lo defina
  perform t_ok(fn_compromiso_mes((select id from afiliados where dni = '90000001'), v_mes) > 0,
               'el compromiso mensual incluye las cuotas de las compras');
  perform t_ok(fn_compromiso_mes((select id from afiliados where dni = '90000001'), v_mes)
               = (select coalesce(sum(c.monto_centavos), 0) from cuotas c join operaciones o on o.id = c.operacion_id
                   where c.afiliado_id = (select id from afiliados where dni = '90000001') and c.mes_liquidacion = v_mes
                     and c.estado <> 'anulada' and o.tipo <> 'cuota_social'),
               'por defecto la cuota social NO cuenta dentro del tope del 20%');

  -- el afiliado ve su cuota social entre sus cuotas; un comercio no ve estas operaciones internas
  perform demo_como('demo.afiliado1@demo.local'); set local role authenticated;
  perform t_ok((select count(*) from cuotas c join operaciones o on o.id = c.operacion_id where o.tipo = 'cuota_social') = 1,
               'RLS: el afiliado ve su propia cuota social y ninguna ajena');
  reset role;
  perform demo_como('demo.vendedor.tecno@demo.local'); set local role authenticated;
  perform t_ok((select count(*) from operaciones where tipo = 'cuota_social') = 0, 'RLS: un comercio no ve las operaciones de cuota social');
  reset role;
end $$;

select t_set_param('afectacion.incluye_cuota_social', 'true'::jsonb);
do $$
declare v_af uuid; v_mes date;
begin
  select id into v_af from afiliados where dni = '90000001';
  v_mes := (select min(o.mes_liquidacion_inicial) from operaciones o where o.tipo = 'financiada' and o.estado = 'entregada');
  perform t_ok(fn_compromiso_mes(v_af, v_mes)
               = (select sum(c.monto_centavos) from cuotas c where c.afiliado_id = v_af and c.mes_liquidacion = v_mes and c.estado <> 'anulada'),
               'si la mutual lo define, la cuota social cuenta dentro del tope del 20%');
end $$;
select t_set_param('afectacion.incluye_cuota_social', 'false'::jsonb);

-- ---------------------------------------------------------------------
-- 4. La cuota social entra en la planilla: valor vigente, envío, conciliación y mes siguiente
-- ---------------------------------------------------------------------
do $$
declare v_e1 uuid; v_mes date; l uuid; v_tot bigint; v_n int; v_pres bigint;
begin
  select empresa_id into v_e1 from afiliados where dni = '90000001';
  v_mes := (select min(o.mes_liquidacion_inicial) from operaciones o where o.tipo = 'financiada' and o.estado = 'entregada');
  select count(*) into v_n from afiliados where empresa_id = v_e1 and estado = 'activo';
  select coalesce(sum(c.monto_centavos), 0) into v_pres from cuotas c join operaciones o on o.id = c.operacion_id
   where c.empresa_id = v_e1 and c.mes_liquidacion = v_mes and o.tipo = 'financiada' and c.estado <> 'anulada' and c.nro = 1;
  perform demo_como('demo.secretaria@demo.local');
  l := rpc_generar_liquidacion(v_e1, v_mes);
  select total_esperado_centavos into v_tot from liquidaciones where id = l;
  perform t_ok(v_tot = v_n * 600000 + v_pres, 'la planilla del mes suma la cuota social de cada afiliado y las cuotas de las compras');
end $$;

select t_set_param('cuota_social.valor_centavos', '700000'::jsonb);
do $$
declare v_e1 uuid; v_mes date; l uuid; v_tot bigint; v_n int; v_pres bigint;
begin
  select empresa_id into v_e1 from afiliados where dni = '90000001';
  v_mes := (select min(o.mes_liquidacion_inicial) from operaciones o where o.tipo = 'financiada' and o.estado = 'entregada');
  select count(*) into v_n from afiliados where empresa_id = v_e1 and estado = 'activo';
  select coalesce(sum(c.monto_centavos), 0) into v_pres from cuotas c join operaciones o on o.id = c.operacion_id
   where c.empresa_id = v_e1 and c.mes_liquidacion = v_mes and o.tipo = 'financiada' and c.estado <> 'anulada' and c.nro = 1;
  perform demo_como('demo.secretaria@demo.local');
  l := rpc_generar_liquidacion(v_e1, v_mes);
  select total_esperado_centavos into v_tot from liquidaciones where id = l;
  perform t_ok(v_tot = v_n * 700000 + v_pres, 'si cambia el valor de la cuota, regenerar la planilla en borrador toma el valor vigente');
end $$;
select t_set_param('cuota_social.valor_centavos', '600000'::jsonb);

do $$
declare
  v_e1 uuid; v_e2 uuid; v_mes date; l uuid; l2 uuid; v_n int; v_lineas jsonb; v_tot bigint; r jsonb; v_pres bigint; e jsonb; v_cnt int;
begin
  select empresa_id into v_e1 from afiliados where dni = '90000001';
  select empresa_id into v_e2 from afiliados where dni = '90000002';
  v_mes := (select min(o.mes_liquidacion_inicial) from operaciones o where o.tipo = 'financiada' and o.estado = 'entregada');
  select count(*) into v_n from afiliados where empresa_id = v_e1 and estado = 'activo';
  select coalesce(sum(c.monto_centavos), 0) into v_pres from cuotas c join operaciones o on o.id = c.operacion_id
   where c.empresa_id = v_e1 and c.mes_liquidacion = v_mes and o.tipo = 'financiada' and c.estado <> 'anulada' and c.nro = 1;

  perform demo_como('demo.secretaria@demo.local');
  l := rpc_generar_liquidacion(v_e1, v_mes);
  l2 := rpc_generar_liquidacion(v_e2, v_mes);          -- la otra empresa queda en borrador

  -- el portal de empresas no muestra borradores
  perform demo_como('demo.empresa1@demo.local');
  perform t_ok(jsonb_array_length(rpc_empresa_liquidaciones()) = 0, 'una empresa no ve las planillas en borrador');
  perform t_falla(format('select rpc_empresa_liquidacion_detalle(%L)', l), 'SIN_PERMISO', 'ni el detalle de una planilla en borrador');

  -- enviar bloquea las cuotas, también las sociales
  perform demo_como('demo.secretaria@demo.local');
  perform rpc_enviar_liquidacion(l);
  perform t_ok((select count(*) from cuotas c join operaciones o on o.id = c.operacion_id
                 where c.liquidacion_id = l and o.tipo = 'cuota_social' and c.estado = 'liquidada') = v_n,
               'al enviar la planilla las cuotas sociales quedan liquidadas');
  perform t_falla(format('select rpc_generar_cuotas_sociales(%L, %L)', v_e1, v_mes), 'LIQUIDACION_YA_ENVIADA', 'no se regenera la cuota social de una planilla ya enviada');

  -- lo que ve la empresa
  perform demo_como('demo.empresa1@demo.local');
  r := rpc_empresa_liquidaciones();
  perform t_ok(jsonb_array_length(r) = 1 and r -> 0 ->> 'empresa_id' = v_e1::text, 'la empresa ve su planilla enviada y ninguna otra');
  r := rpc_empresa_liquidacion_detalle(l);
  perform t_ok(jsonb_array_length(r -> 'lineas') = v_n, 'el detalle tiene una línea por afiliado');
  select e0 into e from jsonb_array_elements(r -> 'lineas') e0 where e0 ->> 'dni' = '90000001';
  perform t_ok((e ->> 'cuota_social_centavos')::bigint = 600000 and (e ->> 'ordenes_compra_centavos')::bigint = v_pres
               and (e ->> 'total_centavos')::bigint = 600000 + v_pres and (e ->> 'arrastre_centavos')::bigint = 0,
               'cada línea separa la cuota social, las órdenes de compra y el total a descontar');
  perform t_ok((e ->> 'cuota_social_cuota_centavos')::bigint = 300000 and (e ->> 'cuota_social_prestaciones_centavos')::bigint = 300000,
               'la cuota social se muestra en sus dos partes: «cuota» ($3.000, base del aporte al INAES) y «prestaciones» ($3.000)');
  perform t_ok(r::text not like '%Producto de prueba%' and r::text not like '%Hogar Demo%' and r::text not like '%sucursal%',
               'la empresa no ve los productos ni los comercios');
  r := rpc_empresa_convenios(l);
  perform t_ok(jsonb_array_length(r) = 2 and r -> 0 ->> 'documento_path' like 'autorizaciones/convenio-90000001%',
               'la empresa accede al convenio firmado de cada descuento');

  perform demo_como('demo.empresa2@demo.local');
  perform t_ok(jsonb_array_length(rpc_empresa_liquidaciones()) = 0, 'otra empresa no ve las planillas ajenas ni sus propios borradores');
  perform t_falla(format('select rpc_empresa_liquidacion_detalle(%L)', l), 'SIN_PERMISO', 'una empresa no ve el detalle de otra');
  perform t_falla(format('select rpc_empresa_convenios(%L)', l), 'SIN_PERMISO', 'una empresa no ve los convenios de otra');
  perform demo_como('demo.vendedor.hogar@demo.local');
  perform t_falla('select rpc_empresa_liquidaciones()', 'SIN_PERMISO', 'un vendedor no entra al portal de empresas');
  perform demo_como('demo.afiliado1@demo.local');
  perform t_falla(format('select rpc_empresa_liquidacion_detalle(%L)', l), 'SIN_PERMISO', 'un afiliado no entra al portal de empresas');
  perform demo_como('demo.tesoreria@demo.local');
  perform t_ok(jsonb_array_length(rpc_empresa_liquidacion_detalle(l) -> 'lineas') = v_n, 'el personal con permiso de liquidaciones puede ver la vista de la empresa');

  -- depósito exacto y conciliación
  select total_esperado_centavos into v_tot from liquidaciones where id = l;
  select jsonb_agg(jsonb_build_object('afiliado_id', afiliado_id, 'depositado_centavos', esperado_centavos)) into v_lineas
    from liquidacion_lineas where liquidacion_id = l;
  perform rpc_registrar_deposito(l, current_date, v_tot, 'depositos/e1.pdf');
  perform rpc_conciliar_liquidacion(l, v_lineas);
  perform t_ok((select estado::text from liquidaciones where id = l) = 'conciliada'
               and (select count(*) from cuotas c join operaciones o on o.id = c.operacion_id
                     where c.liquidacion_id = l and o.tipo = 'cuota_social' and c.estado = 'cobrada') = v_n,
               'al conciliar, las cuotas sociales quedan cobradas');
  perform t_ok((select count(*) from operaciones where tipo = 'cuota_social' and estado = 'cerrada'
                  and afiliado_id in (select id from afiliados where empresa_id = v_e1)) = v_n,
               'la operación interna de cada afiliado se cierra cuando no le quedan cuotas pendientes');

  -- el mes siguiente reabre la operación y suma la cuota número 2
  perform demo_como('demo.secretaria@demo.local');
  perform t_ok(rpc_generar_cuotas_sociales(v_e1, (v_mes + interval '1 month')::date) = v_n, 'se genera la cuota social del mes siguiente');
  perform t_ok((select count(*) from operaciones where tipo = 'cuota_social' and estado = 'pagada'
                  and afiliado_id in (select id from afiliados where empresa_id = v_e1)) = v_n
               and (select max(nro) from cuotas c join operaciones o on o.id = c.operacion_id
                     where o.tipo = 'cuota_social' and c.afiliado_id = (select id from afiliados where dni = '90000001')) = 2,
               'la operación se reabre y la cuota social del mes siguiente es la número 2');

  -- distribución entre la mutual y el INAES
  perform demo_como('demo.comision@demo.local');
  r := rpc_distribucion_cuota_social(v_mes, (v_mes + interval '1 month')::date);
  v_cnt := (select count(*) from cuotas c join operaciones o on o.id = c.operacion_id
             where o.tipo = 'cuota_social' and c.mes_liquidacion = v_mes and c.estado <> 'anulada');   -- incluye la otra empresa (planilla en borrador)
  perform t_ok(jsonb_array_length(r) = 2
               and (r -> 0 ->> 'cuotas')::int = v_cnt and (r -> 0 ->> 'devengado_centavos')::bigint = v_cnt * 600000
               and (r -> 0 ->> 'inaes_devengado_centavos')::bigint = v_cnt * 3000
               and (r -> 0 ->> 'mutual_devengado_centavos')::bigint = v_cnt * 597000
               and (r -> 0 ->> 'cobrado_centavos')::bigint = v_n * 600000
               and (r -> 0 ->> 'inaes_cobrado_centavos')::bigint = v_n * 3000
               and (r -> 1 ->> 'cuotas')::int = v_n and (r -> 1 ->> 'cobrado_centavos')::bigint = 0,
               'el reporte separa lo que corresponde a la mutual y al INAES, lo devengado y lo cobrado');
  perform demo_como('demo.vendedor.hogar@demo.local');
  perform t_falla(format('select rpc_distribucion_cuota_social(%L, %L)', v_mes, v_mes), 'SIN_PERMISO', 'un vendedor no ve la distribución de la cuota social');
end $$;

-- ---------------------------------------------------------------------
-- 5. Documentos por operación: se reproduce el caso real de los documentos de la mutual
--    (Jordan Milagros, $386.000 en 3 cuotas; Bahía Ambiental Sapem; Ciudad Mágica)
-- ---------------------------------------------------------------------
do $$
declare v_op uuid; v_suc uuid; v_plan uuid; v_emp uuid; v_af uuid; v_rec uuid; r jsonb;
begin
  -- datos que ya vienen del SQL 15
  perform t_ok((select count(*) from plantillas where codigo in ('autorizacion_compra','mutuo_asociado','debito_empresa') and estado = 'pendiente') = 3,
               'las tres plantillas de la mutual quedaron cargadas como propuesta pendiente de aprobación');
  select id into v_emp from empresas where nombre = 'Bahia Ambiental Sapem';
  insert into afiliados (dni, apellido, nombre, nro_afiliado, empresa_id, cuil, domicilio, localidad, fecha_alta)
  values ('41074443', 'Jordan', 'Milagros', '696', v_emp, '27410744434', 'San Lucas Nº 5544', 'Bahía Blanca', (current_date - interval '1 year')::date)
  returning id into v_af;
  insert into recibos_sueldo (afiliado_id, empresa_id, periodo, archivo_path)
  values (v_af, v_emp, (date_trunc('month', current_date) - interval '1 month')::date, 'recibos/jordan.pdf') returning id into v_rec;
  update comercios set cuit = '20-17279616-9' where nombre_fantasia = 'Hogar Demo';
  update sucursales set direccion = 'Zelarrayán 2900', nombre = 'Villa Mitre' where nombre = 'Centro'
     and comercio_id = (select id from comercios where nombre_fantasia = 'Hogar Demo');
  update sucursales set direccion = 'Necochea 1190'
   where comercio_id = (select id from comercios where nombre_fantasia = 'Hogar Demo') and nombre <> 'Villa Mitre';
  select s.id into v_suc from sucursales s join comercios c on c.id = s.comercio_id where c.nombre_fantasia = 'Hogar Demo' and s.nombre = 'Villa Mitre';
  select id into v_plan from planes where codigo = 'GENERAL' and estado = 'aprobado' limit 1;

  perform demo_como('demo.secretaria@demo.local');
  perform rpc_verificar_recibo(v_rec, 80000000, 0);
  perform demo_como('demo.vendedor.hogar@demo.local');
  v_op := rpc_crear_operacion(v_af, v_suc, '[{"descripcion":"Celular Motorola G24","cantidad":1,"precio_unitario_centavos":38600000}]');
  perform rpc_solicitar_en_comercio(v_op, v_plan, 3);
  perform demo_como('demo.secretaria@demo.local');
  perform rpc_aprobar(v_op);
  perform t_ok((select cuota_estandar_centavos from operacion_condiciones where id = (select condicion_vigente_id from operaciones where id = v_op)) = 14024667
               and (select total_a_pagar_centavos from operacion_condiciones where id = (select condicion_vigente_id from operaciones where id = v_op)) = 42074000,
               'la cuenta de la mutual: $386.000 en 3 cuotas al 3% = $420.740 (cuota de $140.246,67)');

  -- aprobar las plantillas propuestas (en la práctica lo hace otra persona desde el panel)
  perform set_config('app.seed', 'on', true);
  update plantillas set estado = 'aprobado', vigente_desde = now() - interval '1 day'
   where codigo in ('autorizacion_compra','mutuo_asociado','debito_empresa');
  perform set_config('app.seed', 'off', true);

  perform demo_como('demo.vendedor.hogar@demo.local');
  perform t_falla(format('select rpc_generar_documentos(%L)', v_op), 'SIN_PERMISO', 'un vendedor no genera documentos');
  perform demo_como('demo.secretaria@demo.local');
  r := rpc_generar_documentos(v_op);
  perform t_ok(jsonb_array_length(r -> 'generados') = 3 and jsonb_array_length(r -> 'faltantes') = 0, 'se generan los tres documentos de la operación');
  perform t_ok((select contenido from operacion_documentos where operacion_id = v_op and codigo = 'autorizacion_compra') like '%Señor Jordan Milagros, Documento N.º 41.074.443%'
               and (select contenido from operacion_documentos where operacion_id = v_op and codigo = 'autorizacion_compra') like '%Afiliado N.º 0696 de la empresa Bahia Ambiental Sapem%'
               and (select contenido from operacion_documentos where operacion_id = v_op and codigo = 'autorizacion_compra') like '%compra de CELULAR MOTOROLA G24 por un monto total de $386.000 en el Local HOGAR DEMO VILLA MITRE de calle Zelarrayán 2900%',
               'la autorización de compra sale como la de la mutual (afiliado, N.º, empresa, producto, monto y local)');
  perform t_ok((select contenido from operacion_documentos where operacion_id = v_op and codigo = 'mutuo_asociado') like '%la cantidad de Pesos trescientos ochenta y seis mil ($386.000)%'
               and (select contenido from operacion_documentos where operacion_id = v_op and codigo = 'mutuo_asociado') like '%en TRES (3) cuotas mensuales y consecutivas de pesos ciento cuarenta mil doscientos cuarenta y seis con 67/100 ($140.246,67) cada una ascendiendo la suma total de pesos cuatrocientos veinte mil setecientos cuarenta ($420.740)%',
               'el mutuo escribe los importes en letras y en números igual que el de la mutual');
  perform t_ok((select contenido from operacion_documentos where operacion_id = v_op and codigo = 'mutuo_asociado') like '%tasa de servicio del 84% nominal anual, equivalente a una tasa del 3% mensual hasta 3 cuotas, del 5% mensual hasta 6 cuotas y del 7% mensual hasta 12 cuotas%',
               'las tasas del mutuo salen del plan configurado');
  perform t_ok((select contenido from operacion_documentos where operacion_id = v_op and codigo = 'mutuo_asociado') like '%CUIT 33-71481153-9 con domicilio en calle GENERAL PAZ 319%'
               and (select contenido from operacion_documentos where operacion_id = v_op and codigo = 'mutuo_asociado') like '%el Presidente de Órgano Directivo el Sr Roberto Arcángel, DNI 17.315.486%'
               and (select contenido from operacion_documentos where operacion_id = v_op and codigo = 'mutuo_asociado') like '%CUIT 30-71254130-6 con domicilio en calle Avda. Parchappe Nº 782%'
               and (select contenido from operacion_documentos where operacion_id = v_op and codigo = 'mutuo_asociado') like '%COMERCIO “HOGAR DEMO”, CUIT 20-17279616-9 con domicilio en calle Necochea 1190 y Zelarrayán 2900%',
               'el mutuo usa los datos de la mutual, de la empresa y del comercio (con todas sus sucursales)');
  perform t_ok((select contenido from operacion_documentos where operacion_id = v_op and codigo = 'debito_empresa') like '%el descuento de $420.740 en 3 cuotas mensuales y consecutivas de $140.246,67 de la remuneración bruta mensuales%'
               and (select contenido from operacion_documentos where operacion_id = v_op and codigo = 'debito_empresa') like '%hasta el día 10 de cada mes%CUIT 33-71481153-9, en la cuenta corriente nro.: 191127014082-7 CBU 1910127155012701408278 del banco CREDICOOP de la ciudad de Bahía Blanca%',
               'la autorización de débito a la empresa lleva el descuento, el día de depósito y la cuenta de la mutual');
  perform t_ok((select count(*) from operacion_documentos where operacion_id = v_op and contenido like '%{{%') = 0, 'ningún documento queda con variables sin reemplazar');
  r := rpc_generar_documentos(v_op);
  perform t_ok((select count(*) from operacion_documentos where operacion_id = v_op and estado = 'generado') = 3, 'generar de nuevo no duplica los documentos');

  perform demo_como('demo.vendedor.hogar@demo.local'); set local role authenticated;
  perform t_ok((select count(*) from operacion_documentos where operacion_id = v_op) = 1
               and (select codigo from operacion_documentos where operacion_id = v_op) = 'autorizacion_compra',
               'RLS: el comercio ve solo la autorización de compra');
  reset role;
  perform demo_como('demo.afiliado2@demo.local'); set local role authenticated;
  perform t_ok((select count(*) from operacion_documentos) = 0, 'RLS: un afiliado ajeno no ve documentos');
  reset role;
  perform demo_como('demo.vendedor.tecno@demo.local'); set local role authenticated;
  perform t_ok((select count(*) from operacion_documentos) = 0, 'RLS: otro comercio no ve documentos ajenos');
  reset role;
  perform demo_como('demo.secretaria@demo.local');
  perform t_falla(format('select rpc_generar_documentos(%L)', (select id from operaciones where tipo = 'cuota_social' limit 1)), 'NO_APLICA', 'las operaciones internas de cuota social no tienen documentos');
  perform t_falla($q$insert into plantillas (tipo, codigo, version, cuerpo, estado, vigente_desde)
                      values ('autorizacion_descuento', 'mutuo_asociado', 2, 'Texto con {{variable_inventada}}', 'borrador', now())$q$,
                  'VARIABLE_NO_PERMITIDA', 'las plantillas solo pueden usar variables de la lista cerrada');
end $$;

-- ---------------------------------------------------------------------
-- 5b. Números en letras, importes y fechas
-- ---------------------------------------------------------------------
do $$
begin
  perform t_ok(fn_numero_letras(0) = 'cero' and fn_numero_letras(1) = 'uno' and fn_numero_letras(21) = 'veintiuno' and fn_numero_letras(100) = 'cien'
               and fn_numero_letras(101) = 'ciento uno' and fn_numero_letras(115) = 'ciento quince' and fn_numero_letras(999) = 'novecientos noventa y nueve',
               'números en letras: unidades, decenas y centenas');
  perform t_ok(fn_numero_letras(1000) = 'mil' and fn_numero_letras(1001) = 'mil uno' and fn_numero_letras(21000) = 'veintiún mil'
               and fn_numero_letras(31000) = 'treinta y un mil' and fn_numero_letras(101000) = 'ciento un mil' and fn_numero_letras(100000) = 'cien mil'
               and fn_numero_letras(386000) = 'trescientos ochenta y seis mil' and fn_numero_letras(420740) = 'cuatrocientos veinte mil setecientos cuarenta',
               'números en letras: miles y apócope («veintiún mil», «treinta y un mil»)');
  perform t_ok(fn_numero_letras(1000000) = 'un millón' and fn_numero_letras(2500000) = 'dos millones quinientos mil'
               and fn_numero_letras(21000000) = 'veintiún millones' and fn_numero_letras(1000001) = 'un millón uno'
               and fn_numero_letras(1500000000) = 'mil quinientos millones',
               'números en letras: millones');
  perform t_ok(fn_pesos_en_letras(14024667) = 'ciento cuarenta mil doscientos cuarenta y seis con 67/100' and fn_pesos_en_letras(38600000) = 'trescientos ochenta y seis mil'
               and fn_pesos_en_letras(100) = 'uno' and fn_pesos_en_letras(5) = 'cero con 05/100',
               'importes en letras con centavos («con 67/100»)');
  perform t_ok(fn_pesos_doc(38600000) = '$386.000' and fn_pesos_doc(14024667) = '$140.246,67' and fn_pesos_doc(123456789000) = '$1.234.567.890' and fn_pesos_doc(5) = '$0,05',
               'importes con el formato de los documentos de la mutual');
  perform t_ok(fn_numero_puntos('41074443') = '41.074.443' and fn_numero_puntos('17315486') = '17.315.486' and fn_numero_puntos('') = '',
               'números de documento con puntos');
  perform t_ok(fn_mes_nombre(date '2026-12-01') = 'Diciembre' and fn_mes_nombre(date '2026-11-30') = 'Noviembre', 'nombres de los meses');
end $$;

-- ---------------------------------------------------------------------
-- 5c. Empresas del archivo de la mutual y nombres alternativos
-- ---------------------------------------------------------------------
do $$
declare r jsonb; v_e uuid;
begin
  perform t_ok((select count(*) from empresas where nombre not like '%Demo%') = 33, 'las 28 empresas del archivo de la mutual y las 5 que faltaban están cargadas');
  perform t_ok((select cuit from empresas where nombre = 'Bahia Ambiental Sapem') = '30-71254130-6' and (select deposito_dia from empresas where nombre = 'Bahia Ambiental Sapem') = 10,
               'las empresas tienen su CUIT y el día de depósito informado por la mutual');
  perform t_ok((select count(*) from empresas where (formato_planilla ->> 'cierre_a_confirmar')::boolean) = 33, 'todas las empresas quedan marcadas con el día de cierre a confirmar');
  perform demo_como('demo.secretaria@demo.local');
  r := rpc_resolver_empresas('["Bahia Ambiental Sapem","BAHÍA AMBIENTAL S.A.P.E.M.","El Galpon LTDA","Expresso el vasquito","Transcont SRL","Asociacion Mutual 1º Noviembre","Empresa Inventada"]'::jsonb);
  perform t_ok((r -> 0 ->> 'empresa') = 'Bahia Ambiental Sapem' and (r -> 1 ->> 'empresa') = 'Bahia Ambiental Sapem'
               and (r -> 2 ->> 'empresa') = 'Cooperativa de trabajo El Galpon' and (r -> 3 ->> 'empresa') = 'Expreso el Vasquito'
               and (r -> 4 ->> 'empresa') = 'Transporte Vesprini/Transcont' and (r -> 5 ->> 'empresa') = 'Asociacion Mutual Unidad 1° de Noviembre'
               and (r -> 6 ->> 'empresa_id') is null,
               'el importador reconoce los nombres del padrón (con y sin alias) y avisa los que no reconoce');
  select id into v_e from empresas where nombre = 'Ocasa';
  perform t_ok(rpc_agregar_alias_empresa(v_e, 'OCASA S.A.') is not null and fn_resolver_empresa('Ocasa SA') = v_e, 'se puede agregar un nombre alternativo de una empresa');
  perform t_falla(format('select rpc_agregar_alias_empresa(%L, ''Limpiasl SRL'')', v_e), 'ALIAS_EN_USO', 'un nombre que ya es de otra empresa no se puede reutilizar');
  perform demo_como('demo.vendedor.hogar@demo.local');
  perform t_falla(format('select rpc_agregar_alias_empresa(%L, ''Otro nombre'')', v_e), 'SIN_PERMISO', 'un vendedor no agrega nombres alternativos');
end $$;

-- ---------------------------------------------------------------------
-- 6. Facturación por comercio
-- ---------------------------------------------------------------------
do $$
declare r jsonb; v_com uuid; d jsonb;
begin
  select id into v_com from comercios where nombre_fantasia = 'Hogar Demo';
  perform demo_como('demo.gestor@demo.local');
  r := rpc_facturacion_comercios(current_date - 1, current_date + 1);
  perform t_ok(jsonb_array_length(r) = 1 and (r -> 0 ->> 'operaciones_entregadas')::int = 2 and (r -> 0 ->> 'facturas')::int = 2
               and (r -> 0 ->> 'sin_factura')::int = 0 and (r -> 0 ->> 'conformes')::int = 1 and (r -> 0 ->> 'con_diferencia')::int = 1
               and (r -> 0 ->> 'financiado_centavos')::bigint = 40000000 and (r -> 0 ->> 'diferencia_centavos')::bigint = 100000,
               'el reporte cruza lo entregado con las facturas: 2 operaciones, 1 conforme y 1 con diferencia de $1.000');
  d := rpc_facturacion_detalle(v_com, current_date - 1, current_date + 1);
  perform t_ok(jsonb_array_length(d) = 2 and (d -> 0 ->> 'sin_factura')::boolean = false and d -> 0 ->> 'afiliado' is not null,
               'el detalle lista cada operación con su factura, su sucursal y el afiliado');
  perform demo_como('demo.vendedor.hogar@demo.local');
  perform t_falla('select rpc_facturacion_comercios(current_date - 1, current_date + 1)', 'SIN_PERMISO', 'un vendedor no ve el control de facturas');
  perform demo_como('demo.plataforma@demo.local');
  perform t_falla('select rpc_facturacion_comercios(current_date - 1, current_date + 1)', 'SIN_PERMISO', 'el administrador de plataforma no ve el control de facturas');
  perform demo_como('demo.comision@demo.local');
  perform t_ok(jsonb_array_length(rpc_facturacion_comercios(current_date - 1, current_date + 1)) = 1, 'la comisión ve el control de facturas');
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

drop function t_entregada(text, bigint, int, bigint);
drop function t_set_param(text, jsonb);
drop function t_ok(boolean, text);
drop function t_falla(text, text, text);
```
