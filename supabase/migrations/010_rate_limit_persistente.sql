-- =====================================================================
-- MÓDULO 10b · RATE LIMIT PERSISTENTE (G6 / F5)
-- Registro persistente de intentos fallidos de ingreso y envíos públicos.
-- Solo accesible desde el servidor mediante service_role.
-- =====================================================================

create table if not exists public.rate_limit_eventos (
  id         bigint generated always as identity primary key,
  clave      text not null,
  created_at timestamptz not null default now()
);

create index if not exists rate_limit_eventos_clave_ts_idx
  on public.rate_limit_eventos (clave, created_at desc);

alter table public.rate_limit_eventos enable row level security;

revoke all on table public.rate_limit_eventos from public, anon, authenticated;
grant select, insert, delete on table public.rate_limit_eventos to service_role;
