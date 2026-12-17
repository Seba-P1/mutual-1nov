# SQL 13 · Etapa 3 (versión 2): cuota social, empresas, roles nuevos, documentos y facturación

Migración adicional de producción (en tu repositorio, `supabase/migrations/009_etapa3.sql`). **Reemplaza a la versión anterior: descartala.** Se ejecuta **después** del SQL 10 (Etapa 2). Agrega: **padrón ampliado** (CUIL, domicilio, localidad, fecha de baja y escaneo de la ficha; razón social y domicilio de las empresas); **datos de la mutual** (incluida la cuenta bancaria y el representante) para los documentos; **alias de empresas** (los distintos nombres con que aparece una empresa en el padrón); **roles nuevos** (comisión, responsable de comercios y empresa); **portal de empresas** (cada empresa ve solo las planillas ya enviadas de su propia empresa, con la cuota social —en sus dos partes— y las órdenes de compra separadas, y el convenio firmado, sin productos ni comercios); **cuota social** con reparto al INAES y a la mutual, que entra en la planilla y en la conciliación; **tres documentos por operación** (autorización de compra, mutuo con el asociado y autorización de débito a la empresa) con importes en letras y las tasas tomadas del plan; y los reportes de **facturación por comercio** y de **distribución de la cuota social**. **No cambia nada de lo anterior mientras no se enciende**: la cuota social viene apagada y los roles nuevos no tienen usuarios.

- Orden de ejecución en producción: SQL 01 a 07, SQL 10 (documento 28), SQL 13 (documento 33), SQL 12 (documento 32) y SQL 15 (documento 38). Ver la guía `37_GUIA_DESCARGA_Y_EJECUCION.md`.
- Cómo correrlo: Supabase → SQL Editor → pegar el bloque completo → Run. Si el editor corta por tamaño, ejecutarlo por secciones (cada sección está separada por una línea de guiones).
- Estado: probado en PostgreSQL 16 con simulación de `auth` y `storage`. Tamaño: 808 líneas.

