-- =====================================================================
-- 012_super_admin_aprobacion_directa.sql
-- Permite que un `super_admin` activo apruebe sus propios cambios
-- críticos en `parametros_valor`, `planes`, `plantillas` y `promociones`
-- cuando necesite destrabar o configurar la plataforma en forma autónoma.
--
-- Los demás roles (`comision`, `admin_plataforma`, etc.) siguen sujetos
-- estrictamente al doble control (nadie aprueba su propio cambio crítico).
-- Toda aprobación sigue exigiendo `aprobado_por` y queda en `auditoria`.
-- =====================================================================

create or replace function fn_chequear_aprobacion(
  p_critico boolean,
  p_estado estado_config,
  p_estado_anterior estado_config,
  p_creado uuid,
  p_aprobado uuid
) returns void
language plpgsql as $$
begin
  if p_estado = 'aprobado' and p_estado_anterior is distinct from 'aprobado' then
    if current_setting('app.seed', true) = 'on' then
      return;
    end if;

    if p_critico then
      if p_aprobado is null then
        raise exception 'MUTUAL_FALTA_APROBADOR: un cambio crítico requiere aprobador';
      end if;

      if p_creado is not null and p_aprobado = p_creado then
        if not exists (
          select 1
            from usuario_rol ur
           where ur.usuario_id = p_aprobado
             and ur.rol = 'super_admin'
             and ur.activo = true
        ) then
          raise exception 'MUTUAL_DOBLE_CONTROL: nadie aprueba su propio cambio';
        end if;
      end if;
    end if;
  end if;
end $$;
