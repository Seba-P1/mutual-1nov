# SQL 04 · Motor de cálculo y reglas

Cálculo de planes (4 métodos), CFT, capacidad mensual mes a mes, pre-evaluación, contraoferta automática, días hábiles, máquina de estados y generación de la autorización.

- Orden de ejecución: SQL 01 a 07 son de producción y se ejecutan en orden. SQL 08 (demo) y SQL 09 (pruebas) son solo para proyectos de prueba o demostración.
- Cómo correrlo: Supabase → SQL Editor → pegar el bloque completo → Run. Si el editor corta por tamaño, ejecutarlo por secciones (cada sección está separada por una línea de guiones).
- Estado: probado en PostgreSQL 16 con simulación de `auth` y `storage` (ver `15_AUDITORIA_CRUZADA.md`). Tamaño: 615 líneas.

```sql
-- =====================================================================
-- MÓDULO 04 · MOTOR: cálculo de planes, capacidad mensual, pre-evaluación,
-- contraoferta, calendario hábil y máquina de estados.
-- Todo el dinero se calcula acá, en el servidor. Requiere módulos 01 a 03.
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. Calendario
-- ---------------------------------------------------------------------
create or replace function fn_hoy() returns date
language sql stable as $$ select (now() at time zone 'America/Argentina/Buenos_Aires')::date $$;

create or replace function fn_es_dia_habil(p_fecha date) returns boolean
language sql stable as $$
  select extract(isodow from p_fecha) < 6
     and not exists (select 1 from feriados f where f.fecha = p_fecha);
$$;

-- Suma horas hábiles (24 h = 1 día hábil). Si el origen cae en día no hábil, el reloj
-- arranca el próximo día hábil.
create or replace function fn_sumar_horas_habiles(p_desde timestamptz, p_horas int) returns timestamptz
language plpgsql stable as $$
declare
  v_local timestamp := p_desde at time zone 'America/Argentina/Buenos_Aires';
  v_dias  int := ceil(p_horas / 24.0)::int;
begin
  while not fn_es_dia_habil(v_local::date) loop v_local := v_local + interval '1 day'; end loop;
  while v_dias > 0 loop
    v_local := v_local + interval '1 day';
    if fn_es_dia_habil(v_local::date) then v_dias := v_dias - 1; end if;
  end loop;
  return v_local at time zone 'America/Argentina/Buenos_Aires';
end $$;

-- Mes de liquidación (planilla) en que entra la primera cuota
create or replace function fn_mes_liquidacion_inicial(p_empresa uuid, p_fecha date) returns date
language plpgsql stable as $$
declare v_cierre int; v_mes date; v_ultimo int;
begin
  select cierre_dia into v_cierre from empresas where id = p_empresa;
  if v_cierre is null then raise exception 'MUTUAL_AFILIADO_SIN_EMPRESA'; end if;
  v_mes    := date_trunc('month', p_fecha)::date;
  v_ultimo := extract(day from (v_mes + interval '1 month' - interval '1 day'))::int;
  if extract(day from p_fecha) > least(v_cierre, v_ultimo) then
    v_mes := (v_mes + interval '1 month')::date;
  end if;
  return (v_mes + make_interval(months => fn_param_int('primera_cuota.meses_desde_liquidacion')))::date;
end $$;

create or replace function fn_fmt_pesos(p_centavos bigint) returns text
language sql immutable as $$
  select '$ ' || translate(to_char(p_centavos / 100.0, 'FM999,999,999,990.00'), ',.', '.,');
$$;

-- ---------------------------------------------------------------------
-- 2. Costo financiero total efectivo anual (TIR mensual por bisección)
-- ---------------------------------------------------------------------
create or replace function fn_cft_tea(p_monto bigint, p_cuotas bigint[]) returns numeric
language plpgsql immutable as $$
declare lo numeric := 0; hi numeric := 10; mid numeric; v numeric; i int; t int;
begin
  if p_monto <= 0 or p_cuotas is null then return null; end if;
  if (select sum(x) from unnest(p_cuotas) x) <= p_monto then return 0; end if;
  for i in 1..60 loop
    mid := (lo + hi) / 2; v := 0;
    for t in 1..array_length(p_cuotas, 1) loop
      v := v + p_cuotas[t]::numeric / power(1 + mid, t);
    end loop;
    if v > p_monto then lo := mid; else hi := mid; end if;
  end loop;
  return round(power(1 + (lo + hi) / 2, 12) - 1, 6);
end $$;

-- ---------------------------------------------------------------------
-- 3. Cálculo de un plan (conjunto cerrado de métodos)
-- ---------------------------------------------------------------------
create or replace function fn_calcular_plan(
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
  if v_plan.estado <> 'aprobado' or v_plan.vigente_desde > p_fecha
     or (v_plan.vigente_hasta is not null and v_plan.vigente_hasta <= p_fecha) then
    raise exception 'MUTUAL_PLAN_NO_VIGENTE';
  end if;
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

-- ---------------------------------------------------------------------
-- 4. Capacidad mensual de descuento
-- ---------------------------------------------------------------------
create or replace function fn_recibo_vigente(p_afiliado uuid, p_fecha date default fn_hoy())
returns recibos_sueldo
language sql stable as $$
  select r.* from recibos_sueldo r
  where r.afiliado_id = p_afiliado and r.estado = 'verificado'
    and (r.verificado_en at time zone 'America/Argentina/Buenos_Aires')::date
        + fn_param_int('recibo.vigencia_dias') >= p_fecha
  order by r.periodo desc, r.verificado_en desc
  limit 1;
$$;

create or replace function fn_capacidad_centavos(p_afiliado uuid, p_fecha date default fn_hoy())
returns bigint
language plpgsql stable as $$
declare r recibos_sueldo; v_base bigint;
begin
  r := fn_recibo_vigente(p_afiliado, p_fecha);
  if r.id is null then return null; end if;
  v_base := r.sueldo_neto_centavos
          - case when fn_param_bool('afectacion.restar_otros_descuentos') then r.otros_descuentos_centavos else 0 end;
  if v_base <= 0 then return 0; end if;
  return floor(v_base::numeric * fn_param_num('afectacion.porcentaje_maximo') / 100)::bigint;
end $$;

create or replace function fn_compromiso_mes(p_afiliado uuid, p_mes date, p_excluir uuid default null)
returns bigint
language sql stable as $$
  select coalesce(sum(c.monto_centavos), 0)::bigint
  from cuotas c
  where c.afiliado_id = p_afiliado and c.mes_liquidacion = p_mes and c.estado <> 'anulada'
    and (p_excluir is null or c.operacion_id <> p_excluir);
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

-- ---------------------------------------------------------------------
-- 5. Elegibilidad y planes disponibles
-- ---------------------------------------------------------------------
create or replace function fn_plan_elegible(p_plan uuid, p_afiliado uuid, p_comercio uuid) returns boolean
language plpgsql stable as $$
declare a afiliados; c comercios; v_meses int;
begin
  select * into a from afiliados where id = p_afiliado;
  select * into c from comercios where id = p_comercio;
  if exists (select 1 from plan_elegibilidad where plan_id = p_plan and tipo = 'empresa')
     and not exists (select 1 from plan_elegibilidad where plan_id = p_plan and tipo = 'empresa' and valor_id = a.empresa_id) then
    return false;
  end if;
  if exists (select 1 from plan_elegibilidad where plan_id = p_plan and tipo = 'rubro')
     and not exists (select 1 from plan_elegibilidad where plan_id = p_plan and tipo = 'rubro' and valor_id = c.rubro_id) then
    return false;
  end if;
  v_meses := (extract(year from age(fn_hoy(), a.fecha_alta)) * 12 + extract(month from age(fn_hoy(), a.fecha_alta)))::int;
  if exists (select 1 from plan_elegibilidad where plan_id = p_plan and tipo = 'antiguedad_meses' and valor_num > v_meses) then
    return false;
  end if;
  return true;
end $$;

create or replace function fn_promo_aplica(p_promo uuid, p_comercio uuid) returns boolean
language sql stable as $$
  select not exists (select 1 from promocion_alcance pa where pa.promocion_id = p_promo)
      or exists (
        select 1 from promocion_alcance pa
        where pa.promocion_id = p_promo
          and (pa.comercio_id = p_comercio
               or pa.rubro_id = (select rubro_id from comercios where id = p_comercio)));
$$;

-- Planes y promociones que el comercio puede ofrecer a este afiliado (sin mostrar tasas)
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
    where pr.estado = 'aprobado' and pr.vigente_desde <= now()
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

-- ---------------------------------------------------------------------
-- 6. Pre-evaluación (catálogo cerrado de controles)
-- ---------------------------------------------------------------------
create or replace function fn_preevaluar(p_operacion uuid) returns jsonb
language plpgsql stable as $$
declare
  op operaciones; c operacion_condiciones; a afiliados; e empresas; com comercios; suc sucursales;
  pl planes; cfg comercio_planes; cc comercio_condiciones; rec recibos_sueldo; rg record;
  v_ok boolean; v_detalle text; v_datos jsonb; v_arr jsonb := '[]'::jsonb; v_cap jsonb;
  v_usado bigint; v_limite bigint; v_n int; v_meses int; v_veredicto text := 'aprobable'; v_adv boolean := false;
begin
  select * into op from operaciones where id = p_operacion;
  if not found then raise exception 'MUTUAL_OPERACION_INEXISTENTE'; end if;
  select * into c   from operacion_condiciones where id = op.condicion_vigente_id;
  if c.id is null then raise exception 'MUTUAL_OPERACION_SIN_CONDICIONES'; end if;
  select * into a   from afiliados  where id = op.afiliado_id;
  select * into e   from empresas   where id = a.empresa_id;
  select * into com from comercios  where id = op.comercio_id;
  select * into suc from sucursales where id = op.sucursal_id;
  select * into pl  from planes     where id = c.plan_id;
  cfg := fn_comercio_plan_cfg(op.comercio_id, op.sucursal_id, c.plan_codigo);
  cc  := fn_condicion_comercial(op.comercio_id, op.sucursal_id);

  for rg in select * from reglas_control where activa order by orden loop
    v_ok := true; v_detalle := null; v_datos := '{}'::jsonb;
    case rg.codigo
      when 'afiliado_activo' then
        v_ok := a.estado = 'activo'; v_detalle := 'Estado del afiliado: ' || a.estado;
      when 'recibo_vigente' then
        rec := fn_recibo_vigente(op.afiliado_id);
        v_ok := rec.id is not null;
        v_detalle := case when v_ok then 'Recibo verificado y vigente' else 'No hay un recibo verificado y vigente' end;
      when 'capacidad_mensual' then
        v_cap := fn_evaluar_capacidad(op.afiliado_id, op.mes_liquidacion_inicial, c.cuotas_centavos, op.id);
        v_ok := (v_cap ->> 'ok')::boolean; v_datos := v_cap;
        v_detalle := case when v_ok then 'La cuota entra en la capacidad de todos los meses'
                          when v_cap ->> 'motivo' = 'SIN_RECIBO_VIGENTE' then 'Sin recibo vigente para calcular'
                          else 'La cuota supera la capacidad desde ' || (v_cap ->> 'primer_mes_falla') end;
      when 'empresa_habilitada' then
        v_ok := e.id is not null and e.convenio_descuento and e.activa;
        v_detalle := coalesce('Empresa: ' || e.nombre, 'El afiliado no tiene empresa');
      when 'comercio_activo_con_cupo' then
        v_ok := com.estado = 'activo' and suc.activa;
        v_detalle := 'Comercio: ' || com.estado;
        if v_ok and cc.tope_mensual_centavos is not null then
          select coalesce(sum(oc.monto_financiado_centavos), 0) into v_usado
          from operaciones o join operacion_condiciones oc on oc.id = o.condicion_vigente_id
          where o.comercio_id = op.comercio_id and o.id <> op.id
            and o.estado in ('aprobada','autorizada','entregada','pagada','cerrada')
            and o.aprobada_en >= date_trunc('month', now());
          v_ok := v_usado + c.monto_financiado_centavos <= cc.tope_mensual_centavos;
          v_datos := jsonb_build_object('usado', v_usado, 'tope', cc.tope_mensual_centavos);
          v_detalle := case when v_ok then 'Dentro del tope mensual del comercio' else 'Supera el tope mensual del comercio' end;
        end if;
      when 'plan_habilitado_comercio' then
        v_ok := cfg.id is not null and cfg.habilitado and fn_plan_elegible(c.plan_id, op.afiliado_id, op.comercio_id);
        v_detalle := case when v_ok then 'Plan habilitado y elegible' else 'Plan no habilitado o no elegible' end;
      when 'cuotas_dentro_de_limites' then
        v_ok := c.cuotas_n between pl.cuotas_min and least(pl.cuotas_max, fn_param_int('cuotas.maximo_global'),
                                  coalesce(cfg.cuotas_max, pl.cuotas_max))
                and c.monto_financiado_centavos >= pl.monto_min_centavos
                and (pl.monto_max_centavos is null or c.monto_financiado_centavos <= pl.monto_max_centavos);
        v_detalle := case when v_ok then 'Cuotas y monto dentro de los límites' else 'Cuotas o monto fuera de los límites' end;
      when 'monto_maximo_operacion' then
        v_limite := coalesce(cfg.tope_operacion_centavos, (rg.parametros ->> 'centavos')::bigint);
        v_ok := v_limite is null or c.precio_lista_centavos <= v_limite;
        v_datos := jsonb_build_object('limite', v_limite);
        v_detalle := case when v_ok then 'Dentro del monto máximo por operación' else 'Supera el monto máximo por operación' end;
      when 'antiguedad_minima' then
        v_meses := (extract(year from age(fn_hoy(), a.fecha_alta)) * 12 + extract(month from age(fn_hoy(), a.fecha_alta)))::int;
        v_ok := v_meses >= (rg.parametros ->> 'meses')::int;
        v_detalle := 'Antigüedad: ' || v_meses || ' meses';
      when 'operaciones_activas_maximas' then
        select count(*) into v_n from operaciones o
         where o.afiliado_id = op.afiliado_id and o.id <> op.id
           and o.estado in ('aprobada','autorizada','entregada','pagada');
        v_ok := v_n < (rg.parametros ->> 'max')::int;
        v_detalle := 'Operaciones vigentes: ' || v_n;
      when 'sin_diferencias_pendientes' then
        v_ok := not exists (select 1 from cuotas q where q.afiliado_id = op.afiliado_id and q.estado = 'diferencia');
        v_detalle := case when v_ok then 'Sin diferencias pendientes' else 'Tiene diferencias de liquidación sin resolver' end;
    end case;

    v_arr := v_arr || jsonb_build_object('codigo', rg.codigo, 'nombre', rg.nombre, 'severidad', rg.severidad,
                                         'ok', v_ok, 'detalle', v_detalle, 'datos', v_datos);
    if not v_ok then
      if rg.severidad = 'bloquea' then v_veredicto := 'rechazo_sugerido';
      elsif rg.severidad = 'revision' and v_veredicto = 'aprobable' then v_veredicto := 'requiere_revision';
      elsif rg.severidad = 'advierte' then v_adv := true;
      end if;
    end if;
  end loop;

  return jsonb_build_object('operacion_id', p_operacion, 'veredicto', v_veredicto,
                            'advertencias', v_adv, 'controles', v_arr);
end $$;

-- ---------------------------------------------------------------------
-- 7. Contraoferta automática
-- ---------------------------------------------------------------------
create or replace function fn_prueba_condiciones(
  p_plan uuid, p_precio bigint, p_n int, p_anticipo bigint, p_promo uuid,
  p_afiliado uuid, p_mes date, p_op uuid) returns boolean
language plpgsql stable as $$
declare r resultado_plan; e jsonb;
begin
  r := fn_calcular_plan(p_plan, p_precio, p_n, p_anticipo, p_promo);
  e := fn_evaluar_capacidad(p_afiliado, p_mes, r.cuotas_centavos, p_op);
  return (e ->> 'ok')::boolean;
exception when others then
  return false;
end $$;

create or replace function fn_contraoferta(p_operacion uuid) returns jsonb
language plpgsql stable as $$
declare
  op operaciones; c operacion_condiciones; pl planes; cfg comercio_planes; promo promociones;
  v_plan_id uuid; v_eval jsonb; r resultado_plan; v_max_n int; v_n int;
  v_mas jsonb; v_ant jsonb; v_lo bigint; v_hi bigint; v_mid bigint; v_i int;
begin
  select * into op from operaciones where id = p_operacion;
  select * into c  from operacion_condiciones where id = op.condicion_vigente_id;
  v_eval := fn_evaluar_capacidad(op.afiliado_id, op.mes_liquidacion_inicial, c.cuotas_centavos, op.id);
  if (v_eval ->> 'ok')::boolean then return jsonb_build_object('necesaria', false); end if;
  if v_eval ->> 'capacidad' is null then
    return jsonb_build_object('necesaria', true, 'motivo', 'SIN_RECIBO_VIGENTE');
  end if;

  v_plan_id := fn_plan_vigente(c.plan_codigo);
  if v_plan_id is null then return jsonb_build_object('necesaria', true, 'motivo', 'PLAN_NO_VIGENTE'); end if;
  select * into pl from planes where id = v_plan_id;
  cfg := fn_comercio_plan_cfg(op.comercio_id, op.sucursal_id, c.plan_codigo);
  if c.promocion_id is not null then select * into promo from promociones where id = c.promocion_id; end if;

  -- a) Más cuotas
  v_max_n := least(pl.cuotas_max, fn_param_int('cuotas.maximo_global'),
                   coalesce(cfg.cuotas_max, pl.cuotas_max), coalesce(promo.cuotas_max, pl.cuotas_max));
  for v_n in (c.cuotas_n + 1)..greatest(v_max_n, c.cuotas_n) loop
    if fn_prueba_condiciones(v_plan_id, c.precio_lista_centavos, v_n, c.anticipo_centavos,
                             c.promocion_id, op.afiliado_id, op.mes_liquidacion_inicial, op.id) then
      r := fn_calcular_plan(v_plan_id, c.precio_lista_centavos, v_n, c.anticipo_centavos, c.promocion_id);
      v_mas := jsonb_build_object('cuotas_n', v_n, 'cuota', r.cuota_estandar_centavos,
                                  'total', r.total_a_pagar_centavos, 'tasa_bps', r.tasa_bps);
      exit;
    end if;
  end loop;

  -- b) Anticipo mínimo (solo si el anticipo está habilitado)
  if fn_param_bool('anticipo.habilitado') and pl.anticipo_permitido then
    v_lo := c.anticipo_centavos;
    v_hi := c.precio_lista_centavos - greatest(pl.monto_min_centavos, 100::bigint * c.cuotas_n);
    if v_hi > v_lo and fn_prueba_condiciones(v_plan_id, c.precio_lista_centavos, c.cuotas_n, v_hi,
                                             c.promocion_id, op.afiliado_id, op.mes_liquidacion_inicial, op.id) then
      for v_i in 1..60 loop
        exit when v_hi - v_lo <= 100;
        v_mid := (v_lo + v_hi) / 2;
        if fn_prueba_condiciones(v_plan_id, c.precio_lista_centavos, c.cuotas_n, v_mid,
                                 c.promocion_id, op.afiliado_id, op.mes_liquidacion_inicial, op.id) then
          v_hi := v_mid;
        else
          v_lo := v_mid;
        end if;
      end loop;
      v_hi := least(((v_hi + 99) / 100) * 100, c.precio_lista_centavos - 100);   -- a pesos enteros
      if fn_prueba_condiciones(v_plan_id, c.precio_lista_centavos, c.cuotas_n, v_hi,
                               c.promocion_id, op.afiliado_id, op.mes_liquidacion_inicial, op.id) then
        r := fn_calcular_plan(v_plan_id, c.precio_lista_centavos, c.cuotas_n, v_hi, c.promocion_id);
        v_ant := jsonb_build_object('anticipo', v_hi, 'monto_financiado', r.monto_financiado_centavos,
                                    'cuota', r.cuota_estandar_centavos, 'total', r.total_a_pagar_centavos);
      end if;
    end if;
  end if;

  return jsonb_build_object('necesaria', true, 'capacidad', v_eval -> 'capacidad',
           'primer_mes_falla', v_eval -> 'primer_mes_falla',
           'mas_cuotas', v_mas, 'anticipo_minimo', v_ant,
           'monto_maximo_financiable', case when v_ant is not null then (v_ant ->> 'monto_financiado')::bigint end);
end $$;

-- ---------------------------------------------------------------------
-- 8. Máquina de estados (interna; los RPC validan quién puede invocarla)
-- ---------------------------------------------------------------------
create or replace function fn_notificar(
  p_destinatario uuid, p_tipo text, p_titulo text, p_cuerpo text default null, p_operacion uuid default null)
returns void
language plpgsql security definer set search_path = public, pg_temp as $$
begin
  if p_destinatario is not null then
    insert into notificaciones (destinatario_id, tipo, titulo, cuerpo, operacion_id)
    values (p_destinatario, p_tipo, p_titulo, p_cuerpo, p_operacion);
  end if;
end $$;

create or replace function fn_cambiar_estado(p_operacion uuid, p_hacia estado_operacion, p_motivo text default null)
returns void
language plpgsql security definer set search_path = public, pg_temp as $$
declare op operaciones; c operacion_condiciones; v_empresa uuid;
begin
  select * into op from operaciones where id = p_operacion for update;
  if not found then raise exception 'MUTUAL_OPERACION_INEXISTENTE'; end if;
  if not exists (select 1 from operacion_transiciones t where t.desde = op.estado and t.hacia = p_hacia) then
    raise exception 'MUTUAL_TRANSICION_INVALIDA: % -> %', op.estado, p_hacia;
  end if;
  select * into c from operacion_condiciones where id = op.condicion_vigente_id;

  if p_hacia = 'solicitada' then
    update operaciones set solicitada_en = now(),
           vence_en = now() + make_interval(days => fn_param_int('autorizacion.vigencia_dias')) where id = op.id;

  elsif p_hacia = 'aprobada' then
    if c.promocion_id is not null then
      update promociones set cupo_usado = cupo_usado + 1
       where id = c.promocion_id and (cupo_operaciones is null or cupo_usado < cupo_operaciones);
      if not found then raise exception 'MUTUAL_PROMO_SIN_CUPO'; end if;
    end if;
    select empresa_id into v_empresa from afiliados where id = op.afiliado_id;
    insert into cuotas (operacion_id, afiliado_id, empresa_id, nro, mes_liquidacion, monto_centavos)
    select op.id, op.afiliado_id, v_empresa, n,
           (op.mes_liquidacion_inicial + make_interval(months => n - 1))::date, c.cuotas_centavos[n]
    from generate_series(1, c.cuotas_n) n;
    update operaciones set aprobada_en = now(),
           vence_en = now() + make_interval(days => fn_param_int('autorizacion.vigencia_dias')) where id = op.id;

  elsif p_hacia = 'autorizada' then
    update operaciones set autorizada_en = now() where id = op.id;
  elsif p_hacia = 'entregada' then
    update operaciones set entregada_en = now() where id = op.id;
  elsif p_hacia = 'pagada' then
    update operaciones set pagada_en = now() where id = op.id;
  elsif p_hacia = 'cerrada' then
    update operaciones set cerrada_en = now() where id = op.id;

  elsif p_hacia in ('rechazada','vencida','anulada') then
    if op.estado in ('aprobada','autorizada','entregada','pagada') then
      update cuotas set estado = 'anulada' where operacion_id = op.id and estado = 'programada';
    end if;
    if op.estado in ('aprobada','autorizada') and c.promocion_id is not null then
      update promociones set cupo_usado = greatest(cupo_usado - 1, 0) where id = c.promocion_id;
    end if;
    update autorizaciones_descuento set estado = 'anulada' where operacion_id = op.id and estado <> 'anulada';
    update pagos_comercio set estado = 'anulado' where operacion_id = op.id and estado in ('pendiente','retenido');
  end if;

  update operaciones set estado = p_hacia, motivo_estado = coalesce(p_motivo, motivo_estado) where id = op.id;
  insert into operacion_historial (operacion_id, desde, hacia, motivo, actor_id)
  values (op.id, op.estado, p_hacia, p_motivo, auth.uid());
end $$;

-- Vence las operaciones sin respuesta (programar con pg_cron o una función programada)
create or replace function fn_vencer_operaciones() returns int
language plpgsql security definer set search_path = public, pg_temp as $$
declare r record; v_n int := 0;
begin
  for r in select id from operaciones
           where estado in ('solicitada','contraoferta','aprobada','autorizada')
             and vence_en is not null and vence_en < now() loop
    perform fn_cambiar_estado(r.id, 'vencida', 'Vencida por falta de acción');
    v_n := v_n + 1;
  end loop;
  return v_n;
end $$;

-- ---------------------------------------------------------------------
-- 9. Documento de autorización de descuento (plantilla versionada)
-- ---------------------------------------------------------------------
create or replace function fn_generar_autorizacion(p_operacion uuid) returns uuid
language plpgsql security definer set search_path = public, pg_temp as $$
declare
  op operaciones; c operacion_condiciones; a afiliados; e empresas; com comercios; suc sucursales;
  pl plantillas; v_vars jsonb; v_txt text; k text; v text; v_id uuid; v_desc text;
begin
  select * into op from operaciones where id = p_operacion;
  select * into c  from operacion_condiciones where id = op.condicion_vigente_id;
  select * into a  from afiliados  where id = op.afiliado_id;
  select * into e  from empresas   where id = a.empresa_id;
  select * into com from comercios where id = op.comercio_id;
  select * into suc from sucursales where id = op.sucursal_id;
  select * into pl from plantillas
   where tipo = 'autorizacion_descuento' and codigo = 'default' and estado = 'aprobado'
     and vigente_desde <= now() and (vigente_hasta is null or vigente_hasta > now())
   order by vigente_desde desc limit 1;
  if pl.id is null then raise exception 'MUTUAL_SIN_PLANTILLA: no hay plantilla de autorización vigente'; end if;

  select string_agg(i.cantidad || ' x ' || i.descripcion, '; ') into v_desc
  from operacion_items i where i.operacion_id = op.id;

  v_vars := jsonb_build_object(
    'nro_operacion', op.numero, 'fecha', to_char(fn_hoy(), 'DD/MM/YYYY'),
    'afiliado_nombre', a.apellido || ', ' || a.nombre, 'afiliado_dni', a.dni,
    'empresa', e.nombre, 'comercio', com.nombre_fantasia, 'sucursal', suc.nombre,
    'descripcion', coalesce(v_desc, ''),
    'precio_lista', fn_fmt_pesos(c.precio_lista_centavos), 'anticipo', fn_fmt_pesos(c.anticipo_centavos),
    'monto_financiado', fn_fmt_pesos(c.monto_financiado_centavos), 'cuotas_n', c.cuotas_n,
    'cuota_estandar', fn_fmt_pesos(c.cuota_estandar_centavos), 'total_a_pagar', fn_fmt_pesos(c.total_a_pagar_centavos),
    'tasa_mensual_pct', to_char(c.tasa_bps / 100.0, 'FM990.00'),
    'cft_tea_pct', coalesce(to_char(c.cft_tea * 100, 'FM9990.00'), ''),
    'mes_primera_cuota', to_char(op.mes_liquidacion_inicial, 'MM/YYYY'),
    'mes_ultima_cuota', to_char((op.mes_liquidacion_inicial + make_interval(months => c.cuotas_n - 1))::date, 'MM/YYYY'),
    'vencimiento', to_char(op.vence_en at time zone 'America/Argentina/Buenos_Aires', 'DD/MM/YYYY'));

  v_txt := pl.cuerpo;
  for k, v in select key, value from jsonb_each_text(v_vars) loop
    v_txt := regexp_replace(v_txt, '\{\{\s*' || k || '\s*\}\}', replace(coalesce(v, ''), '\', '\\'), 'g');
  end loop;

  update autorizaciones_descuento set estado = 'anulada' where operacion_id = op.id and estado <> 'anulada';
  insert into autorizaciones_descuento (operacion_id, condicion_id, plantilla_id, plantilla_hash, contenido)
  values (op.id, c.id, pl.id, pl.hash, v_txt) returning id into v_id;
  return v_id;
end $$;
```
