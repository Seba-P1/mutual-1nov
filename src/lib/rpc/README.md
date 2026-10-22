# RPC boundary

This directory is the only application boundary allowed to invoke database `rpc_*`
functions. Each wrapper must run on the server, validate its arguments and response with
Zod, translate `MUTUAL_*` failures, and return a serializable result.

Do not query or mutate operational tables from this directory. Monetary calculations and
state transitions remain in the database functions.
