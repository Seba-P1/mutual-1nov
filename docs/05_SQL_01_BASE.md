# SQL 01 · Base: tipos, personas, comercios, roles y auditoría

Ejecutar primero. Crea los tipos de estado, las tablas de personas, empresas, comercios y roles, la auditoría inmutable y las funciones de seguridad. Carga los roles y capacidades iniciales.

- Orden de ejecución: SQL 01 a 07 son de producción y se ejecutan en orden. SQL 08 (demo) y SQL 09 (pruebas) son solo para proyectos de prueba o demostración.
- Cómo correrlo: Supabase → SQL Editor → pegar el bloque completo → Run. Si el editor corta por tamaño, ejecutarlo por secciones (cada sección está separada por una línea de guiones).
- Estado: probado en PostgreSQL 16 con simulación de `auth` y `storage` (ver `15_AUDITORIA_CRUZADA.md`). Tamaño: 378 líneas.

```sql
-- =====================================================================
-- MÓDULO 01 · BASE: tipos, personas, comercios, roles y auditoría
-- Ejecutar primero. Compatible con Supabase (PostgreSQL 15 o superior).
-- Dinero: siempre en centavos enteros (bigint). Tasas: en puntos básicos
-- (300 = 3,00%). Fechas con hora: timestamptz.
-- =====================================================================

create schema if not exists extensions;
create extension if not exists btree_gist with schema extensions;   -- necesaria para las vigencias sin solapamiento

-- ---------------------------------------------------------------------
-- 1. Tipos enumerados (máquinas de estados fijas, no configurables)
-- ---------------------------------------------------------------------
create type estado_afiliado     as enum ('activo','suspendido','baja');
create type estado_comercio     as enum ('activo','suspendido','baja');
create type estado_recibo       as enum ('pendiente','verificado','rechazado');
create type estado_config       as enum ('borrador','pendiente','aprobado','rechazado','archivado');
create type metodo_calculo      as enum ('simple_sobre_lista','cuota_fija_francesa','recargo_unico','sin_interes');
create type severidad_control   as enum ('bloquea','revision','advierte');
create type financia_promo      as enum ('mutual','comercio');
create type plantilla_tipo      as enum ('autorizacion_descuento','planilla_liquidacion','mensaje');
create type estado_operacion    as enum ('borrador','solicitada','contraoferta','aprobada','autorizada',
                                         'entregada','pagada','cerrada','rechazada','vencida','anulada');
create type estado_cuota        as enum ('programada','liquidada','cobrada','diferencia','anulada');
create type estado_liquidacion  as enum ('borrador','enviada','depositada','conciliada','con_diferencias');
create type estado_factura      as enum ('cargada','conforme','con_diferencia','rechazada');
create type estado_pago         as enum ('pendiente','retenido','pagado','anulado');

-- Resultado de un cálculo de plan (lo devuelve fn_calcular_plan)
create type resultado_plan as (
  metodo                   metodo_calculo,
  tasa_bps                 int,
  cuotas_n                 int,
  precio_lista_centavos    bigint,
  anticipo_centavos        bigint,
  monto_financiado_centavos bigint,
  cargos_centavos          bigint,
  total_a_pagar_centavos   bigint,
  cuota_estandar_centavos  bigint,
  cuotas_centavos          bigint[],
  cft_tea                  numeric
);

-- ---------------------------------------------------------------------
-- 2. Utilidades
-- ---------------------------------------------------------------------
create or replace function fn_set_updated_at() returns trigger
language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end $$;

-- Bloquea UPDATE y DELETE: tablas de solo inserción (historial, auditoría, condiciones)
create or replace function fn_bloquear_modificacion() returns trigger
language plpgsql as $$
begin
  raise exception 'MUTUAL_TABLA_INMUTABLE: % es de solo inserción', tg_table_name;
end $$;

-- ---------------------------------------------------------------------
-- 3. Auditoría (inmutable)
-- ---------------------------------------------------------------------
create table auditoria (
  id         bigint generated always as identity primary key,
  ts         timestamptz not null default now(),
  actor_id   uuid,
  accion     text not null,
  entidad    text not null,
  entidad_id text,
  antes      jsonb,
  despues    jsonb,
  origen     text
);
create index auditoria_entidad_idx on auditoria (entidad, entidad_id, ts desc);
create index auditoria_actor_idx   on auditoria (actor_id, ts desc);
create trigger auditoria_inmutable before update or delete on auditoria
  for each row execute function fn_bloquear_modificacion();

-- Trigger genérico de auditoría (se asocia a las tablas en el módulo 06)
create or replace function fn_auditar() returns trigger
language plpgsql security definer set search_path = public, pg_temp as $$
declare
  v_fila jsonb := case when tg_op = 'DELETE' then to_jsonb(old) else to_jsonb(new) end;
begin
  insert into auditoria (actor_id, accion, entidad, entidad_id, antes, despues, origen)
  values (
    auth.uid(), tg_op, tg_table_name, v_fila ->> 'id',
    case when tg_op in ('UPDATE','DELETE') then to_jsonb(old) end,
    case when tg_op in ('INSERT','UPDATE') then to_jsonb(new) end,
    'trigger'
  );
  return null;
end $$;

-- ---------------------------------------------------------------------
-- 4. Perfiles (1 a 1 con auth.users)
-- ---------------------------------------------------------------------
create table perfiles (
  id         uuid primary key references auth.users (id) on delete cascade,
  nombre     text not null,
  apellido   text not null,
  dni        text check (dni ~ '^[0-9]{6,9}$'),
  telefono   text,
  activo     boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index perfiles_dni_uk on perfiles (dni) where dni is not null;
create trigger perfiles_updated before update on perfiles
  for each row execute function fn_set_updated_at();

-- ---------------------------------------------------------------------
-- 5. Empresas empleadoras
-- ---------------------------------------------------------------------
create table empresas (
  id                 uuid primary key default gen_random_uuid(),
  nombre             text not null unique,
  cuit               text,
  cierre_dia         int  not null check (cierre_dia between 1 and 31),
  deposito_dia       int  check (deposito_dia between 1 and 31),
  contacto_nombre    text,
  contacto_email     text,
  contacto_telefono  text,
  formato_planilla   jsonb not null default '{}'::jsonb,
  convenio_descuento boolean not null default true,
  activa             boolean not null default true,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now()
);
create trigger empresas_updated before update on empresas
  for each row execute function fn_set_updated_at();

-- ---------------------------------------------------------------------
-- 6. Afiliados, grupo familiar y recibos de sueldo
-- ---------------------------------------------------------------------
create table afiliados (
  id               uuid primary key default gen_random_uuid(),
  perfil_id        uuid unique references perfiles (id) on delete set null,
  nro_afiliado     text unique,
  dni              text not null unique check (dni ~ '^[0-9]{6,9}$'),
  nombre           text not null,
  apellido         text not null,
  telefono_whatsapp text,
  email            text,
  fecha_nacimiento date,
  empresa_id       uuid references empresas (id),
  estado           estado_afiliado not null default 'activo',
  fecha_alta       date not null default current_date,
  foto_path        text,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);
create index afiliados_empresa_idx on afiliados (empresa_id);
create index afiliados_nombre_idx  on afiliados (apellido, nombre);
create trigger afiliados_updated before update on afiliados
  for each row execute function fn_set_updated_at();

create table grupo_familiar (
  id            uuid primary key default gen_random_uuid(),
  afiliado_id   uuid not null references afiliados (id) on delete cascade,
  nombre        text not null,
  apellido      text not null,
  dni           text not null check (dni ~ '^[0-9]{6,9}$'),
  parentesco    text not null,
  puede_retirar boolean not null default false,
  foto_path     text,
  activo        boolean not null default true,
  created_at    timestamptz not null default now(),
  unique (afiliado_id, dni)
);

create table recibos_sueldo (
  id                     uuid primary key default gen_random_uuid(),
  afiliado_id            uuid not null references afiliados (id) on delete cascade,
  empresa_id             uuid references empresas (id),
  periodo                date not null check (periodo = date_trunc('month', periodo)::date),
  sueldo_neto_centavos   bigint check (sueldo_neto_centavos is null or sueldo_neto_centavos > 0),
  otros_descuentos_centavos bigint not null default 0 check (otros_descuentos_centavos >= 0),
  archivo_path           text not null,
  estado                 estado_recibo not null default 'pendiente',
  verificado_por         uuid references perfiles (id),
  verificado_en          timestamptz,
  motivo_rechazo         text,
  created_at             timestamptz not null default now(),
  check (estado <> 'verificado'
         or (sueldo_neto_centavos is not null and verificado_por is not null and verificado_en is not null))
);
create index recibos_afiliado_idx on recibos_sueldo (afiliado_id, periodo desc);

-- ---------------------------------------------------------------------
-- 7. Rubros, comercios y sucursales
-- ---------------------------------------------------------------------
create table rubros (
  id     uuid primary key default gen_random_uuid(),
  nombre text not null unique,
  slug   text not null unique,
  orden  int not null default 0,
  activo boolean not null default true
);

create table comercios (
  id              uuid primary key default gen_random_uuid(),
  razon_social    text not null,
  nombre_fantasia text not null,
  cuit            text,
  rubro_id        uuid references rubros (id),
  estado          estado_comercio not null default 'activo',
  descripcion     text,
  logo_path       text,
  telefono        text,
  email           text,
  sitio_web       text,
  perfil_publico  boolean not null default true,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);
create index comercios_rubro_idx on comercios (rubro_id);
create trigger comercios_updated before update on comercios
  for each row execute function fn_set_updated_at();

create table sucursales (
  id          uuid primary key default gen_random_uuid(),
  comercio_id uuid not null references comercios (id) on delete cascade,
  nombre      text not null,
  direccion   text,
  ciudad      text not null default 'Bahía Blanca',
  telefono    text,
  horario     text,
  activa      boolean not null default true,
  created_at  timestamptz not null default now(),
  unique (comercio_id, nombre)
);

-- ---------------------------------------------------------------------
-- 8. Roles y capacidades
-- ---------------------------------------------------------------------
create table roles (
  codigo      text primary key,
  nombre      text not null,
  descripcion text
);
create table capacidades (
  codigo      text primary key,
  descripcion text not null
);
create table rol_capacidad (
  rol       text not null references roles (codigo) on delete cascade,
  capacidad text not null references capacidades (codigo) on delete cascade,
  primary key (rol, capacidad)
);

create table usuario_rol (
  id          uuid primary key default gen_random_uuid(),
  usuario_id  uuid not null references perfiles (id) on delete cascade,
  rol         text not null references roles (codigo),
  comercio_id uuid references comercios (id),
  sucursal_id uuid references sucursales (id),
  activo      boolean not null default true,
  created_at  timestamptz not null default now(),
  check ((rol in ('admin_comercio','vendedor')) = (comercio_id is not null)),
  check (rol <> 'vendedor' or sucursal_id is not null),
  check (sucursal_id is null or comercio_id is not null)
);
create unique index usuario_rol_uk on usuario_rol (
  usuario_id, rol,
  coalesce(comercio_id, '00000000-0000-0000-0000-000000000000'::uuid),
  coalesce(sucursal_id, '00000000-0000-0000-0000-000000000000'::uuid)
);

-- ---------------------------------------------------------------------
-- 9. Funciones de seguridad (las usan las políticas RLS y los RPC)
-- ---------------------------------------------------------------------
create or replace function fn_tiene_capacidad(p_cap text) returns boolean
language sql stable security definer set search_path = public, pg_temp as $$
  select coalesce((select p.activo from perfiles p where p.id = auth.uid()), false)
     and exists (
       select 1
       from usuario_rol ur
       join rol_capacidad rc on rc.rol = ur.rol
       where ur.usuario_id = auth.uid() and ur.activo and rc.capacidad = p_cap
     );
$$;

create or replace function fn_afiliado_actual() returns uuid
language sql stable security definer set search_path = public, pg_temp as $$
  select a.id from afiliados a where a.perfil_id = auth.uid() limit 1;
$$;

create or replace function fn_comercios_del_usuario() returns setof uuid
language sql stable security definer set search_path = public, pg_temp as $$
  select ur.comercio_id from usuario_rol ur
  where ur.usuario_id = auth.uid() and ur.activo and ur.comercio_id is not null;
$$;

create or replace function fn_sucursales_del_usuario() returns setof uuid
language sql stable security definer set search_path = public, pg_temp as $$
  select s.id from usuario_rol ur
    join sucursales s on s.comercio_id = ur.comercio_id
  where ur.usuario_id = auth.uid() and ur.activo and ur.rol = 'admin_comercio'
  union
  select ur.sucursal_id from usuario_rol ur
  where ur.usuario_id = auth.uid() and ur.activo and ur.rol = 'vendedor';
$$;

-- ---------------------------------------------------------------------
-- 10. Datos de referencia: roles y capacidades
-- ---------------------------------------------------------------------
insert into roles (codigo, nombre, descripcion) values
  ('super_admin',      'Super administrador',        'Configura el sistema y aprueba cambios críticos'),
  ('secretaria',       'Secretaría',                 'Verifica recibos, aprueba operaciones, gestiona padrón y liquidaciones'),
  ('tesoreria',        'Tesorería',                  'Pagos a comercios, depósitos y conciliación'),
  ('admin_plataforma', 'Administrador de plataforma','Comercios, rubros y contenido público'),
  ('admin_comercio',   'Administrador de comercio',  'Gestiona sucursales y vendedores de su comercio'),
  ('vendedor',         'Vendedor',                   'Cotiza, valida identidad y entrega'),
  ('afiliado',         'Afiliado',                   'Titular de la cuenta'),
  ('contador',         'Contador',                   'Solo lectura de reportes');

insert into capacidades (codigo, descripcion) values
  ('afiliados.ver',              'Ver padrón de afiliados'),
  ('afiliados.editar',           'Alta y edición de afiliados'),
  ('recibos.ver',                'Ver recibos y sueldos verificados'),
  ('recibos.verificar',          'Verificar recibos de sueldo'),
  ('comercios.ver',              'Ver comercios y sucursales'),
  ('comercios.editar',           'Editar comercios, sucursales y condiciones'),
  ('operaciones.ver_todas',      'Ver todas las operaciones'),
  ('operaciones.aprobar',        'Aprobar o rechazar operaciones'),
  ('operaciones.contraoferta',   'Proponer contraofertas'),
  ('operaciones.anular',         'Anular operaciones'),
  ('pagos.ver',                  'Ver pagos a comercios'),
  ('pagos.registrar',            'Registrar pagos a comercios'),
  ('liquidaciones.ver',          'Ver liquidaciones por empresa'),
  ('liquidaciones.generar',      'Generar y enviar liquidaciones'),
  ('liquidaciones.conciliar',    'Registrar depósitos y conciliar'),
  ('config.ver',                 'Ver la configuración'),
  ('config.parametros.editar',   'Proponer cambios de parámetros'),
  ('config.planes.editar',       'Proponer cambios de planes y promociones'),
  ('config.reglas.editar',       'Editar reglas de control'),
  ('config.calendario.editar',   'Editar empresas, cierres y feriados'),
  ('config.plantillas.editar',   'Proponer cambios de plantillas'),
  ('config.cambios.aprobar',     'Aprobar cambios críticos de configuración'),
  ('config.roles.editar',        'Editar capacidades de los roles'),
  ('contenido.editar',           'Editar rubros y contenido público'),
  ('usuarios.gestionar',         'Gestionar usuarios y roles'),
  ('auditoria.ver',              'Ver el registro de auditoría'),
  ('reportes.ver',               'Ver y exportar reportes'),
  ('datos.sueldo.ver',           'Ver sueldos y capacidad de afiliados'),
  ('comercio.cotizar',           'Crear cotizaciones (comercio)'),
  ('comercio.retiro',            'Validar identidad y entregar (comercio)'),
  ('comercio.facturar',          'Cargar facturas (comercio)'),
  ('comercio.gestionar_vendedores','Gestionar vendedores del comercio'),
  ('afiliado.solicitar',         'Solicitar y aceptar operaciones (afiliado)');

-- Matriz inicial de capacidades por rol
insert into rol_capacidad (rol, capacidad) select 'super_admin', codigo from capacidades;

insert into rol_capacidad (rol, capacidad) values
  ('secretaria','afiliados.ver'), ('secretaria','afiliados.editar'), ('secretaria','recibos.ver'),
  ('secretaria','recibos.verificar'), ('secretaria','comercios.ver'), ('secretaria','comercios.editar'),
  ('secretaria','operaciones.ver_todas'), ('secretaria','operaciones.aprobar'),
  ('secretaria','operaciones.contraoferta'), ('secretaria','liquidaciones.ver'),
  ('secretaria','liquidaciones.generar'), ('secretaria','config.ver'),
  ('secretaria','config.calendario.editar'), ('secretaria','contenido.editar'),
  ('secretaria','datos.sueldo.ver'), ('secretaria','reportes.ver'), ('secretaria','pagos.ver'),
  ('tesoreria','afiliados.ver'), ('tesoreria','recibos.ver'), ('tesoreria','comercios.ver'),
  ('tesoreria','operaciones.ver_todas'), ('tesoreria','pagos.ver'), ('tesoreria','pagos.registrar'),
  ('tesoreria','liquidaciones.ver'), ('tesoreria','liquidaciones.conciliar'),
  ('tesoreria','liquidaciones.generar'), ('tesoreria','config.ver'),
  ('tesoreria','config.parametros.editar'), ('tesoreria','config.planes.editar'),
  ('tesoreria','config.cambios.aprobar'), ('tesoreria','config.calendario.editar'),
  ('tesoreria','datos.sueldo.ver'), ('tesoreria','reportes.ver'),
  ('admin_plataforma','comercios.ver'), ('admin_plataforma','comercios.editar'),
  ('admin_plataforma','contenido.editar'), ('admin_plataforma','config.ver'),
  ('admin_comercio','comercio.cotizar'), ('admin_comercio','comercio.retiro'),
  ('admin_comercio','comercio.facturar'), ('admin_comercio','comercio.gestionar_vendedores'),
  ('vendedor','comercio.cotizar'), ('vendedor','comercio.retiro'), ('vendedor','comercio.facturar'),
  ('afiliado','afiliado.solicitar'),
  ('contador','reportes.ver'), ('contador','pagos.ver'), ('contador','liquidaciones.ver');
```
