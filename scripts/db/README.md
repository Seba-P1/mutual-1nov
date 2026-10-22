# Database scripts

- `generar-tipos.mjs` generates `src/lib/db.types.ts` from the linked Supabase project
  and creates the stable type re-export in `src/types/db.types.ts`.
- `verificar-base.sql` is the read-only SQL Editor check for the applied base schema and
  function privileges.

Run the generator through `pnpm supabase:types` after authenticating the Supabase CLI and
setting `SUPABASE_PROJECT_REF` in the shell.
