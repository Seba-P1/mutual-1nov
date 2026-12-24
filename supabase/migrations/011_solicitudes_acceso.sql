-- Migration 011: Self-service first-time access requests with approval gate
-- Allows affiliates, merchant owners/workers, and company contacts to register
-- with their own chosen password while keeping ZERO roles until Mutual (or the
-- store's verified admin_comercio for sellers) approves the request.

create table if not exists public.solicitudes_acceso (
  id uuid primary key default gen_random_uuid(),
  usuario_id uuid not null references auth.users(id) on delete cascade,
  tipo text not null check (tipo in ('afiliado', 'comercio_admin', 'comercio_vendedor', 'empresa')),
  estado text not null default 'pendiente' check (estado in ('pendiente', 'aprobada', 'rechazada')),
  dni text not null check (dni ~ '^\d{6,9}$'),
  nombre text not null,
  apellido text not null,
  telefono text,
  email_contacto text,
  cargo text,
  empresa_id uuid references public.empresas(id) on delete set null,
  comercio_id uuid references public.comercios(id) on delete set null,
  sucursal_id uuid references public.sucursales(id) on delete set null,
  direccion_sucursal text,
  motivo_rechazo text,
  revisado_por uuid references auth.users(id) on delete set null,
  revisado_at timestamptz,
  created_at timestamptz not null default now()
);

create unique index if not exists idx_solicitudes_acceso_pendiente_dni_tipo
  on public.solicitudes_acceso (dni, tipo)
  where estado = 'pendiente';

create index if not exists idx_solicitudes_acceso_estado_created
  on public.solicitudes_acceso (estado, created_at desc);

create index if not exists idx_solicitudes_acceso_comercio_pendiente
  on public.solicitudes_acceso (comercio_id)
  where estado = 'pendiente' and tipo in ('comercio_admin', 'comercio_vendedor');

alter table public.solicitudes_acceso enable row level security;

revoke all on table public.solicitudes_acceso from public, anon, authenticated;
grant select, insert, update, delete on table public.solicitudes_acceso to service_role;
