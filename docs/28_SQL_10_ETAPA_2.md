# SQL 10 · Etapa 2 (versión 2)

Migración adicional de producción (en tu repositorio, `supabase/migrations/008_etapa2.sql`). **Reemplaza a la versión 1: si ya la bajaste, descartala.** Agrega: órdenes de compra por monto; importación de los compromisos vigentes de operaciones anteriores; cola de WhatsApp; avisos al afiliado por recibo verificado o rechazado y por solicitud vencida; simulador de planes; **período de gracia** (`afiliado.meses_gracia`); **factura obligatoria** en cada entrega, independiente del módulo de pagos (`entrega.factura_obligatoria`); **solicitud desde el comercio** en nombre del afiliado presente; aceptación de la contraoferta en la oficina; aviso al comercio cuando el convenio queda firmado; y el texto «pasá por la mutual a firmar tu convenio». Los valores por defecto de los parámetros nuevos no cambian el comportamiento anterior; los valores reales se cargan con el SQL 12 (documento 32). No modifica la estructura de los módulos 01 a 07: se ejecuta después de ellos.

- Orden de ejecución: SQL 01 a 07 (Etapa 1), SQL 10 (Etapa 2) y después SQL 12 (configuración inicial) son de producción y se ejecutan en ese orden. SQL 08 (demo), SQL 09 y SQL 11 (pruebas) son solo para proyectos de prueba o demostración.
- Cómo correrlo: Supabase → SQL Editor → pegar el bloque completo → Run. Si el editor corta por tamaño, ejecutarlo por secciones (cada sección está separada por una línea de guiones).
- Estado: probado en PostgreSQL 16 con simulación de `auth` y `storage`. Tamaño: 820 líneas.

