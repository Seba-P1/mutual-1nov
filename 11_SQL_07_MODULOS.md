# SQL 07 · Interruptores de módulo, contado, uso de credencial, presupuesto por la secretaría, perfil público y solicitudes (v1.2)

Agrega los interruptores de módulo (globales y por comercio) con una función para que la interfaz sepa qué está activo; el registro de uso de la credencial con el descuento de contado; las compras de contado; la carga de presupuestos por la secretaría; los avisos al personal; el cierre de operaciones sin pagos a comercios; el perfil público ampliado de los comercios para migrar el sitio anterior (redes, imágenes, condiciones); y el registro con aprobación (solicitudes de afiliación y de adhesión de comercios). Es de producción.

- Orden de ejecución: SQL 01 a 07 son de producción y se ejecutan en orden. SQL 08 (demo) y SQL 09 (pruebas) son solo para proyectos de prueba o demostración.
- Cómo correrlo: Supabase → SQL Editor → pegar el bloque completo → Run. Si el editor corta por tamaño, ejecutarlo por secciones (cada sección está separada por una línea de guiones).
- Estado: probado en PostgreSQL 16 con simulación de `auth` y `storage` (ver `15_AUDITORIA_CRUZADA.md`). Tamaño: 932 líneas.

```sql
-- =====================================================================
-- MÓDULO 07 · INTERRUPTORES DE MÓDULO, CONTADO, USO DE CREDENCIAL,
--             PRESUPUESTO POR LA SECRETARÍA, PERFIL PÚBLICO AMPLIADO Y
--             SOLICITUDES DE AFILIACIÓN Y ADHESIÓN  (v1.2)
-- Agrega, sin romper lo anterior:
--   1. Interruptores de módulo (globales y por comercio) aplicados en la base.
--   2. Registro de uso de la credencial (cada escaneo) y descuento de contado por comercio.
--   3. Registro de compras de contado con monto y ticket.
--   4. Entrada alternativa: la secretaría carga el presupuesto en papel del comercio.
--   5. Avisos al personal de la mutual y lista de retiros pendientes del comercio.
--   6. Cierre de operaciones sin pasar por pagos cuando ese módulo está apagado.
--   7. Perfil público ampliado de los comercios (redes, imágenes, condiciones) para migrar el sitio anterior.
--   8. Registro con aprobación: solicitudes de afiliación y de adhesión de comercios.
-- Requiere módulos 01 a 06.
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. Capacidades nuevas y parámetros de módulo
-- ---------------------------------------------------------------------
insert into capacidades (codigo, descripcion) values
  ('actividad.ver',                  'Ver la actividad de credenciales (escaneos)'),
  ('operaciones.crear',              'Cargar presupuestos y solicitudes en la oficina'),
  ('solicitudes.afiliacion.gestionar','Revisar y resolver solicitudes de afiliación'),
  ('solicitudes.comercio.gestionar', 'Revisar y resolver solicitudes de adhesión de comercios');

insert into rol_capacidad (rol, capacidad)
select 'super_admin', codigo from capacidades
 where codigo in ('actividad.ver', 'operaciones.crear', 'solicitudes.afiliacion.gestionar', 'solicitudes.comercio.gestionar');
insert into rol_capacidad (rol, capacidad) values
  ('secretaria', 'actividad.ver'), ('secretaria', 'operaciones.crear'),
  ('secretaria', 'solicitudes.afiliacion.gestionar'), ('secretaria', 'solicitudes.comercio.gestionar'),
  ('tesoreria', 'actividad.ver'),
  ('admin_plataforma', 'actividad.ver'), ('admin_plataforma', 'solicitudes.comercio.gestionar');

insert into parametros_def (clave, grupo, descripcion, tipo, valor_defecto, critico) values
  ('modulo.credencial_qr',            'modulos', 'Credencial digital con QR y escaneo en los comercios', 'booleano', 'true',  true),
  ('modulo.registro_uso_credencial',  'modulos', 'Registrar cada escaneo de credencial', 'booleano', 'true',  true),
  ('modulo.compras_contado',          'modulos', 'Registro de compras de contado con credencial', 'booleano', 'false', true),
  ('modulo.financiacion',             'modulos', 'Operaciones financiadas con orden de compra', 'booleano', 'false', true),
  ('modulo.ordenes_consumo',          'modulos', 'Órdenes de compra por monto (reservado: sin lógica en esta versión)', 'booleano', 'false', true),
  ('modulo.liquidaciones',            'modulos', 'Liquidaciones mensuales por empresa', 'booleano', 'false', true),
  ('modulo.pagos_comercio',           'modulos', 'Facturas, pagos a comercios y convenios de pago', 'booleano', 'false', true),
  ('modulo.promociones',              'modulos', 'Promociones (la mutual no puede publicitar cuotas sin interés)', 'booleano', 'false', true),
  ('contado.ticket_obligatorio',      'contado', 'Exigir la foto del ticket en las compras de contado', 'booleano', 'false', false);

-- Activación por comercio (piloto): si hay una fila, manda sobre el valor global
create table comercio_modulos (
  comercio_id    uuid not null references comercios (id) on delete cascade,
  modulo         text not null check (modulo in ('compras_contado','financiacion','pagos_comercio')),
  habilitado     boolean not null,
  motivo         text,
  actualizado_por uuid references perfiles (id),
  actualizado_en timestamptz not null default now(),
  primary key (comercio_id, modulo)
);

create or replace function fn_modulo_activo(p_modulo text, p_comercio uuid default null) returns boolean
language plpgsql stable as $$
declare v boolean;
begin
  if p_comercio is not null then
    select habilitado into v from comercio_modulos where comercio_id = p_comercio and modulo = p_modulo;
    if found then return v; end if;
  end if;
  return fn_param_bool('modulo.' || p_modulo);
end $$;

create or replace function fn_exigir_modulo(p_modulo text, p_comercio uuid default null) returns void
language plpgsql stable as $$
begin
  if not fn_modulo_activo(p_modulo, p_comercio) then
    raise exception 'MUTUAL_MODULO_DESACTIVADO: el módulo % todavía no está habilitado', p_modulo;
  end if;
end $$;

-- p_habilitado = null elimina la excepción y el comercio vuelve al valor global
create or replace function rpc_set_modulo_comercio(
  p_comercio uuid, p_modulo text, p_habilitado boolean, p_motivo text default null) returns void
language plpgsql security definer set search_path = public, pg_temp as $$
begin
  perform fn_exigir_usuario();
  if not fn_tiene_capacidad('config.cambios.aprobar') then raise exception 'MUTUAL_SIN_PERMISO'; end if;
  if p_modulo not in ('compras_contado','financiacion','pagos_comercio') then
    raise exception 'MUTUAL_VALOR_INVALIDO: módulo no activable por comercio';
  end if;
  if p_habilitado is null then
    delete from comercio_modulos where comercio_id = p_comercio and modulo = p_modulo;
  else
    insert into comercio_modulos (comercio_id, modulo, habilitado, motivo, actualizado_por)
    values (p_comercio, p_modulo, p_habilitado, p_motivo, auth.uid())
    on conflict (comercio_id, modulo) do update
      set habilitado = excluded.habilitado, motivo = excluded.motivo,
          actualizado_por = excluded.actualizado_por, actualizado_en = now();
  end if;
  insert into auditoria (actor_id, accion, entidad, entidad_id, despues, origen)
  values (auth.uid(), 'MODULO_POR_COMERCIO', 'comercio_modulos', p_comercio::text || ':' || p_modulo,
          jsonb_build_object('habilitado', p_habilitado, 'motivo', p_motivo), 'rpc');
end $$;

-- ---------------------------------------------------------------------
-- 2. Columnas nuevas: descuento de contado por comercio, origen del presupuesto
-- ---------------------------------------------------------------------
alter table comercios
  add column descuento_credencial_bps int check (descuento_credencial_bps is null or descuento_credencial_bps between 0 and 10000),
  add column descuento_credencial_detalle text;

alter table operaciones
  add column origen text not null default 'comercio' check (origen in ('comercio','mutual')),
  add column presupuesto_path text;

-- Cuando los pagos a comercios están apagados, una operación entregada se cierra al cobrar las cuotas
insert into operacion_transiciones (desde, hacia) values ('entregada', 'cerrada');

-- ---------------------------------------------------------------------
-- 3. Uso de credencial y compras de contado
-- ---------------------------------------------------------------------
create table uso_credencial (
  id          bigint generated always as identity primary key,
  ts          timestamptz not null default now(),
  comercio_id uuid not null references comercios (id),
  sucursal_id uuid references sucursales (id),
  vendedor_id uuid not null references perfiles (id),
  afiliado_id uuid references afiliados (id),
  via         text not null check (via in ('qr','dni')),
  resultado   text not null check (resultado in ('valida','inactiva','vencida','no_encontrada'))
);
create index uso_credencial_ts_idx       on uso_credencial (ts desc);
create index uso_credencial_comercio_idx on uso_credencial (comercio_id, ts desc);
create index uso_credencial_afiliado_idx on uso_credencial (afiliado_id, ts desc);
create trigger uso_credencial_inmutable before update or delete on uso_credencial
  for each row execute function fn_bloquear_modificacion();

create table compras_contado (
  id                    uuid primary key default gen_random_uuid(),
  numero                bigint generated always as identity unique,
  afiliado_id           uuid not null references afiliados (id),
  comercio_id           uuid not null references comercios (id),
  sucursal_id           uuid not null references sucursales (id),
  vendedor_id           uuid not null references perfiles (id),
  monto_pagado_centavos bigint not null check (monto_pagado_centavos > 0),
  descuento_bps         int not null default 0 check (descuento_bps between 0 and 10000),
  ticket_numero         text,
  ticket_path           text,
  anulada               boolean not null default false,
  motivo_anulacion      text,
  anulada_en            timestamptz,
  created_at            timestamptz not null default now()
);
create index compras_contado_fecha_idx    on compras_contado (created_at desc);
create index compras_contado_afiliado_idx on compras_contado (afiliado_id, created_at desc);
create index compras_contado_comercio_idx on compras_contado (comercio_id, created_at desc);

-- ---------------------------------------------------------------------
-- 4. Avisos al personal y cierre de operaciones sin pagos
-- ---------------------------------------------------------------------
create or replace function fn_notificar_personal(
  p_capacidad text, p_tipo text, p_titulo text, p_cuerpo text default null, p_operacion uuid default null)
returns void
language plpgsql security definer set search_path = public, pg_temp as $$
begin
  insert into notificaciones (destinatario_id, tipo, titulo, cuerpo, operacion_id)
  select distinct ur.usuario_id, p_tipo, p_titulo, p_cuerpo, p_operacion
  from usuario_rol ur
  join rol_capacidad rc on rc.rol = ur.rol
  join perfiles p on p.id = ur.usuario_id
  where ur.activo and p.activo and rc.capacidad = p_capacidad;
end $$;

create or replace function fn_trg_historial_avisos() returns trigger
language plpgsql security definer set search_path = public, pg_temp as $$
declare v_numero bigint;
begin
  select numero into v_numero from operaciones where id = new.operacion_id;
  if new.hacia = 'solicitada' then
    perform fn_notificar_personal('operaciones.aprobar', 'solicitud_nueva', 'Nueva solicitud para aprobar',
                                  'Operación Nº ' || v_numero, new.operacion_id);
  elsif new.hacia = 'entregada' then
    perform fn_notificar_personal('operaciones.aprobar', 'retiro_confirmado', 'El comercio confirmó el retiro',
                                  'Operación Nº ' || v_numero, new.operacion_id);
  end if;
  return null;
end $$;
create trigger operacion_historial_avisos after insert on operacion_historial
  for each row execute function fn_trg_historial_avisos();

create or replace function fn_trg_modulo_liquidaciones() returns trigger
language plpgsql security definer set search_path = public, pg_temp as $$
begin
  perform fn_exigir_modulo('liquidaciones');
  return new;
end $$;
create trigger liquidaciones_modulo before insert or update on liquidaciones
  for each row execute function fn_trg_modulo_liquidaciones();

create or replace function fn_trg_modulo_pagos() returns trigger
language plpgsql security definer set search_path = public, pg_temp as $$
declare v_com uuid;
begin
  if tg_op = 'INSERT' or (new.estado = 'pagado' and old.estado is distinct from 'pagado') then
    select comercio_id into v_com from operaciones where id = new.operacion_id;
    perform fn_exigir_modulo('pagos_comercio', v_com);
  end if;
  return new;
end $$;
create trigger pagos_modulo before insert or update on pagos_comercio
  for each row execute function fn_trg_modulo_pagos();

create or replace function fn_trg_cerrar_entregadas() returns trigger
language plpgsql security definer set search_path = public, pg_temp as $$
declare r record;
begin
  if new.estado in ('conciliada','con_diferencias') and old.estado is distinct from new.estado then
    for r in
      select distinct o.id from cuotas q join operaciones o on o.id = q.operacion_id
      where q.liquidacion_id = new.id and o.estado = 'entregada'
        and not fn_modulo_activo('pagos_comercio', o.comercio_id)
        and not exists (select 1 from cuotas z where z.operacion_id = o.id and z.estado in ('programada','liquidada','diferencia'))
    loop
      perform fn_cambiar_estado(r.id, 'cerrada', 'Todas las cuotas fueron cobradas');
    end loop;
  end if;
  return null;
end $$;
create trigger liquidaciones_cierre after update on liquidaciones
  for each row execute function fn_trg_cerrar_entregadas();

-- ---------------------------------------------------------------------
-- 5. Funciones existentes que ahora respetan los interruptores
-- ---------------------------------------------------------------------
create or replace function fn_validar_opcion(p_operacion uuid, p_plan uuid, p_cuotas int, p_promo uuid)
returns void
language plpgsql stable as $$
declare v_elem jsonb; v_pr jsonb;
begin
  if p_promo is not null then perform fn_exigir_modulo('promociones'); end if;
  select e into v_elem from jsonb_array_elements(fn_planes_disponibles(p_operacion)) e
   where e ->> 'plan_id' = p_plan::text;
  if v_elem is null then raise exception 'MUTUAL_PLAN_NO_DISPONIBLE'; end if;
  if p_cuotas > (v_elem ->> 'cuotas_max')::int then raise exception 'MUTUAL_CUOTAS_FUERA_DE_RANGO'; end if;
  if p_promo is not null then
    select pr into v_pr from jsonb_array_elements(v_elem -> 'promociones') pr where pr ->> 'id' = p_promo::text;
    if v_pr is null then raise exception 'MUTUAL_PROMO_NO_DISPONIBLE'; end if;
    if p_cuotas > (v_pr ->> 'cuotas_max')::int then raise exception 'MUTUAL_CUOTAS_FUERA_DE_RANGO'; end if;
  end if;
end $$;

create or replace function fn_planes_disponibles(p_operacion uuid) returns jsonb
language plpgsql stable as $$
declare op operaciones; f record; v_plan planes; v_cfg comercio_planes; v_max int; v_res jsonb := '[]'::jsonb; v_promos jsonb;
begin
  select * into op from operaciones where id = p_operacion;
  for f in select * from plan_familias where activa order by codigo loop
    v_plan := null;
    select * into v_plan from planes where id = fn_plan_vigente(f.codigo);
    continue when v_plan.id is null;
    v_cfg := fn_comercio_plan_cfg(op.comercio_id, op.sucursal_id, f.codigo);
    continue when v_cfg.id is null or not v_cfg.habilitado;
    continue when not fn_plan_elegible(v_plan.id, op.afiliado_id, op.comercio_id);
    v_max := least(v_plan.cuotas_max, fn_param_int('cuotas.maximo_global'), coalesce(v_cfg.cuotas_max, v_plan.cuotas_max));
    select coalesce(jsonb_agg(jsonb_build_object('id', pr.id, 'nombre', pr.nombre,
                  'cuotas_max', least(v_max, coalesce(pr.cuotas_max, v_max)), 'financia', pr.financia)), '[]'::jsonb)
      into v_promos
    from promociones pr
    where fn_param_bool('modulo.promociones') and pr.estado = 'aprobado' and pr.vigente_desde <= now()
      and (pr.vigente_hasta is null or pr.vigente_hasta > now())
      and (pr.cupo_operaciones is null or pr.cupo_usado < pr.cupo_operaciones)
      and (pr.plan_codigo is null or pr.plan_codigo = f.codigo)
      and fn_promo_aplica(pr.id, op.comercio_id);
    v_res := v_res || jsonb_build_object('plan_id', v_plan.id, 'codigo', f.codigo, 'nombre', f.nombre,
               'cuotas_min', v_plan.cuotas_min, 'cuotas_max', v_max,
               'anticipo_permitido', v_plan.anticipo_permitido and fn_param_bool('anticipo.habilitado'),
               'promociones', v_promos);
  end loop;
  return v_res;
end $$;

create or replace function rpc_crear_operacion(p_afiliado uuid, p_sucursal uuid, p_items jsonb)
returns uuid
language plpgsql security definer set search_path = public, pg_temp as $$
declare a afiliados; s sucursales; c comercios; v_id uuid; v_n int;
begin
  perform fn_exigir_usuario();
  if not fn_tiene_capacidad('comercio.cotizar') then raise exception 'MUTUAL_SIN_PERMISO'; end if;
  if p_sucursal not in (select fn_sucursales_del_usuario()) then raise exception 'MUTUAL_SIN_PERMISO_SUCURSAL'; end if;
  select * into s from sucursales where id = p_sucursal;
  select * into c from comercios where id = s.comercio_id;
  if not s.activa or c.estado <> 'activo' then raise exception 'MUTUAL_COMERCIO_INACTIVO'; end if;
  perform fn_exigir_modulo('financiacion', c.id);
  select * into a from afiliados where id = p_afiliado;
  if a.id is null or a.estado <> 'activo' then raise exception 'MUTUAL_AFILIADO_INACTIVO'; end if;
  if a.empresa_id is null then raise exception 'MUTUAL_AFILIADO_SIN_EMPRESA'; end if;
  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'MUTUAL_SIN_ITEMS';
  end if;

  insert into operaciones (afiliado_id, comercio_id, sucursal_id, vendedor_id)
  values (a.id, c.id, s.id, auth.uid()) returning id into v_id;

  insert into operacion_items (operacion_id, descripcion, cantidad, precio_unitario_centavos)
  select v_id, x.descripcion, coalesce(x.cantidad, 1), x.precio_unitario_centavos
  from jsonb_to_recordset(p_items) as x(descripcion text, cantidad int, precio_unitario_centavos bigint);

  insert into operacion_historial (operacion_id, desde, hacia, actor_id) values (v_id, null, 'borrador', auth.uid());
  perform fn_notificar(a.perfil_id, 'cotizacion_nueva', 'Nueva cotización de ' || c.nombre_fantasia,
                       'Elegí cómo querés pagar', v_id);
  return v_id;
end $$;

create or replace function rpc_registrar_pago(p_operacion uuid, p_comprobante_path text default null) returns void
language plpgsql security definer set search_path = public, pg_temp as $$
begin
  perform fn_exigir_usuario();
  if not fn_tiene_capacidad('pagos.registrar') then raise exception 'MUTUAL_SIN_PERMISO'; end if;
  perform fn_exigir_modulo('pagos_comercio', (select comercio_id from operaciones where id = p_operacion));
  update pagos_comercio
     set estado = 'pagado', pagado_en = now(), pagado_por = auth.uid(), comprobante_path = p_comprobante_path
   where operacion_id = p_operacion and estado = 'pendiente';
  if not found then raise exception 'MUTUAL_PAGO_NO_PENDIENTE: puede estar retenido por diferencia en la factura'; end if;
  perform fn_cambiar_estado(p_operacion, 'pagada', 'Pago al comercio registrado');
end $$;

create or replace function rpc_resolver_factura(p_operacion uuid, p_motivo text) returns void
language plpgsql security definer set search_path = public, pg_temp as $$
declare op operaciones; cc comercio_condiciones; v_plazo int;
begin
  perform fn_exigir_usuario();
  if not fn_tiene_capacidad('pagos.registrar') then raise exception 'MUTUAL_SIN_PERMISO'; end if;
  if p_motivo is null or length(trim(p_motivo)) = 0 then raise exception 'MUTUAL_MOTIVO_OBLIGATORIO'; end if;
  select * into op from operaciones where id = p_operacion;
  perform fn_exigir_modulo('pagos_comercio', op.comercio_id);
  update facturas_comercio set estado = 'conforme' where operacion_id = p_operacion and estado = 'con_diferencia';
  if not found then raise exception 'MUTUAL_FACTURA_SIN_DIFERENCIA'; end if;
  cc := fn_condicion_comercial(op.comercio_id, op.sucursal_id);
  v_plazo := coalesce(cc.plazo_pago_horas_habiles, fn_param_int('pago_comercio.plazo_horas_habiles'));
  update pagos_comercio set estado = 'pendiente', vence_en = fn_sumar_horas_habiles(now(), v_plazo)
   where operacion_id = p_operacion and estado = 'retenido';
  insert into auditoria (actor_id, accion, entidad, entidad_id, despues, origen)
  values (auth.uid(), 'RESOLVER_FACTURA', 'facturas_comercio', p_operacion::text, jsonb_build_object('motivo', p_motivo), 'rpc');
end $$;

-- Entrega: con pagos activos exige la factura y crea el pago; con pagos apagados la factura es opcional
create or replace function rpc_confirmar_entrega(
  p_operacion uuid, p_factura_numero text default null, p_factura_fecha date default null,
  p_factura_importe bigint default null, p_archivo_path text default null)
returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
declare
  op operaciones; c operacion_condiciones; cc comercio_condiciones; pr promociones;
  v_pagos boolean; v_fac uuid; v_dif bigint := 0; v_bps int; v_bruto bigint; v_neto bigint; v_plazo int;
  v_estado_pago estado_pago; v_hay_factura boolean;
begin
  perform fn_exigir_usuario();
  if not fn_tiene_capacidad('comercio.retiro') or not fn_es_vendedor_de(p_operacion) then
    raise exception 'MUTUAL_SIN_PERMISO';
  end if;
  select * into op from operaciones where id = p_operacion for update;
  if op.estado <> 'autorizada' then raise exception 'MUTUAL_ESTADO_INVALIDO'; end if;
  if op.retiro_validado_en is null
     or op.retiro_validado_en < now() - make_interval(mins => fn_param_int('retiro.validez_minutos')) then
    raise exception 'MUTUAL_FALTA_VALIDAR_IDENTIDAD';
  end if;

  v_pagos := fn_modulo_activo('pagos_comercio', op.comercio_id);
  v_hay_factura := p_factura_importe is not null and p_factura_importe > 0
                   and coalesce(p_factura_numero, '') <> '' and p_archivo_path is not null;
  if v_pagos and not fn_tiene_capacidad('comercio.facturar') then raise exception 'MUTUAL_SIN_PERMISO'; end if;
  if v_pagos and not v_hay_factura then raise exception 'MUTUAL_FACTURA_INCOMPLETA'; end if;

  select * into c from operacion_condiciones where id = op.condicion_vigente_id;

  if v_hay_factura then
    v_dif := p_factura_importe - c.monto_financiado_centavos;
    insert into facturas_comercio (operacion_id, numero, fecha, importe_centavos, archivo_path, estado, diferencia_centavos, cargada_por)
    values (p_operacion, p_factura_numero, coalesce(p_factura_fecha, fn_hoy()), p_factura_importe, p_archivo_path,
            case when v_dif = 0 then 'conforme'::estado_factura else 'con_diferencia'::estado_factura end, v_dif, auth.uid())
    returning id into v_fac;
  end if;

  perform fn_cambiar_estado(p_operacion, 'entregada', 'Entrega confirmada por el comercio');

  if v_pagos then
    cc := fn_condicion_comercial(op.comercio_id, op.sucursal_id);
    v_bps := coalesce(cc.descuento_pronto_pago_bps, 0);
    if c.promocion_id is not null then
      select * into pr from promociones where id = c.promocion_id;
      if pr.financia = 'comercio' then v_bps := v_bps + pr.descuento_extra_pronto_pago_bps; end if;
    end if;
    v_bps := least(v_bps, 9999);
    v_bruto := least(p_factura_importe, c.monto_financiado_centavos);        -- nunca se paga más de lo financiado
    v_neto  := v_bruto - round(v_bruto::numeric * v_bps / 10000)::bigint;
    v_plazo := coalesce(cc.plazo_pago_horas_habiles, fn_param_int('pago_comercio.plazo_horas_habiles'));
    v_estado_pago := case when v_dif = 0 then 'pendiente'::estado_pago else 'retenido'::estado_pago end;
    insert into pagos_comercio (operacion_id, factura_id, importe_bruto_centavos, descuento_pronto_pago_bps,
                                importe_neto_centavos, vence_en, estado)
    values (p_operacion, v_fac, v_bruto, v_bps, v_neto, fn_sumar_horas_habiles(now(), v_plazo), v_estado_pago);
  end if;

  return jsonb_build_object('operacion_id', p_operacion, 'factura_id', v_fac,
                            'diferencia_centavos', v_dif, 'pago_estado', v_estado_pago);
end $$;

-- ---------------------------------------------------------------------
-- 6. Identificar afiliado: registra el uso de la credencial y muestra el descuento de contado
-- ---------------------------------------------------------------------
drop function if exists rpc_identificar_afiliado(text, uuid);

create or replace function rpc_identificar_afiliado(
  p_dni text default null, p_afiliado uuid default null, p_sucursal uuid default null)
returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
declare a afiliados; c comercios; v_suc uuid; v_arr uuid[]; v_resultado text; v_via text;
begin
  perform fn_exigir_usuario();
  if not fn_tiene_capacidad('comercio.cotizar') then raise exception 'MUTUAL_SIN_PERMISO'; end if;
  if p_dni is null and p_afiliado is null then raise exception 'MUTUAL_FALTAN_DATOS'; end if;

  if p_sucursal is not null then
    if p_sucursal not in (select fn_sucursales_del_usuario()) then raise exception 'MUTUAL_SIN_PERMISO_SUCURSAL'; end if;
    v_suc := p_sucursal;
  else
    select array_agg(x) into v_arr from fn_sucursales_del_usuario() x;
    if coalesce(array_length(v_arr, 1), 0) = 1 then v_suc := v_arr[1]; end if;
  end if;
  if v_suc is null then raise exception 'MUTUAL_FALTA_SUCURSAL'; end if;
  select * into c from comercios where id = (select comercio_id from sucursales where id = v_suc);
  perform fn_exigir_modulo('credencial_qr', c.id);

  if (select count(*) from auditoria where actor_id = auth.uid() and accion = 'CONSULTA_AFILIADO'
        and ts > now() - interval '1 hour') >= 60 then
    raise exception 'MUTUAL_DEMASIADAS_CONSULTAS: límite de 60 consultas por hora';
  end if;

  select * into a from afiliados
   where (p_afiliado is not null and id = p_afiliado) or (p_afiliado is null and dni = p_dni);
  v_via := case when p_afiliado is not null then 'qr' else 'dni' end;
  v_resultado := case when a.id is null then 'no_encontrada' when a.estado = 'activo' then 'valida' else 'inactiva' end;

  insert into auditoria (actor_id, accion, entidad, entidad_id, despues, origen)
  values (auth.uid(), 'CONSULTA_AFILIADO', 'afiliados', a.id::text,
          jsonb_build_object('encontrado', a.id is not null, 'resultado', v_resultado), 'rpc');
  if fn_modulo_activo('registro_uso_credencial', c.id) then
    insert into uso_credencial (comercio_id, sucursal_id, vendedor_id, afiliado_id, via, resultado)
    values (c.id, v_suc, auth.uid(), a.id, v_via, v_resultado);
  end if;

  if a.id is null then return jsonb_build_object('encontrado', false); end if;
  if a.estado <> 'activo' then return jsonb_build_object('encontrado', true, 'estado', a.estado); end if;   -- sin datos personales
  return jsonb_build_object('encontrado', true, 'afiliado_id', a.id, 'nombre', a.nombre, 'apellido', a.apellido,
                            'foto_path', a.foto_path, 'estado', a.estado,
                            'descuento_contado_bps', c.descuento_credencial_bps,
                            'descuento_contado_detalle', c.descuento_credencial_detalle);
end $$;

-- ---------------------------------------------------------------------
-- 7. Compras de contado
-- ---------------------------------------------------------------------
create or replace function rpc_registrar_compra_contado(
  p_afiliado uuid, p_sucursal uuid, p_monto_centavos bigint,
  p_ticket_numero text default null, p_ticket_path text default null) returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
declare a afiliados; s sucursales; c comercios; v_id uuid; v_num bigint;
begin
  perform fn_exigir_usuario();
  if not fn_tiene_capacidad('comercio.cotizar') then raise exception 'MUTUAL_SIN_PERMISO'; end if;
  if p_sucursal not in (select fn_sucursales_del_usuario()) then raise exception 'MUTUAL_SIN_PERMISO_SUCURSAL'; end if;
  select * into s from sucursales where id = p_sucursal;
  select * into c from comercios where id = s.comercio_id;
  perform fn_exigir_modulo('compras_contado', c.id);
  if not s.activa or c.estado <> 'activo' then raise exception 'MUTUAL_COMERCIO_INACTIVO'; end if;
  select * into a from afiliados where id = p_afiliado;
  if a.id is null or a.estado <> 'activo' then raise exception 'MUTUAL_AFILIADO_INACTIVO'; end if;
  if p_monto_centavos is null or p_monto_centavos <= 0 then raise exception 'MUTUAL_PRECIO_INVALIDO'; end if;
  if fn_param_bool('contado.ticket_obligatorio') and p_ticket_path is null then
    raise exception 'MUTUAL_TICKET_OBLIGATORIO';
  end if;
  insert into compras_contado (afiliado_id, comercio_id, sucursal_id, vendedor_id, monto_pagado_centavos,
                               descuento_bps, ticket_numero, ticket_path)
  values (a.id, c.id, s.id, auth.uid(), p_monto_centavos, coalesce(c.descuento_credencial_bps, 0),
          p_ticket_numero, p_ticket_path)
  returning id, numero into v_id, v_num;
  return jsonb_build_object('id', v_id, 'numero', v_num, 'descuento_bps', coalesce(c.descuento_credencial_bps, 0));
end $$;

-- Anula quien la registró (hasta 30 minutos después) o el personal con permiso
create or replace function rpc_anular_compra_contado(p_id uuid, p_motivo text) returns void
language plpgsql security definer set search_path = public, pg_temp as $$
declare x compras_contado;
begin
  perform fn_exigir_usuario();
  if p_motivo is null or length(trim(p_motivo)) = 0 then raise exception 'MUTUAL_MOTIVO_OBLIGATORIO'; end if;
  select * into x from compras_contado where id = p_id for update;
  if x.id is null then raise exception 'MUTUAL_NO_ENCONTRADO'; end if;
  if x.anulada then raise exception 'MUTUAL_ESTADO_INVALIDO: ya está anulada'; end if;
  if not ((x.vendedor_id = auth.uid() and x.created_at > now() - interval '30 minutes')
          or fn_tiene_capacidad('operaciones.anular')) then
    raise exception 'MUTUAL_SIN_PERMISO';
  end if;
  update compras_contado set anulada = true, motivo_anulacion = p_motivo, anulada_en = now() where id = p_id;
end $$;

-- ---------------------------------------------------------------------
-- 8. Presupuesto cargado por la secretaría (el comercio todavía no usa la app)
-- ---------------------------------------------------------------------
create or replace function rpc_crear_operacion_mutual(
  p_afiliado uuid, p_sucursal uuid, p_items jsonb, p_presupuesto_path text default null) returns uuid
language plpgsql security definer set search_path = public, pg_temp as $$
declare a afiliados; s sucursales; c comercios; v_id uuid;
begin
  perform fn_exigir_usuario();
  if not fn_tiene_capacidad('operaciones.crear') then raise exception 'MUTUAL_SIN_PERMISO'; end if;
  select * into s from sucursales where id = p_sucursal;
  select * into c from comercios where id = s.comercio_id;
  if s.id is null or not s.activa or c.estado <> 'activo' then raise exception 'MUTUAL_COMERCIO_INACTIVO'; end if;
  perform fn_exigir_modulo('financiacion', c.id);
  select * into a from afiliados where id = p_afiliado;
  if a.id is null or a.estado <> 'activo' then raise exception 'MUTUAL_AFILIADO_INACTIVO'; end if;
  if a.empresa_id is null then raise exception 'MUTUAL_AFILIADO_SIN_EMPRESA'; end if;
  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then raise exception 'MUTUAL_SIN_ITEMS'; end if;

  insert into operaciones (afiliado_id, comercio_id, sucursal_id, vendedor_id, origen, presupuesto_path)
  values (a.id, c.id, s.id, auth.uid(), 'mutual', p_presupuesto_path) returning id into v_id;
  insert into operacion_items (operacion_id, descripcion, cantidad, precio_unitario_centavos)
  select v_id, x.descripcion, coalesce(x.cantidad, 1), x.precio_unitario_centavos
  from jsonb_to_recordset(p_items) as x(descripcion text, cantidad int, precio_unitario_centavos bigint);
  insert into operacion_historial (operacion_id, desde, hacia, actor_id) values (v_id, null, 'borrador', auth.uid());
  return v_id;
end $$;

-- La secretaría elige el plan en nombre del afiliado presente en la oficina
create or replace function rpc_solicitar_en_oficina(
  p_operacion uuid, p_plan uuid, p_cuotas int, p_anticipo bigint default 0, p_promo uuid default null)
returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
declare op operaciones; a afiliados; v_cond uuid;
begin
  perform fn_exigir_usuario();
  if not fn_tiene_capacidad('operaciones.crear') then raise exception 'MUTUAL_SIN_PERMISO'; end if;
  select * into op from operaciones where id = p_operacion for update;
  if op.id is null then raise exception 'MUTUAL_OPERACION_INEXISTENTE'; end if;
  if op.origen <> 'mutual' or op.estado <> 'borrador' then raise exception 'MUTUAL_ESTADO_INVALIDO'; end if;
  if op.precio_lista_centavos <= 0 then raise exception 'MUTUAL_PRECIO_INVALIDO'; end if;
  select * into a from afiliados where id = op.afiliado_id;
  perform fn_validar_opcion(p_operacion, p_plan, p_cuotas, p_promo);
  update operaciones set mes_liquidacion_inicial = fn_mes_liquidacion_inicial(a.empresa_id, fn_hoy()) where id = op.id;
  v_cond := fn_insertar_condiciones(p_operacion, p_plan, p_cuotas, p_anticipo, p_promo, 'secretaria');
  perform fn_cambiar_estado(p_operacion, 'solicitada');
  return jsonb_build_object('operacion_id', p_operacion, 'condicion_id', v_cond, 'estado', 'solicitada');
end $$;

-- ---------------------------------------------------------------------
-- 9. Retiros pendientes del comercio (lista "para retirar hoy" y tras escanear una credencial)
-- ---------------------------------------------------------------------
create or replace function rpc_pendientes_retiro(p_afiliado uuid default null) returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
begin
  perform fn_exigir_usuario();
  if not fn_tiene_capacidad('comercio.retiro') then raise exception 'MUTUAL_SIN_PERMISO'; end if;
  return coalesce((
    select jsonb_agg(jsonb_build_object(
             'operacion_id', o.id, 'numero', o.numero, 'sucursal_id', o.sucursal_id,
             'afiliado_nombre', a.nombre, 'afiliado_apellido', a.apellido,
             'descripcion', (select string_agg(i.cantidad || ' x ' || i.descripcion, '; ')
                             from operacion_items i where i.operacion_id = o.id),
             'vence_en', o.vence_en) order by o.vence_en)
    from operaciones o join afiliados a on a.id = o.afiliado_id
    where o.estado = 'autorizada' and o.vence_en > now()
      and o.sucursal_id in (select fn_sucursales_del_usuario())
      and (p_afiliado is null or o.afiliado_id = p_afiliado)
  ), '[]'::jsonb);
end $$;

-- ---------------------------------------------------------------------
-- 9a. Perfil público ampliado de los comercios (datos del sitio anterior)
-- ---------------------------------------------------------------------
alter table comercios
  add column slug                  text unique,
  add column subtitulo             text,
  add column whatsapp              text,
  add column facebook              text,
  add column instagram             text,
  add column es_online             boolean not null default false,
  add column condiciones           text[] not null default '{}',
  add column financiacion_texto    text,
  add column mostrar_financiacion  boolean not null default false,   -- etapa 1: la financiación no se publica
  add column imagen_principal_path text,
  add column origen_datos          text not null default 'manual' check (origen_datos in ('manual','sitio_anterior','solicitud')),
  add column url_origen            text;
alter table sucursales add column whatsapp text;

create table comercio_imagenes (
  id          uuid primary key default gen_random_uuid(),
  comercio_id uuid not null references comercios (id) on delete cascade,
  path        text not null,
  descripcion text,
  orden       int not null default 0,
  created_at  timestamptz not null default now()
);
create index comercio_imagenes_idx on comercio_imagenes (comercio_id, orden);
alter table comercio_imagenes enable row level security;
grant select on comercio_imagenes to authenticated;
grant insert, update, delete on comercio_imagenes to authenticated;
create policy comercio_imagenes_sel on comercio_imagenes for select to authenticated using (true);
create policy comercio_imagenes_ins on comercio_imagenes for insert to authenticated with check (fn_tiene_capacidad('comercios.editar'));
create policy comercio_imagenes_upd on comercio_imagenes for update to authenticated
  using (fn_tiene_capacidad('comercios.editar')) with check (fn_tiene_capacidad('comercios.editar'));
create policy comercio_imagenes_del on comercio_imagenes for delete to authenticated using (fn_tiene_capacidad('comercios.editar'));
create trigger aud_comercio_imagenes after insert or update or delete on comercio_imagenes
  for each row execute function fn_auditar();

create or replace function fn_slug(p_texto text) returns text
language sql immutable as $$
  select trim(both '-' from regexp_replace(
           lower(translate(p_texto, 'áéíóúüñÁÉÍÓÚÜÑ', 'aeiouunaeiouun')), '[^a-z0-9]+', '-', 'g'));
$$;

-- ---------------------------------------------------------------------
-- 9c. Solicitudes de afiliación y de adhesión de comercios (registro con aprobación)
-- Nadie se activa solo: la mutual verifica antes de emitir la credencial o publicar un comercio.
-- Las solicitudes entran por una función de borde (con captcha) que usa service_role.
-- ---------------------------------------------------------------------
create type estado_solicitud as enum ('pendiente','aprobada','rechazada');

create table solicitudes_afiliacion (
  id                uuid primary key default gen_random_uuid(),
  numero            bigint generated always as identity unique,
  estado            estado_solicitud not null default 'pendiente',
  nombre            text not null check (length(trim(nombre)) > 0),
  apellido          text not null check (length(trim(apellido)) > 0),
  dni               text not null check (dni ~ '^[0-9]{6,9}$'),
  telefono_whatsapp text not null check (telefono_whatsapp ~ '^[0-9+ ()-]{8,20}$'),
  email             text check (email is null or email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  empresa_texto     text,
  consentimiento_en timestamptz not null,
  politica_version  text not null,
  empresa_id        uuid references empresas (id),
  afiliado_id       uuid references afiliados (id),
  resuelta_por      uuid references perfiles (id),
  resuelta_en       timestamptz,
  motivo            text,
  created_at        timestamptz not null default now()
);
create unique index solicitudes_afiliacion_pendiente_uk on solicitudes_afiliacion (dni) where estado = 'pendiente';
create index solicitudes_afiliacion_estado_idx on solicitudes_afiliacion (estado, created_at desc);

create table solicitudes_comercio (
  id                uuid primary key default gen_random_uuid(),
  numero            bigint generated always as identity unique,
  estado            estado_solicitud not null default 'pendiente',
  razon_social      text not null check (length(trim(razon_social)) > 0),
  nombre_fantasia   text not null check (length(trim(nombre_fantasia)) > 0),
  cuit              text,
  rubro_id          uuid references rubros (id),
  rubro_texto       text,
  direccion         text,
  localidad         text not null default 'Bahía Blanca',
  telefono          text,
  whatsapp          text,
  email             text check (email is null or email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  web               text,
  instagram         text,
  facebook          text,
  contacto_nombre   text not null,
  contacto_apellido text not null,
  contacto_dni      text not null check (contacto_dni ~ '^[0-9]{6,9}$'),
  contacto_telefono text not null check (contacto_telefono ~ '^[0-9+ ()-]{8,20}$'),
  consentimiento_en timestamptz not null,
  politica_version  text not null,
  comercio_id       uuid references comercios (id),
  resuelta_por      uuid references perfiles (id),
  resuelta_en       timestamptz,
  motivo            text,
  created_at        timestamptz not null default now()
);
create unique index solicitudes_comercio_pendiente_uk on solicitudes_comercio (contacto_dni) where estado = 'pendiente';
create index solicitudes_comercio_estado_idx on solicitudes_comercio (estado, created_at desc);

alter table solicitudes_afiliacion enable row level security;
alter table solicitudes_comercio   enable row level security;
grant select on solicitudes_afiliacion, solicitudes_comercio to authenticated;
create policy solicitudes_afiliacion_sel on solicitudes_afiliacion for select to authenticated
  using (fn_tiene_capacidad('solicitudes.afiliacion.gestionar'));
create policy solicitudes_comercio_sel on solicitudes_comercio for select to authenticated
  using (fn_tiene_capacidad('solicitudes.comercio.gestionar'));
create trigger aud_solicitudes_afiliacion after insert or update or delete on solicitudes_afiliacion
  for each row execute function fn_auditar();
create trigger aud_solicitudes_comercio after insert or update or delete on solicitudes_comercio
  for each row execute function fn_auditar();

-- Solo service_role (función de borde con captcha). Si ya hay una pendiente con ese DNI, devuelve la misma:
-- nunca se revela si una persona ya es afiliada.
create or replace function fn_crear_solicitud_afiliacion(
  p_nombre text, p_apellido text, p_dni text, p_telefono text, p_email text default null,
  p_empresa_texto text default null, p_politica_version text default 'v1') returns uuid
language plpgsql security definer set search_path = public, pg_temp as $$
declare v_id uuid;
begin
  select id into v_id from solicitudes_afiliacion where dni = p_dni and estado = 'pendiente';
  if v_id is not null then return v_id; end if;
  insert into solicitudes_afiliacion (nombre, apellido, dni, telefono_whatsapp, email, empresa_texto,
                                      consentimiento_en, politica_version)
  values (trim(p_nombre), trim(p_apellido), p_dni, p_telefono, nullif(trim(p_email), ''),
          nullif(trim(p_empresa_texto), ''), now(), p_politica_version)
  returning id into v_id;
  perform fn_notificar_personal('solicitudes.afiliacion.gestionar', 'solicitud_afiliacion',
                                'Nueva solicitud de afiliación', trim(p_apellido) || ', ' || trim(p_nombre), null);
  return v_id;
end $$;

create or replace function fn_crear_solicitud_comercio(
  p_razon_social text, p_nombre_fantasia text, p_cuit text, p_rubro_id uuid, p_rubro_texto text,
  p_direccion text, p_localidad text, p_telefono text, p_whatsapp text, p_email text, p_web text,
  p_instagram text, p_facebook text, p_contacto_nombre text, p_contacto_apellido text,
  p_contacto_dni text, p_contacto_telefono text, p_politica_version text default 'v1') returns uuid
language plpgsql security definer set search_path = public, pg_temp as $$
declare v_id uuid;
begin
  select id into v_id from solicitudes_comercio where contacto_dni = p_contacto_dni and estado = 'pendiente';
  if v_id is not null then return v_id; end if;
  insert into solicitudes_comercio (razon_social, nombre_fantasia, cuit, rubro_id, rubro_texto, direccion, localidad,
      telefono, whatsapp, email, web, instagram, facebook, contacto_nombre, contacto_apellido, contacto_dni,
      contacto_telefono, consentimiento_en, politica_version)
  values (trim(p_razon_social), trim(p_nombre_fantasia), nullif(trim(p_cuit), ''), p_rubro_id,
          nullif(trim(p_rubro_texto), ''), nullif(trim(p_direccion), ''), coalesce(nullif(trim(p_localidad), ''), 'Bahía Blanca'),
          nullif(trim(p_telefono), ''), nullif(trim(p_whatsapp), ''), nullif(trim(p_email), ''), nullif(trim(p_web), ''),
          nullif(trim(p_instagram), ''), nullif(trim(p_facebook), ''), trim(p_contacto_nombre), trim(p_contacto_apellido),
          p_contacto_dni, p_contacto_telefono, now(), p_politica_version)
  returning id into v_id;
  perform fn_notificar_personal('solicitudes.comercio.gestionar', 'solicitud_comercio',
                                'Nueva solicitud de adhesión de comercio', trim(p_nombre_fantasia), null);
  return v_id;
end $$;

create or replace function rpc_aprobar_solicitud_afiliacion(p_id uuid, p_empresa uuid default null) returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
declare sol solicitudes_afiliacion; a afiliados; v_existia boolean := false;
begin
  perform fn_exigir_usuario();
  if not fn_tiene_capacidad('solicitudes.afiliacion.gestionar') then raise exception 'MUTUAL_SIN_PERMISO'; end if;
  select * into sol from solicitudes_afiliacion where id = p_id for update;
  if sol.id is null then raise exception 'MUTUAL_NO_ENCONTRADO'; end if;
  if sol.estado <> 'pendiente' then raise exception 'MUTUAL_ESTADO_INVALIDO'; end if;
  select * into a from afiliados where dni = sol.dni;
  if a.id is null then
    insert into afiliados (dni, nombre, apellido, telefono_whatsapp, email, empresa_id)
    values (sol.dni, sol.nombre, sol.apellido, sol.telefono_whatsapp, sol.email, p_empresa) returning * into a;
  else
    v_existia := true;
    update afiliados set telefono_whatsapp = coalesce(telefono_whatsapp, sol.telefono_whatsapp),
                         email = coalesce(email, sol.email),
                         empresa_id = coalesce(empresa_id, p_empresa)
     where id = a.id returning * into a;
  end if;
  update solicitudes_afiliacion
     set estado = 'aprobada', afiliado_id = a.id, empresa_id = coalesce(p_empresa, a.empresa_id),
         resuelta_por = auth.uid(), resuelta_en = now()
   where id = p_id;
  return jsonb_build_object('afiliado_id', a.id, 'ya_existia', v_existia, 'tiene_cuenta', a.perfil_id is not null);
end $$;

create or replace function rpc_aprobar_solicitud_comercio(
  p_id uuid, p_rubro uuid default null, p_publicar boolean default false) returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
declare sol solicitudes_comercio; c comercios; s sucursales; v_slug text;
begin
  perform fn_exigir_usuario();
  if not fn_tiene_capacidad('solicitudes.comercio.gestionar') then raise exception 'MUTUAL_SIN_PERMISO'; end if;
  select * into sol from solicitudes_comercio where id = p_id for update;
  if sol.id is null then raise exception 'MUTUAL_NO_ENCONTRADO'; end if;
  if sol.estado <> 'pendiente' then raise exception 'MUTUAL_ESTADO_INVALIDO'; end if;
  v_slug := fn_slug(sol.nombre_fantasia);
  if exists (select 1 from comercios where slug = v_slug) then
    v_slug := v_slug || '-' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 4);
  end if;
  insert into comercios (razon_social, nombre_fantasia, cuit, rubro_id, telefono, whatsapp, email, sitio_web,
                         instagram, facebook, perfil_publico, origen_datos, slug)
  values (sol.razon_social, sol.nombre_fantasia, sol.cuit, coalesce(p_rubro, sol.rubro_id), sol.telefono, sol.whatsapp,
          sol.email, sol.web, sol.instagram, sol.facebook, coalesce(p_publicar, false), 'solicitud', v_slug)
  returning * into c;
  insert into sucursales (comercio_id, nombre, direccion, ciudad, telefono, whatsapp)
  values (c.id, 'Principal', sol.direccion, sol.localidad, sol.telefono, sol.whatsapp) returning * into s;
  update solicitudes_comercio set estado = 'aprobada', comercio_id = c.id, resuelta_por = auth.uid(), resuelta_en = now()
   where id = p_id;
  return jsonb_build_object('comercio_id', c.id, 'sucursal_id', s.id, 'contacto_dni', sol.contacto_dni,
                            'contacto_nombre', sol.contacto_nombre, 'contacto_apellido', sol.contacto_apellido);
end $$;

create or replace function rpc_rechazar_solicitud(p_tipo text, p_id uuid, p_motivo text) returns void
language plpgsql security definer set search_path = public, pg_temp as $$
begin
  perform fn_exigir_usuario();
  if p_motivo is null or length(trim(p_motivo)) = 0 then raise exception 'MUTUAL_MOTIVO_OBLIGATORIO'; end if;
  if p_tipo = 'afiliacion' then
    if not fn_tiene_capacidad('solicitudes.afiliacion.gestionar') then raise exception 'MUTUAL_SIN_PERMISO'; end if;
    update solicitudes_afiliacion set estado = 'rechazada', motivo = p_motivo, resuelta_por = auth.uid(), resuelta_en = now()
     where id = p_id and estado = 'pendiente';
  elsif p_tipo = 'comercio' then
    if not fn_tiene_capacidad('solicitudes.comercio.gestionar') then raise exception 'MUTUAL_SIN_PERMISO'; end if;
    update solicitudes_comercio set estado = 'rechazada', motivo = p_motivo, resuelta_por = auth.uid(), resuelta_en = now()
     where id = p_id and estado = 'pendiente';
  else
    raise exception 'MUTUAL_VALOR_INVALIDO: tipo de solicitud';
  end if;
  if not found then raise exception 'MUTUAL_NO_ENCONTRADO_O_NO_PENDIENTE'; end if;
end $$;

-- Solo service_role: vincula la cuenta de acceso del contacto de un comercio aprobado (administrador de comercio)
create or replace function fn_vincular_admin_comercio(
  p_usuario uuid, p_comercio uuid, p_nombre text, p_apellido text, p_dni text) returns void
language plpgsql security definer set search_path = public, pg_temp as $$
begin
  insert into perfiles (id, nombre, apellido, dni) values (p_usuario, p_nombre, p_apellido, p_dni)
  on conflict (id) do nothing;
  insert into usuario_rol (usuario_id, rol, comercio_id) values (p_usuario, 'admin_comercio', p_comercio)
  on conflict do nothing;
end $$;

grant execute on function fn_crear_solicitud_afiliacion(text, text, text, text, text, text, text),
  fn_crear_solicitud_comercio(text, text, text, uuid, text, text, text, text, text, text, text, text, text, text, text, text, text, text),
  fn_vincular_admin_comercio(uuid, uuid, text, text, text) to service_role;

-- ---------------------------------------------------------------------
-- 9b. Qué módulos están activos (la interfaz lo usa para ocultar lo apagado)
-- ---------------------------------------------------------------------
create or replace function rpc_modulos_activos(p_comercio uuid default null) returns jsonb
language plpgsql stable security definer set search_path = public, pg_temp as $$
declare v_com uuid := p_comercio; v_arr uuid[];
begin
  perform fn_exigir_usuario();
  if v_com is null then
    select array_agg(x) into v_arr from fn_comercios_del_usuario() x;
    if coalesce(array_length(v_arr, 1), 0) = 1 then v_com := v_arr[1]; end if;
  elsif v_com not in (select fn_comercios_del_usuario()) and not fn_tiene_capacidad('config.ver') then
    raise exception 'MUTUAL_SIN_PERMISO';
  end if;
  return jsonb_build_object(
    'credencial_qr',           fn_modulo_activo('credencial_qr', v_com),
    'registro_uso_credencial', fn_modulo_activo('registro_uso_credencial', v_com),
    'compras_contado',         fn_modulo_activo('compras_contado', v_com),
    'financiacion',            fn_modulo_activo('financiacion', v_com),
    'ordenes_consumo',         fn_modulo_activo('ordenes_consumo', v_com),
    'liquidaciones',           fn_modulo_activo('liquidaciones', v_com),
    'pagos_comercio',          fn_modulo_activo('pagos_comercio', v_com),
    'promociones',             fn_modulo_activo('promociones', v_com));
end $$;

-- ---------------------------------------------------------------------
-- 10. Directorio público con el descuento de la credencial
-- ---------------------------------------------------------------------
create or replace view directorio_publico as
select c.id as comercio_id, c.nombre_fantasia, c.descripcion, c.logo_path,
       r.nombre as rubro, r.slug as rubro_slug, c.telefono, c.email, c.sitio_web,
       coalesce((select jsonb_agg(jsonb_build_object('nombre', s.nombre, 'direccion', s.direccion,
                   'ciudad', s.ciudad, 'telefono', s.telefono, 'whatsapp', s.whatsapp, 'horario', s.horario) order by s.nombre)
                 from sucursales s where s.comercio_id = c.id and s.activa), '[]'::jsonb) as sucursales,
       c.descuento_credencial_bps, c.descuento_credencial_detalle,
       c.slug, c.subtitulo, c.whatsapp, c.facebook, c.instagram, c.es_online, c.condiciones,
       c.imagen_principal_path,
       case when c.mostrar_financiacion then c.financiacion_texto end as financiacion_texto,
       coalesce((select jsonb_agg(jsonb_build_object('path', i.path, 'descripcion', i.descripcion) order by i.orden)
                 from comercio_imagenes i where i.comercio_id = c.id), '[]'::jsonb) as imagenes
from comercios c
left join rubros r on r.id = c.rubro_id
where c.estado = 'activo' and c.perfil_publico;

-- ---------------------------------------------------------------------
-- 11. Seguridad de las tablas nuevas
-- ---------------------------------------------------------------------
alter table comercio_modulos enable row level security;
alter table uso_credencial   enable row level security;
alter table compras_contado  enable row level security;
grant select on comercio_modulos, uso_credencial, compras_contado to authenticated;

create policy comercio_modulos_sel on comercio_modulos for select to authenticated
  using (fn_tiene_capacidad('config.ver') or comercio_id in (select fn_comercios_del_usuario()));
create policy uso_credencial_sel on uso_credencial for select to authenticated
  using (fn_tiene_capacidad('actividad.ver')
         or comercio_id in (select fn_comercios_del_usuario())
         or afiliado_id = fn_afiliado_actual());
create policy compras_contado_sel on compras_contado for select to authenticated
  using (afiliado_id = fn_afiliado_actual()
         or sucursal_id in (select fn_sucursales_del_usuario())
         or fn_tiene_capacidad('reportes.ver')
         or fn_tiene_capacidad('operaciones.ver_todas'));

create trigger aud_compras_contado after insert or update or delete on compras_contado
  for each row execute function fn_auditar();
create trigger aud_comercio_modulos after insert or update or delete on comercio_modulos
  for each row execute function fn_auditar();

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('tickets-contado', 'tickets-contado', false, 10485760,
   array['image/jpeg','image/png','image/webp','application/pdf'])
on conflict (id) do nothing;
create policy st_tickets_sel on storage.objects for select to authenticated
  using (bucket_id = 'tickets-contado' and (fn_tiene_capacidad('reportes.ver')
         or (storage.foldername(name))[1] in (select c::text from fn_comercios_del_usuario() c)));
create policy st_tickets_ins on storage.objects for insert to authenticated
  with check (bucket_id = 'tickets-contado' and fn_tiene_capacidad('comercio.cotizar')
              and (storage.foldername(name))[1] in (select c::text from fn_comercios_del_usuario() c));

-- Presupuestos en papel que carga la secretaría: ruta {comercio_id}/{archivo}
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('presupuestos', 'presupuestos', false, 10485760,
   array['image/jpeg','image/png','image/webp','application/pdf'])
on conflict (id) do nothing;
create policy st_presupuestos_sel on storage.objects for select to authenticated
  using (bucket_id = 'presupuestos' and (fn_tiene_capacidad('operaciones.ver_todas')
         or (storage.foldername(name))[1] in (select c::text from fn_comercios_del_usuario() c)));
create policy st_presupuestos_ins on storage.objects for insert to authenticated
  with check (bucket_id = 'presupuestos' and fn_tiene_capacidad('operaciones.crear'));

-- Permisos de ejecución: ninguna función es pública. Solo las rpc_* (usuarios autenticados) y las funciones
-- que usan las políticas RLS. Las funciones de servidor (service_role) conservan sus permisos explícitos.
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
```
