# SQL 02 · Motor de configuración

Parámetros con vigencia, planes y tramos versionados, asignación por comercio, promociones, reglas de control, calendario, plantillas y control de cambios con doble control.

- Orden de ejecución: SQL 01 a 07 son de producción y se ejecutan en orden. SQL 08 (demo) y SQL 09 (pruebas) son solo para proyectos de prueba o demostración.
- Cómo correrlo: Supabase → SQL Editor → pegar el bloque completo → Run. Si el editor corta por tamaño, ejecutarlo por secciones (cada sección está separada por una línea de guiones).
- Estado: probado en PostgreSQL 16 con simulación de `auth` y `storage` (ver `15_AUDITORIA_CRUZADA.md`). Tamaño: 629 líneas.

```sql
-- =====================================================================
-- MÓDULO 02 · MOTOR DE CONFIGURACIÓN
-- Parámetros, planes, tramos, promociones, reglas, calendario, plantillas
-- y control de cambios con doble control (quien propone no aprueba).
-- Requiere el módulo 01.
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. Control de cambios: funciones comunes
-- ---------------------------------------------------------------------
create or replace function fn_chequear_aprobacion(
  p_critico boolean, p_estado estado_config, p_estado_anterior estado_config,
  p_creado uuid, p_aprobado uuid) returns void
language plpgsql as $$
begin
  if p_estado = 'aprobado' and p_estado_anterior is distinct from 'aprobado' then
    if current_setting('app.seed', true) = 'on' then return; end if;   -- carga inicial
    if p_critico then
      if p_aprobado is null then
        raise exception 'MUTUAL_FALTA_APROBADOR: un cambio crítico requiere aprobador';
      end if;
      if p_creado is not null and p_aprobado = p_creado then
        raise exception 'MUTUAL_DOBLE_CONTROL: nadie aprueba su propio cambio';
      end if;
    end if;
  end if;
end $$;

-- Una versión aprobada no se edita: solo se cierra su vigencia o se archiva
create or replace function fn_version_inmutable() returns trigger
language plpgsql as $$
begin
  if tg_op = 'DELETE' then
    if old.estado in ('aprobado','archivado') then
      raise exception 'MUTUAL_VERSION_INMUTABLE: una versión aprobada no se borra (%)', tg_table_name;
    end if;
    return old;
  end if;
  if old.estado in ('aprobado','archivado') then
    if (to_jsonb(new) - 'vigente_hasta' - 'estado') <> (to_jsonb(old) - 'vigente_hasta' - 'estado')
       or (new.estado <> old.estado and not (old.estado = 'aprobado' and new.estado = 'archivado')) then
      raise exception 'MUTUAL_VERSION_INMUTABLE: una versión aprobada no se edita; clone una nueva (%)', tg_table_name;
    end if;
  end if;
  return new;
end $$;

-- ---------------------------------------------------------------------
-- 2. Parámetros globales
-- ---------------------------------------------------------------------
create table parametros_def (
  clave          text primary key,
  grupo          text not null,
  descripcion    text not null,
  tipo           text not null check (tipo in ('entero','porcentaje','booleano','texto','opcion','dinero')),
  valor_defecto  jsonb not null,
  minimo         numeric,
  maximo         numeric,
  opciones       text[],
  critico        boolean not null default false
);

create table parametros_valor (
  id             uuid primary key default gen_random_uuid(),
  clave          text not null references parametros_def (clave),
  valor          jsonb not null,
  version        int not null,
  estado         estado_config not null default 'borrador',
  vigente_desde  timestamptz not null default now(),
  vigente_hasta  timestamptz,
  motivo         text,
  creado_por     uuid references perfiles (id),
  aprobado_por   uuid references perfiles (id),
  created_at     timestamptz not null default now(),
  unique (clave, version),
  check (vigente_hasta is null or vigente_hasta > vigente_desde),
  constraint parametros_valor_sin_solape
    exclude using gist (clave with =, tstzrange(vigente_desde, vigente_hasta) with &&)
    where (estado = 'aprobado')
);

create or replace function fn_validar_valor_param(p_def parametros_def, p_valor jsonb) returns void
language plpgsql immutable as $$
declare v_num numeric;
begin
  case p_def.tipo
    when 'booleano' then
      if jsonb_typeof(p_valor) <> 'boolean' then
        raise exception 'MUTUAL_VALOR_INVALIDO: % debe ser verdadero o falso', p_def.clave;
      end if;
    when 'texto' then
      if jsonb_typeof(p_valor) <> 'string' then
        raise exception 'MUTUAL_VALOR_INVALIDO: % debe ser texto', p_def.clave;
      end if;
    when 'opcion' then
      if jsonb_typeof(p_valor) <> 'string' or not ((p_valor #>> '{}') = any (p_def.opciones)) then
        raise exception 'MUTUAL_VALOR_INVALIDO: % debe ser una de %', p_def.clave, p_def.opciones;
      end if;
    else  -- entero, porcentaje, dinero
      if jsonb_typeof(p_valor) <> 'number' then
        raise exception 'MUTUAL_VALOR_INVALIDO: % debe ser numérico', p_def.clave;
      end if;
      v_num := (p_valor #>> '{}')::numeric;
      if p_def.tipo in ('entero','dinero') and v_num <> trunc(v_num) then
        raise exception 'MUTUAL_VALOR_INVALIDO: % debe ser entero', p_def.clave;
      end if;
      if p_def.minimo is not null and v_num < p_def.minimo then
        raise exception 'MUTUAL_VALOR_INVALIDO: % no puede ser menor que %', p_def.clave, p_def.minimo;
      end if;
      if p_def.maximo is not null and v_num > p_def.maximo then
        raise exception 'MUTUAL_VALOR_INVALIDO: % no puede ser mayor que %', p_def.clave, p_def.maximo;
      end if;
  end case;
end $$;

create or replace function fn_trg_parametros_valor() returns trigger
language plpgsql security definer set search_path = public, pg_temp as $$
declare v_def parametros_def;
begin
  select * into v_def from parametros_def where clave = new.clave;
  perform fn_validar_valor_param(v_def, new.valor);
  if tg_op = 'INSERT' then new.creado_por := coalesce(new.creado_por, auth.uid()); end if;
  perform fn_chequear_aprobacion(v_def.critico, new.estado,
            case when tg_op = 'UPDATE' then old.estado end, new.creado_por, new.aprobado_por);
  return new;
end $$;
create trigger parametros_valor_chk before insert or update on parametros_valor
  for each row execute function fn_trg_parametros_valor();
create trigger parametros_valor_inm before update or delete on parametros_valor
  for each row execute function fn_version_inmutable();

-- Lectura del valor efectivo (versión aprobada y vigente, o valor por defecto)
create or replace function fn_param(p_clave text, p_fecha timestamptz default now()) returns jsonb
language plpgsql stable as $$
declare v jsonb;
begin
  select pv.valor into v
  from parametros_valor pv
  where pv.clave = p_clave and pv.estado = 'aprobado'
    and pv.vigente_desde <= p_fecha and (pv.vigente_hasta is null or pv.vigente_hasta > p_fecha)
  order by pv.vigente_desde desc limit 1;
  if v is null then
    select d.valor_defecto into v from parametros_def d where d.clave = p_clave;
    if v is null then raise exception 'MUTUAL_PARAMETRO_INEXISTENTE: %', p_clave; end if;
  end if;
  return v;
end $$;

create or replace function fn_param_num(p_clave text, p_fecha timestamptz default now()) returns numeric
language sql stable as $$ select (fn_param(p_clave, p_fecha) #>> '{}')::numeric $$;
create or replace function fn_param_int(p_clave text, p_fecha timestamptz default now()) returns int
language sql stable as $$ select (fn_param(p_clave, p_fecha) #>> '{}')::numeric::int $$;
create or replace function fn_param_bool(p_clave text, p_fecha timestamptz default now()) returns boolean
language sql stable as $$ select (fn_param(p_clave, p_fecha) #>> '{}')::boolean $$;
create or replace function fn_param_txt(p_clave text, p_fecha timestamptz default now()) returns text
language sql stable as $$ select fn_param(p_clave, p_fecha) #>> '{}' $$;

insert into parametros_def (clave, grupo, descripcion, tipo, valor_defecto, minimo, maximo, opciones, critico) values
 ('afectacion.porcentaje_maximo','afectacion','Porcentaje máximo del sueldo neto comprometible por mes','porcentaje','20',0,100,null,true),
 ('afectacion.base','afectacion','Base del cálculo de afectación','opcion','"neto_ultimo_recibo"',null,null,array['neto_ultimo_recibo'],true),
 ('afectacion.restar_otros_descuentos','afectacion','Restar otros descuentos del recibo antes de calcular','booleano','false',null,null,null,true),
 ('recibo.vigencia_dias','recibos','Días de validez de un recibo verificado','entero','45',1,365,null,false),
 ('autorizacion.vigencia_dias','autorizacion','Días de validez de una autorización aprobada','entero','7',1,60,null,false),
 ('cuotas.maximo_global','cuotas','Máximo de cuotas de cualquier plan','entero','12',1,60,null,true),
 ('primera_cuota.meses_desde_liquidacion','cobro','Meses de demora de la primera cuota respecto de la liquidación vigente (0 = entra en la liquidación del mes de aprobación)','entero','0',0,6,null,true),
 ('pago_comercio.plazo_horas_habiles','pagos','Plazo de pago al comercio, en horas hábiles','entero','48',0,720,null,true),
 ('redondeo.modo','cobro','Redondeo de cuotas (la última cuota absorbe la diferencia)','opcion','"centavos"',null,null,array['centavos','pesos'],true),
 ('anticipo.habilitado','anticipo','Permitir anticipo en la compra','booleano','false',null,null,null,false),
 ('anticipo.minimo_porcentaje','anticipo','Anticipo mínimo (porcentaje del precio) si está habilitado','porcentaje','0',0,100,null,false),
 ('cft.mostrar','transparencia','Mostrar costo financiero total al afiliado','booleano','true',null,null,null,false),
 ('familiares.pueden_retirar','familiares','Un familiar habilitado por el titular puede retirar','booleano','true',null,null,null,false),
 ('familiares.pueden_comprar','familiares','Un familiar puede iniciar compras','booleano','false',null,null,null,false),
 ('excepciones.habilitadas','excepciones','Permitir excepciones a las reglas (nunca al tope de afectación)','booleano','false',null,null,null,true),
 ('excepciones.confirmaciones_requeridas','excepciones','Confirmaciones de comisión directiva por excepción','entero','2',1,5,null,true),
 ('aprobacion.modo','aprobacion','Modo de aprobación','opcion','"manual"',null,null,array['manual','semiautomatico','automatico'],true),
 ('aprobacion.automatica_monto_maximo','aprobacion','Monto máximo (centavos) para aprobación semiautomática o automática','dinero','0',0,null,null,true),
 ('qr.rotacion_segundos','seguridad','Cada cuánto cambia el QR de la credencial','entero','120',30,900,null,false),
 ('dni.intentos_maximos','seguridad','Intentos de validación de DNI antes del bloqueo temporal','entero','5',1,20,null,false),
 ('retiro.validez_minutos','seguridad','Minutos de validez de la identidad validada en el retiro','entero','60',5,1440,null,false),
 ('notificaciones.whatsapp_oficial','notificaciones','Usar la API oficial de WhatsApp','booleano','false',null,null,null,false);

-- ---------------------------------------------------------------------
-- 3. Planes de financiación (versionados) y tramos
-- ---------------------------------------------------------------------
create table plan_familias (
  codigo      text primary key check (codigo ~ '^[A-Z0-9_]{2,30}$'),
  nombre      text not null,
  descripcion text,
  activa      boolean not null default true
);

create table planes (
  id                  uuid primary key default gen_random_uuid(),
  codigo              text not null references plan_familias (codigo),
  version             int  not null,
  metodo              metodo_calculo not null,
  redondeo            text check (redondeo in ('centavos','pesos')),
  monto_min_centavos  bigint not null default 0 check (monto_min_centavos >= 0),
  monto_max_centavos  bigint check (monto_max_centavos is null or monto_max_centavos > 0),
  cuotas_min          int not null default 1 check (cuotas_min >= 1),
  cuotas_max          int not null check (cuotas_max >= 1),
  anticipo_permitido  boolean not null default false,
  anticipo_min_bps    int not null default 0 check (anticipo_min_bps between 0 and 10000),
  cargo_fijo_centavos bigint not null default 0 check (cargo_fijo_centavos >= 0),
  cargo_pct_bps       int not null default 0 check (cargo_pct_bps between 0 and 10000),
  estado              estado_config not null default 'borrador',
  vigente_desde       timestamptz not null default now(),
  vigente_hasta       timestamptz,
  motivo              text,
  creado_por          uuid references perfiles (id),
  aprobado_por        uuid references perfiles (id),
  created_at          timestamptz not null default now(),
  unique (codigo, version),
  check (cuotas_min <= cuotas_max),
  check (monto_max_centavos is null or monto_min_centavos <= monto_max_centavos),
  check (vigente_hasta is null or vigente_hasta > vigente_desde),
  constraint planes_sin_solape
    exclude using gist (codigo with =, tstzrange(vigente_desde, vigente_hasta) with &&)
    where (estado = 'aprobado')
);

create table plan_tramos (
  id           uuid primary key default gen_random_uuid(),
  plan_id      uuid not null references planes (id) on delete cascade,
  cuotas_desde int not null check (cuotas_desde >= 1),
  cuotas_hasta int not null,
  tasa_bps     int not null check (tasa_bps >= 0),   -- mensual (simple/francés) o total (recargo_unico)
  check (cuotas_desde <= cuotas_hasta),
  constraint plan_tramos_sin_solape
    exclude using gist (plan_id with =, int4range(cuotas_desde, cuotas_hasta, '[]') with &&)
);

create table plan_elegibilidad (
  id        uuid primary key default gen_random_uuid(),
  plan_id   uuid not null references planes (id) on delete cascade,
  tipo      text not null check (tipo in ('empresa','rubro','antiguedad_meses')),
  valor_id  uuid,
  valor_num int,
  check ((tipo = 'antiguedad_meses' and valor_num is not null)
      or (tipo in ('empresa','rubro') and valor_id is not null))
);

create or replace function fn_trg_planes() returns trigger
language plpgsql security definer set search_path = public, pg_temp as $$
begin
  if tg_op = 'INSERT' then new.creado_por := coalesce(new.creado_por, auth.uid()); end if;
  perform fn_chequear_aprobacion(true, new.estado,
            case when tg_op = 'UPDATE' then old.estado end, new.creado_por, new.aprobado_por);
  return new;
end $$;
create trigger planes_chk before insert or update on planes
  for each row execute function fn_trg_planes();
create trigger planes_inm before update or delete on planes
  for each row execute function fn_version_inmutable();

-- Los tramos y la elegibilidad solo se editan mientras el plan es borrador o pendiente
create or replace function fn_trg_plan_hijos() returns trigger
language plpgsql security definer set search_path = public, pg_temp as $$
declare v_plan uuid; v_estado estado_config;
begin
  v_plan := case when tg_op = 'DELETE' then old.plan_id else new.plan_id end;
  select estado into v_estado from planes where id = v_plan;
  if v_estado is not null and v_estado in ('aprobado','archivado')
     and current_setting('app.seed', true) is distinct from 'on' then
    raise exception 'MUTUAL_VERSION_INMUTABLE: el plan está aprobado; clone una versión nueva';
  end if;
  return case when tg_op = 'DELETE' then old else new end;
end $$;
create trigger plan_tramos_inm before insert or update or delete on plan_tramos
  for each row execute function fn_trg_plan_hijos();
create trigger plan_eleg_inm before insert or update or delete on plan_elegibilidad
  for each row execute function fn_trg_plan_hijos();

create or replace function fn_plan_vigente(p_codigo text, p_fecha timestamptz default now()) returns uuid
language sql stable as $$
  select p.id from planes p
  where p.codigo = p_codigo and p.estado = 'aprobado'
    and p.vigente_desde <= p_fecha and (p.vigente_hasta is null or p.vigente_hasta > p_fecha)
  order by p.vigente_desde desc limit 1;
$$;

-- ---------------------------------------------------------------------
-- 4. Asignación por comercio y sucursal (herencia: global → comercio → sucursal)
-- ---------------------------------------------------------------------
create table comercio_planes (
  id                    uuid primary key default gen_random_uuid(),
  comercio_id           uuid not null references comercios (id) on delete cascade,
  sucursal_id           uuid references sucursales (id) on delete cascade,
  plan_codigo           text not null references plan_familias (codigo),
  habilitado            boolean not null default true,
  cuotas_max            int check (cuotas_max is null or cuotas_max >= 1),
  tope_operacion_centavos bigint check (tope_operacion_centavos is null or tope_operacion_centavos > 0),
  created_at            timestamptz not null default now()
);
create unique index comercio_planes_uk on comercio_planes (
  comercio_id, coalesce(sucursal_id, '00000000-0000-0000-0000-000000000000'::uuid), plan_codigo);

create table comercio_condiciones (
  id                          uuid primary key default gen_random_uuid(),
  comercio_id                 uuid not null references comercios (id) on delete cascade,
  sucursal_id                 uuid references sucursales (id) on delete cascade,
  descuento_pronto_pago_bps   int not null default 0 check (descuento_pronto_pago_bps between 0 and 10000),
  plazo_pago_horas_habiles    int check (plazo_pago_horas_habiles is null or plazo_pago_horas_habiles >= 0),
  tope_mensual_centavos       bigint check (tope_mensual_centavos is null or tope_mensual_centavos > 0),
  vigente_desde               timestamptz not null default now(),
  vigente_hasta               timestamptz,
  creado_por                  uuid references perfiles (id),
  created_at                  timestamptz not null default now(),
  check (vigente_hasta is null or vigente_hasta > vigente_desde),
  constraint comercio_condiciones_sin_solape
    exclude using gist (comercio_id with =,
      (coalesce(sucursal_id, '00000000-0000-0000-0000-000000000000'::uuid)) with =,
      tstzrange(vigente_desde, vigente_hasta) with &&)
);

-- Configuración efectiva de un plan para un comercio (la sucursal gana sobre el comercio)
create or replace function fn_comercio_plan_cfg(p_comercio uuid, p_sucursal uuid, p_plan_codigo text)
returns comercio_planes
language sql stable as $$
  select cp.* from comercio_planes cp
  where cp.comercio_id = p_comercio and cp.plan_codigo = p_plan_codigo
    and (cp.sucursal_id = p_sucursal or cp.sucursal_id is null)
  order by (cp.sucursal_id is null) limit 1;
$$;

-- Condiciones comerciales efectivas vigentes (la sucursal gana sobre el comercio)
create or replace function fn_condicion_comercial(p_comercio uuid, p_sucursal uuid, p_fecha timestamptz default now())
returns comercio_condiciones
language sql stable as $$
  select cc.* from comercio_condiciones cc
  where cc.comercio_id = p_comercio
    and (cc.sucursal_id = p_sucursal or cc.sucursal_id is null)
    and cc.vigente_desde <= p_fecha and (cc.vigente_hasta is null or cc.vigente_hasta > p_fecha)
  order by (cc.sucursal_id is null) limit 1;
$$;

-- ---------------------------------------------------------------------
-- 5. Promociones con cupo
-- ---------------------------------------------------------------------
create table promociones (
  id                          uuid primary key default gen_random_uuid(),
  nombre                      text not null,
  descripcion                 text,
  plan_codigo                 text references plan_familias (codigo),
  metodo                      metodo_calculo,
  tasa_bps                    int check (tasa_bps is null or tasa_bps >= 0),
  cuotas_max                  int check (cuotas_max is null or cuotas_max >= 1),
  financia                    financia_promo not null default 'mutual',
  descuento_extra_pronto_pago_bps int not null default 0 check (descuento_extra_pronto_pago_bps between 0 and 10000),
  cupo_operaciones            int check (cupo_operaciones is null or cupo_operaciones > 0),
  cupo_usado                  int not null default 0 check (cupo_usado >= 0),
  estado                      estado_config not null default 'borrador',
  vigente_desde               timestamptz not null default now(),
  vigente_hasta               timestamptz,
  motivo                      text,
  creado_por                  uuid references perfiles (id),
  aprobado_por                uuid references perfiles (id),
  created_at                  timestamptz not null default now(),
  check (vigente_hasta is null or vigente_hasta > vigente_desde),
  check (cupo_operaciones is null or cupo_usado <= cupo_operaciones)
);
create table promocion_alcance (
  id           uuid primary key default gen_random_uuid(),
  promocion_id uuid not null references promociones (id) on delete cascade,
  comercio_id  uuid references comercios (id) on delete cascade,
  rubro_id     uuid references rubros (id) on delete cascade,
  check ((comercio_id is not null)::int + (rubro_id is not null)::int = 1)
);

create or replace function fn_trg_promociones() returns trigger
language plpgsql security definer set search_path = public, pg_temp as $$
begin
  if tg_op = 'INSERT' then new.creado_por := coalesce(new.creado_por, auth.uid()); end if;
  perform fn_chequear_aprobacion(true, new.estado,
            case when tg_op = 'UPDATE' then old.estado end, new.creado_por, new.aprobado_por);
  return new;
end $$;
create trigger promociones_chk before insert or update on promociones
  for each row execute function fn_trg_promociones();

-- ---------------------------------------------------------------------
-- 6. Reglas de control (catálogo cerrado) y calendario
-- ---------------------------------------------------------------------
create table reglas_control (
  id         uuid primary key default gen_random_uuid(),
  codigo     text not null unique check (codigo in (
               'afiliado_activo','recibo_vigente','capacidad_mensual','empresa_habilitada',
               'comercio_activo_con_cupo','plan_habilitado_comercio','cuotas_dentro_de_limites',
               'monto_maximo_operacion','antiguedad_minima','operaciones_activas_maximas',
               'sin_diferencias_pendientes')),
  nombre     text not null,
  severidad  severidad_control not null,
  parametros jsonb not null default '{}'::jsonb,
  orden      int not null,
  activa     boolean not null default true,
  updated_at timestamptz not null default now(),
  updated_by uuid references perfiles (id)
);
create trigger reglas_updated before update on reglas_control
  for each row execute function fn_set_updated_at();

-- La capacidad mensual nunca puede dejar de bloquear ni desactivarse
create or replace function fn_trg_reglas() returns trigger
language plpgsql as $$
begin
  if new.codigo = 'capacidad_mensual' and (not new.activa or new.severidad <> 'bloquea') then
    raise exception 'MUTUAL_REGLA_PROTEGIDA: el control de capacidad mensual no se puede desactivar ni relajar';
  end if;
  new.updated_by := coalesce(auth.uid(), new.updated_by);
  return new;
end $$;
create trigger reglas_chk before insert or update on reglas_control
  for each row execute function fn_trg_reglas();

insert into reglas_control (codigo, nombre, severidad, parametros, orden, activa) values
 ('afiliado_activo','Afiliado activo','bloquea','{}',10,true),
 ('recibo_vigente','Recibo de sueldo vigente','bloquea','{}',20,true),
 ('capacidad_mensual','Capacidad mensual de descuento','bloquea','{}',30,true),
 ('empresa_habilitada','Empresa con convenio de descuento','bloquea','{}',40,true),
 ('comercio_activo_con_cupo','Comercio activo y dentro de su tope mensual','bloquea','{}',50,true),
 ('plan_habilitado_comercio','Plan habilitado para el comercio','bloquea','{}',60,true),
 ('cuotas_dentro_de_limites','Cuotas y monto dentro de los límites','bloquea','{}',70,true),
 ('monto_maximo_operacion','Monto máximo por operación','revision','{"centavos": 300000000}',80,true),
 ('antiguedad_minima','Antigüedad mínima como afiliado','bloquea','{"meses": 3}',90,false),
 ('operaciones_activas_maximas','Máximo de operaciones vigentes','bloquea','{"max": 3}',100,false),
 ('sin_diferencias_pendientes','Sin diferencias de liquidación pendientes','advierte','{}',110,true);

create table feriados (
  fecha       date primary key,
  descripcion text not null
);

-- ---------------------------------------------------------------------
-- 7. Plantillas versionadas
-- ---------------------------------------------------------------------
create table plantillas (
  id             uuid primary key default gen_random_uuid(),
  tipo           plantilla_tipo not null,
  codigo         text not null,
  clave          text,
  version        int not null,
  cuerpo         text not null,
  hash           text,
  estado         estado_config not null default 'borrador',
  vigente_desde  timestamptz not null default now(),
  vigente_hasta  timestamptz,
  motivo         text,
  creado_por     uuid references perfiles (id),
  aprobado_por   uuid references perfiles (id),
  created_at     timestamptz not null default now(),
  unique (tipo, codigo, version),
  check (vigente_hasta is null or vigente_hasta > vigente_desde),
  constraint plantillas_sin_solape
    exclude using gist (clave with =, tstzrange(vigente_desde, vigente_hasta) with &&)
    where (estado = 'aprobado')
);

-- Variables permitidas (lista cerrada) para las plantillas de autorización
create or replace function fn_variables_autorizacion() returns text[]
language sql immutable as $$
  select array['nro_operacion','fecha','afiliado_nombre','afiliado_dni','empresa','comercio','sucursal',
               'descripcion','precio_lista','anticipo','monto_financiado','cuotas_n','cuota_estandar',
               'total_a_pagar','tasa_mensual_pct','cft_tea_pct','mes_primera_cuota','mes_ultima_cuota',
               'vencimiento'];
$$;

create or replace function fn_trg_plantillas() returns trigger
language plpgsql security definer set search_path = public, pg_temp as $$
declare v_vars text[];
begin
  if tg_op = 'INSERT' then new.creado_por := coalesce(new.creado_por, auth.uid()); end if;
  if new.tipo = 'autorizacion_descuento' then
    select coalesce(array_agg(distinct m[1]), '{}') into v_vars
    from regexp_matches(new.cuerpo, '\{\{\s*([a-z_]+)\s*\}\}', 'g') as m;
    if exists (select 1 from unnest(v_vars) v where v <> all (fn_variables_autorizacion())) then
      raise exception 'MUTUAL_VARIABLE_NO_PERMITIDA: la plantilla usa variables fuera de la lista cerrada';
    end if;
  end if;
  new.hash  := encode(sha256(convert_to(new.cuerpo, 'UTF8')), 'hex');
  new.clave := new.tipo::text || ':' || new.codigo;
  perform fn_chequear_aprobacion(new.tipo = 'autorizacion_descuento', new.estado,
            case when tg_op = 'UPDATE' then old.estado end, new.creado_por, new.aprobado_por);
  return new;
end $$;
create trigger plantillas_chk before insert or update on plantillas
  for each row execute function fn_trg_plantillas();
create trigger plantillas_inm before update or delete on plantillas
  for each row execute function fn_version_inmutable();

-- ---------------------------------------------------------------------
-- 8. Vista de cambios pendientes de aprobación
-- ---------------------------------------------------------------------
create view v_cambios_pendientes with (security_invoker = true) as
  select 'parametros_valor'::text as tabla, pv.id, pv.clave as detalle, pv.version, pv.vigente_desde,
         pv.motivo, pv.creado_por, pv.created_at, d.critico
  from parametros_valor pv join parametros_def d on d.clave = pv.clave
  where pv.estado = 'pendiente'
  union all
  select 'planes', p.id, p.codigo, p.version, p.vigente_desde, p.motivo, p.creado_por, p.created_at, true
  from planes p where p.estado = 'pendiente'
  union all
  select 'plantillas', t.id, t.tipo::text || ':' || t.codigo, t.version, t.vigente_desde, t.motivo,
         t.creado_por, t.created_at, (t.tipo = 'autorizacion_descuento')
  from plantillas t where t.estado = 'pendiente'
  union all
  select 'promociones', pr.id, pr.nombre, 1, pr.vigente_desde, pr.motivo, pr.creado_por, pr.created_at, true
  from promociones pr where pr.estado = 'pendiente';

-- ---------------------------------------------------------------------
-- 9. RPC de control de cambios
-- ---------------------------------------------------------------------
create or replace function rpc_proponer_parametro(
  p_clave text, p_valor jsonb, p_vigente_desde timestamptz default null, p_motivo text default null)
returns uuid
language plpgsql security definer set search_path = public, pg_temp as $$
declare v_id uuid; v_ver int;
begin
  if not fn_tiene_capacidad('config.parametros.editar') then
    raise exception 'MUTUAL_SIN_PERMISO: config.parametros.editar';
  end if;
  if not exists (select 1 from parametros_def where clave = p_clave) then
    raise exception 'MUTUAL_PARAMETRO_INEXISTENTE: %', p_clave;
  end if;
  select coalesce(max(version), 0) + 1 into v_ver from parametros_valor where clave = p_clave;
  insert into parametros_valor (clave, valor, version, estado, vigente_desde, motivo, creado_por)
  values (p_clave, p_valor, v_ver, 'pendiente', coalesce(p_vigente_desde, now()), p_motivo, auth.uid())
  returning id into v_id;
  return v_id;
end $$;

create or replace function rpc_aprobar_cambio(p_tabla text, p_id uuid, p_vigente_desde timestamptz default null)
returns void
language plpgsql security definer set search_path = public, pg_temp as $$
declare
  v_desde timestamptz; v_estado estado_config; v_critico boolean := true;
  v_clave text; v_cod text; v_tipo plantilla_tipo; v_creado uuid; v_cuotas_min int; v_cuotas_max int;
  v_metodo metodo_calculo;
begin
  if p_tabla not in ('parametros_valor','planes','plantillas','promociones') then
    raise exception 'MUTUAL_TABLA_NO_SOPORTADA: %', p_tabla;
  end if;

  if p_tabla = 'parametros_valor' then
    select pv.estado, pv.vigente_desde, pv.clave, d.critico into v_estado, v_desde, v_clave, v_critico
    from parametros_valor pv join parametros_def d on d.clave = pv.clave where pv.id = p_id for update of pv;
  elsif p_tabla = 'planes' then
    select estado, vigente_desde, codigo, cuotas_min, cuotas_max, metodo
      into v_estado, v_desde, v_cod, v_cuotas_min, v_cuotas_max, v_metodo
    from planes where id = p_id for update;
  elsif p_tabla = 'plantillas' then
    select estado, vigente_desde, codigo, tipo into v_estado, v_desde, v_cod, v_tipo
    from plantillas where id = p_id for update;
    v_critico := (v_tipo = 'autorizacion_descuento');
  else
    select estado, vigente_desde into v_estado, v_desde from promociones where id = p_id for update;
  end if;

  if v_estado is null then raise exception 'MUTUAL_NO_ENCONTRADO'; end if;
  if v_estado <> 'pendiente' then raise exception 'MUTUAL_ESTADO_INVALIDO: solo se aprueban cambios pendientes'; end if;

  if v_critico then
    if not fn_tiene_capacidad('config.cambios.aprobar') then
      raise exception 'MUTUAL_SIN_PERMISO: config.cambios.aprobar';
    end if;
  elsif not (fn_tiene_capacidad('config.cambios.aprobar') or fn_tiene_capacidad('config.parametros.editar')) then
    raise exception 'MUTUAL_SIN_PERMISO';
  end if;

  v_desde := coalesce(p_vigente_desde, v_desde);
  if v_desde < now() - interval '5 minutes' then
    v_desde := now();
  end if;

  if p_tabla = 'planes' and v_metodo <> 'sin_interes' then
    if exists (
      select 1 from generate_series(v_cuotas_min, v_cuotas_max) n
      where not exists (select 1 from plan_tramos t where t.plan_id = p_id and n between t.cuotas_desde and t.cuotas_hasta)
    ) then
      raise exception 'MUTUAL_PLAN_TRAMOS_INCOMPLETOS: hay cantidades de cuotas sin tramo';
    end if;
  end if;

  -- Cerrar la versión anterior en el instante en que arranca la nueva
  if p_tabla = 'parametros_valor' then
    update parametros_valor set vigente_hasta = v_desde
     where clave = v_clave and estado = 'aprobado' and id <> p_id
       and vigente_desde < v_desde and (vigente_hasta is null or vigente_hasta > v_desde);
    update parametros_valor set estado = 'aprobado', aprobado_por = auth.uid(), vigente_desde = v_desde where id = p_id;
  elsif p_tabla = 'planes' then
    update planes set vigente_hasta = v_desde
     where codigo = v_cod and estado = 'aprobado' and id <> p_id
       and vigente_desde < v_desde and (vigente_hasta is null or vigente_hasta > v_desde);
    update planes set estado = 'aprobado', aprobado_por = auth.uid(), vigente_desde = v_desde where id = p_id;
  elsif p_tabla = 'plantillas' then
    update plantillas set vigente_hasta = v_desde
     where tipo = (select tipo from plantillas where id = p_id) and codigo = v_cod
       and estado = 'aprobado' and id <> p_id
       and vigente_desde < v_desde and (vigente_hasta is null or vigente_hasta > v_desde);
    update plantillas set estado = 'aprobado', aprobado_por = auth.uid(), vigente_desde = v_desde where id = p_id;
  else
    update promociones set estado = 'aprobado', aprobado_por = auth.uid(), vigente_desde = v_desde where id = p_id;
  end if;

  insert into auditoria (actor_id, accion, entidad, entidad_id, despues, origen)
  values (auth.uid(), 'APROBAR_CAMBIO', p_tabla, p_id::text, jsonb_build_object('vigente_desde', v_desde), 'rpc');
end $$;

create or replace function rpc_rechazar_cambio(p_tabla text, p_id uuid, p_motivo text)
returns void
language plpgsql security definer set search_path = public, pg_temp as $$
begin
  if not (fn_tiene_capacidad('config.cambios.aprobar') or fn_tiene_capacidad('config.parametros.editar')) then
    raise exception 'MUTUAL_SIN_PERMISO';
  end if;
  if p_tabla = 'parametros_valor' then
    update parametros_valor set estado = 'rechazado', motivo = coalesce(p_motivo, motivo) where id = p_id and estado = 'pendiente';
  elsif p_tabla = 'planes' then
    update planes set estado = 'rechazado', motivo = coalesce(p_motivo, motivo) where id = p_id and estado = 'pendiente';
  elsif p_tabla = 'plantillas' then
    update plantillas set estado = 'rechazado', motivo = coalesce(p_motivo, motivo) where id = p_id and estado = 'pendiente';
  elsif p_tabla = 'promociones' then
    update promociones set estado = 'rechazado', motivo = coalesce(p_motivo, motivo) where id = p_id and estado = 'pendiente';
  else
    raise exception 'MUTUAL_TABLA_NO_SOPORTADA: %', p_tabla;
  end if;
  if not found then raise exception 'MUTUAL_NO_ENCONTRADO_O_NO_PENDIENTE'; end if;
  insert into auditoria (actor_id, accion, entidad, entidad_id, despues, origen)
  values (auth.uid(), 'RECHAZAR_CAMBIO', p_tabla, p_id::text, jsonb_build_object('motivo', p_motivo), 'rpc');
end $$;
```
