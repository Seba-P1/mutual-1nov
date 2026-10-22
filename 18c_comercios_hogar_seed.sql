-- Comercios extraídos del sitio anterior. Generado por generar_sql_comercios.py
-- Idempotente: se puede volver a ejecutar para corregir datos.

insert into rubros (nombre, slug, orden) values
  ('Art. Hogar', 'art-hogar', 1),
  ('Automotor - Motos', 'automotor-motos', 2),
  ('Camping - Pesca', 'camping-pesca', 3),
  ('Salones y Fiestas', 'salones-fiestas', 4),
  ('Construcción', 'construccion', 5),
  ('Deportes', 'deportes', 6),
  ('Educación', 'educacion', 7),
  ('Gastronomía', 'gastronomia', 8),
  ('Indumentaria', 'indumentaria', 9),
  ('Joyerías', 'joyerias', 10),
  ('Librerías', 'librerias', 11),
  ('Ópticas', 'opticas', 12),
  ('Profesionales', 'profesionales', 13),
  ('Salud - Belleza', 'salud-belleza', 14),
  ('Servicios', 'servicios', 15),
  ('Tecnología', 'tecnologia', 16),
  ('Turismo', 'turismo', 17),
  ('Varios', 'varios', 18)
on conflict (slug) do nothing;

-- Ciudad Mágica Bahía Blanca
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('Ciudad Mágica Bahía Blanca', 'Ciudad Mágica Bahía Blanca', 'ciudad-magica-bahia-blanca', (select id from rubros where slug = 'art-hogar'), 'En nuestro local vas a encontrar el mejor precio y financiación en muebles, electrodomésticos y juguetes del mercado. Te esperamos en nuestras dos direcciones.', null, '0291-4814612', null, 'https://ciudadmagica.com.ar', '2914271582', 'https://www.facebook.com/ciudadmagicaa', 'https://www.instagram.com/ciudadmagicaa', false, '{}'::text[], 'Financiación hasta 12 cuotas por medio de la Mutual (presupuesto del local más orden de compra autorizada por la Mutual).', false, 500, '5% de descuento sobre el precio de contado efectivo.', 'ciudad-magica-bahia-blanca/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/hogar/', true, 'activo')
on conflict (slug) do update set
  descripcion = excluded.descripcion, subtitulo = excluded.subtitulo, telefono = excluded.telefono,
  email = excluded.email, sitio_web = excluded.sitio_web, whatsapp = excluded.whatsapp,
  facebook = excluded.facebook, instagram = excluded.instagram, es_online = excluded.es_online,
  condiciones = excluded.condiciones, financiacion_texto = excluded.financiacion_texto,
  descuento_credencial_bps = excluded.descuento_credencial_bps,
  descuento_credencial_detalle = excluded.descuento_credencial_detalle,
  imagen_principal_path = excluded.imagen_principal_path, rubro_id = excluded.rubro_id,
  url_origen = excluded.url_origen;
insert into sucursales (comercio_id, nombre, direccion, ciudad, telefono, whatsapp, horario)
select id, 'Necochea 1190', 'Necochea 1190', 'Bahía Blanca', '0291-4814612', '2914271582', null from comercios where slug = 'ciudad-magica-bahia-blanca'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;
insert into sucursales (comercio_id, nombre, direccion, ciudad, telefono, whatsapp, horario)
select id, 'Zelarrayán 2900', 'Zelarrayán 2900', 'Bahía Blanca', null, '2914180335', null from comercios where slug = 'ciudad-magica-bahia-blanca'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

