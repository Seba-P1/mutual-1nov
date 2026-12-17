-- Verificación de los datos y las imágenes de los comercios (solo lectura).
-- Pegar en el SQL Editor de Supabase. No modifica nada.

-- 1) Cuántos comercios ve el sitio público y cuántos hay por rubro
select count(*) as comercios_publicos from directorio_publico;

select coalesce(rubro, '(sin rubro)') as rubro, count(*) as comercios
from directorio_publico
group by 1
order by 2 desc, 1;

-- 2) Rubros sin ningún comercio
select r.nombre as rubro_vacio
from rubros r
left join comercios c on c.rubro_id = r.id and c.perfil_publico
group by r.nombre
having count(c.id) = 0
order by 1;

-- 3) Comercios sin imagen definida
select nombre_fantasia, imagen_principal_path
from comercios
where perfil_publico and (imagen_principal_path is null or trim(imagen_principal_path) = '')
order by 1;

-- 4) Imágenes que la base espera pero NO existen en Storage (cada fila es una imagen sin subir)
select c.nombre_fantasia, c.imagen_principal_path as ruta_esperada
from comercios c
left join storage.objects o
       on o.bucket_id = 'logos-comercios' and o.name = c.imagen_principal_path
where c.perfil_publico and c.imagen_principal_path is not null and o.name is null
order by 1;

-- 5) El bucket de imágenes debe existir y ser público
select id, public as es_publico from storage.buckets where id = 'logos-comercios';

-- 6) Duplicados probables (mismo nombre, mismo teléfono o mismo slug)
select lower(trim(nombre_fantasia)) as nombre, count(*) as veces
from comercios group by 1 having count(*) > 1 order by 2 desc;

select telefono, count(*) as veces, string_agg(nombre_fantasia, ' | ') as comercios
from comercios where telefono is not null and trim(telefono) <> ''
group by telefono having count(*) > 1 order by 2 desc;

select slug, count(*) as veces from comercios where slug is not null group by 1 having count(*) > 1;

-- 7) Datos incompletos (para revisar con cada comercio)
select
  count(*) filter (where descripcion is null or trim(descripcion) = '')                as sin_descripcion,
  count(*) filter (where descuento_credencial_bps is null)                             as sin_descuento,
  count(*) filter (where telefono is null and whatsapp is null and email is null)      as sin_ningun_contacto,
  count(*) filter (where not es_online and not exists (
        select 1 from sucursales s where s.comercio_id = comercios.id and s.direccion is not null)) as sin_direccion
from comercios
where perfil_publico;

-- 8) Origen de los datos
select origen_datos, count(*) from comercios group by 1 order by 2 desc;