```sql
-- =====================================================================
-- MÓDULO 13 · ETAPA 3: CUOTA SOCIAL, EMPRESAS, ROLES NUEVOS, DOCUMENTOS Y FACTURACIÓN
-- Migración adicional (migración 009 en el repositorio). Se ejecuta DESPUÉS de los módulos 01 a 07 y 10.
--   1. Padrón ampliado: CUIL, domicilio y escaneo de la ficha de afiliación; datos de las empresas.
--   2. Datos de la mutual (para los documentos).
--   3. Roles nuevos: comisión, responsable de comercios y empresa; capacidades nuevas.
--   4. Portal de empresas: cada empresa ve solo las liquidaciones ya enviadas de su propia empresa.
--   5. Cuota social: cargo mensual por afiliado con su reparto (INAES y mutual); entra en la planilla.
--   6. Documentos por operación (autorización de compra, mutuo con el asociado y planilla de débito a la empresa).
--   7b. Alias de empresas y números en letras para los documentos.
--   7. Reportes: facturación por comercio y distribución de la cuota social.
-- No cambia el comportamiento anterior: la cuota social está APAGADA (cuota_social.activa = false).
-- =====================================================================

set app.seed = 'on';

-- ---------------------------------------------------------------------
-- 1. Padrón ampliado
-- ---------------------------------------------------------------------
alter table afiliados
  add column cuil                  text check (cuil is null or cuil ~ '^[0-9]{11}$'),
  add column domicilio             text,
  add column localidad             text,
  add column ficha_afiliacion_path text,
  add column fecha_baja            date;

alter table empresas
  add column razon_social text,
  add column domicilio    text,
  add column localidad    text;

-- Escaneo de la ficha de afiliación firmada: ruta {afiliado_id}/{archivo}; solo el personal del padrón
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('fichas-afiliacion', 'fichas-afiliacion', false, 10485760,
   array['image/jpeg','image/png','image/webp','application/pdf'])
on conflict (id) do nothing;
create policy st_fichas_afiliacion_sel on storage.objects for select to authenticated
  using (bucket_id = 'fichas-afiliacion' and fn_tiene_capacidad('afiliados.editar'));
create policy st_fichas_afiliacion_ins on storage.objects for insert to authenticated
  with check (bucket_id = 'fichas-afiliacion' and fn_tiene_capacidad('afiliados.editar'));
create policy st_fichas_afiliacion_upd on storage.objects for update to authenticated
  using (bucket_id = 'fichas-afiliacion' and fn_tiene_capacidad('afiliados.editar'));

-- ---------------------------------------------------------------------
-- 2. Datos de la mutual (variables de los documentos)
-- ---------------------------------------------------------------------
create table mutual_datos (
  id                   smallint primary key default 1 check (id = 1),
  razon_social         text,
  cuit                 text,
  domicilio            text,
  localidad            text,
  matricula_inaes      text,
  telefono             text,
  email                text,
  representante_nombre text,
  representante_cargo  text,
  representante_dni    text,
  banco                text,
  cuenta_corriente     text,
  cbu                  text,
  sitio_web            text,
  updated_at           timestamptz not null default now()
);
insert into mutual_datos (id, razon_social, localidad)
values (1, 'Asociación Mutual Unidad 1º de Noviembre', 'Bahía Blanca');
alter table mutual_datos enable row level security;
create policy mutual_datos_sel on mutual_datos for select to authenticated using (fn_tiene_capacidad('config.ver'));
create policy mutual_datos_upd on mutual_datos for update to authenticated
  using (fn_tiene_capacidad('mutual.datos.editar')) with check (fn_tiene_capacidad('mutual.datos.editar'));
grant select, update on mutual_datos to authenticated;
create trigger aud_mutual_datos after insert or update or delete on mutual_datos
  for each row execute function fn_auditar();

-- ---------------------------------------------------------------------
-- 3. Roles y capacidades nuevos
-- ---------------------------------------------------------------------
insert into roles (codigo, nombre, descripcion) values
  ('comision', 'Comisión directiva', 'Ve el tablero y los reportes y aprueba los cambios críticos de configuración'),
  ('gestor_comercios', 'Responsable de comercios', 'Gestiona los comercios y controla las facturas'),
  ('empresa', 'Empresa', 'Ve las liquidaciones ya enviadas de su propia empresa');

insert into capacidades (codigo, descripcion) values
  ('cuota_social.ver',          'Ver la cuota social y su distribución'),
  ('cuota_social.gestionar',    'Generar la cuota social de un mes'),
  ('facturacion.ver',           'Ver el control de facturas por comercio'),
  ('documentos.generar',        'Generar los documentos de una operación'),
  ('mutual.datos.editar',       'Editar los datos de la mutual que se usan en los documentos'),
  ('empresa.liquidaciones.ver', 'Ver las liquidaciones enviadas de la propia empresa');

insert into rol_capacidad (rol, capacidad) values
  -- comisión: mira todo lo de gestión (no sueldos ni recibos) y aprueba cambios críticos
  ('comision', 'actividad.ver'), ('comision', 'afiliados.ver'), ('comision', 'comercios.ver'),
  ('comision', 'config.ver'), ('comision', 'config.cambios.aprobar'), ('comision', 'liquidaciones.ver'),
  ('comision', 'operaciones.ver_todas'), ('comision', 'pagos.ver'), ('comision', 'reportes.ver'),
  ('comision', 'cuota_social.ver'), ('comision', 'facturacion.ver'),
  -- responsable de comercios
  ('gestor_comercios', 'comercios.ver'), ('gestor_comercios', 'comercios.editar'),
  ('gestor_comercios', 'contenido.editar'), ('gestor_comercios', 'solicitudes.comercio.gestionar'),
  ('gestor_comercios', 'facturacion.ver'), ('gestor_comercios', 'actividad.ver'),
  ('gestor_comercios', 'reportes.ver'), ('gestor_comercios', 'config.ver'),
  -- empresa
  ('empresa', 'empresa.liquidaciones.ver'),
  -- capacidades nuevas para los roles existentes
  ('super_admin', 'cuota_social.ver'), ('super_admin', 'cuota_social.gestionar'), ('super_admin', 'facturacion.ver'),
  ('super_admin', 'documentos.generar'), ('super_admin', 'mutual.datos.editar'),
  ('secretaria', 'cuota_social.ver'), ('secretaria', 'cuota_social.gestionar'), ('secretaria', 'facturacion.ver'),
  ('secretaria', 'documentos.generar'), ('secretaria', 'mutual.datos.editar'),
  ('tesoreria', 'cuota_social.ver'), ('tesoreria', 'cuota_social.gestionar'), ('tesoreria', 'facturacion.ver'),
  ('contador', 'cuota_social.ver'), ('contador', 'facturacion.ver');

-- Una persona con rol de empresa queda vinculada a UNA empresa
alter table usuario_rol add column empresa_id uuid references empresas (id);
alter table usuario_rol add constraint usuario_rol_empresa_chk check ((rol = 'empresa') = (empresa_id is not null));
create index usuario_rol_empresa_idx on usuario_rol (empresa_id) where empresa_id is not null;

create or replace function fn_empresas_del_usuario() returns setof uuid
language sql stable security definer set search_path = public, pg_temp as $$
  select empresa_id from usuario_rol
   where usuario_id = auth.uid() and activo and rol = 'empresa' and empresa_id is not null;
$$;

-- Alta del acceso de una persona de una empresa (solo servidor, tras crear la cuenta de acceso)
create or replace function fn_vincular_usuario_empresa(
  p_usuario uuid, p_empresa uuid, p_nombre text, p_apellido text, p_dni text) returns void
language plpgsql security definer set search_path = public, pg_temp as $$
begin
  insert into perfiles (id, nombre, apellido, dni) values (p_usuario, p_nombre, p_apellido, p_dni)
  on conflict (id) do nothing;
  insert into usuario_rol (usuario_id, rol, empresa_id) values (p_usuario, 'empresa', p_empresa)
  on conflict do nothing;
end $$;

-- Asignación desde el panel (quien administra usuarios)
create or replace function rpc_asignar_rol_empresa(p_usuario uuid, p_empresa uuid) returns uuid
language plpgsql security definer set search_path = public, pg_temp as $$
declare v_id uuid;
begin
  perform fn_exigir_usuario();
  if not fn_tiene_capacidad('usuarios.gestionar') then raise exception 'MUTUAL_SIN_PERMISO'; end if;
  if not exists (select 1 from empresas where id = p_empresa) then raise exception 'MUTUAL_EMPRESA_INEXISTENTE'; end if;
  if not exists (select 1 from perfiles where id = p_usuario) then raise exception 'MUTUAL_USUARIO_INEXISTENTE'; end if;
  insert into usuario_rol (usuario_id, rol, empresa_id) values (p_usuario, 'empresa', p_empresa) returning id into v_id;
  insert into auditoria (actor_id, accion, entidad, entidad_id, despues, origen)
  values (auth.uid(), 'ASIGNAR_ROL', 'usuario_rol', v_id::text,
          jsonb_build_object('usuario', p_usuario, 'rol', 'empresa', 'empresa', p_empresa), 'rpc');
  return v_id;
end $$;

-- ---------------------------------------------------------------------
-- 4. Cuota social
-- Cada afiliado activo tiene un cargo mensual. Se modela como una operación interna por afiliado con una cuota por
-- mes, de modo que entra sin cambios en las planillas, la conciliación y el arrastre de diferencias.
-- ---------------------------------------------------------------------
insert into parametros_def (clave, grupo, descripcion, tipo, valor_defecto, minimo, maximo, opciones, critico) values
  ('cuota_social.activa',              'cuota_social', 'Generar la cuota social mensual y sumarla a las planillas', 'booleano', 'false', null, null, null, true),
  ('cuota_social.valor_centavos',      'cuota_social', 'Valor mensual de la cuota social (igual para todos)', 'dinero', '600000', 0, null, null, true),
  ('cuota_social.inaes_base_centavos', 'cuota_social', 'Parte de la cuota sobre la que se calcula el aporte al INAES', 'dinero', '300000', 0, null, null, true),
  ('cuota_social.inaes_bps',           'cuota_social', 'Porcentaje de esa base que se destina al INAES, en puntos básicos (100 = 1%)', 'entero', '100', 0, 10000, null, true),
  ('cuota_social.desde_mes',           'cuota_social', 'Primer mes de liquidación para el que se genera la cuota social (formato AAAA-MM-01)', 'texto', '""', null, null, null, true),
  ('afectacion.incluye_cuota_social',  'afectacion',   'La cuota social cuenta dentro del tope del 20% del sueldo neto', 'booleano', 'false', null, null, null, true);

alter table operaciones drop constraint operaciones_tipo_check;
alter table operaciones add constraint operaciones_tipo_check check (tipo in ('financiada','orden_consumo','cuota_social'));
alter table operaciones drop constraint operaciones_origen_check;
alter table operaciones add constraint operaciones_origen_check check (origen in ('comercio','mutual','migracion','sistema'));
alter table operacion_condiciones drop constraint operacion_condiciones_origen_check;
alter table operacion_condiciones add constraint operacion_condiciones_origen_check
  check (origen in ('afiliado','secretaria','super_admin','sistema','migracion','comercio'));

create table cuota_social_reparto (
  cuota_id        uuid primary key references cuotas (id) on delete cascade,
  inaes_centavos  bigint not null check (inaes_centavos >= 0),
  mutual_centavos bigint not null check (mutual_centavos >= 0),
  base_centavos   bigint not null default 0 check (base_centavos >= 0)   -- parte «cuota» (sobre la que se calcula el INAES)
);
alter table cuota_social_reparto enable row level security;
create policy cuota_social_reparto_sel on cuota_social_reparto for select to authenticated
  using (fn_tiene_capacidad('cuota_social.ver'));
grant select on cuota_social_reparto to authenticated;

-- Comercio y sucursal internos (no se publican ni reciben operaciones)
insert into comercios (razon_social, nombre_fantasia, slug, estado, perfil_publico, origen_datos, descripcion)
values ('Cuota social', 'Cuota social', 'cuota-social', 'baja', false, 'manual',
        'Uso interno: agrupa las cuotas sociales mensuales de los afiliados')
on conflict (slug) do nothing;
insert into sucursales (comercio_id, nombre, activa)
select id, 'Cuota social', true from comercios where slug = 'cuota-social'
on conflict (comercio_id, nombre) do nothing;

-- Obtiene (o crea) la operación interna de cuota social de un afiliado
create or replace function fn_operacion_cuota_social(p_afiliado uuid) returns uuid
language plpgsql security definer set search_path = public, pg_temp as $$
declare v_op uuid; v_com uuid; v_suc uuid; v_plan planes; v_cond uuid; v_valor bigint;
begin
  select id into v_op from operaciones where afiliado_id = p_afiliado and tipo = 'cuota_social';
  if v_op is not null then return v_op; end if;
  select id into v_com from comercios where slug = 'cuota-social';
  select id into v_suc from sucursales where comercio_id = v_com and nombre = 'Cuota social';
  select * into v_plan from planes where codigo = 'MIGRACION' and version = 1;
  v_valor := fn_param_num('cuota_social.valor_centavos')::bigint;
  if v_valor <= 0 then raise exception 'MUTUAL_VALOR_INVALIDO'; end if;
  insert into operaciones (afiliado_id, comercio_id, sucursal_id, vendedor_id, origen, tipo)
  values (p_afiliado, v_com, v_suc, auth.uid(), 'sistema', 'cuota_social') returning id into v_op;
  insert into operacion_items (operacion_id, descripcion, cantidad, precio_unitario_centavos)
  values (v_op, 'Cuota social', 1, v_valor);
  insert into operacion_condiciones (
    operacion_id, version, origen, plan_id, plan_codigo, plan_version, metodo, tasa_bps, cuotas_n,
    precio_lista_centavos, anticipo_centavos, monto_financiado_centavos, cargos_centavos, total_a_pagar_centavos,
    cuota_estandar_centavos, cuotas_centavos, cft_tea, parametros, motivo, creado_por)
  values (v_op, 1, 'sistema', v_plan.id, 'MIGRACION', 1, 'sin_interes', 0, 1,
          v_valor, 0, v_valor, 0, v_valor, v_valor, array[v_valor], 0, '{}'::jsonb, 'Cuota social mensual', auth.uid())
  returning id into v_cond;
  update operaciones set estado = 'pagada', condicion_vigente_id = v_cond, solicitada_en = now(), aprobada_en = now(),
         autorizada_en = now(), entregada_en = now(), pagada_en = now(), motivo_estado = 'Cuota social'
   where id = v_op;
  insert into operacion_historial (operacion_id, desde, hacia, motivo, actor_id)
  values (v_op, null, 'pagada', 'Operación interna de cuota social', auth.uid());
  return v_op;
end $$;

-- Genera la cuota social de un mes para los afiliados activos de una empresa que ya estaban dados de alta.
-- Es repetible: antes de generar, reemplaza las cuotas todavía no liquidadas de ese mes (así toma el valor vigente).
create or replace function fn_generar_cuotas_sociales(p_empresa uuid, p_mes date) returns int
language plpgsql security definer set search_path = public, pg_temp as $$
declare
  v_mes date := date_trunc('month', p_mes)::date; v_desde text; v_valor bigint; v_base bigint; v_bps int;
  v_inaes bigint; a record; v_op uuid; v_nro int; v_cuota uuid; v_n int := 0;
begin
  if not fn_param_bool('cuota_social.activa') then return 0; end if;
  v_desde := fn_param_txt('cuota_social.desde_mes');
  if coalesce(v_desde, '') = '' or v_mes < date_trunc('month', v_desde::date)::date then return 0; end if;
  v_valor := fn_param_num('cuota_social.valor_centavos')::bigint;
  v_base  := fn_param_num('cuota_social.inaes_base_centavos')::bigint;
  v_bps   := fn_param_num('cuota_social.inaes_bps')::int;
  if v_valor <= 0 then return 0; end if;
  v_inaes := least(round(v_base * v_bps / 10000.0)::bigint, v_valor);

  delete from cuotas c using operaciones o
   where c.operacion_id = o.id and o.tipo = 'cuota_social' and c.empresa_id = p_empresa
     and c.mes_liquidacion = v_mes and c.estado = 'programada';

  for a in select af.id, af.empresa_id from afiliados af
            where af.empresa_id = p_empresa and af.estado = 'activo'
              and af.fecha_alta <= (v_mes + interval '1 month' - interval '1 day')::date
  loop
    continue when exists (select 1 from cuotas c join operaciones o on o.id = c.operacion_id
                           where o.tipo = 'cuota_social' and o.afiliado_id = a.id and c.mes_liquidacion = v_mes
                             and c.estado <> 'anulada');
    v_op := fn_operacion_cuota_social(a.id);
    update operaciones set estado = 'pagada' where id = v_op and estado = 'cerrada';   -- reabre si se había cerrado
    select coalesce(max(nro), 0) + 1 into v_nro from cuotas where operacion_id = v_op;
    insert into cuotas (operacion_id, afiliado_id, empresa_id, nro, mes_liquidacion, monto_centavos)
    values (v_op, a.id, a.empresa_id, v_nro, v_mes, v_valor) returning id into v_cuota;
    insert into cuota_social_reparto (cuota_id, inaes_centavos, mutual_centavos, base_centavos)
    values (v_cuota, v_inaes, v_valor - v_inaes, least(v_base, v_valor));
    v_n := v_n + 1;
  end loop;
  return v_n;
end $$;

-- Vista previa o generación manual desde el panel
create or replace function rpc_generar_cuotas_sociales(p_empresa uuid, p_mes date) returns int
language plpgsql security definer set search_path = public, pg_temp as $$
begin
  perform fn_exigir_usuario();
  if not fn_tiene_capacidad('cuota_social.gestionar') then raise exception 'MUTUAL_SIN_PERMISO'; end if;
  if exists (select 1 from liquidaciones where empresa_id = p_empresa and mes = date_trunc('month', p_mes)::date
                and estado <> 'borrador') then
    raise exception 'MUTUAL_LIQUIDACION_YA_ENVIADA';
  end if;
  return fn_generar_cuotas_sociales(p_empresa, p_mes);
end $$;

-- Distribución de la cuota social por mes: lo generado, lo cobrado y lo que corresponde a la mutual y al INAES
create or replace function rpc_distribucion_cuota_social(p_desde date, p_hasta date) returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
begin
  perform fn_exigir_usuario();
  if not fn_tiene_capacidad('cuota_social.ver') then raise exception 'MUTUAL_SIN_PERMISO'; end if;
  return coalesce((
    select jsonb_agg(x order by x.mes) from (
      select c.mes_liquidacion as mes,
             count(*) as cuotas,
             sum(c.monto_centavos) as devengado_centavos,
             sum(r.inaes_centavos) as inaes_devengado_centavos,
             sum(r.mutual_centavos) as mutual_devengado_centavos,
             coalesce(sum(c.monto_centavos) filter (where c.estado = 'cobrada'), 0) as cobrado_centavos,
             coalesce(sum(r.inaes_centavos) filter (where c.estado = 'cobrada'), 0) as inaes_cobrado_centavos,
             coalesce(sum(r.mutual_centavos) filter (where c.estado = 'cobrada'), 0) as mutual_cobrado_centavos
        from cuotas c
        join operaciones o on o.id = c.operacion_id and o.tipo = 'cuota_social'
        join cuota_social_reparto r on r.cuota_id = c.id
       where c.estado <> 'anulada'
         and c.mes_liquidacion between date_trunc('month', p_desde)::date and date_trunc('month', p_hasta)::date
       group by c.mes_liquidacion) x), '[]'::jsonb);
end $$;

-- ---------------------------------------------------------------------
-- 5. Portal de empresas
-- La empresa ve SOLO sus liquidaciones ya enviadas y, por afiliado: concepto, cuota y importe. Nunca los productos,
-- los comercios, los sueldos ni los recibos.
-- ---------------------------------------------------------------------
create or replace function fn_puede_ver_liquidacion_empresa(p_empresa uuid) returns boolean
language sql stable security definer set search_path = public, pg_temp as $$
  select fn_tiene_capacidad('liquidaciones.ver')
      or (fn_tiene_capacidad('empresa.liquidaciones.ver') and p_empresa in (select fn_empresas_del_usuario()));
$$;

create or replace function rpc_empresa_liquidaciones() returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
begin
  perform fn_exigir_usuario();
  if not (fn_tiene_capacidad('empresa.liquidaciones.ver') or fn_tiene_capacidad('liquidaciones.ver')) then
    raise exception 'MUTUAL_SIN_PERMISO';
  end if;
  return coalesce((
    select jsonb_agg(jsonb_build_object(
             'liquidacion_id', l.id, 'empresa_id', l.empresa_id, 'empresa', e.nombre, 'mes', l.mes, 'estado', l.estado,
             'total_esperado_centavos', l.total_esperado_centavos, 'enviada_en', l.enviada_en) order by l.mes desc, e.nombre)
      from liquidaciones l join empresas e on e.id = l.empresa_id
     where l.estado <> 'borrador'
       and (fn_tiene_capacidad('liquidaciones.ver')
            or (fn_tiene_capacidad('empresa.liquidaciones.ver') and l.empresa_id in (select fn_empresas_del_usuario())))
  ), '[]'::jsonb);
end $$;

create or replace function rpc_empresa_liquidacion_detalle(p_liquidacion uuid) returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
declare l liquidaciones; v_lineas jsonb;
begin
  perform fn_exigir_usuario();
  select * into l from liquidaciones where id = p_liquidacion;
  if l.id is null or l.estado = 'borrador' or not fn_puede_ver_liquidacion_empresa(l.empresa_id) then
    raise exception 'MUTUAL_SIN_PERMISO';
  end if;
  select coalesce(jsonb_agg(x order by x.apellido, x.nombre), '[]'::jsonb) into v_lineas from (
    select a.apellido, a.nombre, a.dni, a.cuil, a.nro_afiliado,
           coalesce(sum(c.monto_centavos) filter (where o.tipo = 'cuota_social' and c.mes_liquidacion = l.mes), 0) as cuota_social_centavos,
           coalesce(sum(r.base_centavos) filter (where o.tipo = 'cuota_social' and c.mes_liquidacion = l.mes), 0) as cuota_social_cuota_centavos,
           coalesce(sum(c.monto_centavos - r.base_centavos) filter (where o.tipo = 'cuota_social' and c.mes_liquidacion = l.mes), 0) as cuota_social_prestaciones_centavos,
           coalesce(sum(c.monto_centavos) filter (where o.tipo <> 'cuota_social' and c.mes_liquidacion = l.mes), 0) as ordenes_compra_centavos,
           coalesce(sum(c.monto_centavos) filter (where c.mes_liquidacion < l.mes), 0) as arrastre_centavos,
           sum(c.monto_centavos) as total_centavos,
           jsonb_agg(jsonb_build_object(
             'concepto', case when o.tipo = 'cuota_social' then 'Cuota social' else 'Orden de compra' end,
             'cuota', c.nro, 'de', case when o.tipo = 'cuota_social' then null else (select cuotas_n from operacion_condiciones
                                                                                       where id = o.condicion_vigente_id) end,
             'mes', c.mes_liquidacion, 'monto_centavos', c.monto_centavos) order by c.mes_liquidacion, c.nro) as detalle
      from cuotas c
      join operaciones o on o.id = c.operacion_id
      join afiliados a on a.id = c.afiliado_id
      left join cuota_social_reparto r on r.cuota_id = c.id
     where c.liquidacion_id = l.id and c.estado <> 'anulada'
     group by a.id, a.apellido, a.nombre, a.dni, a.cuil, a.nro_afiliado) x;
  return jsonb_build_object('liquidacion_id', l.id, 'mes', l.mes, 'estado', l.estado,
                            'total_esperado_centavos', l.total_esperado_centavos, 'lineas', v_lineas);
end $$;

-- Convenios firmados que respaldan los descuentos de una liquidación (la ruta; el servidor genera el enlace temporal)
create or replace function rpc_empresa_convenios(p_liquidacion uuid) returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
declare l liquidaciones;
begin
  perform fn_exigir_usuario();
  select * into l from liquidaciones where id = p_liquidacion;
  if l.id is null or l.estado = 'borrador' or not fn_puede_ver_liquidacion_empresa(l.empresa_id) then
    raise exception 'MUTUAL_SIN_PERMISO';
  end if;
  return coalesce((
    select jsonb_agg(jsonb_build_object('operacion_numero', o.numero, 'afiliado_dni', a.dni,
                                        'afiliado', a.apellido || ', ' || a.nombre, 'documento_path', ad.documento_path)
                     order by o.numero)
      from (select distinct c.operacion_id from cuotas c
             where c.liquidacion_id = l.id and c.estado <> 'anulada') x
      join operaciones o on o.id = x.operacion_id and o.tipo <> 'cuota_social'
      join afiliados a on a.id = o.afiliado_id
      join autorizaciones_descuento ad on ad.operacion_id = o.id and ad.estado = 'aceptada'
     where ad.documento_path is not null), '[]'::jsonb);
end $$;

-- ---------------------------------------------------------------------
-- 6. Documentos por operación
-- Se generan a partir de las plantillas aprobadas con estos códigos (tipo 'autorizacion_descuento'):
--   autorizacion_compra (autorización de compra) · mutuo_asociado (mutuo con el asociado, con la autorización de descuento)
--   · debito_empresa (autorización del afiliado a su empleador para el descuento)
-- El texto lo define la mutual desde el panel de plantillas (con aprobación). El escaneo firmado se guarda con
-- rpc_registrar_firma_papel (autorización).
-- ---------------------------------------------------------------------
-- Números en letras, importes y fechas para los documentos (ej.: 140246.67 → «ciento cuarenta mil doscientos cuarenta y seis con 67/100»)
create or replace function fn_letras_menor_mil(p_n int, p_apocopar boolean) returns text
language plpgsql immutable as $$
declare
  unidades text[] := array['uno','dos','tres','cuatro','cinco','seis','siete','ocho','nueve','diez','once','doce','trece',
                           'catorce','quince','dieciséis','diecisiete','dieciocho','diecinueve','veinte','veintiuno','veintidós',
                           'veintitrés','veinticuatro','veinticinco','veintiséis','veintisiete','veintiocho','veintinueve'];
  decenas text[] := array['','','','treinta','cuarenta','cincuenta','sesenta','setenta','ochenta','noventa'];
  centenas text[] := array['','ciento','doscientos','trescientos','cuatrocientos','quinientos','seiscientos','setecientos','ochocientos','novecientos'];
  c int := p_n / 100; r int := p_n % 100; t text := '';
begin
  if p_n = 100 then return 'cien'; end if;
  if c > 0 then t := centenas[c + 1]; end if;
  if r > 0 then
    if t <> '' then t := t || ' '; end if;
    if r <= 29 then t := t || unidades[r];
    else t := t || decenas[r / 10 + 1] || case when r % 10 > 0 then ' y ' || unidades[r % 10] else '' end;
    end if;
  end if;
  if p_apocopar then
    t := regexp_replace(t, 'veintiuno$', 'veintiún');
    t := regexp_replace(t, '(^| )uno$', '\1un');
  end if;
  return t;
end $$;

create or replace function fn_numero_letras(p_n bigint, p_apocopar boolean default false) returns text
language plpgsql immutable as $$
declare m bigint; resto bigint; t text;
begin
  if p_n = 0 then return 'cero'; end if;
  if p_n >= 1000000 then
    m := p_n / 1000000; resto := p_n % 1000000;
    t := case when m = 1 then 'un millón' else fn_numero_letras(m, true) || ' millones' end;
  elsif p_n >= 1000 then
    m := p_n / 1000; resto := p_n % 1000;
    t := case when m = 1 then 'mil' else fn_numero_letras(m, true) || ' mil' end;
  else
    return fn_letras_menor_mil(p_n::int, p_apocopar);
  end if;
  if resto > 0 then t := t || ' ' || fn_numero_letras(resto, p_apocopar); end if;
  return t;
end $$;

create or replace function fn_pesos_en_letras(p_centavos bigint) returns text
language sql immutable as $$
  select fn_numero_letras(p_centavos / 100)
         || case when p_centavos % 100 > 0 then ' con ' || lpad((p_centavos % 100)::text, 2, '0') || '/100' else '' end;
$$;

-- Importe como se escribe en los documentos de la mutual: «$386.000» o «$140.246,67»
create or replace function fn_pesos_doc(p_centavos bigint) returns text
language sql immutable as $$
  select '$' || translate(to_char(p_centavos / 100, 'FM999,999,999,990'), ',', '.')
         || case when p_centavos % 100 > 0 then ',' || lpad((p_centavos % 100)::text, 2, '0') else '' end;
$$;

create or replace function fn_numero_puntos(p_texto text) returns text
language sql immutable as $$
  select case when regexp_replace(coalesce(p_texto, ''), '\D', '', 'g') = '' then ''
              else translate(to_char(regexp_replace(p_texto, '\D', '', 'g')::bigint, 'FM999,999,999,999'), ',', '.') end;
$$;

create or replace function fn_mes_nombre(p_fecha date) returns text
language sql immutable as $$
  select (array['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'])[extract(month from p_fecha)::int];
$$;

-- Tasas del plan en texto: «del 3% mensual hasta 3 cuotas, del 5% mensual hasta 6 cuotas y del 7% mensual hasta 12 cuotas»
create or replace function fn_tasas_texto(p_plan uuid) returns text
language plpgsql stable security definer set search_path = public, pg_temp as $$
declare partes text[] := '{}'; t record; v_max int; v_txt text;
begin
  select cuotas_max into v_max from planes where id = p_plan;
  for t in select cuotas_hasta, tasa_bps from plan_tramos where plan_id = p_plan order by cuotas_desde loop
    v_txt := case when t.tasa_bps = 0 then 'sin interés hasta ' || coalesce(t.cuotas_hasta, v_max) || ' cuotas'
                  else 'del ' || replace(rtrim(rtrim(to_char(t.tasa_bps / 100.0, 'FM990.00'), '0'), '.'), '.', ',')
                       || '% mensual hasta ' || coalesce(t.cuotas_hasta, v_max) || ' cuotas' end;
    partes := partes || v_txt;
  end loop;
  if array_length(partes, 1) is null then return ''; end if;
  if array_length(partes, 1) = 1 then return partes[1]; end if;
  return array_to_string(partes[1:array_length(partes, 1) - 1], ', ') || ' y ' || partes[array_length(partes, 1)];
end $$;

-- Tasa nominal anual más alta del plan (la mayor tasa mensual por 12)
create or replace function fn_tasa_nominal_anual_pct(p_plan uuid) returns text
language sql stable security definer set search_path = public, pg_temp as $$
  select replace(rtrim(rtrim(to_char(coalesce(max(tasa_bps), 0) * 12 / 100.0, 'FM990.00'), '0'), '.'), '.', ',') from plan_tramos where plan_id = p_plan;
$$;

-- Se amplía la lista cerrada de variables permitidas en las plantillas con los datos del afiliado, la empresa y la mutual
create or replace function fn_variables_autorizacion() returns text[]
language sql immutable as $$
  select array['nro_operacion','fecha','afiliado_nombre','afiliado_dni','empresa','comercio','sucursal',
               'descripcion','precio_lista','anticipo','monto_financiado','cuotas_n','cuota_estandar',
               'total_a_pagar','tasa_mensual_pct','cft_tea_pct','mes_primera_cuota','mes_ultima_cuota',
               'vencimiento',
               'afiliado_cuil','afiliado_domicilio','afiliado_localidad',
               'empresa_razon_social','empresa_cuit','empresa_domicilio',
               'mutual_razon_social','mutual_cuit','mutual_domicilio','mutual_localidad','mutual_matricula',
               'mutual_representante','mutual_cargo',
               'afiliado_apellido_nombre','afiliado_dni_puntos','afiliado_nro',
               'empresa_razon_social_mayus','empresa_localidad','empresa_dia_deposito',
               'comercio_mayus','comercio_cuit','comercio_domicilios','sucursal_mayus','sucursal_direccion','producto',
               'precio_lista_letras','monto_financiado_letras','cuota_estandar_letras','total_a_pagar_letras','cuotas_n_letras',
               'fecha_dia','fecha_mes_nombre','fecha_anio','fecha_larga',
               'tasas_texto','tasa_nominal_anual_pct',
               'mutual_razon_social_mayus','mutual_domicilio_mayus','mutual_representante_dni_puntos',
               'mutual_banco','mutual_cuenta','mutual_cbu','mutual_sitio_web'];
$$;

-- Alias de empresas: los nombres con que aparece una empresa en los archivos (para el importador del padrón)
create or replace function fn_normalizar_nombre(p text) returns text
language sql immutable as $$
  select regexp_replace(
           regexp_replace(
             replace(lower(translate(coalesce(p, ''), 'ÁÉÍÓÚÜÑáéíóúüñº°', 'AEIOUUNaeiouunoo')), '.', ''),
             '\m(sa|srl|sapem|ltda|sas)\M', '', 'g'),
           '[^a-z0-9]', '', 'g');
$$;

create table empresa_alias (
  id                 uuid primary key default gen_random_uuid(),
  alias              text not null,
  alias_normalizado  text not null unique,
  empresa_id         uuid not null references empresas (id) on delete cascade,
  created_at         timestamptz not null default now()
);
alter table empresa_alias enable row level security;
create policy empresa_alias_sel on empresa_alias for select to authenticated using (fn_tiene_capacidad('afiliados.ver'));
grant select on empresa_alias to authenticated;
create trigger aud_empresa_alias after insert or update or delete on empresa_alias
  for each row execute function fn_auditar();

create or replace function fn_resolver_empresa(p_nombre text) returns uuid
language plpgsql stable security definer set search_path = public, pg_temp as $$
declare k text := fn_normalizar_nombre(p_nombre); v_id uuid;
begin
  if k = '' then return null; end if;
  select empresa_id into v_id from empresa_alias where alias_normalizado = k;
  if v_id is not null then return v_id; end if;
  select id into v_id from empresas where fn_normalizar_nombre(nombre) = k limit 1;
  return v_id;
end $$;

-- Para el importador: resuelve una lista de nombres de empresa y devuelve cuáles no se reconocen
create or replace function rpc_resolver_empresas(p_nombres jsonb) returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
begin
  perform fn_exigir_usuario();
  if not (fn_tiene_capacidad('afiliados.editar') or fn_tiene_capacidad('afiliados.ver')) then raise exception 'MUTUAL_SIN_PERMISO'; end if;
  return coalesce((
    select jsonb_agg(jsonb_build_object('nombre', n.v, 'empresa_id', fn_resolver_empresa(n.v),
                                        'empresa', (select e.nombre from empresas e where e.id = fn_resolver_empresa(n.v))) order by n.ord)
      from jsonb_array_elements_text(p_nombres) with ordinality as n(v, ord)), '[]'::jsonb);
end $$;

create or replace function rpc_agregar_alias_empresa(p_empresa uuid, p_alias text) returns uuid
language plpgsql security definer set search_path = public, pg_temp as $$
declare v_id uuid;
begin
  perform fn_exigir_usuario();
  if not fn_tiene_capacidad('afiliados.editar') then raise exception 'MUTUAL_SIN_PERMISO'; end if;
  if coalesce(trim(p_alias), '') = '' or fn_normalizar_nombre(p_alias) = '' then raise exception 'MUTUAL_VALOR_INVALIDO'; end if;
  if not exists (select 1 from empresas where id = p_empresa) then raise exception 'MUTUAL_EMPRESA_INEXISTENTE'; end if;
  if fn_resolver_empresa(p_alias) is not null and fn_resolver_empresa(p_alias) <> p_empresa then raise exception 'MUTUAL_ALIAS_EN_USO'; end if;
  insert into empresa_alias (alias, alias_normalizado, empresa_id) values (trim(p_alias), fn_normalizar_nombre(p_alias), p_empresa)
  on conflict (alias_normalizado) do update set alias = excluded.alias returning id into v_id;
  return v_id;
end $$;

create table operacion_documentos (
  id             uuid primary key default gen_random_uuid(),
  operacion_id   uuid not null references operaciones (id),
  codigo         text not null check (codigo in ('autorizacion_compra','mutuo_asociado','debito_empresa')),
  plantilla_id   uuid not null references plantillas (id),
  plantilla_hash text,
  contenido      text not null,
  estado         text not null default 'generado' check (estado in ('generado','anulado')),
  created_by     uuid references perfiles (id),
  created_at     timestamptz not null default now()
);
create unique index operacion_documentos_activo_uk on operacion_documentos (operacion_id, codigo) where estado = 'generado';
create index operacion_documentos_op_idx on operacion_documentos (operacion_id);
alter table operacion_documentos enable row level security;
create policy operacion_documentos_sel on operacion_documentos for select to authenticated using (
  fn_tiene_capacidad('operaciones.ver_todas') or fn_es_afiliado_de(operacion_id)
  or (codigo = 'autorizacion_compra' and fn_es_vendedor_de(operacion_id)));
grant select on operacion_documentos to authenticated;
create trigger aud_operacion_documentos after insert or update or delete on operacion_documentos
  for each row execute function fn_auditar();

create or replace function fn_variables_documento(p_operacion uuid) returns jsonb
language plpgsql stable security definer set search_path = public, pg_temp as $$
declare
  op operaciones; c operacion_condiciones; a afiliados; e empresas; com comercios; suc sucursales; m mutual_datos;
  v_desc text; v_prod text; v_dom text; v_hoy date := fn_hoy();
begin
  select * into op from operaciones where id = p_operacion;
  select * into c from operacion_condiciones where id = op.condicion_vigente_id;
  select * into a from afiliados where id = op.afiliado_id;
  select * into e from empresas where id = a.empresa_id;
  select * into com from comercios where id = op.comercio_id;
  select * into suc from sucursales where id = op.sucursal_id;
  select * into m from mutual_datos where id = 1;
  select string_agg(i.cantidad || ' x ' || i.descripcion, '; ' order by i.id), string_agg(i.descripcion, ', ' order by i.id)
    into v_desc, v_prod from operacion_items i where i.operacion_id = op.id;
  select string_agg(distinct s2.direccion, ' y ') into v_dom from sucursales s2
   where s2.comercio_id = com.id and s2.activa and s2.direccion is not null;
  return jsonb_build_object(
    'nro_operacion', op.numero, 'fecha', to_char(v_hoy, 'DD/MM/YYYY'),
    'fecha_dia', extract(day from v_hoy)::int, 'fecha_mes_nombre', fn_mes_nombre(v_hoy), 'fecha_anio', extract(year from v_hoy)::int,
    'fecha_larga', extract(day from v_hoy)::int || ' de ' || fn_mes_nombre(v_hoy) || ' de ' || extract(year from v_hoy)::int,
    'afiliado_nombre', a.apellido || ', ' || a.nombre, 'afiliado_apellido_nombre', a.apellido || ' ' || a.nombre,
    'afiliado_dni', a.dni, 'afiliado_dni_puntos', fn_numero_puntos(a.dni), 'afiliado_nro', lpad(coalesce(a.nro_afiliado, ''), 4, '0'),
    'afiliado_cuil', coalesce(a.cuil, ''), 'afiliado_domicilio', coalesce(a.domicilio, ''), 'afiliado_localidad', coalesce(a.localidad, ''),
    'empresa', e.nombre, 'empresa_razon_social', coalesce(e.razon_social, e.nombre), 'empresa_razon_social_mayus', upper(coalesce(e.razon_social, e.nombre)),
    'empresa_cuit', coalesce(e.cuit, ''), 'empresa_domicilio', coalesce(e.domicilio, ''), 'empresa_localidad', coalesce(e.localidad, 'Bahía Blanca'),
    'empresa_dia_deposito', coalesce(e.deposito_dia::text, '')
  ) || jsonb_build_object(
    'comercio', com.nombre_fantasia, 'comercio_mayus', upper(com.nombre_fantasia), 'comercio_cuit', coalesce(com.cuit, ''),
    'comercio_domicilios', coalesce(v_dom, ''), 'sucursal', suc.nombre, 'sucursal_mayus', upper(suc.nombre),
    'sucursal_direccion', coalesce(suc.direccion, ''),
    'descripcion', coalesce(v_desc, ''), 'producto', upper(coalesce(v_prod, '')),
    'precio_lista', fn_pesos_doc(c.precio_lista_centavos), 'precio_lista_letras', fn_pesos_en_letras(c.precio_lista_centavos),
    'anticipo', fn_pesos_doc(c.anticipo_centavos),
    'monto_financiado', fn_pesos_doc(c.monto_financiado_centavos), 'monto_financiado_letras', fn_pesos_en_letras(c.monto_financiado_centavos),
    'cuotas_n', c.cuotas_n, 'cuotas_n_letras', upper(fn_numero_letras(c.cuotas_n)),
    'cuota_estandar', fn_pesos_doc(c.cuota_estandar_centavos), 'cuota_estandar_letras', fn_pesos_en_letras(c.cuota_estandar_centavos),
    'total_a_pagar', fn_pesos_doc(c.total_a_pagar_centavos), 'total_a_pagar_letras', fn_pesos_en_letras(c.total_a_pagar_centavos),
    'tasa_mensual_pct', replace(to_char(c.tasa_bps / 100.0, 'FM990.00'), '.', ','),
    'tasas_texto', fn_tasas_texto(c.plan_id), 'tasa_nominal_anual_pct', fn_tasa_nominal_anual_pct(c.plan_id),
    'cft_tea_pct', coalesce(to_char(c.cft_tea * 100, 'FM9990.00'), ''),
    'mes_primera_cuota', to_char(op.mes_liquidacion_inicial, 'MM/YYYY'),
    'mes_ultima_cuota', to_char((op.mes_liquidacion_inicial + make_interval(months => c.cuotas_n - 1))::date, 'MM/YYYY'),
    'vencimiento', coalesce(to_char(op.vence_en at time zone 'America/Argentina/Buenos_Aires', 'DD/MM/YYYY'), '')
  ) || jsonb_build_object(
    'mutual_razon_social', coalesce(m.razon_social, ''), 'mutual_razon_social_mayus', upper(coalesce(m.razon_social, '')),
    'mutual_cuit', coalesce(m.cuit, ''), 'mutual_domicilio', coalesce(m.domicilio, ''), 'mutual_domicilio_mayus', upper(coalesce(m.domicilio, '')),
    'mutual_localidad', coalesce(m.localidad, ''), 'mutual_matricula', coalesce(m.matricula_inaes, ''),
    'mutual_representante', coalesce(m.representante_nombre, ''), 'mutual_cargo', coalesce(m.representante_cargo, ''),
    'mutual_representante_dni_puntos', fn_numero_puntos(m.representante_dni),
    'mutual_banco', coalesce(m.banco, ''), 'mutual_cuenta', coalesce(m.cuenta_corriente, ''), 'mutual_cbu', coalesce(m.cbu, ''),
    'mutual_sitio_web', coalesce(m.sitio_web, ''));
end $$;

create or replace function rpc_generar_documentos(p_operacion uuid) returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
declare
  op operaciones; v_vars jsonb; cod text; pl plantillas; v_txt text; k text; v text;
  v_generados text[] := '{}'; v_faltantes text[] := '{}';
begin
  perform fn_exigir_usuario();
  if not fn_tiene_capacidad('documentos.generar') then raise exception 'MUTUAL_SIN_PERMISO'; end if;
  select * into op from operaciones where id = p_operacion;
  if op.id is null then raise exception 'MUTUAL_OPERACION_INEXISTENTE'; end if;
  if op.tipo = 'cuota_social' or op.origen = 'migracion' then raise exception 'MUTUAL_NO_APLICA'; end if;
  if op.estado not in ('aprobada','autorizada','entregada','pagada') then raise exception 'MUTUAL_ESTADO_INVALIDO'; end if;
  v_vars := fn_variables_documento(p_operacion);
  foreach cod in array array['autorizacion_compra','mutuo_asociado','debito_empresa'] loop
    select * into pl from plantillas
     where tipo = 'autorizacion_descuento' and codigo = cod and estado = 'aprobado'
       and vigente_desde <= now() and (vigente_hasta is null or vigente_hasta > now())
     order by vigente_desde desc limit 1;
    if pl.id is null then v_faltantes := v_faltantes || cod; continue; end if;
    if exists (select 1 from operacion_documentos d where d.operacion_id = op.id and d.codigo = cod
                  and d.estado = 'generado' and d.plantilla_id = pl.id) then
      v_generados := v_generados || cod; continue;
    end if;
    v_txt := pl.cuerpo;
    for k, v in select key, value from jsonb_each_text(v_vars) loop
      v_txt := regexp_replace(v_txt, '\{\{\s*' || k || '\s*\}\}', replace(coalesce(v, ''), '\', '\\'), 'g');
    end loop;
    update operacion_documentos set estado = 'anulado' where operacion_id = op.id and codigo = cod and estado = 'generado';
    insert into operacion_documentos (operacion_id, codigo, plantilla_id, plantilla_hash, contenido, created_by)
    values (op.id, cod, pl.id, pl.hash, v_txt, auth.uid());
    v_generados := v_generados || cod;
  end loop;
  return jsonb_build_object('operacion_id', op.id, 'generados', to_jsonb(v_generados), 'faltantes', to_jsonb(v_faltantes));
end $$;

-- ---------------------------------------------------------------------
-- 7. Facturación por comercio y período (control de las facturas individuales)
-- ---------------------------------------------------------------------
create or replace function rpc_facturacion_comercios(p_desde date, p_hasta date) returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
begin
  perform fn_exigir_usuario();
  if not fn_tiene_capacidad('facturacion.ver') then raise exception 'MUTUAL_SIN_PERMISO'; end if;
  return coalesce((
    select jsonb_agg(x order by x.comercio) from (
      select com.id as comercio_id, com.nombre_fantasia as comercio,
             count(*) as operaciones_entregadas,
             sum(cn.monto_financiado_centavos) as financiado_centavos,
             count(f.id) as facturas,
             coalesce(sum(f.importe_centavos), 0) as facturado_centavos,
             count(*) filter (where f.id is null) as sin_factura,
             count(*) filter (where f.estado = 'conforme') as conformes,
             count(*) filter (where f.id is not null and f.estado <> 'conforme') as con_diferencia,
             coalesce(sum(f.diferencia_centavos), 0) as diferencia_centavos
        from operaciones o
        join comercios com on com.id = o.comercio_id
        join operacion_condiciones cn on cn.id = o.condicion_vigente_id
        left join facturas_comercio f on f.operacion_id = o.id
       where o.entregada_en is not null and o.tipo <> 'cuota_social' and o.origen <> 'migracion'
         and o.estado not in ('anulada')
         and (o.entregada_en at time zone 'America/Argentina/Buenos_Aires')::date between p_desde and p_hasta
       group by com.id, com.nombre_fantasia) x), '[]'::jsonb);
end $$;

create or replace function rpc_facturacion_detalle(p_comercio uuid, p_desde date, p_hasta date) returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
begin
  perform fn_exigir_usuario();
  if not fn_tiene_capacidad('facturacion.ver') then raise exception 'MUTUAL_SIN_PERMISO'; end if;
  return coalesce((
    select jsonb_agg(jsonb_build_object(
             'operacion_numero', o.numero, 'entregada_en', o.entregada_en,
             'sucursal', s.nombre, 'direccion', s.direccion,
             'afiliado', a.apellido || ', ' || a.nombre,
             'financiado_centavos', cn.monto_financiado_centavos,
             'factura_numero', f.numero, 'factura_fecha', f.fecha, 'factura_importe_centavos', f.importe_centavos,
             'factura_estado', f.estado, 'diferencia_centavos', coalesce(f.diferencia_centavos, 0),
             'sin_factura', f.id is null) order by o.entregada_en)
      from operaciones o
      join sucursales s on s.id = o.sucursal_id
      join afiliados a on a.id = o.afiliado_id
      join operacion_condiciones cn on cn.id = o.condicion_vigente_id
      left join facturas_comercio f on f.operacion_id = o.id
     where o.comercio_id = p_comercio and o.entregada_en is not null
       and o.tipo <> 'cuota_social' and o.origen <> 'migracion' and o.estado not in ('anulada')
       and (o.entregada_en at time zone 'America/Argentina/Buenos_Aires')::date between p_desde and p_hasta), '[]'::jsonb);
end $$;

-- ---------------------------------------------------------------------
-- Funciones existentes con un cambio (se reemplazan completas)
-- ---------------------------------------------------------------------
create or replace function fn_compromiso_mes(p_afiliado uuid, p_mes date, p_excluir uuid default null)
returns bigint
language sql stable security definer set search_path = public, pg_temp as $$
  select coalesce(sum(c.monto_centavos), 0)::bigint
  from cuotas c
  join operaciones o on o.id = c.operacion_id
  where c.afiliado_id = p_afiliado and c.mes_liquidacion = p_mes and c.estado <> 'anulada'
    and (p_excluir is null or c.operacion_id <> p_excluir)
    -- la cuota social solo cuenta para el tope del 20% si la mutual lo define así
    and (o.tipo <> 'cuota_social' or fn_param_bool('afectacion.incluye_cuota_social'));
$$;

-- Verifica mes por mes: compromiso previo + cuota nueva <= capacidad
create or replace function fn_evaluar_capacidad(
  p_afiliado uuid, p_mes_inicial date, p_cuotas bigint[], p_excluir uuid default null)
returns jsonb
language plpgsql stable as $$
declare v_cap bigint; v_ok boolean := true; v_meses jsonb := '[]'::jsonb;
        v_i int; v_mes date; v_comp bigint; v_tot bigint; v_falla date;
begin
  v_cap := fn_capacidad_centavos(p_afiliado);
  if v_cap is null then
    return jsonb_build_object('ok', false, 'motivo', 'SIN_RECIBO_VIGENTE', 'capacidad', null, 'meses', '[]'::jsonb);
  end if;
  for v_i in 1..array_length(p_cuotas, 1) loop
    v_mes  := (p_mes_inicial + make_interval(months => v_i - 1))::date;
    v_comp := fn_compromiso_mes(p_afiliado, v_mes, p_excluir);
    v_tot  := v_comp + p_cuotas[v_i];
    v_meses := v_meses || jsonb_build_object('mes', v_mes, 'compromiso', v_comp,
                 'cuota', p_cuotas[v_i], 'total', v_tot, 'ok', v_tot <= v_cap);
    if v_tot > v_cap then
      v_ok := false;
      if v_falla is null then v_falla := v_mes; end if;
    end if;
  end loop;
  return jsonb_build_object('ok', v_ok, 'capacidad', v_cap, 'primer_mes_falla', v_falla, 'meses', v_meses);
end $$;

create or replace function rpc_generar_liquidacion(p_empresa uuid, p_mes date) returns uuid
language plpgsql security definer set search_path = public, pg_temp as $$
declare l liquidaciones; v_mes date := date_trunc('month', p_mes)::date;
begin
  perform fn_exigir_usuario();
  if not fn_tiene_capacidad('liquidaciones.generar') then raise exception 'MUTUAL_SIN_PERMISO'; end if;
  select * into l from liquidaciones where empresa_id = p_empresa and mes = v_mes;
  if l.id is null then
    insert into liquidaciones (empresa_id, mes, creada_por) values (p_empresa, v_mes, auth.uid()) returning * into l;
  elsif l.estado <> 'borrador' then
    raise exception 'MUTUAL_LIQUIDACION_YA_ENVIADA';
  end if;
  perform fn_generar_cuotas_sociales(p_empresa, v_mes);   -- Etapa 3: la cuota social entra en la planilla
  perform fn_armar_liquidacion(l.id);
  return l.id;
end $$;

set app.seed = 'off';

-- ---------------------------------------------------------------------
-- 8. Permisos de ejecución: nada público por defecto (igual que en los módulos 07 y 10)
-- ---------------------------------------------------------------------
do $$
declare f record;
begin
  for f in
    select p.oid::regprocedure as firma, p.proname
    from pg_proc p
    where p.pronamespace = 'public'::regnamespace
      and not exists (select 1 from pg_depend d where d.objid = p.oid and d.deptype = 'e')
  loop
    if f.proname like 'rpc\_%' then
      execute format('revoke execute on function %s from public, anon', f.firma);
      execute format('grant execute on function %s to authenticated', f.firma);
    elsif f.proname not in ('fn_tiene_capacidad', 'fn_afiliado_actual', 'fn_comercios_del_usuario',
                            'fn_sucursales_del_usuario', 'fn_es_afiliado_de', 'fn_es_vendedor_de',
                            'fn_puede_ver_operacion') then
      execute format('revoke execute on function %s from public, anon, authenticated', f.firma);
    end if;
  end loop;
end $$;
grant execute on function fn_whatsapp_pendientes(int), fn_whatsapp_marcar(uuid, boolean, text) to service_role;
grant execute on function fn_vincular_usuario_empresa(uuid, uuid, text, text, text) to service_role;
```
