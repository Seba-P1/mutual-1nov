-- =====================================================================
-- ACTIVACIÓN INICIAL DE ETAPAS 2 Y 3 (opcional desde SQL Editor)
-- Usar SOLO si la comisión decide encender los módulos antes de tener
-- un segundo usuario aprobador (super_admin o comision) en el panel.
--
-- Si preferís mantener el flujo normal de doble control desde la app:
-- NO ejecutes este archivo. Simplemente creá/asigná un segundo usuario
-- con rol `super_admin` o `comision` en /panel/usuarios y aprobá las 8
-- propuestas que ya quedaron cargadas en /panel/configuracion -> Pendientes.
--
-- Nota legal: NO aprueba las 3 plantillas de documentos legales
-- (autorizacion_compra, mutuo_asociado, debito_empresa), que siguen en
-- revisión del asesor legal. Tampoco activa `afectacion.incluye_cuota_social`
-- (decisión financiera de la comisión).
-- =====================================================================

set app.seed = 'on';

do $$
declare
  p record;
  v_pend_id uuid;
  v_ver int;
begin
  for p in
    select * from (values
      ('modulo.financiacion',     'true'::jsonb,         'Activación Etapa 2: Financiación en cuotas'),
      ('modulo.ordenes_consumo',  'true'::jsonb,         'Activación Etapa 2: Órdenes de compra por monto'),
      ('modulo.liquidaciones',    'true'::jsonb,         'Activación Etapa 2: Liquidaciones mensuales a empresas'),
      ('modulo.pagos_comercio',   'true'::jsonb,         'Activación Etapa 2: Facturas y pagos a comercios'),
      ('modulo.compras_contado',  'true'::jsonb,         'Activación Etapa 3: Registro de compras al contado'),
      ('modulo.promociones',      'true'::jsonb,         'Activación Etapa 3: Promociones especiales'),
      ('cuota_social.activa',     'true'::jsonb,         'Activación Etapa 3: Cuota social mensual'),
      ('cuota_social.desde_mes',  '"2027-01-01"'::jsonb, 'Inicio de cobro de cuota social (próximo ciclo)')
    ) as x(clave, valor, motivo)
  loop
    if exists (
      select 1 from parametros_valor v
      where v.clave = p.clave and v.estado = 'aprobado'
        and v.vigente_hasta is null and v.valor = p.valor
    ) then
      continue;
    end if;

    update parametros_valor
       set vigente_hasta = now()
     where clave = p.clave and estado = 'aprobado' and vigente_hasta is null;

    select id into v_pend_id
      from parametros_valor
     where clave = p.clave and estado = 'pendiente'
       and vigente_hasta is null and valor = p.valor
     order by version desc
     limit 1;

    if v_pend_id is not null then
      update parametros_valor
         set estado = 'aprobado', vigente_desde = now()
       where id = v_pend_id;
    else
      select coalesce(max(version), 0) + 1 into v_ver
        from parametros_valor where clave = p.clave;
      insert into parametros_valor (clave, valor, version, estado, vigente_desde, motivo)
      values (p.clave, p.valor, v_ver, 'aprobado', now(), p.motivo);
    end if;
  end loop;
end $$;

set app.seed = 'off';

select clave, valor, estado, version
  from parametros_valor
 where estado = 'aprobado' and vigente_hasta is null
 order by clave;
