# Domain and generated types

`db.types.ts` will re-export the generated Supabase database types after
`pnpm supabase:types` succeeds. The generated source of record remains
`src/lib/db.types.ts` to satisfy P1; application code imports the stable type path from
this directory after generation.

Domain types live here only when they do not duplicate database schema types.
