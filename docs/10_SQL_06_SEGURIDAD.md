# SQL 06 · Seguridad: RLS, permisos, storage y directorio público

Activa RLS en todas las tablas, define las políticas por rol, cierra la ejecución pública de las funciones (incluidas las que se creen después), crea los buckets privados y el directorio público de comercios.

- Orden de ejecución: SQL 01 a 07 son de producción y se ejecutan en orden. SQL 08 (demo) y SQL 09 (pruebas) son solo para proyectos de prueba o demostración.
- Cómo correrlo: Supabase → SQL Editor → pegar el bloque completo → Run. Si el editor corta por tamaño, ejecutarlo por secciones (cada sección está separada por una línea de guiones).
- Estado: probado en PostgreSQL 16 con simulación de `auth` y `storage` (ver `15_AUDITORIA_CRUZADA.md`). Tamaño: 419 líneas.

```sql
-- =====================================================================
-- MÓDULO 06 · SEGURIDAD: RLS, permisos, auditoría, storage y directorio
-- Principio: nada se lee ni se escribe sin una política que lo permita.
-- La mayoría de las escrituras se hacen por RPC (módulos 02 y 05).
-- Requiere módulos 01 a 05.
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. RPC de usuarios y permisos
-- ---------------------------------------------------------------------
create or replace function rpc_habilitar_familiar(p_familiar uuid, p_puede boolean) returns void
language plpgsql security definer set search_path = public, pg_temp as $$
begin
  perform fn_exigir_usuario();
  update grupo_familiar set puede_retirar = p_puede
   where id = p_familiar and afiliado_id = fn_afiliado_actual();
  if not found then raise exception 'MUTUAL_SIN_PERMISO'; end if;
end $$;

create or replace function rpc_asignar_rol(
  p_usuario uuid, p_rol text, p_comercio uuid default null, p_sucursal uuid default null) returns uuid
language plpgsql security definer set search_path = public, pg_temp as $$
declare v_id uuid;
begin
  perform fn_exigir_usuario();
  if p_rol in ('super_admin','tesoreria') then
    if not fn_tiene_capacidad('config.roles.editar') then raise exception 'MUTUAL_SIN_PERMISO'; end if;
  elsif p_rol = 'vendedor' and fn_tiene_capacidad('comercio.gestionar_vendedores')
        and not fn_tiene_capacidad('usuarios.gestionar') then
    -- un administrador de comercio solo agrega vendedores a sus propias sucursales
    if p_comercio is null or p_sucursal is null
       or p_comercio not in (select fn_comercios_del_usuario())
       or not exists (select 1 from sucursales s where s.id = p_sucursal and s.comercio_id = p_comercio) then
      raise exception 'MUTUAL_SIN_PERMISO';
    end if;
  elsif not fn_tiene_capacidad('usuarios.gestionar') then
    raise exception 'MUTUAL_SIN_PERMISO';
  end if;

  insert into usuario_rol (usuario_id, rol, comercio_id, sucursal_id)
  values (p_usuario, p_rol, p_comercio, p_sucursal) returning id into v_id;
  insert into auditoria (actor_id, accion, entidad, entidad_id, despues, origen)
  values (auth.uid(), 'ASIGNAR_ROL', 'usuario_rol', v_id::text,
          jsonb_build_object('usuario', p_usuario, 'rol', p_rol, 'comercio', p_comercio, 'sucursal', p_sucursal), 'rpc');
  return v_id;
end $$;

create or replace function rpc_quitar_rol(p_id uuid) returns void
language plpgsql security definer set search_path = public, pg_temp as $$
declare ur usuario_rol;
begin
  perform fn_exigir_usuario();
  select * into ur from usuario_rol where id = p_id;
  if ur.id is null then raise exception 'MUTUAL_NO_ENCONTRADO'; end if;
  if ur.rol in ('super_admin','tesoreria') then
    if not fn_tiene_capacidad('config.roles.editar') then raise exception 'MUTUAL_SIN_PERMISO'; end if;
  elsif ur.rol = 'vendedor' and fn_tiene_capacidad('comercio.gestionar_vendedores')
        and not fn_tiene_capacidad('usuarios.gestionar') then
    if ur.comercio_id not in (select fn_comercios_del_usuario()) then raise exception 'MUTUAL_SIN_PERMISO'; end if;
  elsif not fn_tiene_capacidad('usuarios.gestionar') then
    raise exception 'MUTUAL_SIN_PERMISO';
  end if;
  if ur.rol = 'super_admin' and ur.usuario_id = auth.uid() then
    raise exception 'MUTUAL_NO_PUEDE_QUITARSE_EL_ROL_PROPIO';
  end if;
  update usuario_rol set activo = false where id = p_id;
  insert into auditoria (actor_id, accion, entidad, entidad_id, despues, origen)
  values (auth.uid(), 'QUITAR_ROL', 'usuario_rol', p_id::text, to_jsonb(ur), 'rpc');
end $$;

create or replace function rpc_set_capacidad_rol(p_rol text, p_capacidad text, p_habilitar boolean) returns void
language plpgsql security definer set search_path = public, pg_temp as $$
begin
  perform fn_exigir_usuario();
  if not fn_tiene_capacidad('config.roles.editar') then raise exception 'MUTUAL_SIN_PERMISO'; end if;
  if p_rol = 'super_admin' then raise exception 'MUTUAL_ROL_PROTEGIDO: el super administrador conserva todas las capacidades'; end if;
  if p_habilitar then
    insert into rol_capacidad (rol, capacidad) values (p_rol, p_capacidad) on conflict do nothing;
  else
    delete from rol_capacidad where rol = p_rol and capacidad = p_capacidad;
  end if;
  insert into auditoria (actor_id, accion, entidad, entidad_id, despues, origen)
  values (auth.uid(), 'CAMBIO_CAPACIDAD_ROL', 'rol_capacidad', p_rol || ':' || p_capacidad,
          jsonb_build_object('habilitar', p_habilitar), 'rpc');
end $$;

-- Solo service_role (función de borde que crea la cuenta de acceso del afiliado)
create or replace function fn_vincular_afiliado(p_afiliado uuid, p_usuario uuid) returns void
language plpgsql security definer set search_path = public, pg_temp as $$
declare a afiliados;
begin
  select * into a from afiliados where id = p_afiliado;
  if a.id is null then raise exception 'MUTUAL_AFILIADO_NO_ENCONTRADO'; end if;
  insert into perfiles (id, nombre, apellido, dni, telefono)
  values (p_usuario, a.nombre, a.apellido, a.dni, a.telefono_whatsapp)
  on conflict (id) do nothing;
  update afiliados set perfil_id = p_usuario where id = p_afiliado;
  insert into usuario_rol (usuario_id, rol) values (p_usuario, 'afiliado') on conflict do nothing;
end $$;

-- ---------------------------------------------------------------------
-- 2. Row Level Security: activar en TODAS las tablas
-- ---------------------------------------------------------------------
do $$
declare t record;
begin
  for t in select tablename from pg_tables where schemaname = 'public' loop
    execute format('alter table public.%I enable row level security', t.tablename);
  end loop;
end $$;

-- Permisos base: nada para anon; lectura vía RLS para authenticated
revoke all on all tables in schema public from anon, authenticated;
grant select on all tables in schema public to authenticated;
revoke select on otp_codigos, dni_intentos from authenticated;

-- ---------------------------------------------------------------------
-- 3. Políticas de lectura
-- ---------------------------------------------------------------------
create policy perfiles_sel on perfiles for select to authenticated
  using (id = auth.uid() or fn_tiene_capacidad('usuarios.gestionar') or fn_tiene_capacidad('afiliados.ver'));
create policy usuario_rol_sel on usuario_rol for select to authenticated
  using (usuario_id = auth.uid() or fn_tiene_capacidad('usuarios.gestionar'));
create policy roles_sel on roles for select to authenticated using (true);
create policy capacidades_sel on capacidades for select to authenticated using (true);
create policy rol_capacidad_sel on rol_capacidad for select to authenticated using (true);

create policy empresas_sel on empresas for select to authenticated
  using (fn_tiene_capacidad('afiliados.ver') or fn_tiene_capacidad('liquidaciones.ver')
         or fn_tiene_capacidad('config.ver')
         or id in (select a.empresa_id from afiliados a where a.perfil_id = auth.uid()));
create policy afiliados_sel on afiliados for select to authenticated
  using (perfil_id = auth.uid() or fn_tiene_capacidad('afiliados.ver'));
create policy grupo_familiar_sel on grupo_familiar for select to authenticated
  using (afiliado_id = fn_afiliado_actual() or fn_tiene_capacidad('afiliados.ver'));
create policy recibos_sel on recibos_sueldo for select to authenticated
  using (afiliado_id = fn_afiliado_actual() or fn_tiene_capacidad('recibos.ver'));

create policy rubros_sel on rubros for select to authenticated using (true);
create policy comercios_sel on comercios for select to authenticated
  using (estado = 'activo' or fn_tiene_capacidad('comercios.ver') or id in (select fn_comercios_del_usuario()));
create policy sucursales_sel on sucursales for select to authenticated using (true);

create policy plan_familias_sel on plan_familias for select to authenticated using (true);
create policy feriados_sel on feriados for select to authenticated using (true);
create policy parametros_def_sel on parametros_def for select to authenticated using (fn_tiene_capacidad('config.ver'));
create policy parametros_valor_sel on parametros_valor for select to authenticated using (fn_tiene_capacidad('config.ver'));
create policy planes_sel on planes for select to authenticated using (fn_tiene_capacidad('config.ver'));
create policy plan_tramos_sel on plan_tramos for select to authenticated using (fn_tiene_capacidad('config.ver'));
create policy plan_eleg_sel on plan_elegibilidad for select to authenticated using (fn_tiene_capacidad('config.ver'));
create policy promociones_sel on promociones for select to authenticated using (fn_tiene_capacidad('config.ver'));
create policy promo_alcance_sel on promocion_alcance for select to authenticated using (fn_tiene_capacidad('config.ver'));
create policy reglas_sel on reglas_control for select to authenticated using (fn_tiene_capacidad('config.ver'));
create policy plantillas_sel on plantillas for select to authenticated using (fn_tiene_capacidad('config.ver'));
create policy comercio_planes_sel on comercio_planes for select to authenticated
  using (fn_tiene_capacidad('config.ver') or comercio_id in (select fn_comercios_del_usuario()));
create policy comercio_cond_sel on comercio_condiciones for select to authenticated
  using (fn_tiene_capacidad('config.ver') or comercio_id in (select fn_comercios_del_usuario()));

create policy operaciones_sel on operaciones for select to authenticated
  using (afiliado_id = fn_afiliado_actual()
         or sucursal_id in (select fn_sucursales_del_usuario())
         or fn_tiene_capacidad('operaciones.ver_todas'));
create policy op_items_sel on operacion_items for select to authenticated
  using (exists (select 1 from operaciones o where o.id = operacion_id));
create policy op_condiciones_sel on operacion_condiciones for select to authenticated
  using (exists (select 1 from operaciones o where o.id = operacion_id));
create policy op_historial_sel on operacion_historial for select to authenticated
  using (exists (select 1 from operaciones o where o.id = operacion_id));
create policy op_transiciones_sel on operacion_transiciones for select to authenticated using (true);
create policy autorizaciones_sel on autorizaciones_descuento for select to authenticated
  using (fn_es_afiliado_de(operacion_id) or fn_tiene_capacidad('operaciones.ver_todas'));
create policy cuotas_sel on cuotas for select to authenticated
  using (afiliado_id = fn_afiliado_actual() or fn_tiene_capacidad('liquidaciones.ver')
         or fn_tiene_capacidad('operaciones.ver_todas'));
create policy liquidaciones_sel on liquidaciones for select to authenticated using (fn_tiene_capacidad('liquidaciones.ver'));
create policy liq_lineas_sel on liquidacion_lineas for select to authenticated using (fn_tiene_capacidad('liquidaciones.ver'));
create policy depositos_sel on depositos_empresa for select to authenticated using (fn_tiene_capacidad('liquidaciones.ver'));
create policy facturas_sel on facturas_comercio for select to authenticated
  using (fn_es_vendedor_de(operacion_id) or fn_tiene_capacidad('pagos.ver'));
create policy pagos_sel on pagos_comercio for select to authenticated
  using (fn_es_vendedor_de(operacion_id) or fn_tiene_capacidad('pagos.ver'));
create policy excepciones_sel on excepciones for select to authenticated using (fn_tiene_capacidad('operaciones.ver_todas'));
create policy excep_conf_sel on excepcion_confirmaciones for select to authenticated using (fn_tiene_capacidad('operaciones.ver_todas'));
create policy notificaciones_sel on notificaciones for select to authenticated using (destinatario_id = auth.uid());
create policy auditoria_sel on auditoria for select to authenticated using (fn_tiene_capacidad('auditoria.ver'));

-- ---------------------------------------------------------------------
-- 4. Políticas de escritura directa (el resto va por RPC)
-- ---------------------------------------------------------------------
grant update (telefono) on perfiles to authenticated;
create policy perfiles_upd on perfiles for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());

grant insert, update on afiliados to authenticated;
create policy afiliados_ins on afiliados for insert to authenticated with check (fn_tiene_capacidad('afiliados.editar'));
create policy afiliados_upd on afiliados for update to authenticated
  using (fn_tiene_capacidad('afiliados.editar')) with check (fn_tiene_capacidad('afiliados.editar'));

grant insert, update, delete on grupo_familiar to authenticated;
create policy grupo_fam_ins on grupo_familiar for insert to authenticated with check (fn_tiene_capacidad('afiliados.editar'));
create policy grupo_fam_upd on grupo_familiar for update to authenticated
  using (fn_tiene_capacidad('afiliados.editar')) with check (fn_tiene_capacidad('afiliados.editar'));
create policy grupo_fam_del on grupo_familiar for delete to authenticated using (fn_tiene_capacidad('afiliados.editar'));

grant insert on recibos_sueldo to authenticated;
create policy recibos_ins on recibos_sueldo for insert to authenticated
  with check ((afiliado_id = fn_afiliado_actual() or fn_tiene_capacidad('recibos.verificar'))
              and estado = 'pendiente' and verificado_por is null and sueldo_neto_centavos is null);

grant insert, update on empresas to authenticated;
create policy empresas_ins on empresas for insert to authenticated with check (fn_tiene_capacidad('config.calendario.editar'));
create policy empresas_upd on empresas for update to authenticated
  using (fn_tiene_capacidad('config.calendario.editar')) with check (fn_tiene_capacidad('config.calendario.editar'));

grant insert, update, delete on feriados to authenticated;
create policy feriados_ins on feriados for insert to authenticated with check (fn_tiene_capacidad('config.calendario.editar'));
create policy feriados_upd on feriados for update to authenticated
  using (fn_tiene_capacidad('config.calendario.editar')) with check (fn_tiene_capacidad('config.calendario.editar'));
create policy feriados_del on feriados for delete to authenticated using (fn_tiene_capacidad('config.calendario.editar'));

grant insert, update, delete on rubros to authenticated;
create policy rubros_ins on rubros for insert to authenticated with check (fn_tiene_capacidad('contenido.editar'));
create policy rubros_upd on rubros for update to authenticated
  using (fn_tiene_capacidad('contenido.editar')) with check (fn_tiene_capacidad('contenido.editar'));
create policy rubros_del on rubros for delete to authenticated using (fn_tiene_capacidad('contenido.editar'));

grant insert, update on comercios to authenticated;
create policy comercios_ins on comercios for insert to authenticated with check (fn_tiene_capacidad('comercios.editar'));
create policy comercios_upd on comercios for update to authenticated
  using (fn_tiene_capacidad('comercios.editar')) with check (fn_tiene_capacidad('comercios.editar'));
grant insert, update on sucursales to authenticated;
create policy sucursales_ins on sucursales for insert to authenticated with check (fn_tiene_capacidad('comercios.editar'));
create policy sucursales_upd on sucursales for update to authenticated
  using (fn_tiene_capacidad('comercios.editar')) with check (fn_tiene_capacidad('comercios.editar'));

grant insert, update, delete on comercio_planes to authenticated;
create policy comercio_planes_ins on comercio_planes for insert to authenticated with check (fn_tiene_capacidad('comercios.editar'));
create policy comercio_planes_upd on comercio_planes for update to authenticated
  using (fn_tiene_capacidad('comercios.editar')) with check (fn_tiene_capacidad('comercios.editar'));
create policy comercio_planes_del on comercio_planes for delete to authenticated using (fn_tiene_capacidad('comercios.editar'));
grant insert, update on comercio_condiciones to authenticated;
create policy comercio_cond_ins on comercio_condiciones for insert to authenticated with check (fn_tiene_capacidad('comercios.editar'));
create policy comercio_cond_upd on comercio_condiciones for update to authenticated
  using (fn_tiene_capacidad('comercios.editar')) with check (fn_tiene_capacidad('comercios.editar'));

-- Planes, tramos, promociones y plantillas: solo borradores y pendientes por escritura directa;
-- la aprobación pasa por rpc_aprobar_cambio (doble control)
grant insert, update, delete on plan_familias, planes, plan_tramos, plan_elegibilidad,
                                promociones, promocion_alcance, plantillas to authenticated;
create policy plan_familias_w on plan_familias for all to authenticated
  using (fn_tiene_capacidad('config.planes.editar')) with check (fn_tiene_capacidad('config.planes.editar'));
create policy planes_ins on planes for insert to authenticated
  with check (fn_tiene_capacidad('config.planes.editar') and estado in ('borrador','pendiente'));
create policy planes_upd on planes for update to authenticated
  using (fn_tiene_capacidad('config.planes.editar') and estado in ('borrador','pendiente'))
  with check (fn_tiene_capacidad('config.planes.editar') and estado in ('borrador','pendiente'));
create policy planes_del on planes for delete to authenticated
  using (fn_tiene_capacidad('config.planes.editar') and estado in ('borrador','pendiente'));
create policy plan_tramos_w on plan_tramos for all to authenticated
  using (fn_tiene_capacidad('config.planes.editar')) with check (fn_tiene_capacidad('config.planes.editar'));
create policy plan_eleg_w on plan_elegibilidad for all to authenticated
  using (fn_tiene_capacidad('config.planes.editar')) with check (fn_tiene_capacidad('config.planes.editar'));
create policy promociones_ins on promociones for insert to authenticated
  with check (fn_tiene_capacidad('config.planes.editar') and estado in ('borrador','pendiente'));
create policy promociones_upd on promociones for update to authenticated
  using (fn_tiene_capacidad('config.planes.editar') and estado in ('borrador','pendiente'))
  with check (fn_tiene_capacidad('config.planes.editar') and estado in ('borrador','pendiente'));
create policy promo_alcance_w on promocion_alcance for all to authenticated
  using (fn_tiene_capacidad('config.planes.editar')) with check (fn_tiene_capacidad('config.planes.editar'));
create policy plantillas_ins on plantillas for insert to authenticated
  with check (fn_tiene_capacidad('config.plantillas.editar') and estado in ('borrador','pendiente'));
create policy plantillas_upd on plantillas for update to authenticated
  using (fn_tiene_capacidad('config.plantillas.editar') and estado in ('borrador','pendiente'))
  with check (fn_tiene_capacidad('config.plantillas.editar') and estado in ('borrador','pendiente'));
create policy plantillas_del on plantillas for delete to authenticated
  using (fn_tiene_capacidad('config.plantillas.editar') and estado in ('borrador','pendiente'));

grant update (nombre, severidad, parametros, orden, activa) on reglas_control to authenticated;
create policy reglas_upd on reglas_control for update to authenticated
  using (fn_tiene_capacidad('config.reglas.editar')) with check (fn_tiene_capacidad('config.reglas.editar'));

grant update (leida_en) on notificaciones to authenticated;
create policy notificaciones_upd on notificaciones for update to authenticated
  using (destinatario_id = auth.uid()) with check (destinatario_id = auth.uid());

-- ---------------------------------------------------------------------
-- 5. Permisos de ejecución de funciones (por defecto, ninguna es pública)
-- ---------------------------------------------------------------------
do $$
declare f record;
begin
  for f in
    select p.oid::regprocedure as firma
    from pg_proc p
    where p.pronamespace = 'public'::regnamespace
      and not exists (select 1 from pg_depend d where d.objid = p.oid and d.deptype = 'e')
  loop
    execute format('revoke execute on function %s from public, anon, authenticated', f.firma);
  end loop;
end $$;
-- Las funciones nuevas NO deben ser ejecutables por nadie por defecto.
-- El permiso implícito de PUBLIC solo se revoca con la forma global (sin IN SCHEMA).
alter default privileges revoke execute on functions from public;
alter default privileges in schema public revoke execute on functions from anon, authenticated;

-- Funciones que usan las políticas RLS
grant execute on function fn_tiene_capacidad(text), fn_afiliado_actual(), fn_comercios_del_usuario(),
                          fn_sucursales_del_usuario(), fn_es_afiliado_de(uuid), fn_es_vendedor_de(uuid),
                          fn_puede_ver_operacion(uuid) to authenticated;

-- RPC de la aplicación
do $$
declare f record;
begin
  for f in select p.oid::regprocedure as firma from pg_proc p
           where p.pronamespace = 'public'::regnamespace and p.proname like 'rpc\_%'
  loop
    execute format('grant execute on function %s to authenticated', f.firma);
  end loop;
end $$;

-- Solo funciones de borde (service_role)
grant execute on function fn_generar_otp(uuid, text), fn_vencer_operaciones(), fn_vincular_afiliado(uuid, uuid)
  to service_role;

-- ---------------------------------------------------------------------
-- 6. Auditoría automática de cambios
-- ---------------------------------------------------------------------
do $$
declare t text;
begin
  foreach t in array array[
    'perfiles','usuario_rol','rol_capacidad','empresas','afiliados','grupo_familiar','recibos_sueldo',
    'comercios','sucursales','parametros_valor','planes','plan_tramos','plan_elegibilidad',
    'comercio_planes','comercio_condiciones','promociones','promocion_alcance','reglas_control','feriados',
    'plantillas','operaciones','cuotas','liquidaciones','liquidacion_lineas','depositos_empresa',
    'facturas_comercio','pagos_comercio','autorizaciones_descuento','excepciones'
  ] loop
    execute format('create trigger %I after insert or update or delete on public.%I
                    for each row execute function fn_auditar()', 'aud_' || t, t);
  end loop;
end $$;

-- ---------------------------------------------------------------------
-- 7. Directorio público (lo único que ve un visitante sin iniciar sesión)
-- ---------------------------------------------------------------------
create view directorio_publico as
select c.id as comercio_id, c.nombre_fantasia, c.descripcion, c.logo_path,
       r.nombre as rubro, r.slug as rubro_slug, c.telefono, c.email, c.sitio_web,
       coalesce((select jsonb_agg(jsonb_build_object('nombre', s.nombre, 'direccion', s.direccion,
                   'ciudad', s.ciudad, 'telefono', s.telefono, 'horario', s.horario) order by s.nombre)
                 from sucursales s where s.comercio_id = c.id and s.activa), '[]'::jsonb) as sucursales
from comercios c
left join rubros r on r.id = c.rubro_id
where c.estado = 'activo' and c.perfil_publico;

create view rubros_publicos as
select id, nombre, slug, orden from rubros where activo;

grant select on directorio_publico, rubros_publicos to anon, authenticated;

-- ---------------------------------------------------------------------
-- 8. Storage: buckets privados y políticas por carpeta
-- Convención de rutas:
--   recibos/{afiliado_id}/{archivo}        fotos-afiliados/{afiliado_id}/{archivo}
--   facturas/{comercio_id}/{operacion_id}/{archivo}
--   autorizaciones/{afiliado_id}/{archivo} depositos/{liquidacion_id}/{archivo}
--   logos-comercios/{comercio_id}/{archivo} (público)
-- Los vendedores ven la foto del afiliado solo mediante un enlace firmado que genera
-- el servidor después de rpc_ver_identidad.
-- ---------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('recibos',          'recibos',          false, 10485760, array['image/jpeg','image/png','image/webp','application/pdf']),
  ('fotos-afiliados',  'fotos-afiliados',  false,  5242880, array['image/jpeg','image/png','image/webp']),
  ('facturas',         'facturas',         false, 10485760, array['image/jpeg','image/png','image/webp','application/pdf']),
  ('autorizaciones',   'autorizaciones',   false, 10485760, array['application/pdf','image/jpeg','image/png']),
  ('depositos',        'depositos',        false, 10485760, array['application/pdf','image/jpeg','image/png']),
  ('logos-comercios',  'logos-comercios',  true,   2097152, array['image/jpeg','image/png','image/webp','image/svg+xml'])
on conflict (id) do nothing;

create policy st_recibos_sel on storage.objects for select to authenticated
  using (bucket_id = 'recibos' and ((storage.foldername(name))[1] = fn_afiliado_actual()::text
                                    or fn_tiene_capacidad('recibos.ver')));
create policy st_recibos_ins on storage.objects for insert to authenticated
  with check (bucket_id = 'recibos' and ((storage.foldername(name))[1] = fn_afiliado_actual()::text
                                         or fn_tiene_capacidad('recibos.verificar')));

create policy st_fotos_sel on storage.objects for select to authenticated
  using (bucket_id = 'fotos-afiliados' and ((storage.foldername(name))[1] = fn_afiliado_actual()::text
                                            or fn_tiene_capacidad('afiliados.ver')));
create policy st_fotos_ins on storage.objects for insert to authenticated
  with check (bucket_id = 'fotos-afiliados' and fn_tiene_capacidad('afiliados.editar'));
create policy st_fotos_upd on storage.objects for update to authenticated
  using (bucket_id = 'fotos-afiliados' and fn_tiene_capacidad('afiliados.editar'));

create policy st_facturas_sel on storage.objects for select to authenticated
  using (bucket_id = 'facturas' and (fn_tiene_capacidad('pagos.ver')
         or (storage.foldername(name))[1] in (select c::text from fn_comercios_del_usuario() c)));
create policy st_facturas_ins on storage.objects for insert to authenticated
  with check (bucket_id = 'facturas' and fn_tiene_capacidad('comercio.facturar')
              and (storage.foldername(name))[1] in (select c::text from fn_comercios_del_usuario() c));

create policy st_autorizaciones_sel on storage.objects for select to authenticated
  using (bucket_id = 'autorizaciones' and ((storage.foldername(name))[1] = fn_afiliado_actual()::text
                                           or fn_tiene_capacidad('operaciones.ver_todas')));
create policy st_autorizaciones_ins on storage.objects for insert to authenticated
  with check (bucket_id = 'autorizaciones' and fn_tiene_capacidad('operaciones.aprobar'));

create policy st_depositos_sel on storage.objects for select to authenticated
  using (bucket_id = 'depositos' and fn_tiene_capacidad('liquidaciones.ver'));
create policy st_depositos_ins on storage.objects for insert to authenticated
  with check (bucket_id = 'depositos' and fn_tiene_capacidad('liquidaciones.conciliar'));

create policy st_logos_sel on storage.objects for select to anon, authenticated
  using (bucket_id = 'logos-comercios');
create policy st_logos_w on storage.objects for all to authenticated
  using (bucket_id = 'logos-comercios' and fn_tiene_capacidad('comercios.editar'))
  with check (bucket_id = 'logos-comercios' and fn_tiene_capacidad('comercios.editar'));
```
