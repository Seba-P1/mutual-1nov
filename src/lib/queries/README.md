# Read queries

Server-side read helpers that use the user's Supabase session and RLS. A query belongs
here only when it reads a view or table explicitly authorized by the data model.

Do not use this directory for mutations, service-role access, or cross-role data access.