```sql
-- =====================================================================
-- MÓDULO 10 · ETAPA 2 (versión 2): ÓRDENES DE COMPRA POR MONTO, COMPROMISOS PREVIOS,
--             PERÍODO DE GRACIA, FACTURA OBLIGATORIA, SOLICITUD DESDE EL COMERCIO,
--             DESPACHO DE WHATSAPP Y SIMULADOR DE PLANES
-- Migración adicional (no modifica los módulos 01 a 07).
-- Requiere los módulos 01 a 07 ya ejecutados.
--   1. Órdenes de compra por monto (módulo modulo.ordenes_consumo, apagado por defecto).
--   2. Importación de compromisos vigentes de operaciones anteriores a la plataforma.
--   3. Cola de mensajes de WhatsApp (el envío lo hace una función de borde).
--   4. Simulador de planes para el panel de configuración (incluye planes sin aprobar).
--   5. Período de gracia de los afiliados nuevos (parámetro afiliado.meses_gracia; 0 = sin gracia).
--   6. Factura obligatoria en la entrega, independiente del módulo de pagos (entrega.factura_obligatoria).
--   7. El comercio solicita la financiación en nombre del afiliado presente; la secretaría registra en la
--      oficina la aceptación de una contraoferta; aviso al comercio cuando la operación queda autorizada.
-- Los valores por defecto de los parámetros nuevos NO cambian el comportamiento anterior (gracia 0, factura
-- opcional). Los valores reales de la mutual se cargan con el script de configuración inicial (documento 32).
-- =====================================================================

set app.seed = 'on';     -- solo para crear el plan y el comercio internos de migración

-- ---------------------------------------------------------------------
-- 1. Capacidades y parámetros nuevos
-- ---------------------------------------------------------------------
insert into capacidades (codigo, descripcion) values
  ('compromisos.importar', 'Importar compromisos vigentes de operaciones anteriores a la plataforma');
insert into rol_capacidad (rol, capacidad) values
  ('super_admin', 'compromisos.importar'), ('secretaria', 'compromisos.importar');

insert into parametros_def (clave, grupo, descripcion, tipo, valor_defecto, minimo, maximo, opciones, critico) values
  ('ordenes.modo_monto', 'ordenes', 'La orden se usa por el monto exacto o hasta un tope', 'opcion', '"tope"', null, null, array['exacto','tope'], true),
  ('ordenes.monto_minimo_centavos', 'ordenes', 'Monto mínimo de una orden de compra por monto', 'dinero', '1000000', 0, null, null, false),
  ('ordenes.monto_maximo_centavos', 'ordenes', 'Monto máximo de una orden (0 = sin tope)', 'dinero', '0', 0, null, null, false),
  ('ordenes.recalcular_si_menor', 'ordenes', 'Si se gasta menos que el tope, recalcular las cuotas con lo realmente gastado', 'booleano', 'true', null, null, null, true),
  ('ordenes.ticket_obligatorio', 'ordenes', 'Exigir número y foto del ticket al cerrar una orden', 'booleano', 'true', null, null, null, false),
  ('afiliado.meses_gracia', 'afiliados', 'Meses de espera desde el alta antes de poder financiar compras (0 = sin espera)', 'entero', '0', 0, 24, null, true),
  ('entrega.factura_obligatoria', 'entrega', 'Exigir la factura digital de cada operación para marcarla como entregada, aunque el módulo de pagos esté apagado', 'booleano', 'false', null, null, null, true);

-- ---------------------------------------------------------------------
-- 2. Columnas y restricciones
-- ---------------------------------------------------------------------
alter table comercios add column acepta_ordenes_consumo boolean not null default false;

alter table operaciones
  add column tipo                     text not null default 'financiada' check (tipo in ('financiada','orden_consumo')),
  add column monto_utilizado_centavos bigint check (monto_utilizado_centavos is null or monto_utilizado_centavos > 0),
  add column ticket_numero            text,
  add column ticket_path              text,
  add column referencia_externa       text;
create unique index operaciones_referencia_uk on operaciones (referencia_externa) where referencia_externa is not null;

alter table operaciones drop constraint operaciones_origen_check;
alter table operaciones add constraint operaciones_origen_check check (origen in ('comercio','mutual','migracion'));
alter table operacion_condiciones drop constraint operacion_condiciones_origen_check;
alter table operacion_condiciones add constraint operacion_condiciones_origen_check
  check (origen in ('afiliado','secretaria','super_admin','sistema','migracion','comercio'));

-- Comercio, sucursal y plan internos para importar operaciones anteriores. El comercio queda en estado 'baja'
-- (no se publica ni se ofrece; el personal lo ve en el panel y la interfaz debe ocultarlo por su slug)
insert into comercios (razon_social, nombre_fantasia, slug, estado, perfil_publico, origen_datos, descripcion)
values ('Operaciones anteriores a la plataforma', 'Operaciones anteriores', 'operaciones-anteriores', 'baja', false, 'manual',
        'Uso interno: agrupa los compromisos vigentes importados de la planilla anterior')
on conflict (slug) do nothing;
insert into sucursales (comercio_id, nombre, activa)
select id, 'Migración', true from comercios where slug = 'operaciones-anteriores'
on conflict (comercio_id, nombre) do nothing;
insert into plan_familias (codigo, nombre, descripcion, activa)
values ('MIGRACION', 'Operaciones anteriores', 'Uso interno para importar compromisos vigentes', false)
on conflict (codigo) do nothing;
insert into planes (codigo, version, metodo, cuotas_min, cuotas_max, estado, vigente_desde, motivo)
values ('MIGRACION', 1, 'sin_interes', 1, 60, 'aprobado', '2000-01-01', 'Uso interno')
on conflict (codigo, version) do nothing;

set app.seed = 'off';

-- ---------------------------------------------------------------------
-- 3. Órdenes de compra por monto
-- ---------------------------------------------------------------------
-- La secretaría crea la orden en la oficina (el afiliado dice el monto). Luego se sigue el circuito normal:
-- rpc_solicitar_en_oficina → rpc_aprobar → firma → retiro → rpc_registrar_uso_orden.
create or replace function rpc_crear_orden_consumo(p_afiliado uuid, p_sucursal uuid, p_monto_centavos bigint)
returns uuid
language plpgsql security definer set search_path = public, pg_temp as $$
declare a afiliados; s sucursales; c comercios; v_id uuid; v_max bigint;
begin
  perform fn_exigir_usuario();
  if not fn_tiene_capacidad('operaciones.crear') then raise exception 'MUTUAL_SIN_PERMISO'; end if;
  perform fn_exigir_modulo('ordenes_consumo');
  select * into s from sucursales where id = p_sucursal;
  select * into c from comercios where id = s.comercio_id;
  if s.id is null or not s.activa or c.estado <> 'activo' then raise exception 'MUTUAL_COMERCIO_INACTIVO'; end if;
  perform fn_exigir_modulo('financiacion', c.id);
  if not c.acepta_ordenes_consumo then raise exception 'MUTUAL_COMERCIO_NO_ACEPTA_ORDENES'; end if;
  select * into a from afiliados where id = p_afiliado;
  if a.id is null or a.estado <> 'activo' then raise exception 'MUTUAL_AFILIADO_INACTIVO'; end if;
  if fn_hoy() < fn_habilitado_desde(a.fecha_alta) then raise exception 'MUTUAL_AFILIADO_EN_ESPERA'; end if;
  if a.empresa_id is null then raise exception 'MUTUAL_AFILIADO_SIN_EMPRESA'; end if;
  v_max := fn_param_num('ordenes.monto_maximo_centavos')::bigint;
  if p_monto_centavos is null or p_monto_centavos < fn_param_num('ordenes.monto_minimo_centavos')::bigint
     or (v_max > 0 and p_monto_centavos > v_max) then
    raise exception 'MUTUAL_MONTO_FUERA_DE_RANGO';
  end if;

  insert into operaciones (afiliado_id, comercio_id, sucursal_id, vendedor_id, origen, tipo)
  values (a.id, c.id, s.id, auth.uid(), 'mutual', 'orden_consumo') returning id into v_id;
  insert into operacion_items (operacion_id, descripcion, cantidad, precio_unitario_centavos)
  values (v_id, 'Orden de compra por monto', 1, p_monto_centavos);
  insert into operacion_historial (operacion_id, desde, hacia, actor_id) values (v_id, null, 'borrador', auth.uid());
  return v_id;
end $$;

-- El comercio cierra la orden informando lo realmente gastado. Si gastó menos que el tope y está activado el
-- recálculo, las cuotas se recalculan con las mismas condiciones aceptadas (misma tasa y cantidad de cuotas).
create or replace function rpc_registrar_uso_orden(
  p_operacion uuid, p_monto_final_centavos bigint, p_ticket_numero text default null, p_ticket_path text default null,
  p_factura_numero text default null, p_factura_fecha date default null, p_factura_importe bigint default null,
  p_archivo_path text default null) returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
declare
  op operaciones; c operacion_condiciones; r resultado_plan; v_modo text; v_nueva uuid; v_res jsonb;
  v_autorizado bigint; v_actualizadas int;
begin
  perform fn_exigir_usuario();
  if not fn_tiene_capacidad('comercio.retiro') or not fn_es_vendedor_de(p_operacion) then
    raise exception 'MUTUAL_SIN_PERMISO';
  end if;
  select * into op from operaciones where id = p_operacion for update;
  if op.id is null then raise exception 'MUTUAL_OPERACION_INEXISTENTE'; end if;
  if op.tipo <> 'orden_consumo' then raise exception 'MUTUAL_NO_ES_ORDEN'; end if;
  if op.estado <> 'autorizada' then raise exception 'MUTUAL_ESTADO_INVALIDO'; end if;
  perform fn_exigir_modulo('ordenes_consumo');
  if fn_param_bool('ordenes.ticket_obligatorio') and (p_ticket_path is null or coalesce(p_ticket_numero, '') = '') then
    raise exception 'MUTUAL_TICKET_OBLIGATORIO';
  end if;
  if p_monto_final_centavos is null or p_monto_final_centavos <= 0 then raise exception 'MUTUAL_PRECIO_INVALIDO'; end if;
  v_autorizado := op.precio_lista_centavos;
  if p_monto_final_centavos > v_autorizado then raise exception 'MUTUAL_MONTO_EXCEDIDO'; end if;
  v_modo := fn_param_txt('ordenes.modo_monto');
  if p_monto_final_centavos < v_autorizado and (v_modo = 'exacto' or not fn_param_bool('ordenes.recalcular_si_menor')) then
    raise exception 'MUTUAL_MONTO_NO_COINCIDE';
  end if;

  select * into c from operacion_condiciones where id = op.condicion_vigente_id;
  if p_monto_final_centavos < v_autorizado then
    r := fn_calcular_plan(c.plan_id, p_monto_final_centavos, c.cuotas_n, c.anticipo_centavos, c.promocion_id, c.created_at);
    insert into operacion_condiciones (
      operacion_id, version, origen, plan_id, plan_codigo, plan_version, promocion_id, metodo, tasa_bps, cuotas_n,
      precio_lista_centavos, anticipo_centavos, monto_financiado_centavos, cargos_centavos, total_a_pagar_centavos,
      cuota_estandar_centavos, cuotas_centavos, cft_tea, parametros, motivo, creado_por)
    values (
      op.id, (select max(version) + 1 from operacion_condiciones where operacion_id = op.id), 'sistema',
      c.plan_id, c.plan_codigo, c.plan_version, c.promocion_id, r.metodo, r.tasa_bps, r.cuotas_n,
      r.precio_lista_centavos, r.anticipo_centavos, r.monto_financiado_centavos, r.cargos_centavos,
      r.total_a_pagar_centavos, r.cuota_estandar_centavos, r.cuotas_centavos, r.cft_tea, c.parametros,
      'Recalculada: se usó la orden por un monto menor al autorizado', auth.uid())
    returning id into v_nueva;
    update operaciones set precio_lista_centavos = p_monto_final_centavos, condicion_vigente_id = v_nueva where id = op.id;
    update cuotas q set monto_centavos = (r.cuotas_centavos)[q.nro]
     where q.operacion_id = op.id and q.estado = 'programada';
    get diagnostics v_actualizadas = row_count;
    if v_actualizadas <> c.cuotas_n then raise exception 'MUTUAL_CUOTAS_INCONSISTENTES'; end if;
  end if;

  update operaciones set monto_utilizado_centavos = p_monto_final_centavos,
         ticket_numero = p_ticket_numero, ticket_path = p_ticket_path where id = op.id;
  perform set_config('app.uso_orden', 'on', true);
  v_res := rpc_confirmar_entrega(p_operacion, p_factura_numero, p_factura_fecha, p_factura_importe, p_archivo_path);
  perform set_config('app.uso_orden', 'off', true);
  return v_res || jsonb_build_object('monto_autorizado', v_autorizado, 'monto_utilizado', p_monto_final_centavos,
                                     'recalculada', p_monto_final_centavos < v_autorizado);
end $$;

-- ---------------------------------------------------------------------
-- 4. Compromisos vigentes de operaciones anteriores a la plataforma
-- Cada compromiso se importa como una operación ya entregada y pagada, con sus cuotas. Así entra en el control
-- del 20% y en las planillas mensuales como cualquier otra cuota.
-- Filas: [{"referencia","dni","descripcion","monto_cuota_centavos","cuotas_restantes","mes_proxima_cuota"}]
-- p_confirmar = false solo valida. Con p_confirmar = true se aplica únicamente si no hay errores.
-- ---------------------------------------------------------------------
create or replace function rpc_importar_compromisos_previos(p_filas jsonb, p_confirmar boolean default false)
returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
declare
  f record; a afiliados; v_n int := 0; v_errores jsonb := '[]'::jsonb; v_ya int := 0; v_aplicadas int := 0;
  v_com uuid; v_suc uuid; v_plan planes; v_mes date; v_total bigint; v_op uuid; v_cond uuid; v_hoy_mes date := date_trunc('month', fn_hoy())::date;
  v_motivo text;
begin
  perform fn_exigir_usuario();
  if not fn_tiene_capacidad('compromisos.importar') then raise exception 'MUTUAL_SIN_PERMISO'; end if;
  if jsonb_typeof(p_filas) <> 'array' or jsonb_array_length(p_filas) = 0 then raise exception 'MUTUAL_SIN_ITEMS'; end if;
  select id into v_com from comercios where slug = 'operaciones-anteriores';
  select id into v_suc from sucursales where comercio_id = v_com and nombre = 'Migración';
  select * into v_plan from planes where codigo = 'MIGRACION' and version = 1;

  -- 1) Validar todas las filas
  for f in select e.ord, e.elem ->> 'referencia' as referencia, e.elem ->> 'dni' as dni,
                  e.elem ->> 'descripcion' as descripcion,
                  nullif(e.elem ->> 'monto_cuota_centavos', '')::bigint as monto_cuota_centavos,
                  nullif(e.elem ->> 'cuotas_restantes', '')::int as cuotas_restantes,
                  nullif(e.elem ->> 'mes_proxima_cuota', '')::date as mes_proxima_cuota
           from jsonb_array_elements(p_filas) with ordinality as e(elem, ord) loop
    v_n := v_n + 1; v_motivo := null;
    select * into a from afiliados where dni = f.dni;
    if coalesce(trim(f.referencia), '') = '' then v_motivo := 'REFERENCIA_VACIA';
    elsif a.id is null then v_motivo := 'DNI_NO_ENCONTRADO';
    elsif a.empresa_id is null then v_motivo := 'AFILIADO_SIN_EMPRESA';
    elsif coalesce(trim(f.descripcion), '') = '' then v_motivo := 'DESCRIPCION_VACIA';
    elsif f.monto_cuota_centavos is null or f.monto_cuota_centavos <= 0 then v_motivo := 'MONTO_INVALIDO';
    elsif f.cuotas_restantes is null or f.cuotas_restantes < 1 or f.cuotas_restantes > 60 then v_motivo := 'CUOTAS_INVALIDAS';
    elsif f.mes_proxima_cuota is null or date_trunc('month', f.mes_proxima_cuota)::date < v_hoy_mes then v_motivo := 'MES_PASADO';
    end if;
    if v_motivo is not null then
      v_errores := v_errores || jsonb_build_object('fila', f.ord, 'referencia', f.referencia, 'motivo', v_motivo);
    elsif exists (select 1 from operaciones where referencia_externa = f.referencia) then
      v_ya := v_ya + 1;
    end if;
  end loop;

  if not p_confirmar or jsonb_array_length(v_errores) > 0 then
    return jsonb_build_object('total', v_n, 'ya_importadas', v_ya, 'errores', v_errores,
                              'validas', v_n - jsonb_array_length(v_errores), 'aplicadas', 0);
  end if;

  -- 2) Aplicar (las ya importadas se saltean: la importación es repetible)
  for f in select x.* from jsonb_to_recordset(p_filas)
           as x(referencia text, dni text, descripcion text, monto_cuota_centavos bigint, cuotas_restantes int,
                mes_proxima_cuota date) loop
    continue when exists (select 1 from operaciones where referencia_externa = f.referencia);
    select * into a from afiliados where dni = f.dni;
    v_mes := date_trunc('month', f.mes_proxima_cuota)::date;
    v_total := f.monto_cuota_centavos * f.cuotas_restantes;
    insert into operaciones (afiliado_id, comercio_id, sucursal_id, vendedor_id, origen, referencia_externa, mes_liquidacion_inicial)
    values (a.id, v_com, v_suc, auth.uid(), 'migracion', f.referencia, v_mes) returning id into v_op;
    insert into operacion_items (operacion_id, descripcion, cantidad, precio_unitario_centavos)
    values (v_op, trim(f.descripcion), 1, v_total);
    insert into operacion_condiciones (
      operacion_id, version, origen, plan_id, plan_codigo, plan_version, metodo, tasa_bps, cuotas_n,
      precio_lista_centavos, anticipo_centavos, monto_financiado_centavos, cargos_centavos, total_a_pagar_centavos,
      cuota_estandar_centavos, cuotas_centavos, cft_tea, parametros, motivo, creado_por)
    values (v_op, 1, 'migracion', v_plan.id, 'MIGRACION', 1, 'sin_interes', 0, f.cuotas_restantes,
            v_total, 0, v_total, 0, v_total, f.monto_cuota_centavos,
            array_fill(f.monto_cuota_centavos, array[f.cuotas_restantes]), 0, '{}'::jsonb,
            'Importado de operaciones anteriores a la plataforma', auth.uid())
    returning id into v_cond;
    update operaciones set estado = 'pagada', condicion_vigente_id = v_cond, solicitada_en = now(), aprobada_en = now(),
           autorizada_en = now(), entregada_en = now(), pagada_en = now(), motivo_estado = 'Importada'
     where id = v_op;
    insert into operacion_historial (operacion_id, desde, hacia, motivo, actor_id)
    values (v_op, null, 'pagada', 'Importada de operaciones anteriores', auth.uid());
    insert into cuotas (operacion_id, afiliado_id, empresa_id, nro, mes_liquidacion, monto_centavos)
    select v_op, a.id, a.empresa_id, n, (v_mes + make_interval(months => n - 1))::date, f.monto_cuota_centavos
    from generate_series(1, f.cuotas_restantes) n;
    v_aplicadas := v_aplicadas + 1;
  end loop;

  insert into auditoria (actor_id, accion, entidad, despues, origen)
  values (auth.uid(), 'IMPORTAR_COMPROMISOS', 'operaciones', jsonb_build_object('filas', v_n, 'aplicadas', v_aplicadas), 'rpc');
  return jsonb_build_object('total', v_n, 'ya_importadas', v_ya, 'errores', '[]'::jsonb, 'validas', v_n, 'aplicadas', v_aplicadas);
end $$;

-- ---------------------------------------------------------------------
-- 5. Cola de mensajes de WhatsApp
-- Los avisos que reciben los afiliados quedan "pendientes"; una función de borde los envía y los marca.
-- ---------------------------------------------------------------------
alter table notificaciones
  add column whatsapp_estado     text not null default 'no_aplica' check (whatsapp_estado in ('no_aplica','pendiente','enviada','error')),
  add column whatsapp_enviado_en timestamptz,
  add column whatsapp_error      text,
  add column whatsapp_intentos   int not null default 0;
create index notificaciones_whatsapp_idx on notificaciones (created_at) where whatsapp_estado = 'pendiente';

create or replace function fn_trg_notificacion_whatsapp() returns trigger
language plpgsql security definer set search_path = public, pg_temp as $$
begin
  if new.tipo in ('operacion_aprobada','operacion_rechazada','contraoferta','recibo_rechazado','operacion_vencida','retiro_habilitado')
     and fn_param_bool('notificaciones.whatsapp_oficial') then
    new.whatsapp_estado := 'pendiente';
  end if;
  return new;
end $$;
create trigger notificaciones_whatsapp before insert on notificaciones
  for each row execute function fn_trg_notificacion_whatsapp();

-- Solo service_role (función de borde "whatsapp-despachar")
create or replace function fn_whatsapp_pendientes(p_limite int default 20)
returns table (id uuid, telefono text, tipo text, titulo text, cuerpo text, operacion_id uuid)
language sql stable security definer set search_path = public, pg_temp as $$
  select n.id, a.telefono_whatsapp, n.tipo, n.titulo, n.cuerpo, n.operacion_id
  from notificaciones n
  join afiliados a on a.perfil_id = n.destinatario_id
  where n.whatsapp_estado = 'pendiente' and a.telefono_whatsapp is not null
  order by n.created_at
  limit greatest(1, least(p_limite, 100));
$$;

create or replace function fn_whatsapp_marcar(p_id uuid, p_ok boolean, p_error text default null) returns void
language plpgsql security definer set search_path = public, pg_temp as $$
begin
  update notificaciones
     set whatsapp_intentos = whatsapp_intentos + 1,
         whatsapp_estado = case when p_ok then 'enviada'
                                when whatsapp_intentos + 1 >= 3 then 'error' else 'pendiente' end,
         whatsapp_enviado_en = case when p_ok then now() else whatsapp_enviado_en end,
         whatsapp_error = case when p_ok then null else left(p_error, 300) end
   where id = p_id and whatsapp_estado = 'pendiente';
end $$;

-- ---------------------------------------------------------------------
-- 6. Simulador de planes del panel (calcula también planes en borrador o pendientes)
-- ---------------------------------------------------------------------
create or replace function fn_calcular_plan_simulacion(
  p_plan_id uuid, p_precio_lista bigint, p_cuotas int,
  p_anticipo bigint default 0, p_promocion_id uuid default null,
  p_fecha timestamptz default now())
returns resultado_plan
language plpgsql stable as $$
declare
  v_plan planes; v_promo promociones; v_metodo metodo_calculo; v_tasa int;
  v_fin bigint; v_cargos bigint; v_total_sc bigint; v_total bigint; v_std bigint; v_last bigint;
  v_r numeric; v_cuotas_max int; v_ant_min bigint; v_redondeo text; v_arr bigint[];
  v_ant_ok boolean; r resultado_plan;
begin
  select * into v_plan from planes where id = p_plan_id;
  if not found then raise exception 'MUTUAL_PLAN_INEXISTENTE'; end if;
  -- Simulación: se puede calcular un plan en borrador o pendiente (no se usa para operaciones reales)
  if p_precio_lista is null or p_precio_lista <= 0 then raise exception 'MUTUAL_PRECIO_INVALIDO'; end if;
  if p_anticipo < 0 or p_anticipo >= p_precio_lista then raise exception 'MUTUAL_ANTICIPO_INVALIDO'; end if;

  if p_promocion_id is not null then
    select * into v_promo from promociones where id = p_promocion_id;
    if not found or v_promo.estado <> 'aprobado' or v_promo.vigente_desde > p_fecha
       or (v_promo.vigente_hasta is not null and v_promo.vigente_hasta <= p_fecha) then
      raise exception 'MUTUAL_PROMO_NO_VIGENTE';
    end if;
    if v_promo.cupo_operaciones is not null and v_promo.cupo_usado >= v_promo.cupo_operaciones then
      raise exception 'MUTUAL_PROMO_SIN_CUPO';
    end if;
    if v_promo.plan_codigo is not null and v_promo.plan_codigo <> v_plan.codigo then
      raise exception 'MUTUAL_PROMO_NO_APLICA_AL_PLAN';
    end if;
  end if;

  v_cuotas_max := least(v_plan.cuotas_max, fn_param_int('cuotas.maximo_global', p_fecha),
                        coalesce(v_promo.cuotas_max, v_plan.cuotas_max));
  if p_cuotas < v_plan.cuotas_min or p_cuotas > v_cuotas_max then
    raise exception 'MUTUAL_CUOTAS_FUERA_DE_RANGO: entre % y %', v_plan.cuotas_min, v_cuotas_max;
  end if;

  -- Anticipo
  v_ant_ok := fn_param_bool('anticipo.habilitado', p_fecha) and v_plan.anticipo_permitido;
  if v_ant_ok then
    v_ant_min := ceil(p_precio_lista::numeric
                  * greatest(v_plan.anticipo_min_bps, (fn_param_num('anticipo.minimo_porcentaje', p_fecha) * 100)::int)
                  / 10000)::bigint;
    if p_anticipo < v_ant_min then raise exception 'MUTUAL_ANTICIPO_INSUFICIENTE: mínimo %', v_ant_min; end if;
  elsif p_anticipo > 0 then
    raise exception 'MUTUAL_ANTICIPO_NO_PERMITIDO';
  end if;

  v_fin := p_precio_lista - p_anticipo;
  if v_fin < v_plan.monto_min_centavos
     or (v_plan.monto_max_centavos is not null and v_fin > v_plan.monto_max_centavos) then
    raise exception 'MUTUAL_MONTO_FUERA_DE_RANGO';
  end if;

  -- Método y tasa (una promoción puede sobrescribirlos)
  v_metodo := coalesce(v_promo.metodo, v_plan.metodo);
  if v_metodo = 'sin_interes' then
    v_tasa := 0;
  elsif v_promo.tasa_bps is not null then
    v_tasa := v_promo.tasa_bps;
  else
    select t.tasa_bps into v_tasa from plan_tramos t
     where t.plan_id = p_plan_id and p_cuotas between t.cuotas_desde and t.cuotas_hasta;
    if not found then raise exception 'MUTUAL_TRAMO_INEXISTENTE: sin tasa para % cuotas', p_cuotas; end if;
  end if;
  v_r := v_tasa / 10000.0;

  v_cargos := v_plan.cargo_fijo_centavos + round(v_fin::numeric * v_plan.cargo_pct_bps / 10000)::bigint;

  v_total_sc := case v_metodo
    when 'simple_sobre_lista'  then v_fin + round(v_fin::numeric * v_r * p_cuotas)::bigint
    when 'cuota_fija_francesa' then
      case when v_r = 0 then v_fin
           else round((v_fin::numeric * v_r / (1 - power(1 + v_r, -p_cuotas))) * p_cuotas)::bigint end
    when 'recargo_unico'       then v_fin + round(v_fin::numeric * v_r)::bigint
    else v_fin
  end;
  v_total := v_total_sc + v_cargos;

  v_redondeo := coalesce(v_plan.redondeo, fn_param_txt('redondeo.modo', p_fecha));
  v_std := case when v_redondeo = 'pesos'
                then (round(v_total::numeric / p_cuotas / 100) * 100)::bigint
                else round(v_total::numeric / p_cuotas)::bigint end;
  if v_std <= 0 then raise exception 'MUTUAL_MONTO_MUY_BAJO'; end if;
  v_last := v_total - v_std * (p_cuotas - 1);          -- la última cuota absorbe la diferencia
  if v_last <= 0 then raise exception 'MUTUAL_REDONDEO_INVALIDO'; end if;

  v_arr := array_fill(v_std, array[p_cuotas]);
  v_arr[p_cuotas] := v_last;

  r.metodo := v_metodo;  r.tasa_bps := v_tasa;  r.cuotas_n := p_cuotas;
  r.precio_lista_centavos := p_precio_lista;  r.anticipo_centavos := p_anticipo;
  r.monto_financiado_centavos := v_fin;  r.cargos_centavos := v_cargos;
  r.total_a_pagar_centavos := v_total;  r.cuota_estandar_centavos := v_std;
  r.cuotas_centavos := v_arr;  r.cft_tea := fn_cft_tea(v_fin, v_arr);
  return r;
end $$;

create or replace function rpc_simular_plan(
  p_plan uuid, p_precio_centavos bigint, p_cuotas int, p_anticipo bigint default 0) returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
declare r resultado_plan; pl planes;
begin
  perform fn_exigir_usuario();
  if not fn_tiene_capacidad('config.ver') then raise exception 'MUTUAL_SIN_PERMISO'; end if;
  select * into pl from planes where id = p_plan;
  r := fn_calcular_plan_simulacion(p_plan, p_precio_centavos, p_cuotas, p_anticipo);
  return jsonb_build_object('plan', pl.codigo, 'version', pl.version, 'estado', pl.estado, 'metodo', r.metodo,
    'tasa_mensual_bps', r.tasa_bps, 'cuotas_n', r.cuotas_n, 'precio_lista', r.precio_lista_centavos,
    'anticipo', r.anticipo_centavos, 'monto_financiado', r.monto_financiado_centavos, 'cargos', r.cargos_centavos,
    'total_a_pagar', r.total_a_pagar_centavos, 'cuota', r.cuota_estandar_centavos,
    'cuotas', to_jsonb(r.cuotas_centavos), 'cft_tea', r.cft_tea);
end $$;

-- ---------------------------------------------------------------------
-- Funciones existentes con un cambio (se reemplazan completas)
-- ---------------------------------------------------------------------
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
  if op.tipo = 'orden_consumo' and current_setting('app.uso_orden', true) is distinct from 'on' then
    raise exception 'MUTUAL_USAR_ORDEN: una orden de compra por monto se cierra con rpc_registrar_uso_orden';
  end if;
  if op.estado <> 'autorizada' then raise exception 'MUTUAL_ESTADO_INVALIDO'; end if;
  if op.retiro_validado_en is null
     or op.retiro_validado_en < now() - make_interval(mins => fn_param_int('retiro.validez_minutos')) then
    raise exception 'MUTUAL_FALTA_VALIDAR_IDENTIDAD';
  end if;

  v_pagos := fn_modulo_activo('pagos_comercio', op.comercio_id);
  v_hay_factura := p_factura_importe is not null and p_factura_importe > 0
                   and coalesce(p_factura_numero, '') <> '' and p_archivo_path is not null;
  if (v_pagos or fn_param_bool('entrega.factura_obligatoria')) and not fn_tiene_capacidad('comercio.facturar') then raise exception 'MUTUAL_SIN_PERMISO'; end if;
  if (v_pagos or fn_param_bool('entrega.factura_obligatoria')) and not v_hay_factura then raise exception 'MUTUAL_FACTURA_INCOMPLETA'; end if;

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

create or replace function rpc_pendientes_retiro(p_afiliado uuid default null) returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
begin
  perform fn_exigir_usuario();
  if not fn_tiene_capacidad('comercio.retiro') then raise exception 'MUTUAL_SIN_PERMISO'; end if;
  return coalesce((
    select jsonb_agg(jsonb_build_object(
             'operacion_id', o.id, 'numero', o.numero, 'sucursal_id', o.sucursal_id,
             'tipo', o.tipo, 'monto_centavos', o.precio_lista_centavos,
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

create or replace function rpc_verificar_recibo(
  p_recibo uuid, p_sueldo_neto_centavos bigint, p_otros_descuentos_centavos bigint default 0) returns void
language plpgsql security definer set search_path = public, pg_temp as $$
begin
  perform fn_exigir_usuario();
  if not fn_tiene_capacidad('recibos.verificar') then raise exception 'MUTUAL_SIN_PERMISO'; end if;
  if p_sueldo_neto_centavos is null or p_sueldo_neto_centavos <= 0 then raise exception 'MUTUAL_VALOR_INVALIDO'; end if;
  update recibos_sueldo
     set estado = 'verificado', sueldo_neto_centavos = p_sueldo_neto_centavos,
         otros_descuentos_centavos = coalesce(p_otros_descuentos_centavos, 0),
         verificado_por = auth.uid(), verificado_en = now(), motivo_rechazo = null
   where id = p_recibo and estado = 'pendiente';
  if not found then raise exception 'MUTUAL_RECIBO_NO_PENDIENTE'; end if;
  perform fn_notificar((select a.perfil_id from recibos_sueldo r join afiliados a on a.id = r.afiliado_id where r.id = p_recibo),
                       'recibo_verificado', 'Tu recibo de sueldo fue verificado', 'Ya podés pedir tu financiación', null);
end $$;

create or replace function rpc_rechazar_recibo(p_recibo uuid, p_motivo text) returns void
language plpgsql security definer set search_path = public, pg_temp as $$
begin
  perform fn_exigir_usuario();
  if not fn_tiene_capacidad('recibos.verificar') then raise exception 'MUTUAL_SIN_PERMISO'; end if;
  update recibos_sueldo set estado = 'rechazado', motivo_rechazo = p_motivo,
         verificado_por = auth.uid(), verificado_en = now()
   where id = p_recibo and estado = 'pendiente';
  if not found then raise exception 'MUTUAL_RECIBO_NO_PENDIENTE'; end if;
  perform fn_notificar((select a.perfil_id from recibos_sueldo r join afiliados a on a.id = r.afiliado_id where r.id = p_recibo),
                       'recibo_rechazado', 'No pudimos verificar tu recibo de sueldo', p_motivo, null);
end $$;

create or replace function fn_vencer_operaciones() returns int
language plpgsql security definer set search_path = public, pg_temp as $$
declare r record; v_n int := 0;
begin
  for r in select id from operaciones
           where estado in ('solicitada','contraoferta','aprobada','autorizada')
             and vence_en is not null and vence_en < now() loop
    perform fn_cambiar_estado(r.id, 'vencida', 'Vencida por falta de acción');
    perform fn_notificar((select a.perfil_id from operaciones o join afiliados a on a.id = o.afiliado_id where o.id = r.id),
                         'operacion_vencida', 'Tu solicitud venció', 'Pedí una nueva cotización al comercio', r.id);
    v_n := v_n + 1;
  end loop;
  return v_n;
end $$;

-- ---------------------------------------------------------------------
-- Funciones existentes con un cambio (versión 2)
-- ---------------------------------------------------------------------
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
  v_resultado := case when a.id is null then 'no_encontrada' when a.estado = 'activo' and fn_hoy() >= fn_habilitado_desde(a.fecha_alta) then 'valida' else 'inactiva' end;

  insert into auditoria (actor_id, accion, entidad, entidad_id, despues, origen)
  values (auth.uid(), 'CONSULTA_AFILIADO', 'afiliados', a.id::text,
          jsonb_build_object('encontrado', a.id is not null, 'resultado', v_resultado), 'rpc');
  if fn_modulo_activo('registro_uso_credencial', c.id) then
    insert into uso_credencial (comercio_id, sucursal_id, vendedor_id, afiliado_id, via, resultado)
    values (c.id, v_suc, auth.uid(), a.id, v_via, v_resultado);
  end if;

  if a.id is null then return jsonb_build_object('encontrado', false); end if;
  if a.estado <> 'activo' then return jsonb_build_object('encontrado', true, 'estado', a.estado); end if;   -- sin datos personales
  if fn_hoy() < fn_habilitado_desde(a.fecha_alta) then   -- período de gracia: no figura activo, sin datos personales
    return jsonb_build_object('encontrado', true, 'estado', 'en_espera', 'habilitado_desde', fn_habilitado_desde(a.fecha_alta));
  end if;
  return jsonb_build_object('encontrado', true, 'afiliado_id', a.id, 'nombre', a.nombre, 'apellido', a.apellido,
                            'foto_path', a.foto_path, 'estado', a.estado,
                            'descuento_contado_bps', c.descuento_credencial_bps,
                            'descuento_contado_detalle', c.descuento_credencial_detalle);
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
  if fn_hoy() < fn_habilitado_desde(a.fecha_alta) then raise exception 'MUTUAL_AFILIADO_EN_ESPERA'; end if;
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
  if fn_hoy() < fn_habilitado_desde(a.fecha_alta) then raise exception 'MUTUAL_AFILIADO_EN_ESPERA'; end if;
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

create or replace function rpc_aprobar(p_operacion uuid, p_motivo text default null) returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
declare op operaciones; v_pre jsonb; v_aut uuid; a afiliados;
begin
  perform fn_exigir_usuario();
  if not fn_tiene_capacidad('operaciones.aprobar') then raise exception 'MUTUAL_SIN_PERMISO'; end if;
  select * into op from operaciones where id = p_operacion for update;
  if op.id is null then raise exception 'MUTUAL_OPERACION_INEXISTENTE'; end if;
  if op.estado <> 'solicitada' then raise exception 'MUTUAL_ESTADO_INVALIDO: solo se aprueban solicitadas'; end if;
  -- Serializa las aprobaciones del mismo afiliado: dos operaciones simultáneas no pueden superar el tope entre ambas
  perform pg_advisory_xact_lock(hashtextextended('afiliado:' || op.afiliado_id::text, 0));
  v_pre := fn_preevaluar(p_operacion);
  if v_pre ->> 'veredicto' = 'rechazo_sugerido' then
    raise exception 'MUTUAL_CONTROL_BLOQUEANTE: %',
      (select string_agg(c ->> 'codigo', ', ') from jsonb_array_elements(v_pre -> 'controles') c
        where c ->> 'severidad' = 'bloquea' and (c ->> 'ok')::boolean = false);
  end if;
  perform fn_cambiar_estado(p_operacion, 'aprobada', p_motivo);
  v_aut := fn_generar_autorizacion(p_operacion);
  select * into a from afiliados where id = op.afiliado_id;
  perform fn_notificar(a.perfil_id, 'operacion_aprobada', 'Tu solicitud fue aprobada',
                       'Pasá por la mutual a firmar tu convenio. Cuando esté firmado, podés retirar tu compra', p_operacion);
  return jsonb_build_object('operacion_id', p_operacion, 'autorizacion_id', v_aut, 'preevaluacion', v_pre);
end $$;


-- ---------------------------------------------------------------------
-- 8. Período de gracia de los afiliados nuevos
-- Un afiliado figura activo para financiar recién después de `afiliado.meses_gracia` meses desde el alta
-- (inclusive: se habilita el día siguiente al último día de la espera). Con 0 meses no hay espera.
-- ---------------------------------------------------------------------
create or replace function fn_habilitado_desde(p_fecha_alta date) returns date
language sql stable security definer set search_path = public, pg_temp as $$
  select case when fn_param_num('afiliado.meses_gracia') <= 0 then p_fecha_alta
              else (p_fecha_alta + make_interval(months => fn_param_num('afiliado.meses_gracia')::int) + interval '1 day')::date
         end;
$$;

-- El afiliado consulta su propia situación para mostrar su credencial (activa o en período de espera)
create or replace function rpc_mi_habilitacion() returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
declare a afiliados;
begin
  perform fn_exigir_usuario();
  select * into a from afiliados where id = fn_afiliado_actual();
  if a.id is null then raise exception 'MUTUAL_SIN_PERMISO'; end if;
  return jsonb_build_object(
    'estado', case when a.estado <> 'activo' then a.estado::text
                   when fn_hoy() < fn_habilitado_desde(a.fecha_alta) then 'en_espera' else 'activo' end,
    'habilitado_desde', fn_habilitado_desde(a.fecha_alta),
    'fecha_alta', a.fecha_alta);
end $$;

-- ---------------------------------------------------------------------
-- 9. El comercio solicita la financiación en nombre del afiliado presente
-- El comercio identifica al afiliado (QR o DNI), carga la compra, simula con rpc_simular (sin ver su capacidad)
-- y solicita con esta función. La firma del convenio en la mutual es lo que obliga al afiliado.
-- ---------------------------------------------------------------------
create or replace function rpc_solicitar_en_comercio(
  p_operacion uuid, p_plan uuid, p_cuotas int, p_anticipo bigint default 0, p_promo uuid default null)
returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
declare op operaciones; a afiliados; v_cond uuid;
begin
  perform fn_exigir_usuario();
  if not fn_tiene_capacidad('comercio.cotizar') then raise exception 'MUTUAL_SIN_PERMISO'; end if;
  select * into op from operaciones where id = p_operacion for update;
  if op.id is null then raise exception 'MUTUAL_OPERACION_INEXISTENTE'; end if;
  if op.sucursal_id not in (select fn_sucursales_del_usuario()) then raise exception 'MUTUAL_SIN_PERMISO'; end if;
  if op.origen <> 'comercio' or op.tipo <> 'financiada' or op.estado <> 'borrador' then raise exception 'MUTUAL_ESTADO_INVALIDO'; end if;
  perform fn_exigir_modulo('financiacion', op.comercio_id);
  if op.precio_lista_centavos <= 0 then raise exception 'MUTUAL_PRECIO_INVALIDO'; end if;
  select * into a from afiliados where id = op.afiliado_id;
  if a.estado <> 'activo' or fn_hoy() < fn_habilitado_desde(a.fecha_alta) then raise exception 'MUTUAL_AFILIADO_INACTIVO'; end if;

  perform fn_validar_opcion(p_operacion, p_plan, p_cuotas, p_promo);
  update operaciones set mes_liquidacion_inicial = fn_mes_liquidacion_inicial(a.empresa_id, fn_hoy()) where id = op.id;
  v_cond := fn_insertar_condiciones(p_operacion, p_plan, p_cuotas, p_anticipo, p_promo, 'comercio');
  perform fn_cambiar_estado(p_operacion, 'solicitada');
  return jsonb_build_object('operacion_id', p_operacion, 'condicion_id', v_cond, 'estado', 'solicitada');
end $$;

-- La secretaría registra en la oficina la aceptación (o el rechazo) de una contraoferta por parte del afiliado
create or replace function rpc_responder_contraoferta_en_oficina(p_operacion uuid, p_acepta boolean) returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
declare op operaciones; v_pre jsonb; v_aut uuid;
begin
  perform fn_exigir_usuario();
  if not fn_tiene_capacidad('operaciones.aprobar') then raise exception 'MUTUAL_SIN_PERMISO'; end if;
  select * into op from operaciones where id = p_operacion for update;
  if op.id is null then raise exception 'MUTUAL_OPERACION_INEXISTENTE'; end if;
  if op.estado <> 'contraoferta' then raise exception 'MUTUAL_ESTADO_INVALIDO'; end if;
  perform pg_advisory_xact_lock(hashtextextended('afiliado:' || op.afiliado_id::text, 0));
  if not p_acepta then
    perform fn_cambiar_estado(p_operacion, 'rechazada', 'El afiliado rechazó la contraoferta en la oficina');
    return jsonb_build_object('estado', 'rechazada');
  end if;
  v_pre := fn_preevaluar(p_operacion);
  if v_pre ->> 'veredicto' = 'rechazo_sugerido' then raise exception 'MUTUAL_CONTROL_BLOQUEANTE'; end if;
  perform fn_cambiar_estado(p_operacion, 'aprobada', 'Contraoferta aceptada por el afiliado en la oficina');
  v_aut := fn_generar_autorizacion(p_operacion);
  return jsonb_build_object('estado', 'aprobada', 'autorizacion_id', v_aut);
end $$;

-- ---------------------------------------------------------------------
-- 10. Aviso al comercio cuando la operación queda autorizada (convenio firmado): ya puede entregar
-- ---------------------------------------------------------------------
create or replace function fn_trg_aviso_comercio_autorizada() returns trigger
language plpgsql security definer set search_path = public, pg_temp as $$
declare o operaciones; u record;
begin
  if new.hacia = 'autorizada' then
    select * into o from operaciones where id = new.operacion_id;
    for u in
      select distinct ur.usuario_id
        from usuario_rol ur
       where ur.activo
         and ((ur.rol = 'vendedor' and ur.sucursal_id = o.sucursal_id)
           or (ur.rol = 'admin_comercio' and ur.comercio_id = o.comercio_id))
    loop
      perform fn_notificar(u.usuario_id, 'retiro_habilitado',
                           'Retiro habilitado: operación N.º ' || o.numero,
                           'El convenio está firmado. El afiliado ya puede retirar su compra', o.id);
    end loop;
  end if;
  return new;
end $$;
create trigger operacion_historial_aviso_comercio after insert on operacion_historial
  for each row execute function fn_trg_aviso_comercio_autorizada();

-- ---------------------------------------------------------------------
-- 7. Permisos de ejecución: nada público por defecto (igual que en el módulo 07)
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
```
