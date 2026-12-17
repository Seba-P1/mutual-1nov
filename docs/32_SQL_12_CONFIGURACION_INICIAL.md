# SQL 12 · Configuración inicial de la mutual

Carga el plan GENERAL con los tramos que informó Claudio (1 a 3 cuotas sin interés; 4 a 6, 3% mensual; 7 a 9, 5%; 10 a 12, 7%; interés simple sobre el precio de lista), lo habilita en todos los comercios y fija 3 meses de espera para los afiliados nuevos y la factura obligatoria. **No enciende ningún módulo.** Es repetible. Termina con una tabla de verificación: 8 cuotas al 5% deben dar un total de $1.400.000 sobre un producto de $1.000.000 (40%). Probado en una base limpia con los módulos 01 a 07 y 10.

- Orden de ejecución: SQL 01 a 07 (Etapa 1), SQL 10 (Etapa 2) y después SQL 12 (configuración inicial) son de producción y se ejecutan en ese orden. SQL 08 (demo), SQL 09 y SQL 11 (pruebas) son solo para proyectos de prueba o demostración.
- Cómo correrlo: Supabase → SQL Editor → pegar el bloque completo → Run. Si el editor corta por tamaño, ejecutarlo por secciones (cada sección está separada por una línea de guiones).
- Estado: probado en PostgreSQL 16 con simulación de `auth` y `storage`. Tamaño: 70 líneas.

```sql
-- =====================================================================
-- CONFIGURACIÓN INICIAL DE LA MUTUAL (valores informados por Claudio)
-- Se ejecuta UNA vez, después de los módulos 01 a 07 y del módulo 10 (Etapa 2).
-- Es repetible: si ya se cargó, no duplica nada.
-- NO enciende ningún módulo (financiación, liquidaciones, etc.): eso se hace con el doble control del panel.
--
-- Qué carga:
--   1. El plan GENERAL: interés simple mensual sobre el precio de lista, hasta 12 cuotas.
--        1 a 3 cuotas: sin interés | 4 a 6: 3% mensual | 7 a 9: 5% mensual | 10 a 12: 7% mensual
--      (ejemplo: 8 cuotas al 5% mensual = 40% sobre el valor del producto)
--   2. El plan habilitado para todos los comercios.
--   3. Parámetros: 3 meses de espera para los afiliados nuevos y factura obligatoria en cada entrega.
-- =====================================================================

set app.seed = 'on';

insert into plan_familias (codigo, nombre, descripcion)
values ('GENERAL', 'Plan general', 'Interés simple mensual sobre el precio de lista: sin interés de 1 a 3 cuotas, 3% de 4 a 6, 5% de 7 a 9 y 7% de 10 a 12')
on conflict (codigo) do nothing;

insert into planes (codigo, version, metodo, monto_min_centavos, cuotas_min, cuotas_max, anticipo_permitido,
                    estado, vigente_desde, motivo)
values ('GENERAL', 1, 'simple_sobre_lista', 0, 1, 12, false, 'aprobado', '2026-01-01',
        'Configuración inicial informada por la mutual')
on conflict (codigo, version) do nothing;

insert into plan_tramos (plan_id, cuotas_desde, cuotas_hasta, tasa_bps)
select p.id, t.desde, t.hasta, t.bps
from planes p,
     (values (1, 3, 0), (4, 6, 300), (7, 9, 500), (10, 12, 700)) as t(desde, hasta, bps)
where p.codigo = 'GENERAL' and p.version = 1
  and not exists (select 1 from plan_tramos x where x.plan_id = p.id);

-- El plan queda habilitado en todos los comercios (salvo el interno de migración)
insert into comercio_planes (comercio_id, plan_codigo, habilitado)
select c.id, 'GENERAL', true
from comercios c
where c.slug is distinct from 'operaciones-anteriores'
  and not exists (select 1 from comercio_planes x where x.comercio_id = c.id and x.sucursal_id is null and x.plan_codigo = 'GENERAL');

-- Parámetros acordados (nueva versión aprobada de cada uno)
do $$
declare p record; v_ver int;
begin
  for p in select * from (values
      ('afiliado.meses_gracia',       '3'::jsonb,    'Tres meses de espera desde el alta antes de poder financiar'),
      ('entrega.factura_obligatoria', 'true'::jsonb, 'Cada operación debe entregarse con su factura individual')
  ) as x(clave, valor, motivo) loop
    if not exists (select 1 from parametros_valor v where v.clave = p.clave and v.estado = 'aprobado'
                    and v.vigente_hasta is null and v.valor = p.valor) then
      select coalesce(max(version), 0) + 1 into v_ver from parametros_valor where clave = p.clave;
      update parametros_valor set vigente_hasta = now()
       where clave = p.clave and estado = 'aprobado' and vigente_hasta is null;
      insert into parametros_valor (clave, valor, version, estado, vigente_desde, motivo)
      values (p.clave, p.valor, v_ver, 'aprobado', now(), p.motivo);
    end if;
  end loop;
end $$;

set app.seed = 'off';

-- ---------------------------------------------------------------------
-- Verificación: total a pagar sobre un producto de $1.000.000 según la cantidad de cuotas
-- ---------------------------------------------------------------------
select n as cuotas,
       (fn_calcular_plan((select id from planes where codigo = 'GENERAL' and version = 1), 100000000, n)).tasa_bps / 100.0 as tasa_mensual_pct,
       (fn_calcular_plan((select id from planes where codigo = 'GENERAL' and version = 1), 100000000, n)).total_a_pagar_centavos / 100 as total_en_pesos,
       (fn_calcular_plan((select id from planes where codigo = 'GENERAL' and version = 1), 100000000, n)).cuota_estandar_centavos / 100 as cuota_en_pesos
from generate_series(1, 12) n
order by n;
```
