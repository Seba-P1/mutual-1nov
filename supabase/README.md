# Supabase

This directory contains the database contract for the Mutual platform. Production schema
changes are immutable source artifacts: never edit the copied migrations to change a
business rule. Create a new reviewed migration instead.

## Production database

Apply these files once, in this exact order, to a new Supabase project:

1. `migrations/001_base.sql`
2. `migrations/002_configuracion.sql`
3. `migrations/003_operaciones.sql`
4. `migrations/004_motor.sql`
5. `migrations/005_flujo_rpc.sql`
6. `migrations/006_seguridad.sql`
7. `migrations/007_modulos.sql`

For the initial setup, use the Supabase SQL Editor and run one file at a time. Stop on
the first error; do not skip ahead. When the project is linked to the repository, use
the Supabase CLI migration workflow for subsequent migrations.

The initial SQL was applied manually before this repository was linked. Do not run
`supabase db push` until `pnpm supabase migration list --linked` confirms that migration
history matches the actual remote schema. See `docs/20_CONFIGURACION_SUPABASE.md`.

## Test and demo databases

`demo/008_demo.sql` and `demo/009_pruebas.sql` are **not production migrations**.

- Use `008_demo.sql` only in a development or demo project with fictional Auth users.
- Run `009_pruebas.sql` only in an isolated test project. Follow `docs/00_INDICE.md`:
  remove its initial `auth.users` insert block when those users already exist, then
  confirm the expected 222 successful checks and no failures.
- Never run either file against production.

## Generate TypeScript types

Types must be generated from the already-applied project, not reconstructed manually.
After authenticating the Supabase CLI, define the non-secret project reference in the
shell and run:

```powershell
$env:SUPABASE_PROJECT_REF = '<project-ref>'
pnpm supabase:types
```

Review the generated diff and run `pnpm verificar`. The generated file is required
before implementing typed clients and RPC wrappers.

## Scheduled expiration

`fn_vencer_operaciones()` must run once an hour. Configure it in the Supabase project
with `pg_cron` or a scheduled Edge Function using a server-only credential. Confirm the
job succeeds, alerts on failure, and never exposes a service key to the browser.

## Local CLI configuration

`config.toml` is initialized for PostgreSQL 17 and disables direct Auth sign-up. Accounts
are created only by the approved staff activation flows defined in P2 and P11. Before a
hosted deployment, configure the equivalent Auth setting and the exact production site
and redirect URLs in the Supabase dashboard; do not copy local URLs to production. TOTP
enrollment and verification are enabled locally, but P2 still must enforce TOTP for staff
roles rather than merely making it available. New local tables and functions are not
automatically exposed through the Data API; each exposure must be intentional and reviewed.

## Security boundaries

- Browser code uses the anon key only.
- Server routes and Edge Functions may use `SUPABASE_SERVICE_ROLE_KEY`; it is never
  stored in source control or exposed through `NEXT_PUBLIC_*`.
- State transitions and monetary operations call database `rpc_*` functions. They do
  not write operational, installment, payment, settlement, or configuration tables
  directly.
