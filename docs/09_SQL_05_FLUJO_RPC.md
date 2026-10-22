# SQL 05 · Funciones RPC del flujo

Todo lo que la aplicación puede hacer: cotizar, simular, solicitar, aprobar, contraofertar, firmar con código, validar identidad, entregar, pagar y liquidar.

- Orden de ejecución: SQL 01 a 07 son de producción y se ejecutan en orden. SQL 08 (demo) y SQL 09 (pruebas) son solo para proyectos de prueba o demostración.
- Cómo correrlo: Supabase → SQL Editor → pegar el bloque completo → Run. Si el editor corta por tamaño, ejecutarlo por secciones (cada sección está separada por una línea de guiones).
- Estado: probado en PostgreSQL 16 con simulación de `auth` y `storage` (ver `15_AUDITORIA_CRUZADA.md`). Tamaño: 727 líneas.

```sql
-- =====================================================================
-- MÓDULO 05 · RPC DEL FLUJO (la app solo habla con la base por acá)
-- Cada función valida quién es el usuario, qué puede hacer y en qué estado
-- está la operación. Los errores empiezan con MUTUAL_ para que la app
-- los traduzca. Requiere módulos 01 a 04.
-- Los intentos fallidos (OTP, DNI) se devuelven como resultado, no como error,
-- para que el registro del intento no se pierda por el rollback.
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. Auxiliares internos
-- ---------------------------------------------------------------------
create or replace function fn_exigir_usuario() returns uuid
language plpgsql stable as $$
begin
  if auth.uid() is null then raise exception 'MUTUAL_NO_AUTENTICADO'; end if;
  return auth.uid();
end $$;

create or replace function fn_es_afiliado_de(p_operacion uuid) returns boolean
language sql stable security definer set search_path = public, pg_temp as $$
  select exists (select 1 from operaciones o where o.id = p_operacion and o.afiliado_id = fn_afiliado_actual());
$$;

create or replace function fn_es_vendedor_de(p_operacion uuid) returns boolean
language sql stable security definer set search_path = public, pg_temp as $$
  select exists (select 1 from operaciones o
                 where o.id = p_operacion and o.sucursal_id in (select fn_sucursales_del_usuario()));
$$;

create or replace function fn_puede_ver_operacion(p_operacion uuid) returns boolean
language sql stable security definer set search_path = public, pg_temp as $$
  select fn_es_afiliado_de(p_operacion) or fn_es_vendedor_de(p_operacion)
      or fn_tiene_capacidad('operaciones.ver_todas');
$$;

create or replace function fn_snapshot_parametros(p_plan planes) returns jsonb
language sql stable as $$
  select jsonb_build_object(
    'afectacion_porcentaje', fn_param_num('afectacion.porcentaje_maximo'),
    'recibo_vigencia_dias', fn_param_int('recibo.vigencia_dias'),
    'autorizacion_vigencia_dias', fn_param_int('autorizacion.vigencia_dias'),
    'primera_cuota_meses', fn_param_int('primera_cuota.meses_desde_liquidacion'),
    'redondeo', coalesce(p_plan.redondeo, fn_param_txt('redondeo.modo')),
    'pago_plazo_horas_habiles', fn_param_int('pago_comercio.plazo_horas_habiles'),
    'cft_mostrar', fn_param_bool('cft.mostrar'),
    'cargo_fijo_centavos', p_plan.cargo_fijo_centavos,
    'cargo_pct_bps', p_plan.cargo_pct_bps);
$$;

-- Verifica que el plan, la promoción y las cuotas estén dentro de lo que ofrece el comercio
create or replace function fn_validar_opcion(p_operacion uuid, p_plan uuid, p_cuotas int, p_promo uuid)
returns void
language plpgsql stable as $$
declare v_elem jsonb; v_pr jsonb;
begin
  select e into v_elem from jsonb_array_elements(fn_planes_disponibles(p_operacion)) e
   where e ->> 'plan_id' = p_plan::text;
  if v_elem is null then raise exception 'MUTUAL_PLAN_NO_DISPONIBLE'; end if;
  if p_cuotas > (v_elem ->> 'cuotas_max')::int then raise exception 'MUTUAL_CUOTAS_FUERA_DE_RANGO'; end if;
  if p_promo is not null then
    select pr into v_pr from jsonb_array_elements(v_elem -> 'promociones') pr where pr ->> 'id' = p_promo::text;
    if v_pr is null then raise exception 'MUTUAL_PROMO_NO_DISPONIBLE'; end if;
    if p_cuotas > (v_pr ->> 'cuotas_max')::int then raise exception 'MUTUAL_CUOTAS_FUERA_DE_RANGO'; end if;
  end if;
end $$;

-- Calcula y guarda una nueva versión de condiciones; deja la operación apuntando a ella
create or replace function fn_insertar_condiciones(
  p_operacion uuid, p_plan uuid, p_cuotas int, p_anticipo bigint, p_promo uuid,
  p_origen text, p_motivo text default null) returns uuid
language plpgsql security definer set search_path = public, pg_temp as $$
declare op operaciones; pl planes; r resultado_plan; v_ver int; v_id uuid;
begin
  select * into op from operaciones where id = p_operacion;
  select * into pl from planes where id = p_plan;
  r := fn_calcular_plan(p_plan, op.precio_lista_centavos, p_cuotas, p_anticipo, p_promo);
  select coalesce(max(version), 0) + 1 into v_ver from operacion_condiciones where operacion_id = p_operacion;
  insert into operacion_condiciones (
    operacion_id, version, origen, plan_id, plan_codigo, plan_version, promocion_id, metodo, tasa_bps,
    cuotas_n, precio_lista_centavos, anticipo_centavos, monto_financiado_centavos, cargos_centavos,
    total_a_pagar_centavos, cuota_estandar_centavos, cuotas_centavos, cft_tea, parametros, motivo, creado_por)
  values (
    p_operacion, v_ver, p_origen, pl.id, pl.codigo, pl.version, p_promo, r.metodo, r.tasa_bps,
    r.cuotas_n, r.precio_lista_centavos, r.anticipo_centavos, r.monto_financiado_centavos, r.cargos_centavos,
    r.total_a_pagar_centavos, r.cuota_estandar_centavos, r.cuotas_centavos, r.cft_tea,
    fn_snapshot_parametros(pl), p_motivo, auth.uid())
  returning id into v_id;
  update operaciones set condicion_vigente_id = v_id where id = p_operacion;
  return v_id;
end $$;

-- ---------------------------------------------------------------------
-- 2. Comercio: identificar afiliado, crear cotización
-- ---------------------------------------------------------------------
create or replace function rpc_identificar_afiliado(p_dni text default null, p_afiliado uuid default null)
returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
declare a afiliados;
begin
  perform fn_exigir_usuario();
  if not fn_tiene_capacidad('comercio.cotizar') then raise exception 'MUTUAL_SIN_PERMISO'; end if;
  if p_dni is null and p_afiliado is null then raise exception 'MUTUAL_FALTAN_DATOS'; end if;
  if (select count(*) from auditoria where actor_id = auth.uid() and accion = 'CONSULTA_AFILIADO'
        and ts > now() - interval '1 hour') >= 60 then
    raise exception 'MUTUAL_DEMASIADAS_CONSULTAS: límite de 60 consultas por hora';
  end if;
  select * into a from afiliados
   where (p_afiliado is not null and id = p_afiliado) or (p_afiliado is null and dni = p_dni);
  insert into auditoria (actor_id, accion, entidad, entidad_id, despues, origen)
  values (auth.uid(), 'CONSULTA_AFILIADO', 'afiliados', a.id::text,
          jsonb_build_object('encontrado', a.id is not null), 'rpc');
  if a.id is null then return jsonb_build_object('encontrado', false); end if;
  return jsonb_build_object('encontrado', true, 'afiliado_id', a.id, 'nombre', a.nombre, 'apellido', a.apellido,
                            'foto_path', a.foto_path, 'estado', a.estado);
end $$;

create or replace function rpc_crear_operacion(p_afiliado uuid, p_sucursal uuid, p_items jsonb)
returns uuid
language plpgsql security definer set search_path = public, pg_temp as $$
declare a afiliados; s sucursales; c comercios; v_id uuid; v_n int;
begin
  perform fn_exigir_usuario();
  if not fn_tiene_capacidad('comercio.cotizar') then raise exception 'MUTUAL_SIN_PERMISO'; end if;
  if p_sucursal not in (select fn_sucursales_del_usuario()) then raise exception 'MUTUAL_SIN_PERMISO_SUCURSAL'; end if;
  select * into s from sucursales where id = p_sucursal;
  select * into c from comercios where id = s.comercio_id;
  if not s.activa or c.estado <> 'activo' then raise exception 'MUTUAL_COMERCIO_INACTIVO'; end if;
  select * into a from afiliados where id = p_afiliado;
  if a.id is null or a.estado <> 'activo' then raise exception 'MUTUAL_AFILIADO_INACTIVO'; end if;
  if a.empresa_id is null then raise exception 'MUTUAL_AFILIADO_SIN_EMPRESA'; end if;
  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'MUTUAL_SIN_ITEMS';
  end if;

  insert into operaciones (afiliado_id, comercio_id, sucursal_id, vendedor_id)
  values (a.id, c.id, s.id, auth.uid()) returning id into v_id;

  insert into operacion_items (operacion_id, descripcion, cantidad, precio_unitario_centavos)
  select v_id, x.descripcion, coalesce(x.cantidad, 1), x.precio_unitario_centavos
  from jsonb_to_recordset(p_items) as x(descripcion text, cantidad int, precio_unitario_centavos bigint);

  insert into operacion_historial (operacion_id, desde, hacia, actor_id) values (v_id, null, 'borrador', auth.uid());
  perform fn_notificar(a.perfil_id, 'cotizacion_nueva', 'Nueva cotización de ' || c.nombre_fantasia,
                       'Elegí cómo querés pagar', v_id);
  return v_id;
end $$;

-- ---------------------------------------------------------------------
-- 3. Opciones y simulación (afiliado y vendedor; solo el afiliado ve su capacidad)
-- ---------------------------------------------------------------------
create or replace function rpc_planes_disponibles(p_operacion uuid) returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
begin
  perform fn_exigir_usuario();
  if not fn_puede_ver_operacion(p_operacion) then raise exception 'MUTUAL_SIN_PERMISO'; end if;
  return fn_planes_disponibles(p_operacion);
end $$;

create or replace function rpc_simular(
  p_operacion uuid, p_plan uuid, p_cuotas int, p_anticipo bigint default 0, p_promo uuid default null)
returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
declare op operaciones; r resultado_plan; v_cap jsonb; v_mes date;
begin
  perform fn_exigir_usuario();
  if not fn_puede_ver_operacion(p_operacion) then raise exception 'MUTUAL_SIN_PERMISO'; end if;
  select * into op from operaciones where id = p_operacion;
  if op.estado not in ('borrador','solicitada','contraoferta') then raise exception 'MUTUAL_ESTADO_INVALIDO'; end if;
  perform fn_validar_opcion(p_operacion, p_plan, p_cuotas, p_promo);
  r := fn_calcular_plan(p_plan, op.precio_lista_centavos, p_cuotas, p_anticipo, p_promo);

  if fn_es_afiliado_de(p_operacion) or fn_tiene_capacidad('datos.sueldo.ver') then
    v_mes := coalesce(op.mes_liquidacion_inicial,
                      fn_mes_liquidacion_inicial((select empresa_id from afiliados where id = op.afiliado_id), fn_hoy()));
    v_cap := fn_evaluar_capacidad(op.afiliado_id, v_mes, r.cuotas_centavos, op.id);
  end if;

  return jsonb_build_object(
    'metodo', r.metodo, 'tasa_mensual_bps', r.tasa_bps, 'cuotas_n', r.cuotas_n,
    'precio_lista', r.precio_lista_centavos, 'anticipo', r.anticipo_centavos,
    'monto_financiado', r.monto_financiado_centavos, 'cargos', r.cargos_centavos,
    'total_a_pagar', r.total_a_pagar_centavos, 'cuota', r.cuota_estandar_centavos,
    'cuotas', to_jsonb(r.cuotas_centavos),
    'cft_tea', case when fn_param_bool('cft.mostrar') then r.cft_tea end,
    'capacidad', v_cap);
end $$;

-- ---------------------------------------------------------------------
-- 4. Afiliado: solicitar
-- ---------------------------------------------------------------------
create or replace function rpc_solicitar(
  p_operacion uuid, p_plan uuid, p_cuotas int, p_anticipo bigint default 0, p_promo uuid default null)
returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
declare op operaciones; a afiliados; v_cond uuid;
begin
  perform fn_exigir_usuario();
  select * into op from operaciones where id = p_operacion for update;
  if op.id is null then raise exception 'MUTUAL_OPERACION_INEXISTENTE'; end if;
  if not fn_es_afiliado_de(p_operacion) or not fn_tiene_capacidad('afiliado.solicitar') then
    raise exception 'MUTUAL_SIN_PERMISO';
  end if;
  if op.estado <> 'borrador' then raise exception 'MUTUAL_ESTADO_INVALIDO'; end if;
  if op.precio_lista_centavos <= 0 then raise exception 'MUTUAL_PRECIO_INVALIDO'; end if;
  select * into a from afiliados where id = op.afiliado_id;

  perform fn_validar_opcion(p_operacion, p_plan, p_cuotas, p_promo);
  update operaciones
     set mes_liquidacion_inicial = fn_mes_liquidacion_inicial(a.empresa_id, fn_hoy())
   where id = op.id;
  v_cond := fn_insertar_condiciones(p_operacion, p_plan, p_cuotas, p_anticipo, p_promo, 'afiliado');
  perform fn_cambiar_estado(p_operacion, 'solicitada');
  return jsonb_build_object('operacion_id', p_operacion, 'condicion_id', v_cond, 'estado', 'solicitada');
end $$;

-- ---------------------------------------------------------------------
-- 5. Secretaría: pre-evaluar, aprobar, rechazar, contraoferta
-- ---------------------------------------------------------------------
create or replace function rpc_preevaluar(p_operacion uuid) returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
begin
  perform fn_exigir_usuario();
  if not (fn_tiene_capacidad('operaciones.aprobar') or fn_tiene_capacidad('operaciones.contraoferta')) then
    raise exception 'MUTUAL_SIN_PERMISO';
  end if;
  return fn_preevaluar(p_operacion);
end $$;

create or replace function rpc_sugerir_contraoferta(p_operacion uuid) returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
begin
  perform fn_exigir_usuario();
  if not (fn_tiene_capacidad('operaciones.aprobar') or fn_tiene_capacidad('operaciones.contraoferta')
          or fn_es_afiliado_de(p_operacion)) then
    raise exception 'MUTUAL_SIN_PERMISO';
  end if;
  return fn_contraoferta(p_operacion);
end $$;

create or replace function rpc_aprobar(p_operacion uuid, p_motivo text default null) returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
declare op operaciones; v_pre jsonb; v_aut uuid; a afiliados;
begin
  perform fn_exigir_usuario();
  if not fn_tiene_capacidad('operaciones.aprobar') then raise exception 'MUTUAL_SIN_PERMISO'; end if;
  select * into op from operaciones where id = p_operacion for update;
  if op.id is null then raise exception 'MUTUAL_OPERACION_INEXISTENTE'; end if;
  if op.estado <> 'solicitada' then raise exception 'MUTUAL_ESTADO_INVALIDO: solo se aprueban solicitadas'; end if;
  -- Serializa las aprobaciones del mismo afiliado: dos operaciones simultáneas no pueden superar el tope entre ambas
  perform pg_advisory_xact_lock(hashtextextended('afiliado:' || op.afiliado_id::text, 0));
  v_pre := fn_preevaluar(p_operacion);
  if v_pre ->> 'veredicto' = 'rechazo_sugerido' then
    raise exception 'MUTUAL_CONTROL_BLOQUEANTE: %',
      (select string_agg(c ->> 'codigo', ', ') from jsonb_array_elements(v_pre -> 'controles') c
        where c ->> 'severidad' = 'bloquea' and (c ->> 'ok')::boolean = false);
  end if;
  perform fn_cambiar_estado(p_operacion, 'aprobada', p_motivo);
  v_aut := fn_generar_autorizacion(p_operacion);
  select * into a from afiliados where id = op.afiliado_id;
  perform fn_notificar(a.perfil_id, 'operacion_aprobada', 'Tu solicitud fue aprobada',
                       'Firmá la autorización para poder retirar', p_operacion);
  return jsonb_build_object('operacion_id', p_operacion, 'autorizacion_id', v_aut, 'preevaluacion', v_pre);
end $$;

create or replace function rpc_rechazar(p_operacion uuid, p_motivo text) returns void
language plpgsql security definer set search_path = public, pg_temp as $$
declare op operaciones; a afiliados;
begin
  perform fn_exigir_usuario();
  if not fn_tiene_capacidad('operaciones.aprobar') then raise exception 'MUTUAL_SIN_PERMISO'; end if;
  if p_motivo is null or length(trim(p_motivo)) = 0 then raise exception 'MUTUAL_MOTIVO_OBLIGATORIO'; end if;
  select * into op from operaciones where id = p_operacion;
  if op.estado not in ('solicitada','contraoferta') then raise exception 'MUTUAL_ESTADO_INVALIDO'; end if;
  perform fn_cambiar_estado(p_operacion, 'rechazada', p_motivo);
  select * into a from afiliados where id = op.afiliado_id;
  perform fn_notificar(a.perfil_id, 'operacion_rechazada', 'Tu solicitud no pudo aprobarse', p_motivo, p_operacion);
end $$;

create or replace function rpc_proponer_contraoferta(
  p_operacion uuid, p_plan uuid, p_cuotas int, p_anticipo bigint default 0, p_promo uuid default null,
  p_motivo text default null) returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
declare op operaciones; r resultado_plan; v_eval jsonb; v_cond uuid; a afiliados;
begin
  perform fn_exigir_usuario();
  if not fn_tiene_capacidad('operaciones.contraoferta') then raise exception 'MUTUAL_SIN_PERMISO'; end if;
  select * into op from operaciones where id = p_operacion for update;
  if op.estado <> 'solicitada' then raise exception 'MUTUAL_ESTADO_INVALIDO'; end if;
  perform fn_validar_opcion(p_operacion, p_plan, p_cuotas, p_promo);
  r := fn_calcular_plan(p_plan, op.precio_lista_centavos, p_cuotas, p_anticipo, p_promo);
  v_eval := fn_evaluar_capacidad(op.afiliado_id, op.mes_liquidacion_inicial, r.cuotas_centavos, op.id);
  if not (v_eval ->> 'ok')::boolean then raise exception 'MUTUAL_CONTRAOFERTA_NO_ENTRA_EN_CAPACIDAD'; end if;
  v_cond := fn_insertar_condiciones(p_operacion, p_plan, p_cuotas, p_anticipo, p_promo, 'secretaria', p_motivo);
  perform fn_cambiar_estado(p_operacion, 'contraoferta', p_motivo);
  select * into a from afiliados where id = op.afiliado_id;
  perform fn_notificar(a.perfil_id, 'contraoferta', 'La mutual te propone otras condiciones', p_motivo, p_operacion);
  return jsonb_build_object('operacion_id', p_operacion, 'condicion_id', v_cond);
end $$;

create or replace function rpc_responder_contraoferta(p_operacion uuid, p_acepta boolean) returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
declare op operaciones; v_pre jsonb; v_aut uuid;
begin
  perform fn_exigir_usuario();
  if not fn_es_afiliado_de(p_operacion) or not fn_tiene_capacidad('afiliado.solicitar') then
    raise exception 'MUTUAL_SIN_PERMISO';
  end if;
  select * into op from operaciones where id = p_operacion for update;
  if op.estado <> 'contraoferta' then raise exception 'MUTUAL_ESTADO_INVALIDO'; end if;
  perform pg_advisory_xact_lock(hashtextextended('afiliado:' || op.afiliado_id::text, 0));
  if not p_acepta then
    perform fn_cambiar_estado(p_operacion, 'rechazada', 'El afiliado rechazó la contraoferta');
    return jsonb_build_object('estado', 'rechazada');
  end if;
  v_pre := fn_preevaluar(p_operacion);
  if v_pre ->> 'veredicto' = 'rechazo_sugerido' then raise exception 'MUTUAL_CONTROL_BLOQUEANTE'; end if;
  perform fn_cambiar_estado(p_operacion, 'aprobada', 'Contraoferta aceptada por el afiliado');
  v_aut := fn_generar_autorizacion(p_operacion);
  return jsonb_build_object('estado', 'aprobada', 'autorizacion_id', v_aut);
end $$;

-- ---------------------------------------------------------------------
-- 6. Firma de la autorización (OTP verificado dentro de la base)
-- ---------------------------------------------------------------------
-- Solo para service_role (función de borde que envía el código por WhatsApp)
create or replace function fn_generar_otp(p_operacion uuid, p_proposito text default 'firma_autorizacion')
returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
declare op operaciones; a afiliados; v_cod text; v_n int;
begin
  select * into op from operaciones where id = p_operacion;
  select * into a from afiliados where id = op.afiliado_id;
  if op.id is null or a.id is null then raise exception 'MUTUAL_OPERACION_INEXISTENTE'; end if;
  if op.estado <> 'aprobada' then raise exception 'MUTUAL_ESTADO_INVALIDO'; end if;
  select count(*) into v_n from otp_codigos
   where operacion_id = p_operacion and proposito = p_proposito and created_at > now() - interval '1 hour';
  if v_n >= 5 then raise exception 'MUTUAL_DEMASIADOS_CODIGOS'; end if;
  update otp_codigos set usado_en = now()
   where operacion_id = p_operacion and proposito = p_proposito and usado_en is null;
  v_cod := lpad((('x' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 8))::bit(32)::bigint % 1000000)::text, 6, '0');
  insert into otp_codigos (afiliado_id, operacion_id, proposito, codigo_hash, expira_en)
  values (a.id, p_operacion, p_proposito,
          encode(sha256(convert_to(v_cod || ':' || p_operacion::text || ':' || a.id::text, 'UTF8')), 'hex'),
          now() + interval '10 minutes');
  return jsonb_build_object('codigo', v_cod, 'telefono', a.telefono_whatsapp, 'expira_en', now() + interval '10 minutes');
end $$;

create or replace function rpc_firmar_autorizacion(p_operacion uuid, p_codigo text, p_evidencia jsonb default '{}'::jsonb)
returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
declare op operaciones; o otp_codigos; v_hash text; v_max int := 5;
begin
  perform fn_exigir_usuario();
  if not fn_es_afiliado_de(p_operacion) or not fn_tiene_capacidad('afiliado.solicitar') then
    raise exception 'MUTUAL_SIN_PERMISO';
  end if;
  select * into op from operaciones where id = p_operacion for update;
  if op.estado <> 'aprobada' then raise exception 'MUTUAL_ESTADO_INVALIDO'; end if;
  if op.vence_en < now() then raise exception 'MUTUAL_AUTORIZACION_VENCIDA'; end if;

  select * into o from otp_codigos
   where operacion_id = p_operacion and proposito = 'firma_autorizacion' and usado_en is null and expira_en > now()
   order by created_at desc limit 1 for update;
  if o.id is null then return jsonb_build_object('ok', false, 'motivo', 'CODIGO_EXPIRADO_O_INEXISTENTE'); end if;
  if o.intentos >= v_max then return jsonb_build_object('ok', false, 'motivo', 'CODIGO_BLOQUEADO'); end if;

  v_hash := encode(sha256(convert_to(coalesce(p_codigo, '') || ':' || p_operacion::text || ':' || o.afiliado_id::text, 'UTF8')), 'hex');
  if v_hash <> o.codigo_hash then
    update otp_codigos set intentos = intentos + 1 where id = o.id;
    return jsonb_build_object('ok', false, 'motivo', 'CODIGO_INCORRECTO', 'intentos_restantes', v_max - o.intentos - 1);
  end if;

  update otp_codigos set usado_en = now() where id = o.id;
  update autorizaciones_descuento
     set estado = 'aceptada', metodo_aceptacion = 'otp_whatsapp', aceptada_en = now(),
         evidencia = coalesce(p_evidencia, '{}'::jsonb) || jsonb_build_object('otp_id', o.id)
   where operacion_id = p_operacion and estado = 'generada';
  perform fn_cambiar_estado(p_operacion, 'autorizada', 'Autorización firmada con código');
  return jsonb_build_object('ok', true);
end $$;

-- Firma en papel: la registra la secretaría con el documento escaneado
create or replace function rpc_registrar_firma_papel(p_operacion uuid, p_documento_path text) returns void
language plpgsql security definer set search_path = public, pg_temp as $$
declare op operaciones;
begin
  perform fn_exigir_usuario();
  if not fn_tiene_capacidad('operaciones.aprobar') then raise exception 'MUTUAL_SIN_PERMISO'; end if;
  select * into op from operaciones where id = p_operacion for update;
  if op.estado <> 'aprobada' then raise exception 'MUTUAL_ESTADO_INVALIDO'; end if;
  update autorizaciones_descuento
     set estado = 'aceptada', metodo_aceptacion = 'papel_firmado', aceptada_en = now(),
         documento_path = p_documento_path, evidencia = jsonb_build_object('registrada_por', auth.uid())
   where operacion_id = p_operacion and estado = 'generada';
  perform fn_cambiar_estado(p_operacion, 'autorizada', 'Autorización firmada en papel');
end $$;

-- ---------------------------------------------------------------------
-- 7. Comercio: identidad, retiro, entrega y factura
-- ---------------------------------------------------------------------
create or replace function rpc_ver_identidad(p_operacion uuid) returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
declare op operaciones; a afiliados; v_fam jsonb := '[]'::jsonb;
begin
  perform fn_exigir_usuario();
  if not fn_tiene_capacidad('comercio.retiro') or not fn_es_vendedor_de(p_operacion) then
    raise exception 'MUTUAL_SIN_PERMISO';
  end if;
  select * into op from operaciones where id = p_operacion;
  if op.estado <> 'autorizada' then raise exception 'MUTUAL_ESTADO_INVALIDO'; end if;
  if op.vence_en < now() then raise exception 'MUTUAL_AUTORIZACION_VENCIDA'; end if;
  select * into a from afiliados where id = op.afiliado_id;
  if fn_param_bool('familiares.pueden_retirar') then
    select coalesce(jsonb_agg(jsonb_build_object('id', g.id, 'nombre', g.nombre, 'apellido', g.apellido,
                     'parentesco', g.parentesco)), '[]'::jsonb) into v_fam
    from grupo_familiar g where g.afiliado_id = a.id and g.activo and g.puede_retirar;
  end if;
  return jsonb_build_object('nombre', a.nombre, 'apellido', a.apellido, 'foto_path', a.foto_path,
                            'estado', a.estado, 'familiares_autorizados', v_fam);
end $$;

create or replace function rpc_validar_retiro(p_operacion uuid, p_dni text, p_familiar uuid default null)
returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
declare op operaciones; a afiliados; g grupo_familiar; v_fallos int; v_ok boolean; v_max int;
begin
  perform fn_exigir_usuario();
  if not fn_tiene_capacidad('comercio.retiro') or not fn_es_vendedor_de(p_operacion) then
    raise exception 'MUTUAL_SIN_PERMISO';
  end if;
  select * into op from operaciones where id = p_operacion for update;
  if op.estado <> 'autorizada' then raise exception 'MUTUAL_ESTADO_INVALIDO'; end if;
  if op.vence_en < now() then raise exception 'MUTUAL_AUTORIZACION_VENCIDA'; end if;

  v_max := fn_param_int('dni.intentos_maximos');
  select count(*) into v_fallos from dni_intentos
   where operacion_id = p_operacion and not exitoso and ts > now() - interval '15 minutes';
  if v_fallos >= v_max then return jsonb_build_object('ok', false, 'motivo', 'BLOQUEADO_TEMPORALMENTE'); end if;

  select * into a from afiliados where id = op.afiliado_id;
  if p_familiar is null then
    v_ok := (a.dni = p_dni);
  else
    select * into g from grupo_familiar where id = p_familiar and afiliado_id = a.id;
    if g.id is null or not g.activo or not g.puede_retirar or not fn_param_bool('familiares.pueden_retirar') then
      raise exception 'MUTUAL_FAMILIAR_NO_HABILITADO';
    end if;
    v_ok := (g.dni = p_dni);
  end if;

  insert into dni_intentos (operacion_id, actor_id, exitoso) values (p_operacion, auth.uid(), v_ok);
  if not v_ok then
    return jsonb_build_object('ok', false, 'motivo', 'DNI_NO_COINCIDE', 'intentos_restantes', v_max - v_fallos - 1);
  end if;
  update operaciones
     set retiro_validado_en = now(), retiro_validado_por = auth.uid(), retiro_familiar_id = p_familiar
   where id = p_operacion;
  return jsonb_build_object('ok', true);
end $$;

create or replace function rpc_confirmar_entrega(
  p_operacion uuid, p_factura_numero text, p_factura_fecha date, p_factura_importe bigint, p_archivo_path text)
returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
declare
  op operaciones; c operacion_condiciones; cc comercio_condiciones; pr promociones;
  v_fac uuid; v_dif bigint; v_bps int; v_bruto bigint; v_neto bigint; v_plazo int; v_estado_pago estado_pago;
begin
  perform fn_exigir_usuario();
  if not (fn_tiene_capacidad('comercio.retiro') and fn_tiene_capacidad('comercio.facturar'))
     or not fn_es_vendedor_de(p_operacion) then
    raise exception 'MUTUAL_SIN_PERMISO';
  end if;
  select * into op from operaciones where id = p_operacion for update;
  if op.estado <> 'autorizada' then raise exception 'MUTUAL_ESTADO_INVALIDO'; end if;
  if op.retiro_validado_en is null
     or op.retiro_validado_en < now() - make_interval(mins => fn_param_int('retiro.validez_minutos')) then
    raise exception 'MUTUAL_FALTA_VALIDAR_IDENTIDAD';
  end if;
  if p_factura_importe is null or p_factura_importe <= 0 or coalesce(p_factura_numero, '') = '' or p_archivo_path is null then
    raise exception 'MUTUAL_FACTURA_INCOMPLETA';
  end if;

  select * into c from operacion_condiciones where id = op.condicion_vigente_id;
  v_dif := p_factura_importe - c.monto_financiado_centavos;
  insert into facturas_comercio (operacion_id, numero, fecha, importe_centavos, archivo_path, estado, diferencia_centavos, cargada_por)
  values (p_operacion, p_factura_numero, p_factura_fecha, p_factura_importe, p_archivo_path,
          case when v_dif = 0 then 'conforme'::estado_factura else 'con_diferencia'::estado_factura end, v_dif, auth.uid())
  returning id into v_fac;

  perform fn_cambiar_estado(p_operacion, 'entregada', 'Entrega confirmada por el comercio');

  cc := fn_condicion_comercial(op.comercio_id, op.sucursal_id);
  v_bps := coalesce(cc.descuento_pronto_pago_bps, 0);
  if c.promocion_id is not null then
    select * into pr from promociones where id = c.promocion_id;
    if pr.financia = 'comercio' then v_bps := v_bps + pr.descuento_extra_pronto_pago_bps; end if;
  end if;
  v_bps := least(v_bps, 9999);
  v_bruto := least(p_factura_importe, c.monto_financiado_centavos);         -- nunca se paga más de lo financiado
  v_neto  := v_bruto - round(v_bruto::numeric * v_bps / 10000)::bigint;
  v_plazo := coalesce(cc.plazo_pago_horas_habiles, fn_param_int('pago_comercio.plazo_horas_habiles'));
  v_estado_pago := case when v_dif = 0 then 'pendiente'::estado_pago else 'retenido'::estado_pago end;

  insert into pagos_comercio (operacion_id, factura_id, importe_bruto_centavos, descuento_pronto_pago_bps,
                              importe_neto_centavos, vence_en, estado)
  values (p_operacion, v_fac, v_bruto, v_bps, v_neto, fn_sumar_horas_habiles(now(), v_plazo), v_estado_pago);

  return jsonb_build_object('operacion_id', p_operacion, 'factura_id', v_fac,
                            'diferencia_centavos', v_dif, 'pago_estado', v_estado_pago);
end $$;

-- ---------------------------------------------------------------------
-- 8. Tesorería: facturas con diferencia, pagos
-- ---------------------------------------------------------------------
create or replace function rpc_resolver_factura(p_operacion uuid, p_motivo text) returns void
language plpgsql security definer set search_path = public, pg_temp as $$
declare op operaciones; cc comercio_condiciones; v_plazo int;
begin
  perform fn_exigir_usuario();
  if not fn_tiene_capacidad('pagos.registrar') then raise exception 'MUTUAL_SIN_PERMISO'; end if;
  if p_motivo is null or length(trim(p_motivo)) = 0 then raise exception 'MUTUAL_MOTIVO_OBLIGATORIO'; end if;
  select * into op from operaciones where id = p_operacion;
  update facturas_comercio set estado = 'conforme' where operacion_id = p_operacion and estado = 'con_diferencia';
  if not found then raise exception 'MUTUAL_FACTURA_SIN_DIFERENCIA'; end if;
  cc := fn_condicion_comercial(op.comercio_id, op.sucursal_id);
  v_plazo := coalesce(cc.plazo_pago_horas_habiles, fn_param_int('pago_comercio.plazo_horas_habiles'));
  update pagos_comercio set estado = 'pendiente', vence_en = fn_sumar_horas_habiles(now(), v_plazo)
   where operacion_id = p_operacion and estado = 'retenido';
  insert into auditoria (actor_id, accion, entidad, entidad_id, despues, origen)
  values (auth.uid(), 'RESOLVER_FACTURA', 'facturas_comercio', p_operacion::text, jsonb_build_object('motivo', p_motivo), 'rpc');
end $$;

create or replace function rpc_registrar_pago(p_operacion uuid, p_comprobante_path text default null) returns void
language plpgsql security definer set search_path = public, pg_temp as $$
begin
  perform fn_exigir_usuario();
  if not fn_tiene_capacidad('pagos.registrar') then raise exception 'MUTUAL_SIN_PERMISO'; end if;
  update pagos_comercio
     set estado = 'pagado', pagado_en = now(), pagado_por = auth.uid(), comprobante_path = p_comprobante_path
   where operacion_id = p_operacion and estado = 'pendiente';
  if not found then raise exception 'MUTUAL_PAGO_NO_PENDIENTE: puede estar retenido por diferencia en la factura'; end if;
  perform fn_cambiar_estado(p_operacion, 'pagada', 'Pago al comercio registrado');
end $$;

-- ---------------------------------------------------------------------
-- 9. Anulación y recibos de sueldo
-- ---------------------------------------------------------------------
create or replace function rpc_anular_operacion(p_operacion uuid, p_motivo text) returns void
language plpgsql security definer set search_path = public, pg_temp as $$
declare op operaciones;
begin
  perform fn_exigir_usuario();
  if p_motivo is null or length(trim(p_motivo)) = 0 then raise exception 'MUTUAL_MOTIVO_OBLIGATORIO'; end if;
  select * into op from operaciones where id = p_operacion;
  if op.id is null then raise exception 'MUTUAL_OPERACION_INEXISTENTE'; end if;
  if op.estado = 'borrador' and (fn_es_afiliado_de(p_operacion) or fn_es_vendedor_de(p_operacion)) then
    null;                                                     -- el vendedor o el afiliado pueden descartar un borrador
  elsif not fn_tiene_capacidad('operaciones.anular') then
    raise exception 'MUTUAL_SIN_PERMISO';
  end if;
  perform fn_cambiar_estado(p_operacion, 'anulada', p_motivo);
end $$;

create or replace function rpc_verificar_recibo(
  p_recibo uuid, p_sueldo_neto_centavos bigint, p_otros_descuentos_centavos bigint default 0) returns void
language plpgsql security definer set search_path = public, pg_temp as $$
begin
  perform fn_exigir_usuario();
  if not fn_tiene_capacidad('recibos.verificar') then raise exception 'MUTUAL_SIN_PERMISO'; end if;
  if p_sueldo_neto_centavos is null or p_sueldo_neto_centavos <= 0 then raise exception 'MUTUAL_VALOR_INVALIDO'; end if;
  update recibos_sueldo
     set estado = 'verificado', sueldo_neto_centavos = p_sueldo_neto_centavos,
         otros_descuentos_centavos = coalesce(p_otros_descuentos_centavos, 0),
         verificado_por = auth.uid(), verificado_en = now(), motivo_rechazo = null
   where id = p_recibo and estado = 'pendiente';
  if not found then raise exception 'MUTUAL_RECIBO_NO_PENDIENTE'; end if;
end $$;

create or replace function rpc_rechazar_recibo(p_recibo uuid, p_motivo text) returns void
language plpgsql security definer set search_path = public, pg_temp as $$
begin
  perform fn_exigir_usuario();
  if not fn_tiene_capacidad('recibos.verificar') then raise exception 'MUTUAL_SIN_PERMISO'; end if;
  update recibos_sueldo set estado = 'rechazado', motivo_rechazo = p_motivo,
         verificado_por = auth.uid(), verificado_en = now()
   where id = p_recibo and estado = 'pendiente';
  if not found then raise exception 'MUTUAL_RECIBO_NO_PENDIENTE'; end if;
end $$;

-- ---------------------------------------------------------------------
-- 10. Liquidaciones mensuales por empresa
-- ---------------------------------------------------------------------
-- Cuotas que entran en la planilla: las del mes, más el arrastre de meses anteriores
create or replace function fn_cuotas_de_liquidacion(p_empresa uuid, p_mes date)
returns table (cuota_id uuid, afiliado_id uuid, pendiente_centavos bigint, nro int, mes date)
language sql stable as $$
  select q.id, q.afiliado_id, q.monto_centavos - q.cobrado_centavos, q.nro, q.mes_liquidacion
  from cuotas q join operaciones o on o.id = q.operacion_id
  where q.empresa_id = p_empresa and o.estado in ('autorizada','entregada','pagada')
    and ((q.mes_liquidacion = p_mes and q.estado = 'programada')
      or (q.mes_liquidacion < p_mes and q.estado in ('programada','diferencia')));
$$;

create or replace function fn_armar_liquidacion(p_liquidacion uuid) returns void
language plpgsql security definer set search_path = public, pg_temp as $$
declare l liquidaciones;
begin
  select * into l from liquidaciones where id = p_liquidacion for update;
  delete from liquidacion_lineas where liquidacion_id = p_liquidacion;
  insert into liquidacion_lineas (liquidacion_id, afiliado_id, esperado_centavos)
  select p_liquidacion, f.afiliado_id, sum(f.pendiente_centavos)
  from fn_cuotas_de_liquidacion(l.empresa_id, l.mes) f
  group by f.afiliado_id having sum(f.pendiente_centavos) > 0;
  update liquidaciones
     set total_esperado_centavos = coalesce((select sum(esperado_centavos) from liquidacion_lineas
                                             where liquidacion_id = p_liquidacion), 0)
   where id = p_liquidacion;
end $$;

create or replace function rpc_generar_liquidacion(p_empresa uuid, p_mes date) returns uuid
language plpgsql security definer set search_path = public, pg_temp as $$
declare l liquidaciones; v_mes date := date_trunc('month', p_mes)::date;
begin
  perform fn_exigir_usuario();
  if not fn_tiene_capacidad('liquidaciones.generar') then raise exception 'MUTUAL_SIN_PERMISO'; end if;
  select * into l from liquidaciones where empresa_id = p_empresa and mes = v_mes;
  if l.id is null then
    insert into liquidaciones (empresa_id, mes, creada_por) values (p_empresa, v_mes, auth.uid()) returning * into l;
  elsif l.estado <> 'borrador' then
    raise exception 'MUTUAL_LIQUIDACION_YA_ENVIADA';
  end if;
  perform fn_armar_liquidacion(l.id);
  return l.id;
end $$;

create or replace function rpc_enviar_liquidacion(p_liquidacion uuid) returns void
language plpgsql security definer set search_path = public, pg_temp as $$
declare l liquidaciones;
begin
  perform fn_exigir_usuario();
  if not fn_tiene_capacidad('liquidaciones.generar') then raise exception 'MUTUAL_SIN_PERMISO'; end if;
  select * into l from liquidaciones where id = p_liquidacion for update;
  if l.estado <> 'borrador' then raise exception 'MUTUAL_ESTADO_INVALIDO'; end if;
  perform fn_armar_liquidacion(p_liquidacion);                 -- refresca antes de bloquear
  update cuotas set estado = 'liquidada', liquidacion_id = p_liquidacion
   where id in (select cuota_id from fn_cuotas_de_liquidacion(l.empresa_id, l.mes));
  update liquidaciones set estado = 'enviada', enviada_en = now() where id = p_liquidacion;
end $$;

create or replace function rpc_registrar_deposito(
  p_liquidacion uuid, p_fecha date, p_monto_centavos bigint, p_comprobante_path text default null) returns void
language plpgsql security definer set search_path = public, pg_temp as $$
declare l liquidaciones;
begin
  perform fn_exigir_usuario();
  if not fn_tiene_capacidad('liquidaciones.conciliar') then raise exception 'MUTUAL_SIN_PERMISO'; end if;
  select * into l from liquidaciones where id = p_liquidacion for update;
  if l.estado not in ('enviada','depositada') then raise exception 'MUTUAL_ESTADO_INVALIDO'; end if;
  insert into depositos_empresa (liquidacion_id, fecha, monto_centavos, comprobante_path, registrado_por)
  values (p_liquidacion, p_fecha, p_monto_centavos, p_comprobante_path, auth.uid());
  update liquidaciones
     set total_depositado_centavos = total_depositado_centavos + p_monto_centavos,
         estado = 'depositada', depositada_en = coalesce(depositada_en, now())
   where id = p_liquidacion;
end $$;

-- p_lineas: [{"afiliado_id": "...", "depositado_centavos": 123, "motivo": "..."}] (todas las líneas)
create or replace function rpc_conciliar_liquidacion(p_liquidacion uuid, p_lineas jsonb) returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
declare
  l liquidaciones; x record; q record; v_rest bigint; v_pend bigint; v_dif_total bigint := 0;
  v_n_lineas int; v_n_input int; v_suma bigint; v_op record;
begin
  perform fn_exigir_usuario();
  if not fn_tiene_capacidad('liquidaciones.conciliar') then raise exception 'MUTUAL_SIN_PERMISO'; end if;
  select * into l from liquidaciones where id = p_liquidacion for update;
  if l.estado <> 'depositada' then raise exception 'MUTUAL_ESTADO_INVALIDO: registre primero el depósito'; end if;

  select count(*) into v_n_lineas from liquidacion_lineas where liquidacion_id = p_liquidacion;
  select count(*), coalesce(sum(depositado_centavos), 0) into v_n_input, v_suma
  from jsonb_to_recordset(p_lineas) as t(afiliado_id uuid, depositado_centavos bigint, motivo text);
  if v_n_input <> v_n_lineas then raise exception 'MUTUAL_LINEAS_INCOMPLETAS: se esperaban % líneas', v_n_lineas; end if;
  if v_suma <> l.total_depositado_centavos then raise exception 'MUTUAL_DEPOSITO_NO_COINCIDE: lo informado (%) no coincide con lo depositado (%)', v_suma, l.total_depositado_centavos; end if;

  for x in select t.afiliado_id, t.depositado_centavos, t.motivo
           from jsonb_to_recordset(p_lineas) as t(afiliado_id uuid, depositado_centavos bigint, motivo text) loop
    update liquidacion_lineas
       set depositado_centavos = x.depositado_centavos,
           diferencia_centavos = x.depositado_centavos - esperado_centavos,
           motivo = x.motivo
     where liquidacion_id = p_liquidacion and afiliado_id = x.afiliado_id;
    if not found then raise exception 'MUTUAL_LINEA_INEXISTENTE: %', x.afiliado_id; end if;

    v_rest := x.depositado_centavos;
    for q in select * from cuotas
             where liquidacion_id = p_liquidacion and afiliado_id = x.afiliado_id and estado = 'liquidada'
             order by mes_liquidacion, created_at, nro loop
      v_pend := q.monto_centavos - q.cobrado_centavos;
      if v_rest >= v_pend then
        update cuotas set estado = 'cobrada', cobrado_centavos = monto_centavos where id = q.id;
        v_rest := v_rest - v_pend;
      else
        update cuotas set estado = 'diferencia', cobrado_centavos = cobrado_centavos + v_rest where id = q.id;
        v_rest := 0;
      end if;
    end loop;
  end loop;

  select coalesce(sum(abs(diferencia_centavos)), 0) into v_dif_total from liquidacion_lineas where liquidacion_id = p_liquidacion;
  update liquidaciones
     set estado = case when v_dif_total = 0 then 'conciliada'::estado_liquidacion else 'con_diferencias'::estado_liquidacion end,
         conciliada_en = now()
   where id = p_liquidacion;

  -- Cierra las operaciones pagadas sin cuotas pendientes
  for v_op in
    select distinct o.id from cuotas cq join operaciones o on o.id = cq.operacion_id
    where cq.liquidacion_id = p_liquidacion and o.estado = 'pagada'
      and not exists (select 1 from cuotas z where z.operacion_id = o.id and z.estado in ('programada','liquidada','diferencia'))
  loop
    perform fn_cambiar_estado(v_op.id, 'cerrada', 'Todas las cuotas fueron cobradas');
  end loop;

  return jsonb_build_object('liquidacion_id', p_liquidacion, 'diferencia_total_absoluta', v_dif_total);
end $$;
```