-- Castor S.A.
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('Castor S.A.', 'Castor S.A.', 'castor-s-a', (select id from rubros where slug = 'art-hogar'), 'En Castor s.a. comercializamos colchones y sommiers de primera calidad garantizada y entrega sin cargo en Bahía Blanca. En nuestra tienda de calle Maldonado 21, ofrecemos sábanas, almohadas, cubrecolchones, frazadas, acolchados, toallas y cortinas. También disponemos de productos de lavandería como jabón líquido para lavarropas automático y suavizantes por 20 litros a precio mayorista.', 'Colchonería - Ropa de cama', '2915118805', null, 'https://www.castorsa.com.ar', '2915118805', 'https://www.facebook.com/castorsabahia', 'https://www.instagram.com/castor_sa/', false, '{}'::text[], 'Financiación hasta 12 cuotas por medio de la Mutual (presupuesto del local más orden de compra autorizada por la Mutual).', false, 2500, '25% de descuento contado efectivo en colchones y sommiers.', 'castor-s-a/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/hogar/', true, 'activo')
on conflict (slug) do update set
  descripcion = excluded.descripcion, subtitulo = excluded.subtitulo, telefono = excluded.telefono,
  email = excluded.email, sitio_web = excluded.sitio_web, whatsapp = excluded.whatsapp,
  facebook = excluded.facebook, instagram = excluded.instagram, es_online = excluded.es_online,
  condiciones = excluded.condiciones, financiacion_texto = excluded.financiacion_texto,
  descuento_credencial_bps = excluded.descuento_credencial_bps,
  descuento_credencial_detalle = excluded.descuento_credencial_detalle,
  imagen_principal_path = excluded.imagen_principal_path, rubro_id = excluded.rubro_id,
  url_origen = excluded.url_origen;
insert into sucursales (comercio_id, nombre, direccion, ciudad, telefono, whatsapp, horario)
select id, 'Undiano 1498', 'Undiano 1498', 'Bahía Blanca', null, '2915118805', null from comercios where slug = 'castor-s-a'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;
insert into sucursales (comercio_id, nombre, direccion, ciudad, telefono, whatsapp, horario)
select id, 'Maldonado 21', 'Maldonado 21', 'Bahía Blanca', null, null, null from comercios where slug = 'castor-s-a'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

-- Roymi Artículos de Limpieza
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('Roymi Artículos de Limpieza', 'Roymi Artículos de Limpieza', 'roymi-articulos-de-limpieza', (select id from rubros where slug = 'art-hogar'), 'En Roymi artículos de limpieza, encontrarás todo lo que es jabón líquido, detergente, suavizante, lavandina y desodorante de pisos (sueltos y envasados). Recordá traer tu envase y lo recargamos con importantes descuentos (los descuentos aplican para jabón líquido para la ropa, detergente, suavizantes y cloro). También encontrarás escobas, trapos de pisos, esponjas, rejillas, bolsas de residuos y muchas cosas más.', null, '0291-4756115', null, null, '2915785132', 'https://www.facebook.com/roymiarticulosdelimpieza', 'https://www.instagram.com/roymiarticulosdelimpieza/', false, '{}'::text[], 'Financiación hasta 12 cuotas por medio de la Mutual (presupuesto del local más orden de compra autorizada por la Mutual).', false, 1000, '10% de descuento contado efectivo.', 'roymi-articulos-de-limpieza/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/hogar/', true, 'activo')
on conflict (slug) do update set
  descripcion = excluded.descripcion, subtitulo = excluded.subtitulo, telefono = excluded.telefono,
  email = excluded.email, sitio_web = excluded.sitio_web, whatsapp = excluded.whatsapp,
  facebook = excluded.facebook, instagram = excluded.instagram, es_online = excluded.es_online,
  condiciones = excluded.condiciones, financiacion_texto = excluded.financiacion_texto,
  descuento_credencial_bps = excluded.descuento_credencial_bps,
  descuento_credencial_detalle = excluded.descuento_credencial_detalle,
  imagen_principal_path = excluded.imagen_principal_path, rubro_id = excluded.rubro_id,
  url_origen = excluded.url_origen;
insert into sucursales (comercio_id, nombre, direccion, ciudad, telefono, whatsapp, horario)
select id, 'Thompson 116', 'Thompson 116', 'Bahía Blanca', '0291-4756115', '2915785132', 'Lunes a sábado de 09:00 a 18:00' from comercios where slug = 'roymi-articulos-de-limpieza'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

