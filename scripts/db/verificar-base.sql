-- Ejecutar manualmente en Supabase SQL Editor contra el proyecto de desarrollo.
-- No modifica datos ni esquema. Resultados esperados: 49, 49, 42, 37, 8, 31, 11, 22, 8.

select
  (select count(*) from pg_tables where schemaname = 'public') as tablas,
  (select count(*) from pg_tables where schemaname = 'public' and rowsecurity) as con_rls,
  (select count(*) from pg_proc where pronamespace = 'public'::regnamespace and proname like 'rpc\_%') as funciones_rpc,
  (select count(*) from capacidades) as capacidades,
  (select count(*) from roles) as roles,
  (select count(*) from parametros_def) as parametros,
  (select count(*) from reglas_control) as reglas,
  (select count(*) from operacion_transiciones) as transiciones,
  (select count(*) from storage.buckets) as buckets;

-- Debe devolver solo las funciones usadas por las políticas de acceso:
-- fn_afiliado_actual, fn_comercios_del_usuario, fn_es_afiliado_de,
-- fn_es_vendedor_de, fn_puede_ver_operacion, fn_sucursales_del_usuario,
-- fn_tiene_capacidad.
select p.proname
from pg_proc p
where p.pronamespace = 'public'::regnamespace
  and (
    has_function_privilege('anon', p.oid, 'execute')
    or (has_function_privilege('authenticated', p.oid, 'execute') and p.proname not like 'rpc\_%')
  )
order by 1;
