# SQL 03 · Operaciones, cuotas, liquidaciones, facturas y pagos

Tablas del circuito de compra: operaciones con ítems, condiciones congeladas, máquina de estados fija, cuotas, liquidaciones por empresa, facturas, pagos, autorizaciones, OTP y avisos.

- Orden de ejecución: SQL 01 a 07 son de producción y se ejecutan en orden. SQL 08 (demo) y SQL 09 (pruebas) son solo para proyectos de prueba o demostración.
- Cómo correrlo: Supabase → SQL Editor → pegar el bloque completo → Run. Si el editor corta por tamaño, ejecutarlo por secciones (cada sección está separada por una línea de guiones).
- Estado: probado en PostgreSQL 16 con simulación de `auth` y `storage` (ver `15_AUDITORIA_CRUZADA.md`). Tamaño: 321 líneas.

```sql
-- =====================================================================
-- MÓDULO 03 · OPERACIONES, CUOTAS, LIQUIDACIONES, FACTURAS Y PAGOS
-- Requiere los módulos 01 y 02.
-- Estados de la operación (fijos):
--   borrador → solicitada → [contraoferta] → aprobada → autorizada →
--   entregada → pagada → cerrada     (salidas: rechazada, vencida, anulada)
--   aprobada   = la mutual aprobó; falta que el afiliado firme la autorización
--   autorizada = el afiliado firmó; lista para retirar en el comercio
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. Operaciones e ítems
-- ---------------------------------------------------------------------
create table operaciones (
  id                      uuid primary key default gen_random_uuid(),
  numero                  bigint generated always as identity unique,
  afiliado_id             uuid not null references afiliados (id),
  comercio_id             uuid not null references comercios (id),
  sucursal_id             uuid not null references sucursales (id),
  vendedor_id             uuid not null references perfiles (id),
  estado                  estado_operacion not null default 'borrador',
  precio_lista_centavos   bigint not null default 0 check (precio_lista_centavos >= 0),
  condicion_vigente_id    uuid,
  mes_liquidacion_inicial date check (mes_liquidacion_inicial is null
                                      or mes_liquidacion_inicial = date_trunc('month', mes_liquidacion_inicial)::date),
  vence_en                timestamptz,
  motivo_estado           text,
  retiro_validado_en      timestamptz,
  retiro_validado_por     uuid references perfiles (id),
  retiro_familiar_id      uuid references grupo_familiar (id),
  created_at              timestamptz not null default now(),
  updated_at              timestamptz not null default now(),
  solicitada_en           timestamptz,
  aprobada_en             timestamptz,
  autorizada_en           timestamptz,
  entregada_en            timestamptz,
  pagada_en               timestamptz,
  cerrada_en              timestamptz
);
create index operaciones_afiliado_idx on operaciones (afiliado_id, created_at desc);
create index operaciones_comercio_idx on operaciones (comercio_id, created_at desc);
create index operaciones_sucursal_idx on operaciones (sucursal_id, created_at desc);
create index operaciones_estado_idx   on operaciones (estado, created_at desc);
create index operaciones_fecha_idx    on operaciones (created_at desc);
create trigger operaciones_updated before update on operaciones
  for each row execute function fn_set_updated_at();

create table operacion_items (
  id                     uuid primary key default gen_random_uuid(),
  operacion_id           uuid not null references operaciones (id) on delete cascade,
  descripcion            text not null check (length(trim(descripcion)) > 0),
  cantidad               int  not null default 1 check (cantidad > 0),
  precio_unitario_centavos bigint not null check (precio_unitario_centavos >= 0)
);
create index operacion_items_op_idx on operacion_items (operacion_id);

-- El precio de lista siempre es la suma de los ítems y solo cambia en borrador
create or replace function fn_trg_items() returns trigger
language plpgsql security definer set search_path = public, pg_temp as $$
declare v_op uuid := case when tg_op = 'DELETE' then old.operacion_id else new.operacion_id end;
        v_estado estado_operacion;
begin
  select estado into v_estado from operaciones where id = v_op;
  if v_estado is null then return null; end if;      -- la operación se está borrando
  if v_estado <> 'borrador' then
    raise exception 'MUTUAL_PRECIO_CONGELADO: los ítems solo se editan en borrador; cree una nueva cotización';
  end if;
  update operaciones
     set precio_lista_centavos = coalesce((select sum(cantidad * precio_unitario_centavos)
                                           from operacion_items where operacion_id = v_op), 0)
   where id = v_op;
  return null;
end $$;
create trigger operacion_items_precio after insert or update or delete on operacion_items
  for each row execute function fn_trg_items();

-- ---------------------------------------------------------------------
-- 2. Condiciones congeladas (solo inserción)
-- ---------------------------------------------------------------------
create table operacion_condiciones (
  id                        uuid primary key default gen_random_uuid(),
  operacion_id              uuid not null references operaciones (id),
  version                   int  not null,
  origen                    text not null check (origen in ('afiliado','secretaria','super_admin')),
  plan_id                   uuid not null references planes (id),
  plan_codigo               text not null,
  plan_version              int  not null,
  promocion_id              uuid references promociones (id),
  metodo                    metodo_calculo not null,
  tasa_bps                  int  not null,
  cuotas_n                  int  not null check (cuotas_n > 0),
  precio_lista_centavos     bigint not null,
  anticipo_centavos         bigint not null default 0,
  monto_financiado_centavos bigint not null check (monto_financiado_centavos > 0),
  cargos_centavos           bigint not null default 0,
  total_a_pagar_centavos    bigint not null check (total_a_pagar_centavos > 0),
  cuota_estandar_centavos   bigint not null,
  cuotas_centavos           bigint[] not null,
  cft_tea                   numeric(12,6),
  parametros                jsonb not null,
  motivo                    text,
  creado_por                uuid references perfiles (id),
  created_at                timestamptz not null default now(),
  unique (operacion_id, version)
);
create index operacion_condiciones_op_idx on operacion_condiciones (operacion_id, version desc);

create or replace function fn_trg_condiciones() returns trigger
language plpgsql as $$
begin
  if coalesce(array_length(new.cuotas_centavos, 1), 0) <> new.cuotas_n then
    raise exception 'MUTUAL_CONDICIONES_INCONSISTENTES: la cantidad de cuotas no coincide';
  end if;
  if (select sum(x) from unnest(new.cuotas_centavos) x) <> new.total_a_pagar_centavos then
    raise exception 'MUTUAL_CONDICIONES_INCONSISTENTES: las cuotas no suman el total';
  end if;
  if exists (select 1 from unnest(new.cuotas_centavos) x where x <= 0) then
    raise exception 'MUTUAL_CONDICIONES_INCONSISTENTES: hay cuotas no positivas';
  end if;
  return new;
end $$;
create trigger operacion_condiciones_chk before insert on operacion_condiciones
  for each row execute function fn_trg_condiciones();
create trigger operacion_condiciones_inmutable before update or delete on operacion_condiciones
  for each row execute function fn_bloquear_modificacion();

alter table operaciones
  add constraint operaciones_condicion_fk foreign key (condicion_vigente_id)
  references operacion_condiciones (id) deferrable initially deferred;

-- ---------------------------------------------------------------------
-- 3. Máquina de estados (fija) e historial
-- ---------------------------------------------------------------------
create table operacion_transiciones (
  desde estado_operacion not null,
  hacia estado_operacion not null,
  primary key (desde, hacia)
);
insert into operacion_transiciones (desde, hacia) values
  ('borrador','solicitada'), ('borrador','anulada'),
  ('solicitada','aprobada'), ('solicitada','rechazada'), ('solicitada','contraoferta'),
  ('solicitada','vencida'),  ('solicitada','anulada'),
  ('contraoferta','aprobada'), ('contraoferta','rechazada'), ('contraoferta','vencida'),
  ('contraoferta','anulada'),
  ('aprobada','autorizada'), ('aprobada','vencida'), ('aprobada','anulada'),
  ('autorizada','entregada'), ('autorizada','vencida'), ('autorizada','anulada'),
  ('entregada','pagada'), ('entregada','anulada'),
  ('pagada','cerrada'), ('pagada','anulada');

create table operacion_historial (
  id           bigint generated always as identity primary key,
  operacion_id uuid not null references operaciones (id),
  desde        estado_operacion,
  hacia        estado_operacion not null,
  motivo       text,
  actor_id     uuid,
  ts           timestamptz not null default now()
);
create index operacion_historial_idx on operacion_historial (operacion_id, ts);
create trigger operacion_historial_inmutable before update or delete on operacion_historial
  for each row execute function fn_bloquear_modificacion();

-- ---------------------------------------------------------------------
-- 4. Liquidaciones por empresa, cuotas y depósitos
-- ---------------------------------------------------------------------
create table liquidaciones (
  id                        uuid primary key default gen_random_uuid(),
  empresa_id                uuid not null references empresas (id),
  mes                       date not null check (mes = date_trunc('month', mes)::date),
  estado                    estado_liquidacion not null default 'borrador',
  total_esperado_centavos   bigint not null default 0,
  total_depositado_centavos bigint not null default 0,
  enviada_en                timestamptz,
  depositada_en             timestamptz,
  conciliada_en             timestamptz,
  creada_por                uuid references perfiles (id),
  created_at                timestamptz not null default now(),
  unique (empresa_id, mes)
);

create table cuotas (
  id              uuid primary key default gen_random_uuid(),
  operacion_id    uuid not null references operaciones (id),
  afiliado_id     uuid not null references afiliados (id),
  empresa_id      uuid references empresas (id),
  nro             int  not null check (nro > 0),
  mes_liquidacion date not null check (mes_liquidacion = date_trunc('month', mes_liquidacion)::date),
  monto_centavos  bigint not null check (monto_centavos > 0),
  estado          estado_cuota not null default 'programada',
  liquidacion_id  uuid references liquidaciones (id),
  cobrado_centavos bigint not null default 0 check (cobrado_centavos >= 0),
  created_at      timestamptz not null default now(),
  unique (operacion_id, nro)
);
create index cuotas_afiliado_mes_idx on cuotas (afiliado_id, mes_liquidacion) where estado <> 'anulada';
create index cuotas_empresa_mes_idx  on cuotas (empresa_id, mes_liquidacion, estado);

create table liquidacion_lineas (
  id                  uuid primary key default gen_random_uuid(),
  liquidacion_id      uuid not null references liquidaciones (id) on delete cascade,
  afiliado_id         uuid not null references afiliados (id),
  esperado_centavos   bigint not null check (esperado_centavos >= 0),
  depositado_centavos bigint not null default 0 check (depositado_centavos >= 0),
  diferencia_centavos bigint not null default 0,
  motivo              text,
  unique (liquidacion_id, afiliado_id)
);

create table depositos_empresa (
  id              uuid primary key default gen_random_uuid(),
  liquidacion_id  uuid not null references liquidaciones (id),
  fecha           date not null,
  monto_centavos  bigint not null check (monto_centavos > 0),
  comprobante_path text,
  registrado_por  uuid references perfiles (id),
  created_at      timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- 5. Facturas y pagos a comercios
-- ---------------------------------------------------------------------
create table facturas_comercio (
  id                  uuid primary key default gen_random_uuid(),
  operacion_id        uuid not null unique references operaciones (id),
  numero              text not null,
  fecha               date not null,
  importe_centavos    bigint not null check (importe_centavos > 0),
  archivo_path        text not null,
  estado              estado_factura not null default 'cargada',
  diferencia_centavos bigint not null default 0,
  cargada_por         uuid references perfiles (id),
  created_at          timestamptz not null default now()
);

create table pagos_comercio (
  id                         uuid primary key default gen_random_uuid(),
  operacion_id               uuid not null unique references operaciones (id),
  factura_id                 uuid not null references facturas_comercio (id),
  importe_bruto_centavos     bigint not null check (importe_bruto_centavos > 0),
  descuento_pronto_pago_bps  int not null default 0 check (descuento_pronto_pago_bps between 0 and 10000),
  importe_neto_centavos      bigint not null check (importe_neto_centavos > 0),
  vence_en                   timestamptz not null,
  estado                     estado_pago not null default 'pendiente',
  pagado_en                  timestamptz,
  pagado_por                 uuid references perfiles (id),
  comprobante_path           text,
  created_at                 timestamptz not null default now()
);
create index pagos_estado_vence_idx on pagos_comercio (estado, vence_en);

-- ---------------------------------------------------------------------
-- 6. Autorización de descuento, excepciones, OTP, intentos y avisos
-- ---------------------------------------------------------------------
create table autorizaciones_descuento (
  id                    uuid primary key default gen_random_uuid(),
  operacion_id          uuid not null references operaciones (id),
  condicion_id          uuid not null references operacion_condiciones (id),
  plantilla_id          uuid not null references plantillas (id),
  plantilla_hash        text not null,
  contenido             text not null,
  documento_path        text,
  estado                text not null default 'generada' check (estado in ('generada','aceptada','anulada')),
  metodo_aceptacion     text check (metodo_aceptacion in ('otp_whatsapp','papel_firmado')),
  aceptada_en           timestamptz,
  evidencia             jsonb,
  created_at            timestamptz not null default now()
);
create unique index autorizacion_activa_uk on autorizaciones_descuento (operacion_id) where estado <> 'anulada';

create table excepciones (
  id            uuid primary key default gen_random_uuid(),
  operacion_id  uuid not null references operaciones (id),
  tipo          text not null,
  motivo        text not null,
  estado        text not null default 'pendiente' check (estado in ('pendiente','aprobada','rechazada')),
  solicitada_por uuid references perfiles (id),
  created_at    timestamptz not null default now()
);
create table excepcion_confirmaciones (
  excepcion_id uuid not null references excepciones (id) on delete cascade,
  usuario_id   uuid not null references perfiles (id),
  decision     boolean not null,
  created_at   timestamptz not null default now(),
  primary key (excepcion_id, usuario_id)
);

create table otp_codigos (
  id           uuid primary key default gen_random_uuid(),
  afiliado_id  uuid not null references afiliados (id),
  operacion_id uuid references operaciones (id),
  proposito    text not null check (proposito in ('firma_autorizacion','recuperar_cuenta')),
  codigo_hash  text not null,
  expira_en    timestamptz not null,
  intentos     int not null default 0,
  usado_en     timestamptz,
  created_at   timestamptz not null default now()
);
create index otp_op_idx on otp_codigos (operacion_id, proposito, created_at desc);

create table dni_intentos (
  id           bigint generated always as identity primary key,
  operacion_id uuid not null references operaciones (id),
  actor_id     uuid,
  exitoso      boolean not null,
  ts           timestamptz not null default now()
);
create index dni_intentos_idx on dni_intentos (operacion_id, ts desc);
create trigger dni_intentos_inmutable before update or delete on dni_intentos
  for each row execute function fn_bloquear_modificacion();

create table notificaciones (
  id              uuid primary key default gen_random_uuid(),
  destinatario_id uuid not null references perfiles (id) on delete cascade,
  tipo            text not null,
  titulo          text not null,
  cuerpo          text,
  operacion_id    uuid references operaciones (id),
  leida_en        timestamptz,
  created_at      timestamptz not null default now()
);
create index notificaciones_dest_idx on notificaciones (destinatario_id, created_at desc);
```