-- Bahía Mayorista Bahía Blanca
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('Bahía Mayorista Bahía Blanca', 'Bahía Mayorista Bahía Blanca', 'bahia-mayorista-bahia-blanca', (select id from rubros where slug = 'art-hogar'), 'En nuestro local vas a poder encontrar los siguientes rubros: juguetería, regalería, bazar, librería, ferretería, bijouterie y moda; lencería, perfumería, electrónica, cotillón, marroquinería, artículos de limpieza, artículos para kioscos y artículos de temporada.', null, '2914270099', null, 'https://bahiamayorista.com.ar', '2914270099', 'https://www.facebook.com/BrandsenMayorista', 'https://www.instagram.com/brandsenmayoristabahiablanca/', false, array['Todas las órdenes o presupuestos de compras deben superar los $50.000']::text[], 'Financiación hasta 12 cuotas por medio de la Mutual (orden de compra autorizada por la Mutual).', false, 2500, '25% de descuento contado efectivo en los precios mayoristas.', 'bahia-mayorista-bahia-blanca/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/hogar/', true, 'activo')
on conflict (slug) do update set
  descripcion = excluded.descripcion, subtitulo = excluded.subtitulo, telefono = excluded.telefono,
  email = excluded.email, sitio_web = excluded.sitio_web, whatsapp = excluded.whatsapp,
  facebook = excluded.facebook, instagram = excluded.instagram, es_online = excluded.es_online,
  condiciones = excluded.condiciones, financiacion_texto = excluded.financiacion_texto,
  descuento_credencial_bps = excluded.descuento_credencial_bps,
  descuento_credencial_detalle = excluded.descuento_credencial_detalle,
  imagen_principal_path = excluded.imagen_principal_path, rubro_id = excluded.rubro_id,
  url_origen = excluded.url_origen;
insert into sucursales (comercio_id, nombre, direccion, ciudad, telefono, whatsapp, horario)
select id, 'Brown 728', 'Brown 728', 'Bahía Blanca', null, '2914270099', null from comercios where slug = 'bahia-mayorista-bahia-blanca'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

-- Cinque Hogar Muebles de Pino
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('Cinque Hogar Muebles de Pino', 'Cinque Hogar Muebles de Pino', 'cinque-hogar-muebles-de-pino', (select id from rubros where slug = 'art-hogar'), 'En Mueblería Cinquehogar vas a poder encontrar: mesas, sillas, sillones, modulares, bahiut, desayunadores, camas, cuchetas, roperos, bibliotecas, alacenas y bajo mesadas. Todo de pino y también ofrecemos sillones y sillas tapizadas.', null, '2915089731', null, null, '2915089731', 'https://www.facebook.com/Cinquehogar/', 'https://www.instagram.com/cinquehogar/', false, '{}'::text[], 'Financiación hasta 12 cuotas por medio de la Mutual (presupuesto del local más orden de compra autorizada por la Mutual).', false, 4000, '40% de descuento contado efectivo.', 'cinque-hogar-muebles-de-pino/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/hogar/', true, 'activo')
on conflict (slug) do update set
  descripcion = excluded.descripcion, subtitulo = excluded.subtitulo, telefono = excluded.telefono,
  email = excluded.email, sitio_web = excluded.sitio_web, whatsapp = excluded.whatsapp,
  facebook = excluded.facebook, instagram = excluded.instagram, es_online = excluded.es_online,
  condiciones = excluded.condiciones, financiacion_texto = excluded.financiacion_texto,
  descuento_credencial_bps = excluded.descuento_credencial_bps,
  descuento_credencial_detalle = excluded.descuento_credencial_detalle,
  imagen_principal_path = excluded.imagen_principal_path, rubro_id = excluded.rubro_id,
  url_origen = excluded.url_origen;
insert into sucursales (comercio_id, nombre, direccion, ciudad, telefono, whatsapp, horario)
select id, 'Chiclana 710', 'Chiclana 710', 'Bahía Blanca', null, '2915089731', null from comercios where slug = 'cinque-hogar-muebles-de-pino'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

