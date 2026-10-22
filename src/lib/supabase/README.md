# Supabase clients

P1 will add three typed clients after `src/lib/db.types.ts` is generated from the applied
Supabase project:

- `browser.ts`: anon key and user session only; safe for browser bundles.
- `server.ts`: anon key with request cookies; server-only pages, actions, and handlers.
- `admin.ts`: service role; `server-only` and limited to routes or Edge Functions that
  require administrative Supabase APIs.

Components never import clients directly. Mutations go through `lib/rpc`; reads go through
server pages or `lib/queries` with the caller's RLS-scoped session.