-- Gota Representaciones
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('Gota Representaciones', 'Gota Representaciones', 'gota-representaciones', (select id from rubros where slug = 'art-hogar'), 'Somos representantes exclusivos de Royal Santos, fábrica de colchones y sommiers, que confecciona su materia prima logrando una excelente relación calidad-precio. Con una amplia variedad de opciones en espuma y resortes asesoramos a nuestros clientes para que se lleven el producto más indicado y duradero.', null, '2915009000', null, 'https://gotarepresentacion.wixsite.com/info', '2915009000', 'https://www.facebook.com/gotarepresentaciones', 'https://www.instagram.com/gotarepresentaciones', false, '{}'::text[], 'Financiación hasta 12 cuotas por medio de la Mutual (presupuesto del local más orden de compra autorizada por la Mutual).', false, 2000, '20% de descuento contado efectivo.', 'gota-representaciones/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/hogar/', true, 'activo')
on conflict (slug) do update set
  descripcion = excluded.descripcion, subtitulo = excluded.subtitulo, telefono = excluded.telefono,
  email = excluded.email, sitio_web = excluded.sitio_web, whatsapp = excluded.whatsapp,
  facebook = excluded.facebook, instagram = excluded.instagram, es_online = excluded.es_online,
  condiciones = excluded.condiciones, financiacion_texto = excluded.financiacion_texto,
  descuento_credencial_bps = excluded.descuento_credencial_bps,
  descuento_credencial_detalle = excluded.descuento_credencial_detalle,
  imagen_principal_path = excluded.imagen_principal_path, rubro_id = excluded.rubro_id,
  url_origen = excluded.url_origen;
insert into sucursales (comercio_id, nombre, direccion, ciudad, telefono, whatsapp, horario)
select id, 'Principal', null, 'Bahía Blanca', null, '2915009000', null from comercios where slug = 'gota-representaciones'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

-- Jimena Baez Deco
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('Jimena Baez Deco', 'Jimena Baez Deco', 'jimena-baez-deco', (select id from rubros where slug = 'art-hogar'), 'Tenemos más de 20 años llegando a tu hogar con los mejores diseños de sillones, contado con la mejor calidad y precio del mercado. Nuestros sillones cuentan con: estructura de madera maciza espigada y encastrada en caliente; zunchos elásticos de goma; garantía estructural; almohadones de asiento de placas de 28 kg de densidad; almohadones con cierres y fundas internas; telas antimanchas y almohadones de respaldo con vellón siliconado al 100%.', null, '2915663506', 'jimenabaez@live.com', null, '2915663506', 'https://www.facebook.com/jjjimenabaez', 'https://www.instagram.com/jimenabaezdeco', false, '{}'::text[], null, false, 500, '5% de descuento contado efectivo.', 'jimena-baez-deco/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/hogar/', true, 'activo')
on conflict (slug) do update set
  descripcion = excluded.descripcion, subtitulo = excluded.subtitulo, telefono = excluded.telefono,
  email = excluded.email, sitio_web = excluded.sitio_web, whatsapp = excluded.whatsapp,
  facebook = excluded.facebook, instagram = excluded.instagram, es_online = excluded.es_online,
  condiciones = excluded.condiciones, financiacion_texto = excluded.financiacion_texto,
  descuento_credencial_bps = excluded.descuento_credencial_bps,
  descuento_credencial_detalle = excluded.descuento_credencial_detalle,
  imagen_principal_path = excluded.imagen_principal_path, rubro_id = excluded.rubro_id,
  url_origen = excluded.url_origen;
insert into sucursales (comercio_id, nombre, direccion, ciudad, telefono, whatsapp, horario)
select id, 'Avenida Colón 402', 'Avenida Colón 402', 'Bahía Blanca', null, '2915663506', null from comercios where slug = 'jimena-baez-deco'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

-- Rincón de Ventas
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('Rincón de Ventas', 'Rincón de Ventas', 'rincon-de-ventas', (select id from rubros where slug = 'art-hogar'), 'Los afiliados deberán ingresar a las redes sociales @rincondeventasbb (Facebook e Instagram) para ver y adquirir algún producto. Para consultar tendrán que enviar una captura del producto y una foto de la credencial del titular del carnet de la Mutual al chat de WhatsApp de las redes, solicitando asesoramiento o un presupuesto dirigido a la Mutual. El local emitirá un presupuesto, al afiliado y a la Mutual, con los datos del afiliado, detalle de los productos y el precio de lista así como de contado, que el afiliado deberá presentar ante la Mutual para su autorización. Al momento de adquirir los productos, los afiliados deberán entregar la copia de la autorización emitida por la Mutual.', 'Tienda online', null, 'rincondeventasbb@gmail.com', null, '2914460178', 'https://www.facebook.com/rincondeventasbb', 'https://www.instagram.com/rincondeventasbb', true, '{}'::text[], 'Financiación hasta 12 cuotas por medio de la Mutual (presupuesto del local más orden de compra autorizada por la Mutual).', false, 2000, '20% de descuento contado efectivo.', 'rincon-de-ventas/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/hogar/', true, 'activo')
on conflict (slug) do update set
  descripcion = excluded.descripcion, subtitulo = excluded.subtitulo, telefono = excluded.telefono,
  email = excluded.email, sitio_web = excluded.sitio_web, whatsapp = excluded.whatsapp,
  facebook = excluded.facebook, instagram = excluded.instagram, es_online = excluded.es_online,
  condiciones = excluded.condiciones, financiacion_texto = excluded.financiacion_texto,
  descuento_credencial_bps = excluded.descuento_credencial_bps,
  descuento_credencial_detalle = excluded.descuento_credencial_detalle,
  imagen_principal_path = excluded.imagen_principal_path, rubro_id = excluded.rubro_id,
  url_origen = excluded.url_origen;

-- Click Hogar
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('Click Hogar', 'Click Hogar', 'click-hogar', (select id from rubros where slug = 'art-hogar'), 'Somos una empresa dedicada a la venta de artículos para el hogar. Nos iniciamos en el año 2020 con venta online (Facebook, Instagram, WhatsApp y página web) y envíos gratis en Bahía Blanca y otras localidades. En octubre de 2023 abrimos nuestra primera sucursal con atención al público en Bahía Blanca (Brasil 978). Encontrarás muebles para dormitorio y living, colchones, sillones, sommiers, camas, cuchetas, cunas, electrodomésticos, juegos de comedor, juguetes, bicicletas y herramientas, y mucho más.', 'Tienda online', '2915327990', null, 'https://clickhogarbahia.com.ar', '2915327990', 'https://www.facebook.com/clickhogarbahiablanca', 'https://www.instagram.com/clickhogarbahiablanca', true, '{}'::text[], 'Financiación hasta 12 cuotas por medio de la Mutual (presupuesto del local más orden de compra autorizada por la Mutual).', false, 2000, '20% de descuento contado efectivo.', 'click-hogar/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/hogar/', true, 'activo')
on conflict (slug) do update set
  descripcion = excluded.descripcion, subtitulo = excluded.subtitulo, telefono = excluded.telefono,
  email = excluded.email, sitio_web = excluded.sitio_web, whatsapp = excluded.whatsapp,
  facebook = excluded.facebook, instagram = excluded.instagram, es_online = excluded.es_online,
  condiciones = excluded.condiciones, financiacion_texto = excluded.financiacion_texto,
  descuento_credencial_bps = excluded.descuento_credencial_bps,
  descuento_credencial_detalle = excluded.descuento_credencial_detalle,
  imagen_principal_path = excluded.imagen_principal_path, rubro_id = excluded.rubro_id,
  url_origen = excluded.url_origen;
insert into sucursales (comercio_id, nombre, direccion, ciudad, telefono, whatsapp, horario)
select id, 'Brasil 978', 'Brasil 978', 'Bahía Blanca', null, '2915327990', null from comercios where slug = 'click-hogar'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

-- Shopping Ciudad Mágica
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('Shopping Ciudad Mágica', 'Shopping Ciudad Mágica', 'shopping-ciudad-magica', (select id from rubros where slug = 'art-hogar'), 'Shopping Ciudad Mágica, desde hace 35 años siendo parte de tu hogar. Todo lo que necesitás para tu casa: juegos de comedor, heladeras, cocinas, ventilación, calefacción, sistemas de audio, celulares, sillones, placares, sommiers y muchísimo más. Envíos dentro de Bahía Blanca, Punta Alta, Cerri e Ingeniero White, y también a toda la zona (Viedma, Carmen de Patagones, Stroeder, Buratovich, Ascasubi, Villalonga, Sierra de la Ventana, Tornquist, Monte Hermoso, Pehuen-Có, Médanos, Coronel Suárez, Pigüé, Saavedra, Cabildo, Coronel Dorrego, Jacinto Arauz, Pedro Luro y más). Pagás en la comodidad de tu hogar.', null, '2914443387', 'shoppingciudadmagicabb@gmail.com', 'https://www.shoppingciudadmagica.com.ar', '2914443387', 'https://www.facebook.com/ShoppCiudadMagica', 'https://www.instagram.com/shoppingciudadmagica', false, '{}'::text[], 'Financiación hasta 12 cuotas por medio de la Mutual (presupuesto del local más orden de compra autorizada por la Mutual).', false, 2500, '25% de descuento contado efectivo (sujeto a modificaciones sin previo aviso).', 'shopping-ciudad-magica/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/hogar/', true, 'activo')
on conflict (slug) do update set
  descripcion = excluded.descripcion, subtitulo = excluded.subtitulo, telefono = excluded.telefono,
  email = excluded.email, sitio_web = excluded.sitio_web, whatsapp = excluded.whatsapp,
  facebook = excluded.facebook, instagram = excluded.instagram, es_online = excluded.es_online,
  condiciones = excluded.condiciones, financiacion_texto = excluded.financiacion_texto,
  descuento_credencial_bps = excluded.descuento_credencial_bps,
  descuento_credencial_detalle = excluded.descuento_credencial_detalle,
  imagen_principal_path = excluded.imagen_principal_path, rubro_id = excluded.rubro_id,
  url_origen = excluded.url_origen;
insert into sucursales (comercio_id, nombre, direccion, ciudad, telefono, whatsapp, horario)
select id, 'Jujuy 2010', 'Jujuy 2010', 'Bahía Blanca', null, '2914443387', null from comercios where slug = 'shopping-ciudad-magica'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;
insert into sucursales (comercio_id, nombre, direccion, ciudad, telefono, whatsapp, horario)
select id, '25 de Mayo 595', '25 de Mayo 595', 'Punta Alta', null, '2914072506', null from comercios where slug = 'shopping-ciudad-magica'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

-- Deco Garden
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('Deco Garden', 'Deco Garden', 'deco-garden', (select id from rubros where slug = 'art-hogar'), 'Deco Garden es una empresa de Bahía Blanca dedicada al diseño, equipamiento y ambientación de espacios interiores y exteriores, con soluciones completas para hogares, empresas, oficinas, hoteles, complejos turísticos y desarrollos inmobiliarios. Se especializa en muebles de patio, balcones y espacios al aire libre, junto con líneas para interior y oficina. Representa carpas y gazebos 3h y estufas y cocinas Tromen. Servicios: asesoramiento personalizado y home staging.', 'Tienda de muebles y relax', '2914041460', 'ventas@decogardenoficial.com.ar', 'https://www.decogardenoficial.com.ar', '2914041460', 'https://www.facebook.com/decogarden.oficial', 'https://www.instagram.com/decogarden.oficial', false, '{}'::text[], 'Financiación hasta 12 cuotas por medio de la Mutual (presupuesto del local más orden de compra autorizada por la Mutual).', false, 1000, '10% de descuento contado efectivo.', 'deco-garden/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/hogar/', true, 'activo')
on conflict (slug) do update set
  descripcion = excluded.descripcion, subtitulo = excluded.subtitulo, telefono = excluded.telefono,
  email = excluded.email, sitio_web = excluded.sitio_web, whatsapp = excluded.whatsapp,
  facebook = excluded.facebook, instagram = excluded.instagram, es_online = excluded.es_online,
  condiciones = excluded.condiciones, financiacion_texto = excluded.financiacion_texto,
  descuento_credencial_bps = excluded.descuento_credencial_bps,
  descuento_credencial_detalle = excluded.descuento_credencial_detalle,
  imagen_principal_path = excluded.imagen_principal_path, rubro_id = excluded.rubro_id,
  url_origen = excluded.url_origen;
insert into sucursales (comercio_id, nombre, direccion, ciudad, telefono, whatsapp, horario)
select id, 'Av. Cabrera 4114, local 10 (Paseo del Sol)', 'Av. Cabrera 4114, local 10 (Paseo del Sol)', 'Bahía Blanca', null, '2914041460', null from comercios where slug = 'deco-garden'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

