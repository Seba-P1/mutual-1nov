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

-- Repuestos Alem
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('Repuestos Alem', 'Repuestos Alem', 'repuestos-alem', (select id from rubros where slug = 'automotor-motos'), 'Venta de repuestos, tren delantero, motor, rodamientos, filtros, lubricantes, correas, distribución, baterías, bombas de agua, electricidad, bujías, encendido, amortiguadores, aditivos, frenos y accesorios del automotor. Trabajamos todas las marcas.', null, '0291-4889898', null, null, '2915050620', 'https://www.facebook.com/repuestosalemsh', 'https://www.instagram.com/repuestosalem', false, '{}'::text[], 'Te financiamos hasta 12 cuotas por medio de La Mutual. (Presupuesto del Local + una orden de compra autorizada por La Mutual).', false, 1000, '10% de Descuento contado efectivo.', 'repuestos-alem/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/automotor/', true, 'activo')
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
select id, 'Avenida Alem 2680', 'Avenida Alem 2680', 'Bahía Blanca', '0291-4889898', '2915050620', null from comercios where slug = 'repuestos-alem'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

-- Motozone
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('Motozone', 'Motozone', 'motozone', (select id from rubros where slug = 'automotor-motos'), 'En nuestro local vas a encontrar las mejores marcas del mercado, como la línea de Zanella: Zb 110, Rx 150, Ceccato 150, ZR 150; en la línea Motomel: Blitz 110, S2 150, Skua 150, 200, 250; en la línea Benelli: Tnt 15, 25, 300, 302, y también en la línea Suzuki Ax 100, En 125 y Gixxer 150. Te esperamos.', null, '0291-4516792', null, null, '2915042110', 'https://es-es.facebook.com/motozonebahia/', 'https://www.instagram.com/motozonebahia/', false, array['Hasta 12 Cuotas por medio de la Mutual (Presupuesto del local + una Orden de compras Autorizada por la Mutual)']::text[], null, false, 1000, '10% de Descuento Contado Efectivo en Servicios Técnicos. (Presentando Carnet de la Mutual y Tarjeta Verde a Tu Nombre)', 'motozone/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/automotor/', true, 'activo')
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
select id, 'Brown 343 | Thompson 443 | O´Higgins y Thompson', 'Brown 343 | Thompson 443 | O´Higgins y Thompson', 'Bahía Blanca', '0291-4516792', '2915042110', null from comercios where slug = 'motozone'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

-- Centro de Baterías y Servicios Lubeck
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('Centro de Baterías y Servicios Lubeck', 'Centro de Baterías y Servicios Lubeck', 'centro-de-baterias-y-servicios-lubeck', (select id from rubros where slug = 'automotor-motos'), 'En Nuestro local tenemos como misión brindar a nuestros clientes productos y servicios de alta calidad. Brindamos asesoramiento y confiabilidad, para lograr satisfacer a nuestros clientes y ser reconocidos como proveedores de soluciones en el almacenamiento de energía eléctrica.', null, '0291-4562943', null, 'https://www.bateriaslubeck.com.ar/', '2914125128', 'https://es-la.facebook.com/CentrodeBateriasLubeck/', 'https://www.instagram.com/centrodebateriaslubeck/', false, array['Hasta 12 cuotas por medio de La Mutual. (Presupuesto del Local + una orden de compra autorizada por La Mutual).']::text[], null, false, 1000, '10% de Descuento contado efectivo en las marcas Lubeck, Moura, Press y Yuasa.', 'centro-de-baterias-y-servicios-lubeck/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/automotor/', true, 'activo')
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
select id, 'CENTRO DE BATERÍASY SERVICIOS LUBECK', 'CENTRO DE BATERÍASY SERVICIOS LUBECK', 'Bahía Blanca', null, '2914125128', null from comercios where slug = 'centro-de-baterias-y-servicios-lubeck'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;
insert into sucursales (comercio_id, nombre, direccion, ciudad, telefono, whatsapp, horario)
select id, 'Brown 803', 'Brown 803', 'Bahía Blanca', '0291-4562943', '2914125128', null from comercios where slug = 'centro-de-baterias-y-servicios-lubeck'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

-- Lavaautos y Lavandería
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('Lavaautos y Lavandería', 'Lavaautos y Lavandería', 'lavaautos-y-lavanderia', (select id from rubros where slug = 'automotor-motos'), 'En Lavaautos y Lavandería del Patronato te ofrecemos el mejor servicio de lavandería, que incluye el lavado de Acolchados, Manteles, Cortina, Telones, Telas y Tapices. Contamos con el servicio de lavado de Sillones y Alfombras a DOMICILIO. También hacemos el lavado de Motos, Autos, Camionetas y Combis, donde te ofrecemos el lavado interior, exterior, lavado de Chasis, encerado, lustrado artesanal, limpiezas de tapizado, paneles y techos…. Preguntasr por el lavado de motor (solo en algunos modelos).', 'DEL PATRONATO', '0291-4561556', null, null, '2914391020', 'https://www.facebook.com/lavadero.delpatronato', 'https://www.instagram.com/delpatronato', false, '{}'::text[], null, false, 2500, '25% de Descuento contado en lavandería.', 'lavaautos-y-lavanderia/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/automotor/', true, 'activo')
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
select id, 'DEL PATRONATO', 'DEL PATRONATO', 'Bahía Blanca', null, '2914391020', null from comercios where slug = 'lavaautos-y-lavanderia'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;
insert into sucursales (comercio_id, nombre, direccion, ciudad, telefono, whatsapp, horario)
select id, 'Panamá 856', 'Panamá 856', 'Bahía Blanca', '0291-4561556', '2914391020', null from comercios where slug = 'lavaautos-y-lavanderia'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

-- Lava Autos Totó
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('Lava Autos Totó', 'Lava Autos Totó', 'lava-autos-toto', (select id from rubros where slug = 'automotor-motos'), 'Vení a conocer LavaAutos Totó, donde te ofrecemos todo lo que tu Auto necesita, Lavado de Carrocería e interior; te brindamos la Limpieza de tus Tapizados, Te Pulimos a Mano y a Máquina, tu auto; También lavamos Motores y chasis.', null, '0291-4544232', null, null, '2915721809', 'https://www.facebook.com/profile.php/?id=100008668590012', null, false, '{}'::text[], null, false, 1000, '10% de Descuento contado efectivo.', 'lava-autos-toto/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/automotor/', true, 'activo')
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
select id, 'Brandsen 249', 'Brandsen 249', 'Bahía Blanca', '0291-4544232', '2915721809', null from comercios where slug = 'lava-autos-toto'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

-- Stop Fire
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('Stop Fire', 'Stop Fire', 'stop-fire', (select id from rubros where slug = 'automotor-motos'), 'Stop Fire te ofrece la Recarga y mantenimiento de todas las clases de extintores. Manteniendo la calidad, seguridad y responsabilidad en cada servicio ofrecido.', 'RECARGA Y MANTNIMIENTO DE EXTINTORES', '2914074273', null, 'https://www.stopfireservicios.com', '2914074273', 'https://www.facebook.com/stopfire', 'https://www.instagram.com/stopfireservicios', false, '{}'::text[], null, false, 1000, '10% de Descuento contado efectivo.', 'stop-fire/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/automotor/', true, 'activo')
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
select id, 'RECARGA Y MANTNIMIENTO DE EXTINTORES', 'RECARGA Y MANTNIMIENTO DE EXTINTORES', 'Bahía Blanca', null, '2914074273', null from comercios where slug = 'stop-fire'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;
insert into sucursales (comercio_id, nombre, direccion, ciudad, telefono, whatsapp, horario)
select id, 'Solís 1079', 'Solís 1079', 'Bahía Blanca', null, '2914074273', null from comercios where slug = 'stop-fire'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

-- Bahía Repuestos
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('Bahía Repuestos', 'Bahía Repuestos', 'bahia-repuestos', (select id from rubros where slug = 'automotor-motos'), 'Todo para el mantenimiento y reparación integral de vehículos. Aceite, Filtros, Repuestos Motor, Suspensión, embragues, frenos.', null, '0291-4876487', null, null, '2914025886', 'https://www.facebook.com/Bahia-Repuestos-100361575242157', 'https://www.instagram.com/bahiarepuestos_ok', false, array['Hasta 12 cuotas por medio de La Mutual. (Presupuesto del Local + una orden de compra autorizada por La Mutual).']::text[], null, false, 1500, '15% de Descuento contado en Filtros.', 'bahia-repuestos/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/automotor/', true, 'activo')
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
select id, 'Corrientes 349', 'Corrientes 349', 'Bahía Blanca', '0291-4876487', '2914025886', null from comercios where slug = 'bahia-repuestos'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

-- Ar Motos
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('Ar Motos', 'Ar Motos', 'ar-motos', (select id from rubros where slug = 'automotor-motos'), 'AR Motos, servicio y mantenimiento completo de motos 4t, le da a la moto la mejor atención y cuidado que necesita. Realizamos: Cambio de aceite. Limpieza de carburadores. Reparación de motores. Servicio y reparación de frenos. Service integral reparaciones todo en mecánica y multimarca.', 'MECÁNICA DE MOTOS', '2914496291', null, null, '2914496291', null, null, false, '{}'::text[], null, false, 1000, '10% de Descuento contado efectivo en mecánica general.', 'ar-motos/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/automotor/', true, 'activo')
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
select id, 'MECÁNICA DE MOTOS', 'MECÁNICA DE MOTOS', 'Bahía Blanca', null, '2914496291', null from comercios where slug = 'ar-motos'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;
insert into sucursales (comercio_id, nombre, direccion, ciudad, telefono, whatsapp, horario)
select id, 'Bolivia 2350', 'Bolivia 2350', 'Bahía Blanca', null, '2914496291', null from comercios where slug = 'ar-motos'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

-- De Paoli Motos
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('De Paoli Motos', 'De Paoli Motos', 'de-paoli-motos', (select id from rubros where slug = 'automotor-motos'), 'Depaoli motos es un negocio con más de 25 años en el rubro. En nuestra tienda podés encontrar todo lo relacionado a las motos, repuestos, accesorios, cubiertas, indumentaria y cascos.', null, '0291-4550832', null, null, '2915735317', 'https://www.facebook.com/profile.php?id=100083166498482', 'https://www.instagram.com/depaolimotos', false, array['Hasta 12 cuotas por medio de La Mutual. (Presupuesto del Local + una orden de compra autorizada por La Mutual).']::text[], null, false, 1500, '15% de Descuento contado efectivo en accesorios y repuestos.', 'de-paoli-motos/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/automotor/', true, 'activo')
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
select id, 'Avenida Parchappe 1050', 'Avenida Parchappe 1050', 'Bahía Blanca', '0291-4550832', '2915735317', null from comercios where slug = 'de-paoli-motos'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

-- Repuestos Tato
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('Repuestos Tato', 'Repuestos Tato', 'repuestos-tato', (select id from rubros where slug = 'automotor-motos'), 'Repuestos Tato inició sus actividades en 1985, por lo cual ya cuenta con más de 35 años de presencia y trayectoria en el mercado. Desde el comienzo de nuestras actividades, nos especializamos en la venta de repuestos generales para automotores, camiones, colectivos y maquinarias agrícolas. Con el trascurso de los años hemos incorporado nuevas líneas de productos con el propósito de dar soluciones integrales a nuestros clientes y así satisfacer sus necesidades. Contamos con un excelente grupo humano, el cual se capacita permanentemente a fin de estar actualizado para lo que el mercado requiera. Nuestro objetivo es lograr brindar la mejor atención a nuestros clientes, entregando en tiempo y forma; calidad, asesoramiento y buen nivel de precios. Es importante señalar además, que nuestros servicios se ven fortalecidos con un stock permanente que se renueva día a día de las marcas líderes que comercializamos con fabricantes, distribuidores e importadores de nuestro país. No dudes en consultarnos.', null, '0291-4535033', 'info@repuestos-tato.com.ar', 'http://www.repuestos-tato.com.ar', '2915763143', 'https://www.facebook.com/profile.php?id=100054387375542', 'https://www.instagram.com/repuestostato', false, array['Hasta 12 cuotas por medio de La Mutual. (Presupuesto del Local + una orden de compra autorizada por La Mutual).']::text[], null, false, 500, '5% de Descuento contado efectivo.', 'repuestos-tato/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/automotor/', true, 'activo')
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
select id, 'Thompson 440', 'Thompson 440', 'Bahía Blanca', '0291-4535033', '2915763143', null from comercios where slug = 'repuestos-tato'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;
insert into sucursales (comercio_id, nombre, direccion, ciudad, telefono, whatsapp, horario)
select id, 'Vieytes 1448', 'Vieytes 1448', 'Bahía Blanca', '0291-4500552', '2915763146', null from comercios where slug = 'repuestos-tato'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

-- Spray Masters
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('Spray Masters', 'Spray Masters', 'spray-masters', (select id from rubros where slug = 'automotor-motos'), 'Taller integral – Pintado Automotriz Enderezado de chasis. Chapa y pintura. Pulidos, lustrados, encerados. Estética vehicular. Mecánica ligera.', 'TALLER DE CHAPA Y PINTURA', '2916443461', null, null, '2916443461', null, null, false, array['Hasta 12 cuotas por medio de La Mutual. (Presupuesto del Local + una orden de compra autorizada por La Mutual).']::text[], null, false, 1500, '15% de Descuento contado efectivo.', 'spray-masters/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/automotor/', true, 'activo')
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
select id, 'TALLER DE CHAPA Y PINTURA', 'TALLER DE CHAPA Y PINTURA', 'Bahía Blanca', null, '2916443461', null from comercios where slug = 'spray-masters'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;
insert into sucursales (comercio_id, nombre, direccion, ciudad, telefono, whatsapp, horario)
select id, 'Luis María Drago 1728', 'Luis María Drago 1728', 'Bahía Blanca', null, '2916443461', null from comercios where slug = 'spray-masters'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

-- Lubricentro Expresss
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('Lubricentro Expresss', 'Lubricentro Expresss', 'lubricentro-expresss', (select id from rubros where slug = 'automotor-motos'), 'Servicio integral del automóvil; cambios de aceite y filtros, frenos, tren delantero, motores, distribución, embragues, diagnóstico, todo lo que necesites para tu automóvil en un solo lugar, atendido por sus dueños. Sala de espera para pequeños trabajos.', 'MECÁNICA INTEGRAL', '2914353199', null, null, '2914353199', 'https://www.facebook.com/profile.php?id=100070982140092', null, false, array['Hasta 12 cuotas por medio de La Mutual. (Presupuesto del Local + una orden de compra autorizada por La Mutual).']::text[], null, false, 2000, '20% de Descuento contado efectivo.', 'lubricentro-expresss/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/automotor/', true, 'activo')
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
select id, 'MECÁNICA INTEGRAL', 'MECÁNICA INTEGRAL', 'Bahía Blanca', null, '2914353199', null from comercios where slug = 'lubricentro-expresss'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;
insert into sucursales (comercio_id, nombre, direccion, ciudad, telefono, whatsapp, horario)
select id, 'Capitán Martínez 1660', 'Capitán Martínez 1660', 'Bahía Blanca', null, '2914353199', null from comercios where slug = 'lubricentro-expresss'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

-- Larocca
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('Larocca', 'Larocca', 'larocca', (select id from rubros where slug = 'automotor-motos'), 'Somos el importador más grande de Argentina. Tenemos un neumático para cada necesidad: auto y camioneta, camión, agrícola, industrial, forestal. Contamos con más de 80 años de trayectoria brindando las mejores soluciones. Todos nuestros productos cuentan con garantía de fábrica. Representantes oficiales de Bridgestone & Firestone.', 'NEUMÁTICOS', '2915326196', null, 'https://larocca.com.ar', '2915326196', 'https://www.facebook.com/LaroccaNeumaticos', 'https://www.instagram.com/laroccaneumaticos', false, array['Hasta 12 cuotas por medio de La Mutual. (Presupuesto del Local + una orden de compra autorizada por La Mutual).']::text[], null, false, 1000, '10% de Descuento contado efectivo.', 'larocca/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/automotor/', true, 'activo')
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
select id, 'NEUMÁTICOS', 'NEUMÁTICOS', 'Bahía Blanca', null, '2915326196', null from comercios where slug = 'larocca'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;
insert into sucursales (comercio_id, nombre, direccion, ciudad, telefono, whatsapp, horario)
select id, 'Camino Parque Sesquicentenario, RN3 Km 696 | Bahía Blanca', 'Camino Parque Sesquicentenario, RN3 Km 696 | Bahía Blanca', 'Bahía Blanca', null, '2915326196', null from comercios where slug = 'larocca'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

-- Baterías
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('Baterías', 'Baterías', 'baterias', (select id from rubros where slug = 'automotor-motos'), 'ELPRA Bahía Blanca: Tu compañero de ruta en cada kilómetro. Sabemos que para ustedes, el camión no es solo un vehículo: es su herramienta de trabajo, su segundo hogar y el motor de su día a día. Por eso, en ELPRA Bahía Blanca, nos pusimos la camiseta para que nunca te quedes a mitad de camino.Desde el 2019, estamos instalados en Bahía Blanca con un solo objetivo: ser los expertos en energía que necesitas. Somos especialistas en hacer que tu vehículo esté siempre listo, ofreciéndote productos directo de fábrica y con la seguridad de quien sabe lo que hace.Sabemos que no podés perder tiempo con repuestos que fallan. Por eso, en nuestro local encontrás: Baterías de alta gama:Trabajamos con marcas líderes como Heliar y Elpra, tanto para autos y camionetas como para esa bestia que es tu camión. Energía confiable para que arranques tranquilo, sea invierno o verano. Todo para tu moto: Si además de las rutas grandes, te movés en moto, tenemos todo listo: baterías, cubiertas, cámaras, kits de transmisión completos, zapatas de freno y lubricantes. Calidad garantizada para que tu moto rinda al máximo. Movilidad eléctrica:También estamos a la vanguardia con motos y bicis eléctricas, para quienes buscan una opción ágil y moderna para moverse por la ciudad. Más que vender, asesoramos. En ELPRA no solo despachamos productos. Nos gusta charlar con nuestros clientes, entender qué necesita tu vehículo y darte el asesoramiento técnico justo para que cuides tu inversión y tu seguridad. Queremos que te vayas con la tranquilidad de haber hecho la mejor elección.¡Te esperamos en nuestro local! Vení a conocernos y deja la energía de tu vehículo en manos de quienes más saben. ELPRA Bahía Blanca – Energía, respaldo y confianza para los que mueven el país.', 'ELPRA', '2914146833', 'localbahia@elpra.com.ar', 'https://www.elpra.com.ar', '2914146833', 'https://www.facebook.com/profile.php?id=61586561106556&locale=es_LA', 'https://www.instagram.com/elprabahiablanca.ok', false, array['Hasta 12 cuotas por medio de La Mutual. (Presupuesto del Local + una orden de compra autorizada por La Mutual).']::text[], null, false, 1000, '10% de Descuento contado efectivo.', 'baterias/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/automotor/', true, 'activo')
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
select id, 'ELPRA', 'ELPRA', 'Bahía Blanca', null, '2914146833', null from comercios where slug = 'baterias'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;
insert into sucursales (comercio_id, nombre, direccion, ciudad, telefono, whatsapp, horario)
select id, 'Brown 1058', 'Brown 1058', 'Bahía Blanca', null, '2914146833', null from comercios where slug = 'baterias'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

-- Armería Tauro
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('Armería Tauro', 'Armería Tauro', 'armeria-tauro', (select id from rubros where slug = 'camping-pesca'), 'Somos una empresa con más de 30 años de experiencia, destacándonos en los rubros de la Caza y Pesca. También te ofrecemos todo lo relacionado en camping e indumentaria Outdoor, no dudes en contactarnos.', null, '0291-4531198', null, null, null, 'https://es-la.facebook.com/TauroArmeria/', 'https://www.instagram.com/armeria_tauro', false, '{}'::text[], 'Te financiamos hasta 12 cuotas por medio de La Mutual. (Presupuesto del Local + una orden de compra autorizada por La Mutual).', false, 1500, '15% de Descuento contado efectivo. (No incluye municiones).', 'armeria-tauro/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/camping/', true, 'activo')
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
select id, 'San Martín 605', 'San Martín 605', 'Bahía Blanca', '0291-4531198', null, null from comercios where slug = 'armeria-tauro'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

-- El Pescadito Artículos de Pesca
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('El Pescadito Artículos de Pesca', 'El Pescadito Artículos de Pesca', 'el-pescadito-articulos-de-pesca', (select id from rubros where slug = 'camping-pesca'), 'Somos una empresa con más de 30 años de experiencia, destacándonos en los rubros de la Caza y Pesca. También te ofrecemos todo lo relacionado en camping e indumentaria Outdoor, no dudes en contactarnos.', null, '0291-4532429', null, null, '2914354982', 'https://www.facebook.com/elpescaditobb/', 'https://www.instagram.com/elpescaditobb/', false, '{}'::text[], 'Te financiamos hasta 12 cuotas por medio de La Mutual. (Presupuesto del Local + una orden de compra autorizada por La Mutual).', false, 2000, '20% de Descuento contado efectivo.', 'el-pescadito-articulos-de-pesca/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/camping/', true, 'activo')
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
select id, 'EL PESCADITOARTÍCULOS DE PESCA', 'EL PESCADITOARTÍCULOS DE PESCA', 'Bahía Blanca', null, '2914354982', null from comercios where slug = 'el-pescadito-articulos-de-pesca'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;
insert into sucursales (comercio_id, nombre, direccion, ciudad, telefono, whatsapp, horario)
select id, 'Vieytes 642', 'Vieytes 642', 'Bahía Blanca', '0291-4532429', '2914354982', null from comercios where slug = 'el-pescadito-articulos-de-pesca'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

-- Big Fish Artículos de Pesca
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('Big Fish Artículos de Pesca', 'Big Fish Artículos de Pesca', 'big-fish-articulos-de-pesca', (select id from rubros where slug = 'camping-pesca'), 'BIGFISH – Tu lugar para vivir la pesca al máximo. En BIGFISH encontrás todo lo que necesitás para disfrutar la pesca como un verdadero apasionado.Desde cañas, reeles y líneas hasta accesorios, señuelos y artículos de camping… y además contamos con todo tipo de carnadas para que salgas listo a pescar sin perder tiempo.“Excelente atención y asesoramiento. Siempre encontrás lo que buscas y con la mejor calidad.” Nos destacamos por:✔ Atención personalizada✔ Productos de primeras marcas✔ Gran variedad de artículos y carnada✔ Stock permanente✔ Precios competitivos Pasa por nuestro local y equípate como corresponde para tu próxima salida.BIGFISH, donde empieza tu próxima aventura.', null, '2914685360', 'bigfishbahiablanca@gmail.com', null, '2914685360', 'https://www.facebook.com/BIGFISHBB/?ref=NONE_xav_ig_profile_page_web#', 'https://www.instagram.com/bigfishbahia?igsh=b2tlYTRseno1eTB2', false, '{}'::text[], 'Te financiamos hasta 12 cuotas por medio de La Mutual. (Presupuesto del Local + una orden de compra autorizada por La Mutual).', false, 1000, '10% de Descuento contado efectivo.', 'big-fish-articulos-de-pesca/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/camping/', true, 'activo')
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
select id, 'BIG FISHARTÍCULOS DE PESCA', 'BIG FISHARTÍCULOS DE PESCA', 'Bahía Blanca', null, '2914685360', null from comercios where slug = 'big-fish-articulos-de-pesca'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;
insert into sucursales (comercio_id, nombre, direccion, ciudad, telefono, whatsapp, horario)
select id, 'Ingeniero Luiggi 2235', 'Ingeniero Luiggi 2235', 'Bahía Blanca', null, '2914685360', null from comercios where slug = 'big-fish-articulos-de-pesca'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

-- Casita de Fiestas Pinotea
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('Casita de Fiestas Pinotea', 'Casita de Fiestas Pinotea', 'casita-de-fiestas-pinotea', (select id from rubros where slug = 'salones-fiestas'), 'El servicio es para 25 ADULTOS Y 30 NIÑOS. Incluye 3 horas de alquiler con la mejor animación, 2 animadoras, 1 chica en cocina y atención de mesas, (superando esas cantidades se deberá agregar un adicional ya sea en animación o cocina con un valor extra) , también incluye invitaciones virtuales y piñata.( NO INCLUYE BOLSITAS DE SOUVENIR ) Contamos con inflable, pelotero, plaza blanda, pista de baile, juegos de plaza, cancha de fútbol, tejo de aire, cama elástica, metegol, casita de madera, aro de básquet y mucho más. SEPARAMOS FECHAS “ÚNICAMENTE” con seña.', null, '2915037427', 'damian.carci@gmail.com', null, '2915037427', 'https://www.facebook.com/Pinoteacasitadefiestas', 'https://www.instagram.com/pinotea.eventos/', false, '{}'::text[], 'Te financiamos hasta 12 cuotas por medio de La Mutual. (Presupuesto del Local + una orden de compra autorizada por La Mutual).', false, 2000, '20% de Descuento contado efectivo.', 'casita-de-fiestas-pinotea/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/salones/', true, 'activo')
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
select id, 'Holdich 758', 'Holdich 758', 'Bahía Blanca', null, '2915037427', null from comercios where slug = 'casita-de-fiestas-pinotea'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

-- Pau Eventos
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('Pau Eventos', 'Pau Eventos', 'pau-eventos', (select id from rubros where slug = 'salones-fiestas'), 'En Pau Eventos, te ofrecemos un servicio integral para todo tipo de evento; Casamientos, 15 Años, Cofee Break, Reuniones Empresariales. Para brindarte el mejor servicio: servicio de DJ Víctor Cárcamo; incluye sonido e iluminación. Barra de tragos móviles, fotografía y filmación a cargo de Acevedo Ariel. Decoración por Paola S. Deco (Ambientaciones), peinados y maquillaje (Arriagada Pamela). Te ofrecemos un 10% Off en Florería El Pensamiento. Comunicate, tenemos diferentes menúes para tu fiesta y si no, hacemos uno acorde a tu necesidad.', null, '2915012217', null, null, '2915012217', 'https://www.facebook.com/paueventosbahia/', 'https://www.instagram.com/paueventosbahia/', false, '{}'::text[], 'Te financiamos hasta 12 cuotas por medio de La Mutual. (Presupuesto del Local + una orden de compra autorizada por La Mutual).', false, null, null, 'pau-eventos/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/salones/', true, 'activo')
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
select id, 'Castelar 2728', 'Castelar 2728', 'Bahía Blanca', null, '2915012217', null from comercios where slug = 'pau-eventos'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

-- Lo de Juan Complejo Recreativo
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('Lo de Juan Complejo Recreativo', 'Lo de Juan Complejo Recreativo', 'lo-de-juan-complejo-recreativo', (select id from rubros where slug = 'salones-fiestas'), 'Casita de fiestas y eventos. Conoce un lugar diferente. Un predio de una hectárea parquizada. Cumpleaños, bautismos, comuniones, capacitaciones, reuniones. El servicio incluye 3 hs. de fiesta, media hora de ingreso y media hora de egreso. Tarjetitas temáticas virtuales, piñata, personal en la cocina y animación, servicio de té, café y mate para adultos. Además hay 3 habitaciones con plaza blanda, mini cocina con lavarropas, bajo mesada, cocinita, todo ambientado para recrear una casa. También contamos en el exterior con un mangrullo de madera, metegol. También tenemos mini disco con máquina de humo, láser, luces rítmicas, bolas espejadas, luz negra, etc. etc.) y un parque con reflectores para poder utilizarlo de noche. En la cocina contamos con horno industrial, parrilla grande, microondas, heladeras y freezer doble. La capacidad del salón (hoy) es 25 adultos y 25 chicos. Los ambientes están climatizados con aire acondicionado y radiadores. Además tenemos un predio de una hectárea. Toda una manzana disponible para el cumpleaños en exclusivo, no se comparte ni se realizan más de un evento a la vez. Como servicio adicional contamos con mantelería, caminos, cubremanteles y sillas vestidas si fueran necesarias, con costo adicional. Vajilla de primera calidad (copas de agua, champagne, cazuelas). Contamos con juegos de livings para adultos, mini living para los niños. Además, pagando el correspondiente adicional podemos ofrecerles: Catering dulce y salado, bebidas sin alcohol, barras de jugos y licuados, barras de frutas, tortas, souvenirs, decoración temática a pedido, Candy bar y mucho más. Realizamos fiestas temáticas, abonando un adicional SPA, Top model, Karaoke También realizamos family days empresariales, desayunos de trabajo, capacitaciones, fiestas de fin de año, cenas adultos, fiestas de despedida de jardines, día del niño, fiestas de Halloween, etc. Todos los eventos temáticos se realizan con actividades y juegos adaptados a los temas que se solicitan. Para los más grandecitos (11, 12, 13 o 14 años) matineé, juegos kermese y minuto para ganar y juegos nocturnos, súper divertidos y originales. Contamos también de manera opcional con todos los juegos de Sin Límites, que tienen inflables únicos en la ciudad y atracciones como los autitos y cuatris eléctricos!!! Servicio de emergencias médicas. Esperamos tu consulta y veni a visitarnos. ACLARACION: La hora adicional tiene un costo de $ 2500 y se puede alquilar el día completo. Consultar precio.', null, '0291-4565335', null, null, '2914223704', 'https://www.facebook.com/lode.juan.5855', 'https://www.instagram.com/lodejuan_complejorecreativo', false, '{}'::text[], 'Te financiamos hasta 12 cuotas por medio de La Mutual. (Presupuesto del Local + una orden de compra autorizada por La Mutual).', false, 1000, '10% de Descuento, contado efectivo.', 'lo-de-juan-complejo-recreativo/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/salones/', true, 'activo')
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
select id, 'Avenida Alem 3350', 'Avenida Alem 3350', 'Bahía Blanca', '0291-4565335', '2914223704', null from comercios where slug = 'lo-de-juan-complejo-recreativo'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

-- Jump In
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('Jump In', 'Jump In', 'jump-in', (select id from rubros where slug = 'salones-fiestas'), 'Tenemos para ofrecerte 1.000 m2 de diversión asegurada para toda la familia que incluye camas elásticas, fosas con goma espuma, muro de escalada, áreas de parkour para profesionales, desafío ninja y mucho más. Además, contamos con un espacio de cafetería, donde podrás disfrutar una vista panorámica de todo el parque, compartir desde un café con dulces, hasta una ronda de pizzas mientras esperas que tus hijos/as salten, o para reponer energías después de una sesión de salto. ¿Y qué no podía faltar en nuestro parque? ¡Sí, salones de eventos para que tu fiesta de cumple o encuentro sea inolvidable! ¡Armamos 3 opciones para que elijas cómo queres festejar! Lo importante: NOS OCUPAMOS DE TODO. ¡Mamá y Papá esta vez se relajan y pueden venir a saltar junto al cumpleañero o simplemente disfrutar de la hora de Salto desde nuestro Coffee Jump! Organiza un evento diferente, veni con tu colegio, organiza una reunión o capacitación de equipo distinta para tu empresa. Sumamos diversión, entrenamiento y desafíos para compartir una experiencia sensorial totalmente distinta a todo lo que habías visto.', 'PARQUE DE DIVERSIONES Y TEMÁTICO', '0291-4565335', null, 'https://jumpinpark.com.ar', '2915779447', 'https://www.facebook.com/jumpinparkarg', 'https://www.instagram.com/jump.inpark', false, '{}'::text[], 'Te financiamos hasta 12 cuotas por medio de La Mutual. (Presupuesto del Local + una orden de compra autorizada por La Mutual).', false, 1500, '15% de Descuento, contado efectivo en la contratación del servicio para cumpleaños.', 'jump-in/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/salones/', true, 'activo')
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
select id, 'PARQUE DE DIVERSIONES Y TEMÁTICO', 'PARQUE DE DIVERSIONES Y TEMÁTICO', 'Bahía Blanca', null, '2915779447', null from comercios where slug = 'jump-in'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;
insert into sucursales (comercio_id, nombre, direccion, ciudad, telefono, whatsapp, horario)
select id, 'Sarmiento 4114 | Paseo del Sol', 'Sarmiento 4114 | Paseo del Sol', 'Bahía Blanca', '0291-4565335', '2915779447', null from comercios where slug = 'jump-in'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

-- Modde Gaming
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('Modde Gaming', 'Modde Gaming', 'modde-gaming', (select id from rubros where slug = 'salones-fiestas'), 'En Nuestro Local podrás disfrutar de: Descuentos especiales.Jugar en pc de última generación.Simulador de competición profesional.Jugar PlayStation 5.Alquilar el salón para eventos, cumpleaños. En los Cumpleaños Modde Gaming podés alquilar x 3hs para 6 a 20 personas, pack bix six, mesa cumpleaños y jugás en pc, ps5, simulador F1.', null, '0291-4594232', null, null, '2914431172', null, 'https://www.instagram.com/moddegaming', false, '{}'::text[], 'Te financiamos hasta 12 cuotas por medio de La Mutual en el alquiler para festejar tu cumple. (Presupuesto del Local + una orden de compra autorizada por La Mutual).', false, 3000, '30% de Descuento Contado Efectivo en alquiler para tu cumple.', 'modde-gaming/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/salones/', true, 'activo')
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
select id, 'Sarmiento 4114 | Paseo del Sol | Local 22', 'Sarmiento 4114 | Paseo del Sol | Local 22', 'Bahía Blanca', '0291-4594232', '2914431172', null from comercios where slug = 'modde-gaming'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

-- Real Eventos Salón de Eventos
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('Real Eventos Salón de Eventos', 'Real Eventos Salón de Eventos', 'real-eventos-salon-de-eventos', (select id from rubros where slug = 'salones-fiestas'), 'Somos una empresa con más de 20 años dedicada a la organización de eventos casamientos, cumpleaños de 15, despedidas, aniversarios, reuniones empresariales, fiestas de egresados. Vos nos haces tú propuesta y nosotros nos encargamos de la organización de tu evento, estando en todos los detalles para que tu fiesta sea inolvidable. Contamos con dj, cabina de fotos, decoradora, pantalla gigante, barra de tragos; Te brindamos 2 salones con capacidades de 60 y 130 personas, ambos cuentan con calefacción, aire acondicionado y gran patio ambientizado. Te esperamos, no dudes en consultarnos y visitarnos.', null, '2916421431', null, null, '2916421431', 'https://www.facebook.com/SalonRealEventos', 'https://www.instagram.com/_real_eventos', false, '{}'::text[], 'Te financiamos hasta 12 cuotas por medio de La Mutual en el alquiler para festejar tu cumple. (Presupuesto del Local + una orden de compra autorizada por la Mutual).', false, 1000, '10% de Descuento, contado efectivo.', 'real-eventos-salon-de-eventos/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/salones/', true, 'activo')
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
select id, 'REAL EVENTOSSALÓN DE EVENTOS', 'REAL EVENTOSSALÓN DE EVENTOS', 'Bahía Blanca', null, '2916421431', null from comercios where slug = 'real-eventos-salon-de-eventos'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;
insert into sucursales (comercio_id, nombre, direccion, ciudad, telefono, whatsapp, horario)
select id, 'Saavedra 448', 'Saavedra 448', 'Bahía Blanca', null, '2916421431', null from comercios where slug = 'real-eventos-salon-de-eventos'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

-- Cocokica Fiestas Infantiles
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('Cocokica Fiestas Infantiles', 'Cocokica Fiestas Infantiles', 'cocokica-fiestas-infantiles', (select id from rubros where slug = 'salones-fiestas'), 'Salón para 25 niños y 15 adultos. ¡Festejamos hasta 9 años! Cuenta con:🎈 3hs de animación 🎈 Ayudante de cocina🎈 Laberinto Pelotero 🎈 Castillo Inflable🎈 Plaza Blanda 🎈 Cama elástica🎈 Tejo de aire 🎈 Metegol🎈 Pista de baile con luces 🎈 Juegos de video arcade🎈 Consola Game Stick 🎈 Maquillaje artístico 🎈 Equipo de música 🎈 Servicio de mate🎈 Heladera y Freezer 🎈 Cocina y horno (para calentar)🎈 Vajilla completa 🎈 Juegos de mesa para los grandes🎈 Aire frío/calor 🎈 Invitaciones virtuales Consultar costo adicional por mayor capacidad de personas y/o adicional por hora.', null, '2914681094', 'mlisette90@outlook.com', null, '2914681094', 'https://www.facebook.com/profile.php?id=100089272706861', 'https://www.instagram.com/cocokica', false, '{}'::text[], 'Te financiamos hasta 12 cuotas por medio de La Mutual en el alquiler para festejar tu cumple. (Presupuesto del Local + una orden de compra autorizada por la Mutual).', false, 1500, '15% de Descuento, contado efectivo.', 'cocokica-fiestas-infantiles/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/salones/', true, 'activo')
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
select id, 'COCOKICAFIESTAS INFANTILES', 'COCOKICAFIESTAS INFANTILES', 'Bahía Blanca', null, '2914681094', null from comercios where slug = 'cocokica-fiestas-infantiles'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;
insert into sucursales (comercio_id, nombre, direccion, ciudad, telefono, whatsapp, horario)
select id, 'Guillermo Torres 3925 Ing. White', 'Guillermo Torres 3925 Ing. White', 'Bahía Blanca', null, '2914681094', null from comercios where slug = 'cocokica-fiestas-infantiles'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

-- La Lauchita Maicera Casita de Fiestas
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('La Lauchita Maicera Casita de Fiestas', 'La Lauchita Maicera Casita de Fiestas', 'la-lauchita-maicera-casita-de-fiestas', (select id from rubros where slug = 'salones-fiestas'), 'Casita De Fiesta Lauchita Maicera te ofrece los siguientes Servicios: • Una ayudante en la cocina.• Vajilla completa para adultos y niños, microondas, cafetera, pava eléctrica, panchera eléctrica, heladera y freezer. • Infusiones libre, Mates, Café, Té y Agua• Dos animadoras que se encargan de entretener y cuidar a los niños.• Sector exclusivo para adultos con sillón.• Wifi. • 2 Equipo de música. • 2 Aire acondicionados frio/calor.• Ventiladores.• Servicio de emergencia.• Candy Bar. 4 mesas más 5 bases para tortas.• Baúl p/regalos. • Sector para niños: Videojuegos, Metegol, Tejo, Castillito inflable, Pelotero estructural grande., Laberinto, Plaza blanda, Cama elástica, Casita y más accesorios, Jenga, Burbujero, Aros, Títeres, Cuentos, Maquillaje artístico, paracaídas gigante, Varios juegos más.• Piñata, solo estructura. (No traer papel picado por salud) Tiempo: Brindamos 3 horas Podes entrar 30 min antes para traer lo necesario y preparar todo para tu fiesta. Capacidad:Los salones están acondicionado para 30 niños y 30 adultos cómodos, en ambos salones, se puede añadir más personas con adicional.Más de 30 niños se incorporar una animadora con adicional. Programa:*Cumpleaños o eventos básicos de 2 horas.*Cumpleaños o eventos standard de 3 horas.*Cumpleaños o eventos premium de 4 horas.Consulta inf. Desayunos especiales, Una mañana diferente, Organiza tu evento.Consulta Info. Servicio adicionales que pueden contratar:• Stand Tatuaje, tatuajes libres.Pedir info. • Cuadros de Neon, incluye todo el materialPedir info. • Pintura de bandejas de yeso, todo el material incluido.Pedir info. • Spa para niñas. Spa Premium y Spa clásico. Pedir info. Reservas:Para reservar fecha se seña con el 50%Si se cancela el evento no se reintegra la seña. Sí se puede reprogramar fecha. Vení a conocernos.. Celebrá cumpleaños, baby shower, bautismo, comunión, juntada, reuniones familiares u otro evento.', null, '2914271517', null, null, '2914271517', 'https://www.facebook.com/profile.php?id=61578606684513', 'https://www.instagram.com/lalauchitamaicera', false, '{}'::text[], 'Te financiamos hasta 12 cuotas por medio de La Mutual en el alquiler para festejar tu cumple. (Presupuesto del Local + una orden de compra autorizada por la Mutual).', false, 1500, '15% de Descuento, contado efectivo.', 'la-lauchita-maicera-casita-de-fiestas/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/salones/', true, 'activo')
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
select id, 'LA LAUCHITA MAICERACASITA DE FIESTAS', 'LA LAUCHITA MAICERACASITA DE FIESTAS', 'Bahía Blanca', null, '2914271517', null from comercios where slug = 'la-lauchita-maicera-casita-de-fiestas'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;
insert into sucursales (comercio_id, nombre, direccion, ciudad, telefono, whatsapp, horario)
select id, 'Undiano 1186', 'Undiano 1186', 'Bahía Blanca', null, '2914271517', null from comercios where slug = 'la-lauchita-maicera-casita-de-fiestas'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

-- Fernandez Pinturas
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('Fernandez Pinturas', 'Fernandez Pinturas', 'fernandez-pinturas', (select id from rubros where slug = 'construccion'), 'Te ofrecemos soluciones al momento de pintar tu obra, asesoramiento técnico personalizado y simulador de color con foto real. Contamos con toda la línea de productos Tersuave. Disponemos de excelente atención en todas nuestras sucursales.', null, '08002220718', null, 'http://fernandezpinturas.com.ar/', '2914535203', 'https://www.facebook.com/fernandez.pinturas/', 'https://www.instagram.com/fernandezpinturas', false, '{}'::text[], 'Te financiamos hasta 12 cuotas todos los productos por medio de La Mutual. (Presupuesto del Local + una orden de compra autorizada por La Mutual).', false, 3000, '30% de Descuento contado efectivo.', 'fernandez-pinturas/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/construccion', true, 'activo')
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
select id, 'Principal', null, 'Bahía Blanca', '08002220718', null, null from comercios where slug = 'fernandez-pinturas'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;
insert into sucursales (comercio_id, nombre, direccion, ciudad, telefono, whatsapp, horario)
select id, 'Sarmiento 1330', 'Sarmiento 1330', 'Bahía Blanca', null, null, null from comercios where slug = 'fernandez-pinturas'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;
insert into sucursales (comercio_id, nombre, direccion, ciudad, telefono, whatsapp, horario)
select id, 'Soler y G. Paz', 'Soler y G. Paz', 'Bahía Blanca', null, null, null from comercios where slug = 'fernandez-pinturas'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;
insert into sucursales (comercio_id, nombre, direccion, ciudad, telefono, whatsapp, horario)
select id, 'Av. Alem 1936', 'Av. Alem 1936', 'Bahía Blanca', null, null, null from comercios where slug = 'fernandez-pinturas'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;
insert into sucursales (comercio_id, nombre, direccion, ciudad, telefono, whatsapp, horario)
select id, 'Don Bosco y Brasil', 'Don Bosco y Brasil', 'Bahía Blanca', null, null, null from comercios where slug = 'fernandez-pinturas'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;
insert into sucursales (comercio_id, nombre, direccion, ciudad, telefono, whatsapp, horario)
select id, 'Vieytes 1560', 'Vieytes 1560', 'Bahía Blanca', null, null, null from comercios where slug = 'fernandez-pinturas'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

-- Ferretería los Romanos
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('Ferretería los Romanos', 'Ferretería los Romanos', 'ferreteria-los-romanos', (select id from rubros where slug = 'construccion'), 'En Ferretería Los Romanos encontrás máquinas eléctricas, artículos de bazar, reposeras y sombrillas. Trabajamos la línea INTEX (piletas, colchones y accesorios) y todos los productos para el mantenimiento de piletas. Contamos con una extensa gama de productos STANLEY; herramientas manuales, de jardinería y máquinas eléctricas. Materiales de construcción, eléctricos y pinturas de primera línea. La más amplia variedad de marcas al mejor precio y con el mejor asesoramiento. Hace 10 años que brindamos excelente servicio todos los días, incluyendo sábados, domingos y feriados. Estacionamiento libre.', null, '2914536020', null, null, '2914536020', 'https://www.facebook.com/Losromanosferreteria/', 'https://www.instagram.com/losromanosferreteria', false, '{}'::text[], 'Te financiamos hasta 12 cuotas todos los productos por medio de La Mutual. (Presupuesto del Local + una orden de compra autorizada por La Mutual).', false, 1000, '10% de Descuento contado efectivo.', 'ferreteria-los-romanos/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/construccion', true, 'activo')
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
select id, 'Vieytes y E. Ríos', 'Vieytes y E. Ríos', 'Bahía Blanca', null, '2914536020', null from comercios where slug = 'ferreteria-los-romanos'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

-- Contenedores el Cabeza
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('Contenedores el Cabeza', 'Contenedores el Cabeza', 'contenedores-el-cabeza', (select id from rubros where slug = 'construccion'), 'Servicio de contenedores y volquetes para la construcción y particulares. El mejor servicio al menor precio. También ofrecemos el servicio de Áridos: arena fina y media, escombro, canto rodado, tierra negra o para relleno y mucho más. Comunicate, atendemos las 24 horas. Ahora también sumamos servicio de Desagotes Cloacales.', null, '2914378671', null, null, '2914378671', 'https://www.facebook.com/contenedoreselcabeza', 'https://www.instagram.com/elcabezacontenedoress', false, '{}'::text[], null, false, 1000, '10% de Descuento contado efectivo.', 'contenedores-el-cabeza/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/construccion', true, 'activo')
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
select id, 'CONTENEDORESEL CABEZA', 'CONTENEDORESEL CABEZA', 'Bahía Blanca', null, '2914378671', null from comercios where slug = 'contenedores-el-cabeza'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;
insert into sucursales (comercio_id, nombre, direccion, ciudad, telefono, whatsapp, horario)
select id, 'Avda. 14 de Julio 3915', 'Avda. 14 de Julio 3915', 'Bahía Blanca', null, '2914378671', null from comercios where slug = 'contenedores-el-cabeza'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

-- Más Electricidad Iluminacion
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('Más Electricidad Iluminacion', 'Más Electricidad Iluminacion', 'mas-electricidad-iluminacion', (select id from rubros where slug = 'construccion'), 'En Más Electricidad vas a encontrar artículos eléctricos, iluminación, decoración y diseño, artefactos de interior y exterior, para la construcción o reacondicionamiento de instalaciones eléctricas. Contamos con una excelente variedad de artículos en led: lámparas de led, plafones led, reflectores led y muchos más. Vení a visitarnos y te ofreceremos una atención personalizada y asesoramiento profesional. Tenemos la iluminación que tu hogar necesita.', null, '2914078886', null, null, '2914078886', 'https://es-la.facebook.com/MASelectricidad.Bahia', 'https://www.instagram.com/maselectricidad', false, '{}'::text[], 'Te financiamos hasta 12 cuotas todos los productos por medio de La Mutual. (Presupuesto del Local + una orden de compra autorizada por La Mutual).', false, 1500, '15% de Descuento contado efectivo.', 'mas-electricidad-iluminacion/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/construccion', true, 'activo')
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
select id, 'Zelarrayán 2553', 'Zelarrayán 2553', 'Bahía Blanca', null, '2914078886', null from comercios where slug = 'mas-electricidad-iluminacion'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

-- Hormiwhite Hormigón Elaborado y Áridos
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('Hormiwhite Hormigón Elaborado y Áridos', 'Hormiwhite Hormigón Elaborado y Áridos', 'hormiwhite-hormigon-elaborado-y-aridos', (select id from rubros where slug = 'construccion'), 'Somos una Empresa familiar Whitense dedicada al servicio de hormigón elaborado con los más altos estándares de calidad. Te ofrecemos H8; H13; H15; H15; H21; H25; H30; H35; H40. Contamos con un servicio de bombeo de hormigón y bomba articulada de 25 y de 38 metros. Contamos con variedades de áridos como arena, piedra canto rodado, binder y piedra partida.', null, '2914791111', null, 'https://www.hormiwhite.com.ar/', '2914791111', 'https://www.facebook.com/hormiwhite', 'https://www.instagram.com/hormiwhitesa', false, '{}'::text[], 'Te financiamos hasta 12 cuotas todos los productos por medio de La Mutual. (Presupuesto del Local + una orden de compra autorizada por La Mutual).', false, 1000, '10% de Descuento contado efectivo en áridos.', 'hormiwhite-hormigon-elaborado-y-aridos/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/construccion', true, 'activo')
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
select id, 'HORMIWHITEHORMIGÓN ELABORADOY ÁRIDOS', 'HORMIWHITEHORMIGÓN ELABORADOY ÁRIDOS', 'Bahía Blanca', null, '2914791111', null from comercios where slug = 'hormiwhite-hormigon-elaborado-y-aridos'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;
insert into sucursales (comercio_id, nombre, direccion, ciudad, telefono, whatsapp, horario)
select id, 'Avenida Dasso 2264', 'Avenida Dasso 2264', 'Bahía Blanca', null, '2914791111', null from comercios where slug = 'hormiwhite-hormigon-elaborado-y-aridos'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

-- Marmolería Papasidero
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('Marmolería Papasidero', 'Marmolería Papasidero', 'marmoleria-papasidero', (select id from rubros where slug = 'construccion'), 'En Nuestro local vas a poder encontrar: mesadas de cocina y baños; mesas, hogares, revestimientos de pared y pisos, escaleras, umbrales, pórticos, frentes, halls de edificios, guardas, molduras, piletas, vanitorys, floreros, placas recordatorias, cruces, jardineras, monumentos, nichos y nicheras. Comunicate, tu consulta no nos molesta.', null, '0291-4514622', null, null, '2914613881', 'http://facebook.com/marmoleriapapasidero', 'https://www.instagram.com/papasideromarmoleria', false, '{}'::text[], 'Te financiamos hasta 12 cuotas todos los productos por medio de La Mutual. (Presupuesto del Local + una orden de compra autorizada por La Mutual).', false, 1500, '15% de Descuento contado efectivo.', 'marmoleria-papasidero/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/construccion', true, 'activo')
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
select id, 'Brandsen 777', 'Brandsen 777', 'Bahía Blanca', '0291-4514622', '2914613881', null from comercios where slug = 'marmoleria-papasidero'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

-- Tecum Corralón
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('Tecum Corralón', 'Tecum Corralón', 'tecum-corralon', (select id from rubros where slug = 'construccion'), 'En el Corralón TECUM vas a poder encontrar; materiales de construcción y materiales eléctricos. Todo para el techo; perfiles, madera, chapa, materiales para agua y cloaca, ferretería, puertas, pintura, aislantes, pisos atérmicos para piscina, elementos de seguridad y mucho más…… Comunicate.', null, '2916420275', null, null, '2916420275', 'https://www.facebook.com/profile.php?id=100089036193888', 'https://www.instagram.com/corralon.tecum', false, '{}'::text[], 'Te financiamos hasta 12 cuotas por medio de La Mutual. (Presupuesto del Local + una orden de compra autorizada por La Mutual).', false, 1000, '10% de Descuento contado efectivo.', 'tecum-corralon/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/construccion', true, 'activo')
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
select id, 'Scalabrini Ortíz 2106', 'Scalabrini Ortíz 2106', 'Bahía Blanca', null, '2916420275', null from comercios where slug = 'tecum-corralon'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

-- Herrería B&g
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('Herrería B&g', 'Herrería B&g', 'herreria-b-g', (select id from rubros where slug = 'construccion'), 'Nuestros servicios de herrería son amplios y van desde: • Portón corredizo.• Rejas de frente y cualquier formato.• Trabajo personalizados.• Estructura decorativa para Candy bar (fondos, mesas etc.).• Asadores y parrillas• Chulengos.• Rejas para prefabricadas.• Escritorios industriales Siempre dando la mejor atención y buen servicio.', null, '2914186057', 'familiauno22@gmail.com', null, '2914186057', 'https://www.facebook.com/profile.php?id=61554318959698', 'https://www.instagram.com/byg19_12herreria', false, '{}'::text[], 'Te financiamos hasta 12 cuotas por medio de La Mutual. (Presupuesto del Local + una orden de compra autorizada por La Mutual).', false, 1500, '15% de Descuento contado efectivo.', 'herreria-b-g/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/construccion', true, 'activo')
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
select id, 'Carlos Di Sarli 2155', 'Carlos Di Sarli 2155', 'Bahía Blanca', null, '2914186057', null from comercios where slug = 'herreria-b-g'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

-- Servicepaint Pinturerías
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('Servicepaint Pinturerías', 'Servicepaint Pinturerías', 'servicepaint-pinturerias', (select id from rubros where slug = 'construccion'), 'Somos una empresa con más de 20 años de experiencia en el mercado, nos especializamos en el desarrollo del repintado automotriz, industria, hogar y obra. Contamos con un personal ampliamente capacitado, nuestras sucursales se encuentran en 4 puntos estratégicos de la ciudad, para una mejor disposición. Somos representantes de akzo nobel coating (sikkens y wanda), winier, tersuave, alba, premier entre otras.', null, '2915131125', null, 'https://www.pintureriaservicepaint.com', '2915131125', 'https://www.facebook.com/pintureriaservicepaint', 'https://www.instagram.com/pintureria_servicepaint', false, '{}'::text[], 'Te financiamos hasta 12 cuotas por medio de La Mutual. (Presupuesto del Local + una orden de compra autorizada por La Mutual).', false, 2000, '20% de Descuento contado efectivo.', 'servicepaint-pinturerias/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/construccion', true, 'activo')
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
select id, 'SERVICEPAINTPINTURERÍAS', 'SERVICEPAINTPINTURERÍAS', 'Bahía Blanca', null, null, null from comercios where slug = 'servicepaint-pinturerias'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;
insert into sucursales (comercio_id, nombre, direccion, ciudad, telefono, whatsapp, horario)
select id, 'Avda. Colón 1288', 'Avda. Colón 1288', 'Bahía Blanca', null, '2915131125', null from comercios where slug = 'servicepaint-pinturerias'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;
insert into sucursales (comercio_id, nombre, direccion, ciudad, telefono, whatsapp, horario)
select id, '14 de Julio 3481', '14 de Julio 3481', 'Bahía Blanca', null, '2915260554', null from comercios where slug = 'servicepaint-pinturerias'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;
insert into sucursales (comercio_id, nombre, direccion, ciudad, telefono, whatsapp, horario)
select id, 'Castelli 2573', 'Castelli 2573', 'Bahía Blanca', null, '2915055468', null from comercios where slug = 'servicepaint-pinturerias'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;
insert into sucursales (comercio_id, nombre, direccion, ciudad, telefono, whatsapp, horario)
select id, 'Necochea 436', 'Necochea 436', 'Bahía Blanca', null, '2914021340', null from comercios where slug = 'servicepaint-pinturerias'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

-- Lüsqtoff Bahía Vm
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('Lüsqtoff Bahía Vm', 'Lüsqtoff Bahía Vm', 'lusqtoff-bahia-vm', (select id from rubros where slug = 'construccion'), 'En Villa Mitre se inauguró el primer Store Oficial de la reconocida marca Lüsqtoff, una marca que es sinónimo de potencia, calidad y durabilidad en todos sus productos. Lüsqtoff cuenta con más de 14 años de presencia en Argentina con un catálogo de más de 19 categorías de máquinas y herramientas increíblemente variado y diverso. En el Store de Villa Mitre podes adquirir desde soldadoras, Grupos electrógenos, herramientas eléctricas y a batería abarcando las necesidades propias de las actividades profesionales y comerciales hasta las del hogar. Villa Mitre abre sus puertas con una oferta de temporada especialmente surtida en todo lo referido a Bombas y grupos electrógenos con la calidad y garantías propias de la marca. Como nos gusta decir en nuestro local nuestro store es una juguetería para los hombres adultos. Los esperamos!', 'ART. FERRETERÍA Y MAT. ELÉCTRICOS', null, 'lusqtoffbahia@gmail.com', null, '2915226634', null, 'https://www.instagram.com/lusqtoffbb.vm', false, '{}'::text[], 'Te financiamos hasta 12 cuotas por medio de La Mutual. (Presupuesto del Local + una orden de compra autorizada por La Mutual).', false, 2000, '20% de Descuento contado efectivo.', 'lusqtoff-bahia-vm/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/construccion', true, 'activo')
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
select id, 'LÜSQTOFF BAHÍA VMART. FERRETERÍA Y MAT. ELÉCTRICOS', 'LÜSQTOFF BAHÍA VMART. FERRETERÍA Y MAT. ELÉCTRICOS', 'Bahía Blanca', null, null, null from comercios where slug = 'lusqtoff-bahia-vm'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;
insert into sucursales (comercio_id, nombre, direccion, ciudad, telefono, whatsapp, horario)
select id, 'Falucho 218', 'Falucho 218', 'Bahía Blanca', null, null, null from comercios where slug = 'lusqtoff-bahia-vm'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;
insert into sucursales (comercio_id, nombre, direccion, ciudad, telefono, whatsapp, horario)
select id, 'Las Heras y Lamadrid', 'Las Heras y Lamadrid', 'Bahía Blanca', null, null, null from comercios where slug = 'lusqtoff-bahia-vm'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;
insert into sucursales (comercio_id, nombre, direccion, ciudad, telefono, whatsapp, horario)
select id, 'Sarmiento 4108 (Local 10 – Paseo del Sol)', 'Sarmiento 4108 (Local 10 – Paseo del Sol)', 'Bahía Blanca', null, null, null from comercios where slug = 'lusqtoff-bahia-vm'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

-- Training Center Bahía
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('Training Center Bahía', 'Training Center Bahía', 'training-center-bahia', (select id from rubros where slug = 'deportes'), 'Entrená divertido, diversas actividades: aeróbicas, de tonificación, clases grupales, sala de musculación y nutrición. Ellos están “Comprometidos con tus ganas de empezar”. Te acompañan con un entrenamiento especialmente planificado para cumplir tus objetivos. Sumate y empezá hoy. Te esperamos todos los días y todo el día de 7 a 22:30hs.', null, '2915260843', null, null, '2915260843', 'https://www.facebook.com/trainingcenterbahia/', 'https://www.instagram.com/trainingcenterb', false, '{}'::text[], null, false, 4000, '40% de Descuento en la contratación del Plan TCB Plus. Duración de 3 Meses. (Presupuesto del local + una Orden Autorizada por la Mutual)', 'training-center-bahia/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/deportes/', true, 'activo')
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
select id, 'San Martín 358', 'San Martín 358', 'Bahía Blanca', null, '2915260843', null from comercios where slug = 'training-center-bahia'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

-- Infante Bicicletas
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('Infante Bicicletas', 'Infante Bicicletas', 'infante-bicicletas', (select id from rubros where slug = 'deportes'), 'En Infante Bicicletas vas a encontrar las mejores marcas de bicicletas como Trek que somos representantes oficiales; Venzo, TopMega, Raleight y Sars. Bicicletas de niños y de grandes en todos los rodados. También te ofrecemos repuestos y accesorios, cámaras, cubiertas, asientos, líquido antipinchadura, candados, luces, bolsos, indumentaria y mucho más. En Infante tenemos la bicicleta a tu medida.', null, '2915100526', null, null, '2915100526', 'https://www.facebook.com/INFANTE.BIKE', 'https://www.instagram.com/infante.bike/', false, '{}'::text[], 'Te financiamos hasta 12 cuotas por medio de La Mutual. (Presupuesto del Local + una orden de compra autorizada por La Mutual).', false, 1500, '15% de Descuento Contado Efectivo en Accesorios.', 'infante-bicicletas/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/deportes/', true, 'activo')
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
select id, 'Brasil 828', 'Brasil 828', 'Bahía Blanca', null, '2915100526', null from comercios where slug = 'infante-bicicletas'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

-- Agape
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('Agape', 'Agape', 'agape', (select id from rubros where slug = 'deportes'), 'Nuestro propósito es integrar una verdadera educación para la salud de las personas. Agape Gimnasio les ofrece una nueva forma de cuidado personal trabajando la parte física, emocional y espiritual con profesionales capacitados y espacios cómodos para realizar cada actividad. Talleres para gestionar las emociones y fortalecer nuestro espíritu, sobrecarga, pilates, mindfulness y yoga.', 'GIMNASIO INTEGRAL', '0291-5172200', null, 'https://www.gimnasioagape.com.ar', '2915700191', 'https://www.facebook.com/Agape-Gimnasio-Integral-107527808070785', 'https://www.instagram.com/agape_gimnasio', false, '{}'::text[], null, false, 1500, '15% de descuento contado efectivo en talleres.', 'agape/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/deportes/', true, 'activo')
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
select id, 'GIMNASIO INTEGRAL', 'GIMNASIO INTEGRAL', 'Bahía Blanca', null, '2915700191', null from comercios where slug = 'agape'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;
insert into sucursales (comercio_id, nombre, direccion, ciudad, telefono, whatsapp, horario)
select id, 'Avenida Alem 1037', 'Avenida Alem 1037', 'Bahía Blanca', '0291-5172200', '2915700191', null from comercios where slug = 'agape'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

-- Rodados Bautista
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('Rodados Bautista', 'Rodados Bautista', 'rodados-bautista', (select id from rubros where slug = 'deportes'), 'Rodados bautista cumplió 70 años brindando el mejor asesoramiento de todo tipo de bicicleta. Silla de ruedas y todos los que sea transporte de 2 o 3 ruedas.Tenemos taller de alta gama media y baja.Repuesto desde las bicicletas antiguas hasta las modernas rodado 29 de aluminio. Todo tipo de accesorios para las bicicletas de chicos y grande.Venta de bicicletas para toda la familia desde 2 años hasta 100 años todas las medidas y colores.', null, '2916446643', 'rodadosbautista@hotmail.com.ar', null, '2916446643', 'https://www.facebook.com/matheo.tiendaonline.1', 'https://www.instagram.com/rodadosbautista', false, '{}'::text[], 'Te financiamos hasta 12 cuotas por medio de La Mutual. (Presupuesto del Local + una orden de compra autorizada por La Mutual).', false, 1500, '15% de descuento contado efectivo en service.', 'rodados-bautista/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/deportes/', true, 'activo')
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
select id, 'Washington 54', 'Washington 54', 'Bahía Blanca', null, '2916446643', null from comercios where slug = 'rodados-bautista'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

-- Jardín de Infantes y Maternal
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('Jardín de Infantes y Maternal', 'Jardín de Infantes y Maternal', 'jardin-de-infantes-y-maternal', (select id from rubros where slug = 'educacion'), 'En el Jardín de Infantes y Maternal El Osito Sinforoso tenemos disponibilidad de los Turno Mañana y Tarde a partir de 1 a 5 años, brindando una educación temprana, inclusiva e integral en las diferentes áreas del saber a cargo de docentes profesionales. Inglés, Música, Expresión Corporal, Ed. Física. Si querés saber más de nosotros no dudes en contactarnos.', 'EL OSITO SINFOROSO', '0291-4512056', 'elosito@live.com.ar', null, '2916428377', null, 'https://www.instagram.com/jardinelositosinforoso/', false, '{}'::text[], null, false, 1000, '10% de descuento contado efectivo en Jardin Maternal.', 'jardin-de-infantes-y-maternal/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/educacion/', true, 'activo')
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
select id, 'EL OSITO SINFOROSO', 'EL OSITO SINFOROSO', 'Bahía Blanca', null, '2916428377', null from comercios where slug = 'jardin-de-infantes-y-maternal'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;
insert into sucursales (comercio_id, nombre, direccion, ciudad, telefono, whatsapp, horario)
select id, 'Neuquén 1147', 'Neuquén 1147', 'Bahía Blanca', '0291-4512056', '2916428377', null from comercios where slug = 'jardin-de-infantes-y-maternal'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

-- Tauro Computación
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('Tauro Computación', 'Tauro Computación', 'tauro-computacion', (select id from rubros where slug = 'educacion'), null, null, '0291-4559519', null, 'https://www.tauronet.com.ar/', '2914398081', 'https://www.facebook.com/tauro.computacion', 'https://www.instagram.com/computaciontauro', false, '{}'::text[], 'Te financiamos hasta 12 cuotas por medio de La Mutual. (Presupuesto del Local + una orden de compra autorizada por La Mutual).', false, 2000, '20% de Descuento contado efectivo en cursos anuales.', 'tauro-computacion/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/educacion/', true, 'activo')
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
select id, 'Salta 415', 'Salta 415', 'Bahía Blanca', '0291-4559519', '2914398081', 'En TAURO Computación cumple 30 años al servicio de la informática, brindando capacitación y servicios a Bahía Blanca desde 1990. Como siempre dedicados a la capacitación para empresas y particulares con un mismo objetivo: ENSEÑAR a que nuestros clientes conozcan, aprendan y manejen las diferentes herramientas de computación que requieran sus necesidades. A partir del 2020 hemos implementado nuestra Plataforma (e-learning) para el dictado de cursos a distancia por Internet. De esta manera cualquier persona de Bahía Blanca, de la zona o del país podrá hacer una curso o carrera sin moverse desde su casa o su trabajo, en el horario que mejor le resulte y además contando con la asistencia de un Profesor por videoconferencia. CURSOS Y CARRERAS: ADMINISTRATIVO INFORMÁTICO CONTABLE · ARMADO Y CONFIGURACIÓN DE PC · DISEÑO GRÁFICO PROFESIONAL · DISEÑO PUBLICITARIO · DISEÑO TÉCNICO CAD PROFESIONAL · DISEÑO WEB PROFESIONAL · DISEÑO MULTIMEDIA · GERENCIA PYMES · GESTIÓN COMERCIAL · INFORMÁTICA PARA INGENIEROS · OPERADOR DE PC EXPERTO · SECRETARIADO INFORMÁTICO · 3D STUDIO MAX®, ADOBE PREMIERE®, APLICATIVOS SIAP, AUTOCAD® 2D, COMMUNITY MANAGER, FACEBOOK®, MS PROJECT®, TANGO GESTIÓN CONTABLE. Contamos con una Amplia franja horaria y con una Certificación al término de cada curso.' from comercios where slug = 'tauro-computacion'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

-- Churrería Villa Rosas
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('Churrería Villa Rosas', 'Churrería Villa Rosas', 'churreria-villa-rosas', (select id from rubros where slug = 'gastronomia'), 'En nuestro local vas a encontrar los más ricos churros rellenos de la ciudad. También te ofrecemos tortas fritas, berlinesas rellenas, rocas, cubanitos bañados y comunes, chipá, alfajores de maicena y de chocolates, torta matera, tarta de coco, mini tarta, pasta flora, polvorones y el mejor pan de la zona.', null, '2914325166', null, null, '2914325166', 'https://www.facebook.com/Churreria-Villa-Rosas-625769690892218', null, false, '{}'::text[], null, false, 500, '5% de Descuento contado efectivo en las demás variedades.', 'churreria-villa-rosas/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/gastronomia/', true, 'activo')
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
select id, 'Calle 1810 N° 1872 | Montevideo 49', 'Calle 1810 N° 1872 | Montevideo 49', 'Bahía Blanca', null, '2914325166', null from comercios where slug = 'churreria-villa-rosas'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

-- Picadas Bahía
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('Picadas Bahía', 'Picadas Bahía', 'picadas-bahia', (select id from rubros where slug = 'gastronomia'), 'Te contamos que además de nuestras tablas convencionales para tus eventos podés pedir nuestros nuevos productos, como conos personalizados y el fiambre de calidad que ya conoces! Te armamos las mesas más atractivas con panes especiales para sorprender a tus invitados, pero vamos por más, ahora podés contratar nuestra Pulpería con servicio parcial o completo. Armá tu cierre de año en la empresa, tu evento en casa, tu casamiento con la propuesta que todos disfrutamos.', 'PICADAS POR METRO', '2915098722', null, null, '2915098722', 'https://www.facebook.com/picadaspormetrobahia', 'https://www.instagram.com/picadas.bahia', false, '{}'::text[], 'Te financiamos hasta 12 cuotas por medio de La Mutual. (Presupuesto del Local + una orden de compra autorizada por La Mutual).', false, 2000, '20% de Descuento contado efectivo.', 'picadas-bahia/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/gastronomia/', true, 'activo')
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
select id, 'PICADAS POR METRO', 'PICADAS POR METRO', 'Bahía Blanca', null, '2915098722', null from comercios where slug = 'picadas-bahia'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;
insert into sucursales (comercio_id, nombre, direccion, ciudad, telefono, whatsapp, horario)
select id, 'Panamá 799', 'Panamá 799', 'Bahía Blanca', null, '2915098722', null from comercios where slug = 'picadas-bahia'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

-- Santarossa
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('Santarossa', 'Santarossa', 'santarossa', (select id from rubros where slug = 'gastronomia'), 'En Salón de Ventas Santarossa; venta al por mayor y menor de productos de primeras marcas y calidad. Podrás encontrar en nuestra sucursal de Brandsen 730 y Fournier 160; un amplio stock en las diferentes áreas con las que trabajamos: Bebida, Gastronomía, Perfumería, Limpieza, Cuidado Personal. Tomamos tu pedido a concesión. Encontrá todas las semanas nuestras ofertas y precios imperdibles. Te esperamos!!!!', 'SALÓN DE VENTAS', '2915098722', null, 'http://www.santarossa.com.ar', '2915098722', 'https://www.facebook.com/santarossasalondeventas', 'https://www.instagram.com/salondeventassantarossa', false, array['Retira tu Orden de Compra y finánciala hasta en 12 cuotas por Medio de La Mutual.']::text[], null, false, 600, '6% de Descuento contado efectivo.', 'santarossa/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/gastronomia/', true, 'activo')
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
select id, 'SALÓN DE VENTAS', 'SALÓN DE VENTAS', 'Bahía Blanca', null, '2915098722', null from comercios where slug = 'santarossa'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;
insert into sucursales (comercio_id, nombre, direccion, ciudad, telefono, whatsapp, horario)
select id, 'Brandsen 730 | Fournier 160', 'Brandsen 730 | Fournier 160', 'Bahía Blanca', null, '2915045959', null from comercios where slug = 'santarossa'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

-- Frigorífico
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('Frigorífico', 'Frigorífico', 'frigorifico', (select id from rubros where slug = 'gastronomia'), 'Somos una empresa familiar con más de 60 años de trayectoria en el rubro alimenticio.Nuestro deseo es ofrecer el mejor servicio, los mejor embutidos, fiambres y carnes; producidos y elaborados integralmente por frigorífico Jorge Mitilli e hijos.Mantener la tradición y lograr calidad es para nosotros muy importante, por eso queremos brindar la mejor atención a nuestros clientes.Jorge Mitilli e Hijos', 'JORGE MITILLI E HIJOS', '0291-4846600', 'jorgemitilliehijos@hotmail.com', null, '2914444777', 'https://www.facebook.com/CarniceriaJorgeMitilli', 'https://www.instagram.com/frigorificojorgemitilli', false, array['Retira tu Orden de Compra y financiala hasta en12 cuotas por Medio de La Mutual.']::text[], null, false, 1500, '15% de Descuento contado efectivo.', 'frigorifico/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/gastronomia/', true, 'activo')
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
select id, 'JORGE MITILLI E HIJOS', 'JORGE MITILLI E HIJOS', 'Bahía Blanca', null, '2914444777', null from comercios where slug = 'frigorifico'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;
insert into sucursales (comercio_id, nombre, direccion, ciudad, telefono, whatsapp, horario)
select id, 'Ruta 3 sur Km. 696', 'Ruta 3 sur Km. 696', 'Bahía Blanca', '0291-4846600', '2914444777', null from comercios where slug = 'frigorifico'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;
insert into sucursales (comercio_id, nombre, direccion, ciudad, telefono, whatsapp, horario)
select id, 'Aguado 2', 'Aguado 2', 'Bahía Blanca', '0291-4514666', '2914444777', null from comercios where slug = 'frigorifico'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;
insert into sucursales (comercio_id, nombre, direccion, ciudad, telefono, whatsapp, horario)
select id, 'O’higgins y Darregueira', 'O’higgins y Darregueira', 'Bahía Blanca', '0291-4030313', '2914444777', null from comercios where slug = 'frigorifico'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;
insert into sucursales (comercio_id, nombre, direccion, ciudad, telefono, whatsapp, horario)
select id, 'Ecuador 2283', 'Ecuador 2283', 'Bahía Blanca', null, '2914444777', null from comercios where slug = 'frigorifico'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;
insert into sucursales (comercio_id, nombre, direccion, ciudad, telefono, whatsapp, horario)
select id, 'jorgemitilliehijos@hotmail.com', 'jorgemitilliehijos@hotmail.com', 'Bahía Blanca', null, '2914444777', null from comercios where slug = 'frigorifico'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

-- La Carnicería
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('La Carnicería', 'La Carnicería', 'la-carniceria', (select id from rubros where slug = 'gastronomia'), 'La Carnicería de José, es un emprendimiento Familiar con más de 5 años en el mercado de la carne, siempre ofreciendo el mejor producto y caracterizándonos por tener carne SIN FEEDLOT eso significa que la carne es solo alimentada a pasto natural. Además de eso tenemos nuestra propia elaboración de chorizos hamburguesa y milanesas!! Vení a conocernos y si no contamos con cadetes y cobro a domicilio.', 'DE JOSÉ', '0291-4514501', null, null, null, null, null, false, array['Retira tu Orden de Compra y financiala hasta en 12 cuotas por Medio de La Mutual.']::text[], null, false, 1000, '10% de Descuento contado efectivo.', 'la-carniceria/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/gastronomia/', true, 'activo')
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
select id, 'DE JOSÉ', 'DE JOSÉ', 'Bahía Blanca', null, null, null from comercios where slug = 'la-carniceria'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;
insert into sucursales (comercio_id, nombre, direccion, ciudad, telefono, whatsapp, horario)
select id, 'Perú 74', 'Perú 74', 'Bahía Blanca', '0291-4514501', null, null from comercios where slug = 'la-carniceria'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

-- Pizza por Metro
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('Pizza por Metro', 'Pizza por Metro', 'pizza-por-metro', (select id from rubros where slug = 'gastronomia'), 'Pizza x Metro es un clásico de Bahía Blanca, ubicado en un punto estratégico de la ciudad, en pleno Paseo de las Esculturas, recorrido hacia el Parque de Mayo. Sus pizzas, todo un alarde de sabor, cocidas a la perfección son reconocidas por su formato rectangular. Su local con una decoración cálida y agradable invita a la reunión familiar. Pizza x Metro es el punto de encuentro entre tradición e innovación, experiencia y pasión clásico de bahía.', null, '0291-4516386', null, null, '2914442887', 'https://www.facebook.com/PizzaHotBahia', 'https://www.instagram.com/pizza_x_metro_bahia', false, array['Hasta 12 cuotas por medio de una Orden Autorizada por La Mutual, si querés compartir una cena con amigos o familia.']::text[], null, false, 1000, '10% de Descuento contado efectivo.', 'pizza-por-metro/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/gastronomia/', true, 'activo')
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
select id, 'Urquiza 814', 'Urquiza 814', 'Bahía Blanca', '0291-4516386', '2914442887', null from comercios where slug = 'pizza-por-metro'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

-- La Banderita
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('La Banderita', 'La Banderita', 'la-banderita', (select id from rubros where slug = 'gastronomia'), 'En todos nuestros supermercados se puede adquirir todo lo relacionado en mercadería de almacén, limpieza, bebidas, bazar, verdulería, panadería, fiambrería y las mejores carnes.', 'AUTOSERVICIOS', '0291-4520697', null, null, '2915236247', 'https://www.facebook.com/labanderitabahia', 'https://www.instagram.com/supermercadoslabanderita', false, '{}'::text[], null, false, 2000, '20% de Descuento contado efectivo. Todos los lunes de cada mes con un tope de reintegro de $6.000 por semana por afiliado.', 'la-banderita/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/gastronomia/', true, 'activo')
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
select id, 'AUTOSERVICIOS', 'AUTOSERVICIOS', 'Bahía Blanca', null, null, null from comercios where slug = 'la-banderita'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;
insert into sucursales (comercio_id, nombre, direccion, ciudad, telefono, whatsapp, horario)
select id, 'Libertad 2144', 'Libertad 2144', 'Bahía Blanca', null, '2915236247', null from comercios where slug = 'la-banderita'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;
insert into sucursales (comercio_id, nombre, direccion, ciudad, telefono, whatsapp, horario)
select id, 'Vieytes 1603', 'Vieytes 1603', 'Bahía Blanca', null, '2914251212', null from comercios where slug = 'la-banderita'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;
insert into sucursales (comercio_id, nombre, direccion, ciudad, telefono, whatsapp, horario)
select id, 'Vieytes y Moreno', 'Vieytes y Moreno', 'Bahía Blanca', null, '2915338440', null from comercios where slug = 'la-banderita'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;
insert into sucursales (comercio_id, nombre, direccion, ciudad, telefono, whatsapp, horario)
select id, '14 de Julio 3018', '14 de Julio 3018', 'Bahía Blanca', null, '2915322659', null from comercios where slug = 'la-banderita'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;
insert into sucursales (comercio_id, nombre, direccion, ciudad, telefono, whatsapp, horario)
select id, 'Castelli 2624', 'Castelli 2624', 'Bahía Blanca', null, null, null from comercios where slug = 'la-banderita'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;
insert into sucursales (comercio_id, nombre, direccion, ciudad, telefono, whatsapp, horario)
select id, 'Humboldt 750', 'Humboldt 750', 'Bahía Blanca', null, '2915338508', null from comercios where slug = 'la-banderita'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;
insert into sucursales (comercio_id, nombre, direccion, ciudad, telefono, whatsapp, horario)
select id, 'Soler 216', 'Soler 216', 'Bahía Blanca', null, '2914376013', null from comercios where slug = 'la-banderita'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;
insert into sucursales (comercio_id, nombre, direccion, ciudad, telefono, whatsapp, horario)
select id, 'Belgrano 3637 (I.White)', 'Belgrano 3637 (I.White)', 'Bahía Blanca', '0291-4520697', '2915718549', null from comercios where slug = 'la-banderita'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

-- Carnicería
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('Carnicería', 'Carnicería', 'carniceria', (select id from rubros where slug = 'gastronomia'), 'En Carnicería Don Ernesto te ofrecemos los mejores cortes en carne de Ternera, cerdo, pollo, embutidos, achuras y mucho más. Como siempre la mejor calidad, precio y atención.', 'DON ERNESTO', '2914370417', 'carniceriadonernesto22@gmail.com', null, '2914370417', 'https://www.facebook.com/profile.php?id=100094077789049', 'https://www.instagram.com/carniceria.donernesto.bahiabca', false, array['Retira tu Orden de Compra y financiala hasta en 12 cuotas por Medio de La Mutual.']::text[], null, false, 1000, '10% de Descuento contado efectivo.', 'carniceria/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/gastronomia/', true, 'activo')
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
select id, 'DON ERNESTO', 'DON ERNESTO', 'Bahía Blanca', null, '2914370417', null from comercios where slug = 'carniceria'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;
insert into sucursales (comercio_id, nombre, direccion, ciudad, telefono, whatsapp, horario)
select id, 'Láinez 2498 esquina Crámer', 'Láinez 2498 esquina Crámer', 'Bahía Blanca', null, '2914370417', null from comercios where slug = 'carniceria'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;
insert into sucursales (comercio_id, nombre, direccion, ciudad, telefono, whatsapp, horario)
select id, 'carniceriadonernesto22@gmail.com', 'carniceriadonernesto22@gmail.com', 'Bahía Blanca', null, '2914370417', null from comercios where slug = 'carniceria'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

-- Premium
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('Premium', 'Premium', 'premium', (select id from rubros where slug = 'gastronomia'), 'En Premium Carnicería te ofrecemos calidad y confianza en nuestros productos. Carne seleccionada de primera calidad llevadas directamente a tu mesa. Nos esforzamos en brindarte siempre una mejor atención al mostrador y poder contar con distintos medios de pago para tu comodidad. Deseamos que pruebes todos nuestros productos pensados en tu mayor disfrute.', 'CARNICERÍA', '2914398284', 'ematz_14@hotmail.com', null, '2914398284', 'https://www.facebook.com/profile.php?id=100076285061438', 'https://www.instagram.com/premium__carniceria', false, array['Retira tu Orden de Compra y financiala hasta en 12 cuotas por Medio de La Mutual.']::text[], null, false, 1500, '15% de Descuento contado efectivo.', 'premium/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/gastronomia/', true, 'activo')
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
select id, 'CARNICERÍA', 'CARNICERÍA', 'Bahía Blanca', null, '2914398284', null from comercios where slug = 'premium'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;
insert into sucursales (comercio_id, nombre, direccion, ciudad, telefono, whatsapp, horario)
select id, 'Avellaneda 598 esquina Patricios', 'Avellaneda 598 esquina Patricios', 'Bahía Blanca', null, '2914398284', null from comercios where slug = 'premium'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;
insert into sucursales (comercio_id, nombre, direccion, ciudad, telefono, whatsapp, horario)
select id, 'ematz_14@hotmail.com', 'ematz_14@hotmail.com', 'Bahía Blanca', null, '2914398284', null from comercios where slug = 'premium'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

-- Yo Argentino
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('Yo Argentino', 'Yo Argentino', 'yo-argentino', (select id from rubros where slug = 'gastronomia'), 'En todos nuestros supermercados podrás encontrar todo lo relacionado a Almacén, fiambrería, lácteos, bebidas, kiosco, limpieza. Verdulería, pollería, regalaría y bazar.', 'SUPERMERCADOS', '2915085784', null, null, '2915085784', 'https://www.facebook.com/profile.php?id=100091861734169', 'https://www.instagram.com/yoargentinoautoservicio3', false, array['También podes retirar una Orden de Compras en la Oficina de la Mutual y realizar tus compras en cualquier sucursal de Yo Argentino Autoservicios.']::text[], null, false, 1500, '15% de Descuento contado efectivo.', 'yo-argentino/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/gastronomia/', true, 'activo')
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
select id, 'SUPERMERCADOS', 'SUPERMERCADOS', 'Bahía Blanca', null, '2915085784', null from comercios where slug = 'yo-argentino'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;
insert into sucursales (comercio_id, nombre, direccion, ciudad, telefono, whatsapp, horario)
select id, 'Moreno 306 – Esquiú 538', 'Moreno 306 – Esquiú 538', 'Bahía Blanca', null, '2915085784', null from comercios where slug = 'yo-argentino'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;
insert into sucursales (comercio_id, nombre, direccion, ciudad, telefono, whatsapp, horario)
select id, 'Necochea 1998 – Caronti 94 – Moreno 306 – Esquiú 538', 'Necochea 1998 – Caronti 94 – Moreno 306 – Esquiú 538', 'Bahía Blanca', null, '2915085784', null from comercios where slug = 'yo-argentino'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

-- Big Six
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('Big Six', 'Big Six', 'big-six', (select id from rubros where slug = 'gastronomia'), 'Te ofrecemos También disfrutá Big Six “El paseo “en el parque de Mayo con mismo menú.Lugar al aire libre.Mesas comunitarias.Estacionamiento. ¡Te esperamos!!!!!', 'CENTRO Y PARQUE DE MAYO', null, null, null, null, null, 'https://www.instagram.com/bigsix_ok/', false, array['Hasta 12 Cuotas por medio de la Mutual (Presupuesto del Local + una Orden Autorizada por la Mutual)']::text[], null, false, 1200, '12% de Descuento contado efectivosi querés festejar tu cumple. (Presupuesto del Local + una Orden Autorizada por la Mutual)', 'big-six/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/gastronomia/', true, 'activo')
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
select id, 'CENTRO Y PARQUE DE MAYO', 'CENTRO Y PARQUE DE MAYO', 'Bahía Blanca', null, null, null from comercios where slug = 'big-six'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;
insert into sucursales (comercio_id, nombre, direccion, ciudad, telefono, whatsapp, horario)
select id, 'Donado 125 | Córdoba 646', 'Donado 125 | Córdoba 646', 'Bahía Blanca', null, null, null from comercios where slug = 'big-six'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

-- Poulet Carnes
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('Poulet Carnes', 'Poulet Carnes', 'poulet-carnes', (select id from rubros where slug = 'gastronomia'), 'POULET CARNES — Tu mejor opción en carnes. • Carne vacuna, pollo y cerdo frescos, seleccionados y de calidad para disfrutar en familia.• Carne vacuna, tierna y sabrosa. Seleccionada de la zona centro de Buenos Aires y La Pampa.• Un formato distinto de carnicería. Productos envasados y cortes listos, seleccionados y desgrasados. Máxima higiene, limpieza y la mejor atención para que comprar sea fácil y tu mesa rinda más.', null, '2914464308', 'polleriapoulet30@gmail.com', null, '2914464308', 'https://www.facebook.com/pouletcarnes', 'https://www.instagram.com/pouletcarnes', false, array['Retira tu Orden de Compras y financiala hasta en 12 cuotas por medio de La Mutual.']::text[], null, false, 1500, '15% de Descuento contado efectivo.', 'poulet-carnes/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/gastronomia/', true, 'activo')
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
select id, 'Caseros 2306', 'Caseros 2306', 'Bahía Blanca', null, '2914464308', null from comercios where slug = 'poulet-carnes'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;
insert into sucursales (comercio_id, nombre, direccion, ciudad, telefono, whatsapp, horario)
select id, 'polleriapoulet30@gmail.com', 'polleriapoulet30@gmail.com', 'Bahía Blanca', null, '2914464308', null from comercios where slug = 'poulet-carnes'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

-- El Emporio del Sabor
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('El Emporio del Sabor', 'El Emporio del Sabor', 'el-emporio-del-sabor', (select id from rubros where slug = 'gastronomia'), 'Pasá y conocenos, vas a poder encontrar una gran variedad de fiambres, tablas de picadas listas y por pedido, box personalizados para fechas especiales , productos congelados , pastas frescas, pizzas listas, elaborados de pollo (milanesas y pastoras), tequeños, sándwich y mucho más. También contamos con una amplia variedad de productos sin gluten, dejanos saberlo y realizamos todo bajo estricta limpieza de contaminación…. Además podes realizar tu pedido al WhatsApp, se genera un link de pago y solo pasás a retirarlo rápido, ordenado y sin demoras.', 'BOUTIQUE DE FIAMBRES', '2915244935', null, null, '2915244935', null, 'https://www.instagram.com/emporiodelsabor_', false, array['Retira tu Orden de Compra y financiala hasta en 12 cuotas por medio de La Mutual.']::text[], null, false, 1500, '15% de Descuento contado efectivo.', 'el-emporio-del-sabor/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/gastronomia/', true, 'activo')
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
select id, 'BOUTIQUE DE FIAMBRES', 'BOUTIQUE DE FIAMBRES', 'Bahía Blanca', null, '2915244935', null from comercios where slug = 'el-emporio-del-sabor'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;
insert into sucursales (comercio_id, nombre, direccion, ciudad, telefono, whatsapp, horario)
select id, 'Montevideo 571', 'Montevideo 571', 'Bahía Blanca', null, '2915244935', null from comercios where slug = 'el-emporio-del-sabor'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

-- Heladería
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('Heladería', 'Heladería', 'heladeria', (select id from rubros where slug = 'gastronomia'), 'Si todavía no conoces “La Chiara”, te estás perdiendo una experiencia única en helados. En La Chiara no solo venís a comprar algo dulce… venís a disfrutar. Cada sabor está hecho para enamorar desde la primera cucharada: cremosos, intensos y siempre frescos. Desde los clásicos que nunca fallan hasta opciones más especiales, cada visita es una nueva tentación. ¿Antojo de algo más? También ofrecemos deliciosos postres helados, ideales para compartir (o no). Perfectos para una juntada, una noche especial o simplemente para regalarte ese momento que te mereces. El ambiente es cálido, la atención es cercana y siempre te reciben con una sonrisa. Porque en La Chiara no solo vendemos helado… creamos momentos. Un lugar para volver una y otra vez. Un sabor que te acompaña. Una experiencia que vas a querer repetir.', 'LA CHIARA', '2914408492', 'heladeriachiara@gmail.com', null, '2914408492', null, 'https://www.instagram.com/lachiara.helados', false, array['Retira tu Orden de Compra y financiala hasta en 12 cuotas por medio de La Mutual.']::text[], null, false, 1500, '15% de Descuento contado efectivo en churros.', 'heladeria/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/gastronomia/', true, 'activo')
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
select id, 'LA CHIARA', 'LA CHIARA', 'Bahía Blanca', null, '2914408492', null from comercios where slug = 'heladeria'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;
insert into sucursales (comercio_id, nombre, direccion, ciudad, telefono, whatsapp, horario)
select id, 'Las Heras 597', 'Las Heras 597', 'Bahía Blanca', null, '2914408492', null from comercios where slug = 'heladeria'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;
insert into sucursales (comercio_id, nombre, direccion, ciudad, telefono, whatsapp, horario)
select id, 'heladeriachiara@gmail.com', 'heladeriachiara@gmail.com', 'Bahía Blanca', null, '2914408492', null from comercios where slug = 'heladeria'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

-- Caranegra
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('Caranegra', 'Caranegra', 'caranegra', (select id from rubros where slug = 'gastronomia'), 'UNA EMPRESA FAMILIAR ENFOCADA A LA CRIA Y COMERCIALIZACION DE CORTES DE CORDERO PREMIUN DE LA RAZA DORPER. Desde 2012 se trabaja con la raza de ovinos dorper, los cuales por su desarrollo genético y sumado a la alimentación cien por cien pastoril, dan como resultado un producto estable y de alta calidad. Destacando la terneza de la carne y el sabor de cordero equilibrado. El grupo busca brindar un producto con muy buenas propiedades, dando la posibilidad de poder introducir el cordero como una opción saludable y diferencial en la mesa del cliente. En nuestra fábrica nos encargamos de la producción de los cortes, envasado y controles de calidad para logar un producto que cumpla con los estándares de los consumidores más exigentes. Además contamos con subproductos de elaboración propia como son las milanesas, hamburguesas, chorizos y salchichas. En nuestros locales van a poder encontrar todos los cortes de cordero envasados al vacío frescos, también tenemos un sector de productos congelados y contamos con animales enteros para eventos u ocasiones especiales.', null, '2915125555', null, null, '2915125555', 'https://www.facebook.com/profile.php?id=61575176945359&ref=pl_edit_ig_profile_ac', 'https://www.instagram.com/caranegra.lamb', false, array['Retira tu Orden de Compra y financiala hasta en 12 cuotas por medio de La Mutual.']::text[], null, false, 1500, '15% de Descuento contado efectivo.', 'caranegra/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/gastronomia/', true, 'activo')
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
select id, 'Chiclana 544 (Central) |Sarmiento 234 (Sucursal)', 'Chiclana 544 (Central) |Sarmiento 234 (Sucursal)', 'Bahía Blanca', null, '2915125555', null from comercios where slug = 'caranegra'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

-- Tortas Pau
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('Tortas Pau', 'Tortas Pau', 'tortas-pau', (select id from rubros where slug = 'gastronomia'), 'Tortas Pau “Mini Catering”, es una empresa que hace 12 años se dedica a elaborar mesas dulces, catering en general y tortas para todo tipo de eventos. El servicio de mini catering consta de una amplia variedad de carta de postres, pastelería para el té y bocados salados usando productos de primera calidad y adaptando eventos que van de 10 a 30 personas, de acuerdo a lo que necesites.', 'MINI CATERING', '2915012217', null, 'https://tortaspau.com', '2915012217', 'https://www.facebook.com/tortas.pau.7', 'https://www.instagram.com/tortaspau', false, array['Hasta 12 Cuotas por medio de la Mutual. (Presupuesto del local + una Orden de compras Autorizada por la Mutual)']::text[], null, false, 1500, '15% de Descuento contado efectivo.', 'tortas-pau/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/gastronomia/', true, 'activo')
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
select id, 'MINI CATERING', 'MINI CATERING', 'Bahía Blanca', null, '2915012217', null from comercios where slug = 'tortas-pau'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;
insert into sucursales (comercio_id, nombre, direccion, ciudad, telefono, whatsapp, horario)
select id, 'Gorriti 227 Piso 10 Dto D', 'Gorriti 227 Piso 10 Dto D', 'Bahía Blanca', null, '2915012217', null from comercios where slug = 'tortas-pau'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

-- Fit Khalid
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('Fit Khalid', 'Fit Khalid', 'fit-khalid', (select id from rubros where slug = 'indumentaria'), 'En FIT KHALID somos fabricantes y te ofrecemos indumentaria Masculina, Femenina y Teen, TODOS LOS TALLES Y PARA TODAS LA EDADES. Contamos con: babuchas, pantalones, calzas rectas, chupín, capri, shorts, polleras, polleras con shorts, shorts con calza interna. Mallas y bikinis. Poleras, chombas, remeras manga larga, manga corta, musculosas y sudaderas. Camperas, buzos. Tops deportivos, conjuntos teen-fit. Cuellitos-buff, vinchas, guantes, medias, cordones, mangas, pantorrilleras de compresión, toallas súper absorbentes. (Indumentaria frizada y sin friza).', 'INDUMENTARIA DEPORTIVA URBANA', '2914043884', 'fitdk110@gmail.com', null, '2914043884', 'https://www.facebook.com/Fitkhalid.ar', 'https://www.instagram.com/fit.khalid', false, '{}'::text[], 'Te financiamos hasta 12 cuotas por medio de La Mutual. (Presupuesto del Local + una orden de compra autorizada por La Mutual).', false, 2000, '20% de Descuento contado efectivo.', 'fit-khalid/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/indumentaria/', true, 'activo')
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
select id, 'INDUMENTARIA DEPORTIVA URBANA', 'INDUMENTARIA DEPORTIVA URBANA', 'Bahía Blanca', null, '2914043884', null from comercios where slug = 'fit-khalid'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;
insert into sucursales (comercio_id, nombre, direccion, ciudad, telefono, whatsapp, horario)
select id, 'H. Yrigoyen 110 Local 10', 'H. Yrigoyen 110 Local 10', 'Bahía Blanca', null, '2914043884', null from comercios where slug = 'fit-khalid'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

-- No End
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('No End', 'No End', 'no-end', (select id from rubros where slug = 'indumentaria'), 'En No End te esperamos con toda la Indumentaria formal e informal.Destacá en el día a día, eventos y fiestas.', null, '0291-4500091', null, 'https://www.noend.com.ar/', '2914740310', 'https://www.facebook.com/noendbahiablanca', 'https://www.instagram.com/noendbahiablanca/', false, '{}'::text[], 'Te financiamos hasta 12 cuotas todos los productos por medio de La Mutual. (Presupuesto del Local + una orden de compra autorizada por La Mutual).', false, 2000, '20% de Descuento contado efectivo.', 'no-end/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/indumentaria/', true, 'activo')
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
select id, 'Brown 83', 'Brown 83', 'Bahía Blanca', '0291-4500091', '2914740310', null from comercios where slug = 'no-end'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

-- Bienestar Sport
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('Bienestar Sport', 'Bienestar Sport', 'bienestar-sport', (select id from rubros where slug = 'indumentaria'), 'En nuestro local vas a encontrar todo lo relacionado en artículos deportivos. Tenemos accesorios y máquinas para deportes como: fútbol, básquet, vóley, tenis, pádel, suplementos, rugby, hockey, artes marciales, boxeo, karate, taekwondo ITF y WTF, handball, patín artístico, longboard, rollers, skates, psicomotricidad, atletismo, fitness, protecciones cintas de caminar, bicicletas fijas, caminadores elípticos, multigimnasios, natación.Gran variedad de mallas anticloro. Completísimo surtido en artículos de entrenamiento funcional, musculación, cintas de caminar…. contamos con todo lo que necesitas para ejercitarte.', null, '0291-4548621', 'bienestarsport@gmail.com', 'http://www.bienestarsport.com.ar', '2914397372', 'https://www.facebook.com/Bbienestar.sport/', 'https://www.instagram.com/bienestarsport/', false, '{}'::text[], 'Te financiamos hasta 12 cuotas por medio de La Mutual. (Presupuesto del Local + una orden de compra autorizada por La Mutual).', false, 1500, '15% de Descuento contado efectivo.', 'bienestar-sport/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/indumentaria/', true, 'activo')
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
select id, 'O’Higgins 201', 'O’Higgins 201', 'Bahía Blanca', '0291-4548621', '2914397372', null from comercios where slug = 'bienestar-sport'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

-- Planeta Sport
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('Planeta Sport', 'Planeta Sport', 'planeta-sport', (select id from rubros where slug = 'indumentaria'), 'Planeta Sport es un local de indumentaria y artículos deportivos para todas las edades con la más amplia variedad de talles. Vas a poder encontrar zapatillas Kappa y LeCoq, indumentaria de marcas como Admit One, Vlack, Pacific Shark y Flash; palos de hockey, pelotas de rugby, pelotas de básquet, mallas, accesorios de natación y mucho más!. Encontralos en su casa Central de calle Irigoyen 119 o en su Outlet de Colón esquina Berutti.También podés comprar de forma Online, ingresá a Nuestra Tienda Online en www.plantesport.com.ar seleccioná el producto, finalizá la compra y tecleá en “¿Tenés un cupón de descuento?” y ahí debes enviar un WhatsApp a la Asociación Unidad 1º de Noviembre (2914278722) pidiendo el código para el descuento, lo ponés y automáticamente obtendrás el 20% de descuento en el producto seleccionado.', null, '0291-4521703', 'planetasportbb@gmail.com', 'https://www.planetasport.com.ar', '2915164441', 'https://www.facebook.com/planetasport1', 'https://www.instagram.com/planetasport1', false, '{}'::text[], 'Te financiamos hasta 12 cuotas por medio de La Mutual. (Presupuesto del Local + una orden de compra autorizada por La Mutual).', false, 2000, '20% de Descuento contado efectivo.', 'planeta-sport/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/indumentaria/', true, 'activo')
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
select id, 'Principal', null, 'Bahía Blanca', '0291-4521703', '2915164441', null from comercios where slug = 'planeta-sport'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;
insert into sucursales (comercio_id, nombre, direccion, ciudad, telefono, whatsapp, horario)
select id, 'Principal', null, 'Bahía Blanca', '0291-4510496', '2915732900', null from comercios where slug = 'planeta-sport'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

-- Las Gurisas
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('Las Gurisas', 'Las Gurisas', 'las-gurisas', (select id from rubros where slug = 'indumentaria'), 'Somos un local de ropa de diseño para damas, bebés y niños. Tenemos 11 años de trayectoria en Bahía Blanca, nos destacamos por tener las mejores marcas, por nuestros modelos exclusivos y por diseñar vestidos y confeccionarlos a medida para que tu momento especial sea único! (15 años, novias, madrinas, egresos, bautismos y comuniones).', null, '2914492724', 'gurisebahiablanca@hotmail.com', null, '2914492724', 'https://www.facebook.com/LasGurisasBahiaBlanca', 'https://www.instagram.com/lasgurisasbahiablanca', false, '{}'::text[], 'Te financiamos hasta 12 cuotas por medio de La Mutual. (Presupuesto del Local + una orden de compra autorizada por La Mutual).', false, 2000, '20% de Descuento contado efectivo.', 'las-gurisas/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/indumentaria/', true, 'activo')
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
select id, 'Principal', null, 'Bahía Blanca', null, '2914492724', null from comercios where slug = 'las-gurisas'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

-- Planeta Tierra
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('Planeta Tierra', 'Planeta Tierra', 'planeta-tierra', (select id from rubros where slug = 'indumentaria'), 'En Nuestro local vas a encontrar la ropa más divertida para bebés, niños y adolescentes.Las marcas más lindas.Calzado urbano y de vestir hasta nro. 40.Uniformes escolares.Todo lo que necesitas en un solo lugar.Te esperamos, no dudes en visitarnos…..', 'ROPA Y CALZADO PARA BEBÉS Y NIÑOS', '2914731785', 'planetatierrabahiablanca@gmail.com', null, '2914731785', 'https://www.facebook.com/profile.php?id=100063817681390', 'https://www.instagram.com/planetatierraropa', false, '{}'::text[], 'Te financiamos hasta 12 cuotas por medio de La Mutual. (Presupuesto del Local + una orden de compra autorizada por La Mutual).', false, 1500, '15% de Descuento contado efectivo.', 'planeta-tierra/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/indumentaria/', true, 'activo')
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
select id, 'ROPA Y CALZADO PARA BEBÉS Y NIÑOS', 'ROPA Y CALZADO PARA BEBÉS Y NIÑOS', 'Bahía Blanca', null, '2914731785', null from comercios where slug = 'planeta-tierra'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;
insert into sucursales (comercio_id, nombre, direccion, ciudad, telefono, whatsapp, horario)
select id, 'Garibaldi 265', 'Garibaldi 265', 'Bahía Blanca', null, '2914731785', null from comercios where slug = 'planeta-tierra'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

-- Ciudad Mágica
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('Ciudad Mágica', 'Ciudad Mágica', 'ciudad-magica', (select id from rubros where slug = 'indumentaria'), 'En Ciudad Mágica Indumentaria encontraras ropa, calzado, accesorios y mucho más para toda la familia. Calidad, precios y una excelente atención, ¡te esperamos!', 'INDUMENTARIA', '2915103222', 'ciudadmagica.indumentaria@hotmail.com', 'https://www.ciudadmagicaindumentaria.com', '2915103222', 'https://www.facebook.com/ciudadmagicaindumentaria', 'https://www.instagram.com/ciudadmagicaindumentaria', false, '{}'::text[], 'Te financiamos hasta 12 cuotas por medio de La Mutual. (Presupuesto del Local + una orden de compra autorizada por La Mutual).', false, 1000, '10% de Descuento contado efectivo, excepto la marca Skecher.', 'ciudad-magica/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/indumentaria/', true, 'activo')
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
select id, 'INDUMENTARIA', 'INDUMENTARIA', 'Bahía Blanca', null, '2915103222', null from comercios where slug = 'ciudad-magica'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;
insert into sucursales (comercio_id, nombre, direccion, ciudad, telefono, whatsapp, horario)
select id, 'Necochea 1174', 'Necochea 1174', 'Bahía Blanca', null, '2915103222', null from comercios where slug = 'ciudad-magica'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

-- Cítrico Indumentaria
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('Cítrico Indumentaria', 'Cítrico Indumentaria', 'citrico-indumentaria', (select id from rubros where slug = 'indumentaria'), 'Cítrico indumentaria es una empresa familiar. Desde el año 2000 estamos en la tradicional esquina de NECOCHEA Y 3 DE FEBRERO. Vendemos indumentaria de excelente calidad y a precios muy accesibles. Más que una tienda, somos una familia!!!!!! atención, ¡te esperamos!', null, '2914060922', 'citricoindumentaria@gmail.com', 'https://citrico-indumentaria.negocio.site', '2914060922', 'https://www.facebook.com/Citrico-Unisex-1065197253586788', 'https://www.instagram.com/citrico_unisex', false, '{}'::text[], 'Te financiamos hasta 12 cuotas por medio de La Mutual. (Presupuesto del Local + una orden de compra autorizada por La Mutual).', false, 1500, '15% de Descuento contado efectivo.', 'citrico-indumentaria/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/indumentaria/', true, 'activo')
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
select id, 'Necochea 1096', 'Necochea 1096', 'Bahía Blanca', null, '2914060922', null from comercios where slug = 'citrico-indumentaria'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

-- Dromo Bahía
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('Dromo Bahía', 'Dromo Bahía', 'dromo-bahia', (select id from rubros where slug = 'indumentaria'), 'Toda la indumentaria formal e informal; para fiestas o uso diario, lo encontras en DROMO BAHIA', null, '2914612281', 'dromobahia@gmail.com', 'https://www.dromobahia.com.ar', '2914612281', 'https://www.facebook.com/dromobahia', 'https://www.instagram.com/dromobahia', false, '{}'::text[], 'Te financiamos hasta 12 cuotas por medio de La Mutual. (Presupuesto del Local + una orden de compra autorizada por La Mutual).', false, 2000, '20% de Descuento contado efectivo.', 'dromo-bahia/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/indumentaria/', true, 'activo')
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
select id, 'Soler 108', 'Soler 108', 'Bahía Blanca', null, '2914612281', null from comercios where slug = 'dromo-bahia'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

-- Jp Indumentaria
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('Jp Indumentaria', 'Jp Indumentaria', 'jp-indumentaria', (select id from rubros where slug = 'indumentaria'), 'En JP Indumentaria, te ofrecemos: remeras drifits, conjuntos deportivos, pantalones cortos, medias deportivas, medias térmicas, ropa térmica, cuellitos activos, bóxer Bross y mucho más…. No dudes en consultarnos.', null, '2914438833', null, null, '2914438833', 'https://www.facebook.com/juanpablo.chirino.37', 'https://www.instagram.com/jp_indumentariabb', false, '{}'::text[], null, false, 1000, '10% de Descuento contado efectivo.', 'jp-indumentaria/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/indumentaria/', true, 'activo')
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
select id, 'Principal', null, 'Bahía Blanca', null, '2914438833', null from comercios where slug = 'jp-indumentaria'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

-- Carlos Cid
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('Carlos Cid', 'Carlos Cid', 'carlos-cid', (select id from rubros where slug = 'indumentaria'), 'Atelier de alta costura, novias, XV años, vestidos de noche, confección a medida, bordados artesanales, materiales de primera calidad. Asesoramiento profesional para estar perfecta el día más importante de tu vida.', 'DISEÑOS', '2914772845', null, null, '2914772845', 'https://www.facebook.com/carlos.cid.50', 'https://www.instagram.com/karlos_cid', false, '{}'::text[], 'Te financiamos hasta 12 cuotas por medio de La Mutual. (Presupuesto del Local + una orden de compra autorizada por La Mutual).', false, 2000, '20% de Descuento contado efectivo.', 'carlos-cid/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/indumentaria/', true, 'activo')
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
select id, 'DISEÑOS', 'DISEÑOS', 'Bahía Blanca', null, '2914772845', null from comercios where slug = 'carlos-cid'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;
insert into sucursales (comercio_id, nombre, direccion, ciudad, telefono, whatsapp, horario)
select id, 'Soler 682', 'Soler 682', 'Bahía Blanca', null, '2914772845', null from comercios where slug = 'carlos-cid'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

-- Qualita Sport
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('Qualita Sport', 'Qualita Sport', 'qualita-sport', (select id from rubros where slug = 'indumentaria'), 'Somos fabricantes de camisetas full a color, short, pecheras, chombas, buzos, conjuntos largos, media, gorras, pelotas y mucho más.También realizamos sublimación full a color, bordados y estampados.', 'FABRICANTES DE INDUMENTARIA Y ACCESORIOS', '2915031368', 'qualitasport@gmail.com', null, '2915031368', 'https://www.facebook.com/qualitasportbahiablanca', 'https://www.instagram.com/qualitasports', false, '{}'::text[], 'Te financiamos hasta 12 cuotas por medio de La Mutual. (Presupuesto del Local + una orden de compra autorizada por La Mutual).', false, 1500, '15% de Descuento contado efectivo.', 'qualita-sport/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/indumentaria/', true, 'activo')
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
select id, 'FABRICANTES DE INDUMENTARIA Y ACCESORIOS', 'FABRICANTES DE INDUMENTARIA Y ACCESORIOS', 'Bahía Blanca', null, '2915031368', null from comercios where slug = 'qualita-sport'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;
insert into sucursales (comercio_id, nombre, direccion, ciudad, telefono, whatsapp, horario)
select id, 'Teniente Farías 1378', 'Teniente Farías 1378', 'Bahía Blanca', null, '2915031368', null from comercios where slug = 'qualita-sport'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

-- Ko Sport
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('Ko Sport', 'Ko Sport', 'ko-sport', (select id from rubros where slug = 'indumentaria'), 'Ok sport, abarca todo tipo de deportes y actividades, fitness, en las que se destaca indumentaria y accesorios para entrenamiento, running, boxeo y deportes de contacto, equipamiento para gimnasios y hogar, natación, futbol, hockey, entre otras actividades.', null, '0291-4527019', 'ventas@kosport.com.ar', 'https://www.kosportventaonline.com.ar', '2916431531', 'https://www.facebook.com/kosportbahia', 'https://www.instagram.com/kosportbahia', false, '{}'::text[], 'Te financiamos hasta 12 cuotas por medio de La Mutual. (Presupuesto del Local + una orden de compra autorizada por La Mutual).', false, 1500, '15% de Descuento contado efectivo.', 'ko-sport/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/indumentaria/', true, 'activo')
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
select id, 'Saavedra 111', 'Saavedra 111', 'Bahía Blanca', '0291-4527019', '2916431531', null from comercios where slug = 'ko-sport'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

-- Baby Closet
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('Baby Closet', 'Baby Closet', 'baby-closet', (select id from rubros where slug = 'indumentaria'), 'En Babycloset vas a encontrar Ropa cómoda para niños hasta talle 12/14, prendas escolares y también ropa de bebé recién nacidos , ajuares y accesorios.', 'COMODIDAD & SONRISAS', '2916416886', 'evaherg@hotmail.com', 'https://babycloset7.mitiendanube.com', '2916416886', 'https://www.facebook.com/babyclosetsh', 'https://www.instagram.com/babycloset_sh', false, '{}'::text[], 'Te financiamos hasta 12 cuotas por medio de La Mutual. (Presupuesto del Local + una orden de compra autorizada por La Mutual).', false, 3000, '30% de Descuento contado efectivo.', 'baby-closet/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/indumentaria/', true, 'activo')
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
select id, 'COMODIDAD & SONRISAS', 'COMODIDAD & SONRISAS', 'Bahía Blanca', null, '2916416886', null from comercios where slug = 'baby-closet'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;
insert into sucursales (comercio_id, nombre, direccion, ciudad, telefono, whatsapp, horario)
select id, 'Alberdi 2163', 'Alberdi 2163', 'Bahía Blanca', null, '2916416886', null from comercios where slug = 'baby-closet'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

-- Reims Joyeros – Relojeros
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('Reims Joyeros – Relojeros', 'Reims Joyeros – Relojeros', 'reims-joyeros-relojeros', (select id from rubros where slug = 'joyerias'), 'En nuestro locales vas a encontrar todo lo relacionado en Joyería y relojería. Relojería multimarca: Citizen, Casio, Festina, Cat, Tommy, Puma, ¡entre muchas más! Fabricantes de joyería: los mejores precios en alianza y una amplia variedad de modelos. También incorporamos diferente modelos de cuchillos y cortaplumas de la línea Victorinox. Contamos con productos de regalaría, como cajas musicales, billeteras para damas y caballeros. Te esperamos, no dudes en contactarnos.', null, '0291-4545927', null, 'https://joyeriareims.mitiendanube.com/', '2914440600', 'https://es-la.facebook.com/reimsjoyeria', 'https://instagram.com/reims.joyeria', false, '{}'::text[], 'Te financiamos hasta 12 cuotas por medio de La Mutual. (Presupuesto del Local + una orden de compra autorizada por La Mutual).', false, 1500, '15% de descuento contado efectivo en Abridores.', 'reims-joyeros-relojeros/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/joyerias', true, 'activo')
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
select id, 'Brown 218', 'Brown 218', 'Bahía Blanca', '0291-4545927', '2914440600', null from comercios where slug = 'reims-joyeros-relojeros'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;
insert into sucursales (comercio_id, nombre, direccion, ciudad, telefono, whatsapp, horario)
select id, 'Donado 33', 'Donado 33', 'Bahía Blanca', '0291-4532044', '2914440900', null from comercios where slug = 'reims-joyeros-relojeros'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;
insert into sucursales (comercio_id, nombre, direccion, ciudad, telefono, whatsapp, horario)
select id, 'B. Irigoyen 360 ()', 'B. Irigoyen 360 ()', 'Punta Alta', '02932-422555', '2915060125', null from comercios where slug = 'reims-joyeros-relojeros'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

-- Zafiro Joyería y Regalería
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('Zafiro Joyería y Regalería', 'Zafiro Joyería y Regalería', 'zafiro-joyeria-y-regaleria', (select id from rubros where slug = 'joyerias'), 'En Zafiro, hace más de 25 años nos dedicamos a la joyería, relojería y decoración. Tenemos las mejores marcas en relojería como Swatch, Casio, Citizen, Tommy, Bulova, Festina y Cat entre otras; todas con garantía oficial de fábrica. Todos nuestros productos son cuidadosamente seleccionados y poseemos una amplia colección de más de 5.000 artículos en materiales de Oro 18 kilates, Plata 925 y Acero, de todos los valores, siempre con excelente calidad.', null, '0291-4523397', null, 'https://joyeriaszafiro.mitiendanube.com/password/', '2915766067', 'https://www.facebook.com/joyeriaszafiro', 'https://www.instagram.com/joyeriaszafiro/', false, '{}'::text[], 'Te financiamos hasta 12 cuotas por medio de La Mutual. (Presupuesto del Local + una orden de compra autorizada por La Mutual).', false, 3000, '30% de Descuento Contado Efectivo en Regalería.', 'zafiro-joyeria-y-regaleria/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/joyerias', true, 'activo')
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
select id, 'Alsina 342', 'Alsina 342', 'Bahía Blanca', '0291-4523397', '2915766067', null from comercios where slug = 'zafiro-joyeria-y-regaleria'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

-- S.o.s. Reciclado Express
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('S.o.s. Reciclado Express', 'S.o.s. Reciclado Express', 's-o-s-reciclado-express', (select id from rubros where slug = 'librerias'), 'Somo una empresa dedicada al reciclado de cartuchos de tinta y tóner, venta de insumos de computación e impresoras de volúmen alto. Venta de resmas, mouse, teclados, pendrives, parlantes etc.', null, '0291-4548030', null, null, '2914056345', 'https://www.facebook.com/people/Sos-reciclado-express/100063673115848/', 'https://www.instagram.com/recicladoexpress/', false, '{}'::text[], 'Te financiamos hasta 12 cuotas por medio de La Mutual. (Presupuesto del Local + una orden de compra autorizada por La Mutual).', false, 500, '5% de descuento en equipos y tecnología.', 's-o-s-reciclado-express/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/librerias/', true, 'activo')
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
select id, 'Berutti 81', 'Berutti 81', 'Bahía Blanca', '0291-4548030', '2914056345', null from comercios where slug = 's-o-s-reciclado-express'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

-- Ediciones Bahia S.A. Librería Henry
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('Ediciones Bahia S.A. Librería Henry', 'Ediciones Bahia S.A. Librería Henry', 'ediciones-bahia-s-a-libreria-henry', (select id from rubros where slug = 'librerias'), 'Textos nacionales e ingleses. Gran variedad de libros infantiles y juveniles. Novelas, Literatura, Psicología, Pedagogía, Ciencia ficción, Historia, Autoayuda y Cómics entre otros temas diversos.', null, '0291-4547975', null, 'https://www.henrylibros.com/', '2914636492', 'https://www.facebook.com/henrylibrosbahiablanca/', 'https://www.instagram.com/henrylibrosbahiablanca/', false, '{}'::text[], null, false, 1200, '12% de Descuento Contado Efectivo en textos escolares nuevos.', 'ediciones-bahia-s-a-libreria-henry/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/librerias/', true, 'activo')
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
select id, 'Alsina 27', 'Alsina 27', 'Bahía Blanca', '0291-4547975', '2914636492', null from comercios where slug = 'ediciones-bahia-s-a-libreria-henry'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

-- Ediciones Bahia S.A. Librería Don Quijote
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('Ediciones Bahia S.A. Librería Don Quijote', 'Ediciones Bahia S.A. Librería Don Quijote', 'ediciones-bahia-s-a-libreria-don-quijote', (select id from rubros where slug = 'librerias'), 'Textos nacionales e ingleses. Gran variedad de libros infantiles y juveniles. Novelas, Literatura, Psicología, Pedagogía, Ciencia ficción, Historia, Autoayuda y Cómics entre otros temas diversos.', null, '0291-4557319', 'ventas@libreriadonquijote.com.ar', 'https://www.libreriadonquijote.com.ar/', '2914742387', 'https://www.facebook.com/libreriadonquijotebahiablanca', 'https://www.instagram.com/libreriadonquijotebahiablanca/', false, '{}'::text[], null, false, 1200, '12% de Descuento Contado Efectivo en textos escolares nuevos.', 'ediciones-bahia-s-a-libreria-don-quijote/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/librerias/', true, 'activo')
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
select id, 'Fitz Roy y Brown', 'Fitz Roy y Brown', 'Bahía Blanca', '0291-4557319', '2914742387', null from comercios where slug = 'ediciones-bahia-s-a-libreria-don-quijote'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

-- La Casa del Cartucho
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('La Casa del Cartucho', 'La Casa del Cartucho', 'la-casa-del-cartucho', (select id from rubros where slug = 'librerias'), 'En la casa del Cartucho vas a encontrar todo lo relacionado en Liberia técnica, artística, comercial y empresaria. También contamos con artículos de oficinas, agendas y organizadores; computación, elementos de escrituras, insumos de impresión, resmas y papeles; etiquetas, sobres, calculadoras, portafolios, bolsos, carpetas, biblioratos; cartuchos reciclado, compatibles y originales. Recargamos cartuchos de tóner, tinta y cintas. Venta y alquiler de impresoras, atendemos todas las marcas y modelos. Contamos con servicio post-venta y reparación de todas las marcas de impresoras.', null, '0291-4882000', 'info@lacasadelcartucho.com.ar', 'https://casadelcartucho.com.ar', '2915734649', 'https://www.facebook.com/lacasa.delcartucho.7', 'https://www.instagram.com/casadelcartucho', false, '{}'::text[], 'Te financiamos hasta 12 cuotas por medio de La Mutual. (Presupuesto del Local + una orden de compra autorizada por La Mutual).', false, 1000, '10% de Descuento Contado Efectivo.', 'la-casa-del-cartucho/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/librerias/', true, 'activo')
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
select id, 'Avda. Alem 2064', 'Avda. Alem 2064', 'Bahía Blanca', '0291-4882000', null, null from comercios where slug = 'la-casa-del-cartucho'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;
insert into sucursales (comercio_id, nombre, direccion, ciudad, telefono, whatsapp, horario)
select id, 'Donado y Brown', 'Donado y Brown', 'Bahía Blanca', '0291-4501111', null, null from comercios where slug = 'la-casa-del-cartucho'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;
insert into sucursales (comercio_id, nombre, direccion, ciudad, telefono, whatsapp, horario)
select id, 'Estomba y Salta', 'Estomba y Salta', 'Bahía Blanca', '0291-4550303', null, null from comercios where slug = 'la-casa-del-cartucho'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;
insert into sucursales (comercio_id, nombre, direccion, ciudad, telefono, whatsapp, horario)
select id, '14 de Julio 391', '14 de Julio 391', 'Bahía Blanca', null, null, null from comercios where slug = 'la-casa-del-cartucho'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

-- Óptica Ver Más
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('Óptica Ver Más', 'Óptica Ver Más', 'optica-ver-mas', (select id from rubros where slug = 'opticas'), 'En Óptica Ver Más vas a encontrar la mejor calidad al mejor de precio en lentes recetados y de sol, multifocales, lentes de contacto y productos para su conservación, arreglos y más. Con 10 años de trayectoria en nuestro local vas a obtener la mejor atención personalizada y orientación para obtener siempre lo mejor del mercado, lo que está de moda y tendencias del momento. Te esperamos en nuestro local de Villa Mitre.', null, '0291-4822909', null, null, '2914360140', 'https://www.facebook.com/opticavermasvm', 'https://www.instagram.com/vermasopticavm/', false, '{}'::text[], 'Te financiamos hasta 12 cuotas por medio de la Mutual (Presupuesto del Local + una orden de compra autorizada por La Mutual).', false, 2000, '20% de descuento contado efectivo (Anteojos de Sol.)', 'optica-ver-mas/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/opticas/', true, 'activo')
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
select id, 'Castelar 1483', 'Castelar 1483', 'Bahía Blanca', '0291-4822909', '2914360140', null from comercios where slug = 'optica-ver-mas'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

-- Óptica Urban
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('Óptica Urban', 'Óptica Urban', 'optica-urban', (select id from rubros where slug = 'opticas'), 'OPTICA URBAN instalada desde 2013 se ha caracterizado por brindar atención personalizada y servicio integral a cada paciente, garantizando soluciones visuales y máximo confort. Ofrecemos gran variedad de monturas, modelos exclusivos y una extensa gama tanto en lentes oftálmicos como lentes de contacto. Contamos con equipamiento y personal adecuado para proporcionarte tus anteojos recetados en 24Hs.OPTICA URBAN es sinónimo de rapidez, calidad y respaldo.', null, '0291-4501485', 'micaelurban@hotmail.com', null, '2915272439', 'https://www.facebook.com/opticaurbanbb/', 'https://www.instagram.com/opticaurbanbb', false, '{}'::text[], 'Te financiamos hasta 12 cuotas por medio de la Mutual (Presupuesto del Local + una orden de compra autorizada por La Mutual).', false, 1000, '10% de Descuento en Lentes de Contacto, contado efectivo.', 'optica-urban/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/opticas/', true, 'activo')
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
select id, 'Estomba 228', 'Estomba 228', 'Bahía Blanca', '0291-4501485', '2915272439', null from comercios where slug = 'optica-urban'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

-- Óptica Tedesco
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('Óptica Tedesco', 'Óptica Tedesco', 'optica-tedesco', (select id from rubros where slug = 'opticas'), 'En Óptica Tedesco somos especialistas en lentes multifocales con la mejor tecnología, tenemos los mejores diseños originales en lente recetado y de sol; te brindamos la mejor atención personalizada con los mejores profesionales. Tenemos fabricación propia, en monofocales y multifocales.Te esperamos, tu consulta no nos molesta.', null, '2914231128', 'opticatedescoalem@hotmail.com', 'https://www.opticatedesco.com', '2914231128', 'https://www.facebook.com/opticatedescoalem', 'https://www.instagram.com/opticatedescobb', false, '{}'::text[], 'Te financiamos hasta 12 cuotas por medio de la Mutual (Presupuesto del Local + una orden de compra autorizada por La Mutual).', false, 2500, '25% de Descuento contado efectivo.', 'optica-tedesco/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/opticas/', true, 'activo')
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
select id, 'Avda. Alem 702', 'Avda. Alem 702', 'Bahía Blanca', null, '2914231128', null from comercios where slug = 'optica-tedesco'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

-- Óptica Grossoni
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('Óptica Grossoni', 'Óptica Grossoni', 'optica-grossoni', (select id from rubros where slug = 'opticas'), 'En Óptica Grossoni nos dedicamos a la venta de anteojos de receta monofocales, bifocales y multifocales, así como también lentes de sol y lentes de contacto descartables. Tenemos más de 35 años de trayectoria ofreciendo productos de calidad al mejor precio, adecuándonos a las modas actuales y tecnologías de vanguardia.', null, '0291-4540917', 'opticagrossoni@gmail.com', null, '2914389403', 'https://www.facebook.com/opticagrossoni%20', 'https://www.instagram.com/opticagrossoni', false, '{}'::text[], 'Te financiamos hasta 12 cuotas por medio de la Mutual (Presupuesto del Local + una orden de compra autorizada por La Mutual).', false, 3500, '35% de Descuento contado efectivo.', 'optica-grossoni/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/opticas/', true, 'activo')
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
select id, 'Estomba 688', 'Estomba 688', 'Bahía Blanca', '0291-4540917', '2914389403', null from comercios where slug = 'optica-grossoni'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

-- Óptica Horus Nees
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('Óptica Horus Nees', 'Óptica Horus Nees', 'optica-horus-nees', (select id from rubros where slug = 'opticas'), 'Óptica HORUS NEES, es una empresa innovadora con una gran trayectoria en el mercado de SOLUCIONES VISUALES, que marca la diferencia dejando su huella por:El asesoramiento y seguimiento profesional y personalizado.La calidez y cordialidad en la atención.La calidad de variedad en armazones, cristales y lentes de contacto; acorde a las necesidades y exigencias de quienes nos visitan.Lo más valioso……. Para quienes nos eligen, es que nuestro trabajo iniciado en Casanova 249 los sigue acompañando más allá de nuestro local, garantizando tranquilidad profesional y satisfacción de nuestros clientes.Nuestro compromiso…. darte la mejor versión de tu visión.', null, '2915246846', 'horus_nees@hotmail.com', null, '2915246846', 'https://www.facebook.com/opticahorusnees', 'https://www.instagram.com/opticahorusnees', false, '{}'::text[], 'Te financiamos hasta 12 cuotas por medio de la Mutual (Presupuesto del Local + una orden de compra autorizada por La Mutual).', false, 3000, '30% de Descuento contado efectivo.', 'optica-horus-nees/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/opticas/', true, 'activo')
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
select id, 'Paraguay 191', 'Paraguay 191', 'Bahía Blanca', null, '2915246846', null from comercios where slug = 'optica-horus-nees'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

-- Óptica Verdinelli
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('Óptica Verdinelli', 'Óptica Verdinelli', 'optica-verdinelli', (select id from rubros where slug = 'opticas'), 'OPTICA VERDINELLI se ha caracterizado por brindar atención personalizada y servicio integral a cada paciente, garantizando soluciones visuales y máximo confort. Ofrecemos gran variedad de monturas, modelos exclusivos y una extensa gama tanto en lentes oftálmicos como lentes de contacto. Contamos con equipamiento y personal adecuado para proporcionarte tus anteojos recetados en 24Hs.', null, '2915665917', null, null, '2915665917', 'https://www.facebook.com/share/1QYcGKt6sT/', 'https://www.instagram.com/opticaverdinelli?igsh=cHd0MGRmbGl2bXV3', false, '{}'::text[], 'Te financiamos hasta 12 cuotas por medio de la Mutual (Presupuesto del Local + una orden de compra autorizada por La Mutual).', false, 2000, '20% de Descuento en anteojos de sol contado efectivo.', 'optica-verdinelli/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/opticas/', true, 'activo')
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
select id, 'Mitre 514', 'Mitre 514', 'Bahía Blanca', null, '2915665917', null from comercios where slug = 'optica-verdinelli'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

-- Óptica Gold
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('Óptica Gold', 'Óptica Gold', 'optica-gold', (select id from rubros where slug = 'opticas'), 'En Óptica Gold te ofrecemos *Anteojos recetados en 1 hora!*Para todas las edades y necesidades.*Multifocales, Bifocales, Blue. *Gran variedad de modelos y precios.*Todos los medios de pago.', null, '2914182113', 'mecamacho1985@gmail.com', null, '2914182113', 'https://www.facebook.com/profile.php?id=61567778763958%20', 'https://www.instagram.com/optica.gold.bahia', false, '{}'::text[], 'Te financiamos hasta 12 cuotas por medio de la Mutual (Presupuesto del Local + una orden de compra autorizada por La Mutual).', false, 1500, '15% de Descuento en lentes de sol contado efectivo.', 'optica-gold/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/opticas/', true, 'activo')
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
select id, 'Roca 170', 'Roca 170', 'Bahía Blanca', null, '2914182113', null from comercios where slug = 'optica-gold'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

-- Óptica Alem
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('Óptica Alem', 'Óptica Alem', 'optica-alem', (select id from rubros where slug = 'opticas'), 'Somos especialistas en lente multifocales con la mejor tecnología, tenemos los mejores diseños originales en lente recetado y de sol; te brindamos la mejor atención personalizada con los mejores profesionales. Tenemos fabricación propia, en monofocales y multifocales. Te esperamos, tu consulta no nos molesta.', null, '2914655109', 'opticatedescoalem@hotmail.com', 'https://www.opticatedesco.com', '2914655109', 'https://www.facebook.com/opticatedescoalem', 'https://www.instagram.com/opticatedescobb', false, '{}'::text[], 'Te financiamos hasta 12 cuotas por medio de la Mutual (Presupuesto del Local + una orden de compra autorizada por La Mutual).', false, 2500, '25% de Descuento contado efectivo.', 'optica-alem/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/opticas/', true, 'activo')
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
select id, 'Avda. Alem 2215', 'Avda. Alem 2215', 'Bahía Blanca', null, '2914655109', null from comercios where slug = 'optica-alem'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

-- Óptica Exclusiva Zeiss
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('Óptica Exclusiva Zeiss', 'Óptica Exclusiva Zeiss', 'optica-exclusiva-zeiss', (select id from rubros where slug = 'opticas'), 'Somos especialistas en lente multifocales con la mejor tecnología, tenemos los mejores diseños originales en lente recetado y de sol; te brindamos la mejor atención personalizada con los mejores profesionales. Tenemos fabricación propia, en monofocales y multifocales. Te esperamos, tu consulta no nos molesta.', null, '2914772021', 'opticaexclusivazeissbb@gmail.com', 'https://www.opticatedesco.com', '2914772021', 'https://www.facebook.com/profile.php?id=61583991017894', 'https://www.instagram.com/opticaexclusiva.bb', false, '{}'::text[], 'Te financiamos hasta 12 cuotas por medio de la Mutual (Presupuesto del Local + una orden de compra autorizada por La Mutual).', false, 2500, '25% de Descuento contado efectivo.', 'optica-exclusiva-zeiss/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/opticas/', true, 'activo')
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
select id, 'Soler 173', 'Soler 173', 'Bahía Blanca', null, '2914772021', null from comercios where slug = 'optica-exclusiva-zeiss'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

-- Tartaglia Christian Ignacio Odontólogo
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('Tartaglia Christian Ignacio Odontólogo', 'Tartaglia Christian Ignacio Odontólogo', 'tartaglia-christian-ignacio-odontologo', (select id from rubros where slug = 'profesionales'), 'Dedicado desde hace más de 14 años al cuidado de la salud de tu familia. Te ofrecemos una atención personalizada y de alto nivel ya que en nuestros consultorios contamos con tecnología de última generación para atender las necesidades de nuestros pacientes, cumpliendo con estándares de calidad internacional. Te esperamos….', null, '2915091602', null, null, '2915091602', 'https://www.facebook.com/people/Christian-Ignacio-Tartaglia/100008772131411', null, false, '{}'::text[], 'Te financiamos hasta 12 cuotas todos los productos por medio de La Mutual. (Presupuesto del Local + una orden de compra autorizada por La Mutual).', false, null, null, 'tartaglia-christian-ignacio-odontologo/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/profesionales/', true, 'activo')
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
select id, 'TARTAGLIA CHRISTIAN I. ODONTÓLOGO', 'TARTAGLIA CHRISTIAN I. ODONTÓLOGO', 'Bahía Blanca', null, '2915091602', null from comercios where slug = 'tartaglia-christian-ignacio-odontologo'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;
insert into sucursales (comercio_id, nombre, direccion, ciudad, telefono, whatsapp, horario)
select id, 'Saavedra 299', 'Saavedra 299', 'Bahía Blanca', null, '2915091602', null from comercios where slug = 'tartaglia-christian-ignacio-odontologo'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

-- Dr. Matías Fernández
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('Dr. Matías Fernández', 'Dr. Matías Fernández', 'dr-matias-fernandez', (select id from rubros where slug = 'profesionales'), 'En nuestro estudio brindamos asistencia y asesoramiento jurídico integral poniendo todos nuestros recursos y conocimiento al servicio del cliente, procurando dar una respuesta eficaz frente a sus inquietudes, obrando con la mayor responsabilidad y compromiso. Atendemos cuestiones de índole laboral, accidentes de trabajos, daños y perjuicios, civiles y comerciales, familia y sucesiones. No dude en consultarnos.', 'ASESORAMIENTO - JURÍDICO', '2914711455', null, null, '2914711455', null, null, false, '{}'::text[], null, false, null, null, 'dr-matias-fernandez/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/profesionales/', true, 'activo')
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
select id, 'Ingeniero Luiggi 87', 'Ingeniero Luiggi 87', 'Bahía Blanca', null, '2914711455', null from comercios where slug = 'dr-matias-fernandez'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

-- Dra. María Victoria Muguerza
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('Dra. María Victoria Muguerza', 'Dra. María Victoria Muguerza', 'dra-maria-victoria-muguerza', (select id from rubros where slug = 'profesionales'), 'Estudio orientado a brindar integrales con mayor eficacia y celeridad, teniendo como prioridad la necesidad del cliente. Te ofrecemos asistencia y asesoramiento en materia de régimen jurídico del automotor, civil, comercial, laboral y sucesiones.', 'ABOGADA', '2915770881', 'victoriamuguerza@hotmail.com', null, '2915770881', null, null, false, '{}'::text[], 'Te financiamos hasta 12 cuotas por medio de la Mutual (Presupuesto del Estudio + una orden de compra autorizada por La Mutual).', false, null, null, 'dra-maria-victoria-muguerza/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/profesionales/', true, 'activo')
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
select id, 'ABOGADA', 'ABOGADA', 'Bahía Blanca', null, '2915770881', null from comercios where slug = 'dra-maria-victoria-muguerza'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;
insert into sucursales (comercio_id, nombre, direccion, ciudad, telefono, whatsapp, horario)
select id, 'Brown 371', 'Brown 371', 'Bahía Blanca', null, '2915770881', null from comercios where slug = 'dra-maria-victoria-muguerza'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

-- Vgs Odontología
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('Vgs Odontología', 'Vgs Odontología', 'vgs-odontologia', (select id from rubros where slug = 'profesionales'), 'Atención odontológica integral; brindamos todas las especialidades:Rehabilitación oral, prótesis, estética dental, arreglo de caries, implantología, odontopediatría, endodoncia, cirugía, ortodoncia.Esperamos tu consulta al 2914433217.Financiación y planes de pago a tu medida.Calidad y protocolos de bioseguridad acordes a las normas vigentes covid-19.', null, '2914433217', null, null, '2914433217', null, null, false, '{}'::text[], 'Te financiamos hasta 12 cuotas por medio de la Mutual (Presupuesto del Consultorio + una orden de compra autorizada por La Mutual).', false, null, null, 'vgs-odontologia/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/profesionales/', true, 'activo')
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
select id, 'Alsina 184 P1 Of. 8 Galería Santa Fe', 'Alsina 184 P1 Of. 8 Galería Santa Fe', 'Bahía Blanca', null, '2914433217', null from comercios where slug = 'vgs-odontologia'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

-- Rigoglio Juárez
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('Rigoglio Juárez', 'Rigoglio Juárez', 'rigoglio-juarez', (select id from rubros where slug = 'profesionales'), 'Consultorio Odontológico Integral. Atendemos todas las especialidades odontológicas para el tratamiento de niños y adultos.Odontología general: Estética, Cirugía, Blanqueamiento, Limpieza dental, Odontogeriatría, Prótesis, Odontopediatría, Ortodoncia y Ortopedia.Contamos con el nuevo servicio de Teleconsulta vía WhatsApp para nuestros pacientes y así evitar la circulación!!!', 'ODONTÓLOGOS', '0291-4521218', null, null, '2915109719', null, null, false, '{}'::text[], 'Te financiamos hasta 12 cuotas por medio de la Mutual (Presupuesto del Consultorio + una orden de compra autorizada por La Mutual).', false, null, null, 'rigoglio-juarez/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/profesionales/', true, 'activo')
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
select id, 'ODONTÓLOGOS', 'ODONTÓLOGOS', 'Bahía Blanca', null, '2915109719', null from comercios where slug = 'rigoglio-juarez'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;
insert into sucursales (comercio_id, nombre, direccion, ciudad, telefono, whatsapp, horario)
select id, 'Terrada 846', 'Terrada 846', 'Bahía Blanca', '0291-4521218', '2915109719', null from comercios where slug = 'rigoglio-juarez'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

-- Laura Cohen
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('Laura Cohen', 'Laura Cohen', 'laura-cohen', (select id from rubros where slug = 'profesionales'), 'Contamos con más de 15 años de experiencia inculcando hábitos saludables a cada paciente. Planes personalizados, objetivos cortos y realizables.Contamos tratamiento nutricional mensual (se abona el mes adelantado, incluye 1er consulta y control a los 15 días no reprogramable). También podes acceder a la Consulta particular (abonas por consulta). * 1er consulta incluye: anamnesis nutricional, antropometría, plan alimentario personalizado y acceso a una aplicación que usarán durante todo el tratamiento (opcional) * Los controles incluyen: antropometría nuevamente, interpretación de resultados y planteamiento de objetivos para la nueva visita, ajuste del plan alimentario cuando el profesional lo considere pertinente. El tratamiento incluye: anamnesis, antropometría, plan alimentario personalizado y una app como herramienta de trabajo para seguir tu evolución.', 'CONSULTORIO - NUTRICIONAL', '2914186313', 'laucohcba@gmail.com', null, '2914186313', 'https://www.facebook.com/profile.php?id=100064000846217', 'https://www.instagram.com/Laura.consultorio.nutricional', false, '{}'::text[], null, false, 3000, '30% de descuento contado efectivo mes adelantado.', 'laura-cohen/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/profesionales/', true, 'activo')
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
select id, 'NUTRICIONAL', 'NUTRICIONAL', 'Bahía Blanca', null, '2914186313', null from comercios where slug = 'laura-cohen'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;
insert into sucursales (comercio_id, nombre, direccion, ciudad, telefono, whatsapp, horario)
select id, 'Principal', null, 'Bahía Blanca', null, '2914186313', null from comercios where slug = 'laura-cohen'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

-- Consultorio Dental
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('Consultorio Dental', 'Consultorio Dental', 'consultorio-dental', (select id from rubros where slug = 'profesionales'), 'Atención en niños, diagnóstico, prevención, restauración, coronas y ortopedia. Adultos blanqueamiento, limpiezas, restauraciones y rehabilitación.', 'DRA. GABRIELA M. FLORES', '2914636769', 'odontogab34@gmail.com', null, '2914636769', null, null, false, '{}'::text[], 'Te financiamos hasta 12 cuotas por medio de la Mutual (Presupuesto del Consultorio + una orden de compra autorizada por La Mutual).', false, null, null, 'consultorio-dental/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/profesionales/', true, 'activo')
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
select id, 'DRA. GABRIELA M. FLORES', 'DRA. GABRIELA M. FLORES', 'Bahía Blanca', null, '2914636769', null from comercios where slug = 'consultorio-dental'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;
insert into sucursales (comercio_id, nombre, direccion, ciudad, telefono, whatsapp, horario)
select id, 'General Paz 234', 'General Paz 234', 'Bahía Blanca', null, '2914636769', null from comercios where slug = 'consultorio-dental'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

-- Gestoría Bahía
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('Gestoría Bahía', 'Gestoría Bahía', 'gestoria-bahia', (select id from rubros where slug = 'profesionales'), 'GESTORIA AUTOMOTOR • Transferencias• Posesiones• Infracciones • Secuestros• Sellados• Duplicado de chapa/título/cédula• Altas y bajas de motor• Homologación • Verificación a domicilio • Documentación certificada Todo tipo de trámites automotor (incluye autos, motos, camioneta camiones, maquinaria agrícola etc.) GESTORIA NÁUTICA • Transferencia • Inscripción • Deudas• Preparación de carpetas GESTORÍA INMOBILIARIA Asesoría, consultas y presupuesto a asociados sin costo, ni compromiso.', 'AUTOMOTOR, NÁUTICA E INMOBILIARIA', '2914410784', null, null, '2914410784', 'https://www.facebook.com/gestiones.ml.7', 'https://www.instagram.com/bahiagestoriadelautomotor', false, '{}'::text[], 'Te financiamos hasta 12 cuotas por medio de la Mutual (Presupuesto del Consultorio + una orden de compra autorizada por La Mutual).', false, 1500, '15% de descuento contado efectivo en honorarios.', 'gestoria-bahia/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/profesionales/', true, 'activo')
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
select id, 'AUTOMOTOR, NÁUTICA E INMOBILIARIA', 'AUTOMOTOR, NÁUTICA E INMOBILIARIA', 'Bahía Blanca', null, '2914410784', null from comercios where slug = 'gestoria-bahia'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;
insert into sucursales (comercio_id, nombre, direccion, ciudad, telefono, whatsapp, horario)
select id, 'E INMOBILIARIA', 'E INMOBILIARIA', 'Bahía Blanca', null, '2914410784', null from comercios where slug = 'gestoria-bahia'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;
insert into sucursales (comercio_id, nombre, direccion, ciudad, telefono, whatsapp, horario)
select id, 'Villarino 1888', 'Villarino 1888', 'Bahía Blanca', null, '2914410784', null from comercios where slug = 'gestoria-bahia'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

-- Dra. Aguilar Paula Lorena
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('Dra. Aguilar Paula Lorena', 'Dra. Aguilar Paula Lorena', 'dra-aguilar-paula-lorena', (select id from rubros where slug = 'profesionales'), 'Dra. Paula Lorena Aguilar – Abogada Tomo XIII – Folio 37 CABB Abogada egresada de la Facultad de Ciencias Jurídicas y Sociales de la Universidad Nacional de La Plata, con posgrado en Derecho de Familia, Infancia y Adolescencia (Universidad Nacional del Sur) y formación como Abogada del Niño (CIJUS – UNS). Con más de quince años de ejercicio profesional, brindando asesoramiento, orientación y representación legal en diversas áreas del derecho, con compromiso, experiencia y atención personalizada para la defensa de sus derechos. DERECHO DE FAMILIADivorcios.Compensación económica.División de bienes.CUOTAS ALIMENTARIASReclamo de cuota alimentaria.Aumento, disminución o cese.Reclamos de alimentos contra los abuelos.Ejecución de cuotas atrasadas y devengadasAcuerdos alimentarios. SUCESIONESTrámites sucesorios ab intestato.Sucesiones testamentarias.Declaratoria de herederos.Partición y adjudicación de bienes.Adjudicación por tracto abreviado. CONTRATOS Y COMPRAVENTASRedacción, revisión y reclamos por incumplimiento de contratos, boletos de compraventa y locaciones. RECLAMOS LABORALES Y ACCIDENTES (ART)Despidos.Diferencias salariales.Reclamos laborales.Accidentes de Trabajo (ART). RECLAMOS ANTE COMPAÑÍAS DE SEGUROReclamos por siniestros, daños, incumplimientos de pólizas y cobertura de seguros. AMPAROS DE SALUDReclamos ante obras sociales, prepagas y organismos públicos por coberturas, prestaciones, medicación y tratamientos. DAÑOS Y PERJUICIOSReclamos por daños ocasionados en accidentes de tránsito, incumplimientos contractuales, daños materiales o morales que generen un perjuicio económico o personal. ACCIONES Y RECLAMOSDesalojos.Cobro de alquileres.Juicios ejecutivos.Prescripción adquisitiva.Nulidad de actos jurídicos.Reclamos administrativos.', 'ABOGADA', '2914078103', 'abogadapaulaaguilar@gmail.com', null, '2914078103', null, null, false, '{}'::text[], 'Te financiamos hasta 12 cuotas por medio de la Mutual (Presupuesto del Consultorio + la autorización emitida por la Mutual).', false, null, null, 'dra-aguilar-paula-lorena/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/profesionales/', true, 'activo')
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
select id, 'ABOGADA', 'ABOGADA', 'Bahía Blanca', null, '2914078103', null from comercios where slug = 'dra-aguilar-paula-lorena'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;
insert into sucursales (comercio_id, nombre, direccion, ciudad, telefono, whatsapp, horario)
select id, 'Holdich 105', 'Holdich 105', 'Bahía Blanca', null, '2914078103', null from comercios where slug = 'dra-aguilar-paula-lorena'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

-- Nancy Figueroa Masajes – Reflexología
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('Nancy Figueroa Masajes – Reflexología', 'Nancy Figueroa Masajes – Reflexología', 'nancy-figueroa-masajes-reflexologia', (select id from rubros where slug = 'salud-belleza'), 'En Nuestra sala te brindamos terapias para el bienestar, masajes, reflexología podal, reflexología facial y craneal, armonización con péndulo, reiki, sesiones y cursos.', null, '2914238943', 'figueroa84@gmail.com', null, '2914238943', 'https://www.facebook.com/reflex.bahia', 'https://www.instagram.com/nancyfigueroaterapiasholistic', false, '{}'::text[], null, false, 2000, '20% de Descuento contado efectivo.', 'nancy-figueroa-masajes-reflexologia/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/salud', true, 'activo')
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
select id, 'NANCY FIGUEROAMASAJES – REFLEXOLOGÍA', 'NANCY FIGUEROAMASAJES – REFLEXOLOGÍA', 'Bahía Blanca', null, '2914238943', null from comercios where slug = 'nancy-figueroa-masajes-reflexologia'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;
insert into sucursales (comercio_id, nombre, direccion, ciudad, telefono, whatsapp, horario)
select id, 'Lavalle 84 Piso 5 Dto. B', 'Lavalle 84 Piso 5 Dto. B', 'Bahía Blanca', null, '2914238943', null from comercios where slug = 'nancy-figueroa-masajes-reflexologia'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

-- Sis Ortopedia
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('Sis Ortopedia', 'Sis Ortopedia', 'sis-ortopedia', (select id from rubros where slug = 'salud-belleza'), 'En nuestro Local vas a encontrar toda la línea de neoprene; fajas ballenadas lumbosacra, post parto, medias terapéuticas para damas y caballeros, toda la Línea de silicona, nebulizadores, tensiómetros, bastones regulables, trípodes, elevadores de inodoro, sillas de ruedas, calzados para damas anatómicos y muchos artículos más.', null, '0291-4514338', 'info@ortopediasis.com.ar', 'http://www.ortopediasis.com.ar', '2914421377', 'https://www.facebook.com/OrtopediaSis', 'https://www.instagram.com/ortopediasis/', false, array['Hasta 12 cuotas por medio de la Mutual (Presupuesto del local + una Orden de compras Autorizada por la Mutual)']::text[], null, false, 1500, '15% de Descuento contado efectivo en plantillas ortopédicas.', 'sis-ortopedia/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/salud', true, 'activo')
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
select id, 'SISORTOPEDIA', 'SISORTOPEDIA', 'Bahía Blanca', null, '2914421377', null from comercios where slug = 'sis-ortopedia'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;
insert into sucursales (comercio_id, nombre, direccion, ciudad, telefono, whatsapp, horario)
select id, 'San Martín 448', 'San Martín 448', 'Bahía Blanca', '0291-4514338', '2914421377', null from comercios where slug = 'sis-ortopedia'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

-- Evolución Tu Salón
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('Evolución Tu Salón', 'Evolución Tu Salón', 'evolucion-tu-salon', (select id from rubros where slug = 'salud-belleza'), 'En Evolución Tu Salón trabajamos con productos L’oreal Professionnel. Realizamos diferentes servicios:Corte Masculino, Corte Femenino, Niños.Coloración, Distintos tipos de mechas, color en hombres.Barbería Y Manicuría.Incorporamos tecnología e innovación, para que su estadía en el salón sea única.Trabajamos en esta profesión hace 11 y 20 años, capacitándonos constantemente en últimas tendencias, para brindar lo mejor de nosotros a nuestros clientes. Lo más importante… Amamos lo que hacemos. Cristian y Leticia', null, '2915134525', 'evoluciontusalon@gmail.com', null, '2915134525', 'https://www.facebook.com/leticiaguirre.cristiancecchini', 'https://www.instagram.com/evolucion.tusalon', false, '{}'::text[], null, false, 1500, '15% de Descuento contado efectivo en Manicuría.', 'evolucion-tu-salon/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/salud', true, 'activo')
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
select id, 'EVOLUCIÓNTU SALÓN', 'EVOLUCIÓNTU SALÓN', 'Bahía Blanca', null, '2915134525', null from comercios where slug = 'evolucion-tu-salon'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;
insert into sucursales (comercio_id, nombre, direccion, ciudad, telefono, whatsapp, horario)
select id, 'Dorrego 480', 'Dorrego 480', 'Bahía Blanca', null, '2915134525', null from comercios where slug = 'evolucion-tu-salon'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

-- Ariel’s Técnico en Pedicuría
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('Ariel’s Técnico en Pedicuría', 'Ariel’s Técnico en Pedicuría', 'ariel-s-tecnico-en-pedicuria', (select id from rubros where slug = 'salud-belleza'), 'Te ofrecemos el corte correcto de uñas; pulido por engrosamiento; remoción y limpieza de cutículas, hiperqueratosis (callos y durezas); torno para nivelar, purificar y suavizar el pie. Y para una terminación óptima se realizan masajes pédicos con cremas hidratantes para cada tipo cutáneo. También tratamos las siguientes patologías:', null, '2914050920', null, null, '2914050920', 'https://www.facebook.com/profile.php?id=100041208843435', 'https://www.instagram.com/arielariel667', false, '{}'::text[], null, false, 2500, '25% de Descuento contado efectivo.', 'ariel-s-tecnico-en-pedicuria/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/salud', true, 'activo')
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
select id, 'ARIEL’STÉCNICO EN PEDICURÍA', 'ARIEL’STÉCNICO EN PEDICURÍA', 'Bahía Blanca', null, '2914050920', null from comercios where slug = 'ariel-s-tecnico-en-pedicuria'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;
insert into sucursales (comercio_id, nombre, direccion, ciudad, telefono, whatsapp, horario)
select id, 'Viamonte 1035', 'Viamonte 1035', 'Bahía Blanca', null, '2914050920', null from comercios where slug = 'ariel-s-tecnico-en-pedicuria'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

-- Peluquería Personal
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('Peluquería Personal', 'Peluquería Personal', 'peluqueria-personal', (select id from rubros where slug = 'salud-belleza'), 'En Peluquería Personal, se atiende damas caballeros y niños; realizamos cortes de avanzada y navaja; tintura, mechas, reflejos, nutriciones, shocks keratínicos, alisados, caída de cabello.Nuestros cursos tienen un descuento especial porque se dictan los dos en uno (cortes para caballeros y damas), son personalizados e incluimos el reconocimiento de productos, diagnostico de tintura; como hacer extensiones y colocar las cortinas.', null, '2915107441', null, null, '2915107441', 'https://www.facebook.com/pelupersonalbb', null, false, '{}'::text[], null, false, 5000, '50% de Descuento contado efectivo en cursos de peluquería, barbería y perfeccionamiento.', 'peluqueria-personal/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/salud', true, 'activo')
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
select id, 'Cervantes 433', 'Cervantes 433', 'Bahía Blanca', null, '2915107441', null from comercios where slug = 'peluqueria-personal'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

-- Salón Impronta
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('Salón Impronta', 'Salón Impronta', 'salon-impronta', (select id from rubros where slug = 'salud-belleza'), 'Si todavía no encontraste la IMPRONTA que te diferencia del resto, estamos seguros de que en nuestro salón podés lograrlo. Los barberos que conforman nuestro equipo se capacitan bajo las últimas tendencias para entregarte cada día un mejor resultado. Si estás buscando trabajar en tu imagen personal tenés que conocer SALÓN IMPRONTA.Estacionamiento gratuito y privado para que puedas relajar al 100%.Asesoramiento gratuito para encontrar el mejor estilo que se adapte a tus necesidades.Buena onda y la mejor energía garantizadas y nos caracterizamos por el respeto, la empatía y la dedicación.', null, '2915277592', 'importasalon@gmail.com', 'http://salonimpronta.com', '2915277592', 'https://www.facebook.com/profile.php?id=100086906057073', 'https://www.instagram.com/improntasalon', false, '{}'::text[], null, false, 1000, '10% de Descuento contado efectivo en artículos para el cabello.', 'salon-impronta/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/salud', true, 'activo')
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
select id, 'Casanova 119', 'Casanova 119', 'Bahía Blanca', null, '2915277592', null from comercios where slug = 'salon-impronta'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

-- Farmacia Huici Retman
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('Farmacia Huici Retman', 'Farmacia Huici Retman', 'farmacia-huici-retman', (select id from rubros where slug = 'salud-belleza'), 'Somos una Farmacia Joven en continuo desarrollo, atendida por personal farmacéutico formado para la mejor atención, entendiendo que nuestro rol es una extensión del sistema sanitario.Contamos con amplio portfolio de productos médicos, accesorios y perfumería. Estamos aliados a las droguerías más grandes del país; locales, provinciales y nacionales, lo que nos da la posibilidad de conseguir cualquier producto solicitado.', null, '0291-4500061', 'farmaciahuici@gmail.com', null, '2914625456', null, 'https://www.instagram.com/farmaciahuiciretman', false, '{}'::text[], null, false, 2000, '20% de Descuento contado efectivo en farmacia (Medicamentos de venta libre).', 'farmacia-huici-retman/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/salud', true, 'activo')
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
select id, 'Sarmiento 752', 'Sarmiento 752', 'Bahía Blanca', '0291-4500061', '2914625456', null from comercios where slug = 'farmacia-huici-retman'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

-- Farmacia Chistik
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('Farmacia Chistik', 'Farmacia Chistik', 'farmacia-chistik', (select id from rubros where slug = 'salud-belleza'), 'Farmacia Chistik es protagonista en el ámbito de la salud de la ciudad de Bahía Blanca gracias su capital humano, conformado por 15 personas dedicadas plenamente a la satisfacción del cliente. La excelencia de servicio, la responsabilidad y la vocación de pensar en la gente definen la propuesta de valor de nuestra empresa. Las mejores prácticas guían nuestro trabajo para superar las expectativas de los pacientes, responder a sus necesidades y fortalecer su confianza en nuestra atención. Ejerciendo a diario estos lineamientos, sujetos a nuestro Código de Ética y a los valores de honestidad, lealtad, respeto y transparencia.', null, '08003331896', 'perfumeria@farmaciachistik.com', 'https://farmaciachistik.com', '2915361754', 'https://www.facebook.com/farmaciachistik', 'https://www.instagram.com/chistikperfumeria', false, '{}'::text[], null, false, 2000, '20% de Descuento contado efectivo en farmacia (Medicamentos de venta libre).', 'farmacia-chistik/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/salud', true, 'activo')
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
select id, 'Principal', null, 'Bahía Blanca', '08003331896', '2915361754', null from comercios where slug = 'farmacia-chistik'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

-- Consultorio de Estética Regenerativa
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('Consultorio de Estética Regenerativa', 'Consultorio de Estética Regenerativa', 'consultorio-de-estetica-regenerativa', (select id from rubros where slug = 'salud-belleza'), 'TRATAMIENTOS: * PLASMA RICO EN PLAQUETAS (PRP- DERMAPEN)- Opciones FACIAL- CAPILAR – CORPORALNuestras plaquetas sanguíneas contienen factores de crecimiento que por medio de la bioestimulación permite; aumentar el grosor de la piel -regeneración celular- producción de colágeno y elastina- mejorar la calidad y textura del cabello – detener la caída.Es autologo, ya que en el procedimiento se obtiene a través de una extracción de sangre del propio paciente. Obteniendo un producto activo biológico. * RADIOFRECUENCIA FACIALEsta técnica favorece la regeneración de colágeno, mejora la circulación, elimina toxinas, obteniendo una piel más firme, elástica, luminosa y tonificada de arrugas y surcos obteniendo un efecto lifting en cuello, cara y ojeras.', null, '2915664350', 'roxana.palacio@yahoo.com.ar', null, '2915664350', 'https://www.facebook.com/cosmiatra.tamaraheguilen', 'https://www.instagram.com/cosmiatra.tamaraheguilen', false, array['Hasta 12 cuotas por medio de la Mutual (Presupuesto del local + una Orden de compras Autorizada por la Mutual).']::text[], null, false, 2000, '20% de Descuento contado efectivo.', 'consultorio-de-estetica-regenerativa/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/salud', true, 'activo')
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
select id, 'CONSULTORIO DE ESTÉTICAREGENERATIVA', 'CONSULTORIO DE ESTÉTICAREGENERATIVA', 'Bahía Blanca', null, '2915664350', null from comercios where slug = 'consultorio-de-estetica-regenerativa'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;
insert into sucursales (comercio_id, nombre, direccion, ciudad, telefono, whatsapp, horario)
select id, 'Caronti 496', 'Caronti 496', 'Bahía Blanca', null, '2915664350', null from comercios where slug = 'consultorio-de-estetica-regenerativa'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

-- Liber-arte Cosmiatría y Esteticista
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('Liber-arte Cosmiatría y Esteticista', 'Liber-arte Cosmiatría y Esteticista', 'liber-arte-cosmiatria-y-esteticista', (select id from rubros where slug = 'salud-belleza'), 'Cuidate y deja que te cuidemos con nuestros servicios y diagnósticos personalizados. Con la utilización de productos aprobados por la ANMAT. Tratamientos que encontrarás en nuestro gabinete:-Reductores y reafirmantes-Electrodos-Lipolaser-Detox corporal y facial-Limpieza profunda-Dermaplaning-Dermapen-Hidratación de labios-Depilación definitiva ambos sexos (tratamiento indoloro, notas los cambios en la primer sesión y no utilizamos gel).', null, '2914494442', null, null, '2914494442', 'https://www.facebook.com/profile.php?id=100063777278798', 'https://www.instagram.com/estetica_liberarte', false, array['Hasta 12 cuotas por medio de la Mutual (Presupuesto del local + una Orden de compras Autorizada por la Mutual).']::text[], null, false, 2000, '20% de Descuento contado efectivo.', 'liber-arte-cosmiatria-y-esteticista/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/salud', true, 'activo')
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
select id, 'LIBER-ARTECOSMIATRÍA Y ESTETICISTA', 'LIBER-ARTECOSMIATRÍA Y ESTETICISTA', 'Bahía Blanca', null, null, null from comercios where slug = 'liber-arte-cosmiatria-y-esteticista'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;
insert into sucursales (comercio_id, nombre, direccion, ciudad, telefono, whatsapp, horario)
select id, 'Güemes 2307', 'Güemes 2307', 'Bahía Blanca', null, '2914494442', null from comercios where slug = 'liber-arte-cosmiatria-y-esteticista'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

-- Víctor Adrián Salón de Belleza
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('Víctor Adrián Salón de Belleza', 'Víctor Adrián Salón de Belleza', 'victor-adrian-salon-de-belleza', (select id from rubros where slug = 'salud-belleza'), 'Servicios: Peluquería Unisex, Niños.Barbería.Colorimetría Técnica.Permanentes Peinados y Maquillaje para eventos. Cosmetología:Tratamiento Capilar (Pérdida de Cabello).Tratamiento de Acné con extracciones y Alta Frecuencia.Tratamiento Rosácea.Tratamiento Antiage y Radiofrecuencia Tratamiento con Dermapen. Limpiezas Faciales y armado de rutinas.Lifting de Pestañas Perfilado de Cejas y coloración.Pixelado de Cejas', null, '2914313325', 'constante.victor@hotmail.com', null, '2914313325', 'https://www.facebook.com/victor.constantetralma', 'https://www.instagram.com/victoradrianpeluqueria', false, array['Hasta 12 cuotas por medio de la Mutual (Presupuesto del local + una Orden de compras Autorizada por la Mutual).']::text[], null, false, 1000, '10% de Descuento contado efectivo.', 'victor-adrian-salon-de-belleza/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/salud', true, 'activo')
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
select id, 'VÍCTOR ADRIÁNSALÓN DE BELLEZA', 'VÍCTOR ADRIÁNSALÓN DE BELLEZA', 'Bahía Blanca', null, null, null from comercios where slug = 'victor-adrian-salon-de-belleza'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;
insert into sucursales (comercio_id, nombre, direccion, ciudad, telefono, whatsapp, horario)
select id, 'Enrique Julio 1258', 'Enrique Julio 1258', 'Bahía Blanca', null, '2914313325', null from comercios where slug = 'victor-adrian-salon-de-belleza'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

-- Farmacia Medrano
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('Farmacia Medrano', 'Farmacia Medrano', 'farmacia-medrano', (select id from rubros where slug = 'salud-belleza'), 'En el año 1922 abre sus puertas en O’Higgins 71 Farmacia Simón.En 1939 pasa a llamarse “Farmacia Medrano” bajo la Dirección técnica de Miguel A. Medrano, hermano del fundador Nicéforo S. Medrano. En 1977 la Dirección técnica pasa a nombre de Juan C. Medrano. En el 2003 a la fecha asume la Dirección Técnica Patricia Medrano.En la actualidad 5 locales que comprenden la farmacia, cuentan con un mostrador para atender a ocho personas al mismo tiempo. Atendemos todas las Obras Sociales, colocamos inyectables y contamos con un reconocido laboratorio de preparación de recetas magistrales. Son más de 100 años atendiendo al público en la misma ubicación.', null, '2914423294', 'farmaciamedrano@yahoo.com.ar', null, '2914423294', 'https://www.facebook.com/medranofb', null, false, '{}'::text[], null, false, 2000, '20% de Descuento contado efectivo en Farmacia.(Recetas Autorizadas Por la Obra Social “OSCHOCA” Y La Mutual)', 'farmacia-medrano/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/salud', true, 'activo')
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
select id, 'O’Higgins 71', 'O’Higgins 71', 'Bahía Blanca', null, '2914423294', null from comercios where slug = 'farmacia-medrano'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

-- Europie
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('Europie', 'Europie', 'europie', (select id from rubros where slug = 'salud-belleza'), 'Con más de 15 años de experiencia, llega a Bahía Blanca Europie, un sistema de alta tecnología para hacer analices de la pisada, donde se pueden identificar factores de riesgo para prevenir lesiones asociadas a los pies. Con los resultados que arrojan las cuatros pruebas (Análisis estático de la pisada con baropodómetro, Análisis dinámico de la pisada con baropodómetro, Análisis postural mediante videografía y Escáner plantar mediante podoscanner) se indican las ortesis (plantillas). Nuestras plantillas son computarizadas y diseñadas según la necesidad de cada paciente.La Evaluación nos permite detectar asimetrías y posibles factores de riesgos. Hacer un diagnóstico a tiempo nos da la posibilidad de tener mayor éxito en el tratamiento.La Calidad de los materiales utilizado es fundamental para asegurar mayor vida útil de las plantillas.Si sentís dolor en los pies, tobillos, rodillas, caderas o columna esto puede ayudarte.', 'PLANTILLAS COMPUTARIZADAS PERSONALIZADAS', '2915329082', null, 'https://europie.com.ar%20', '2915329082', null, 'https://www.instagram.com/europie.bahiablanca', false, array['Hasta 12 cuotas por medio de la Mutual (Presupuesto del local + una Orden de compras Autorizada por la Mutual).']::text[], null, false, 1500, '15% de Descuento contado efectivo en Plantillas.', 'europie/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/salud', true, 'activo')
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
select id, 'EUROPIEPLANTILLAS COMPUTARIZADAS PERSONALIZADAS', 'EUROPIEPLANTILLAS COMPUTARIZADAS PERSONALIZADAS', 'Bahía Blanca', null, '2915329082', null from comercios where slug = 'europie'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;
insert into sucursales (comercio_id, nombre, direccion, ciudad, telefono, whatsapp, horario)
select id, 'Zelarrayán 2047', 'Zelarrayán 2047', 'Bahía Blanca', null, '2915329082', null from comercios where slug = 'europie'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

-- Heat N Cold Refrigeraciones
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('Heat N Cold Refrigeraciones', 'Heat N Cold Refrigeraciones', 'heat-n-cold-refrigeraciones', (select id from rubros where slug = 'servicios'), 'Lamentablemente por el momento no hay convenios vigentes.Estamos trabajando para acercarte muy pronto nuevas propuestas en este rubro.', null, '2914125312', null, null, '2914125312', 'https://www.facebook.com/profile.php?id=61577191857219', 'https://www.instagram.com/head_coldrefrigeraciones', false, '{}'::text[], null, false, null, null, 'heat-n-cold-refrigeraciones/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/servicios/', true, 'activo')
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
select id, 'NO HAY CONVENIOS VIGENTES', 'NO HAY CONVENIOS VIGENTES', 'Bahía Blanca', null, '2914125312', null from comercios where slug = 'heat-n-cold-refrigeraciones'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;
insert into sucursales (comercio_id, nombre, direccion, ciudad, telefono, whatsapp, horario)
select id, 'Vieytes 5475', 'Vieytes 5475', 'Bahía Blanca', null, '2914125312', null from comercios where slug = 'heat-n-cold-refrigeraciones'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

-- Bci Informática Seguridad Digital Software
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('Bci Informática Seguridad Digital Software', 'Bci Informática Seguridad Digital Software', 'bci-informatica-seguridad-digital-software', (select id from rubros where slug = 'tecnologia'), 'BCI Informática es una empresa de seguridad digital e informática general con 5 años en el rubro, nos dedicamos a la venta e implementación de cámaras de seguridad, alarmas, porteros, video porteros y controles de acceso.', null, '2914055154', null, 'https://www.bci.com.ar/', '2914055154', 'https://www.facebook.com/Bci.Informartica', null, false, '{}'::text[], 'Te financiamos hasta 12 cuotas por medio de La Mutual. (Presupuesto del Local + una orden de compra autorizada por La Mutual).', false, 800, '8% de Descuento contado efectivo.', 'bci-informatica-seguridad-digital-software/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/tecnologia/', true, 'activo')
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
select id, 'BCI INFORMÁTICA SEGURIDAD DIGITAL SOFTWARE', 'BCI INFORMÁTICA SEGURIDAD DIGITAL SOFTWARE', 'Bahía Blanca', null, '2914055154', null from comercios where slug = 'bci-informatica-seguridad-digital-software'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;
insert into sucursales (comercio_id, nombre, direccion, ciudad, telefono, whatsapp, horario)
select id, 'Principal', null, 'Bahía Blanca', null, '2914055154', null from comercios where slug = 'bci-informatica-seguridad-digital-software'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

-- Modde Tecno & Computación
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('Modde Tecno & Computación', 'Modde Tecno & Computación', 'modde-tecno-computacion', (select id from rubros where slug = 'tecnologia'), 'Somos una Tienda Mayorista y Minorista de Informática y Tecnología con más de 15 años de trayectoria en el rubro.Nos especializamos en Computadoras de Escritorio y Hardware de PC, Tablets, Notebook, Accesorios Computación, Monitores, Impresoras e Insumos impresión, Router y Extensores de Rango Wii, Proyectores, Pantallas proyección y las últimas novedades en Tecnología.También Modem Tecno & Computación te ofrece en su local de BBPS Local 222 (Bahía Blanca Plaza Shopping), un 2X1 en MODDE GAMING, para poder disfrutar junto a un amigo, los mejores juegos en Red.', null, '0291-4563555', null, 'https://modde.com.ar', '2915160098', 'https://www.facebook.com/moddetecnoo', 'https://www.instagram.com/moddetecno', false, array['Hasta 12 Cuotas por medio de la Mutual (Presupuesto del local + una Orden de compras Autorizada por la Mutual)']::text[], null, false, 1000, '10% de Descuento Contado Efectivo en Equipos y Tecnologia.', 'modde-tecno-computacion/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/tecnologia/', true, 'activo')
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
select id, 'Zelarrayán 354 | B. Bca. Plaza Shopping Stand 513', 'Zelarrayán 354 | B. Bca. Plaza Shopping Stand 513', 'Bahía Blanca', '0291-4563555', '2915160098', null from comercios where slug = 'modde-tecno-computacion'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

-- Citygame
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('Citygame', 'Citygame', 'citygame', (select id from rubros where slug = 'tecnologia'), 'Somos una tienda de videojuegos con más de 8 años de experiencia. En nuestro local vas a encontrar videojuegos, consolas y accesorios. También juegos físicos y digitales. Servicio técnico especializado y el mejor asesoramiento.', null, '2916466475', null, 'https://citygame.com.ar', '2916466475', 'https://www.facebook.com/CityGameBahia', 'https://www.instagram.com/citygame_bahia', false, array['Hasta 12 Cuotas por medio de la Mutual (Presupuesto del local + una Orden de compras Autorizada por la Mutual)']::text[], null, false, 2000, '20% de Descuento Contado Efectivo', 'citygame/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/tecnologia/', true, 'activo')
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
select id, 'Martiniano Rodríguez 152', 'Martiniano Rodríguez 152', 'Bahía Blanca', null, '2916466475', null from comercios where slug = 'citygame'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

-- Tecnotec Servicio Técnico
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('Tecnotec Servicio Técnico', 'Tecnotec Servicio Técnico', 'tecnotec-servicio-tecnico', (select id from rubros where slug = 'tecnologia'), 'TECNOTEC Servicio Técnico, en Bahía Blanca. ¿Tu celular, notebook, PC o televisor dejó de funcionar? No lo des por perdido. En TECNOTEC contamos con experiencia y las herramientas necesarias para repararlo. Además, tenemos una amplia variedad de accesorios para celulares, computadoras y productos gamer. Te esperamos o comunícate y consulta nuestras promociones. TECNOTEC… tecnología, confianza y soluciones para vos.»', null, '2915128580', null, null, '2915128580', 'https://www.facebook.com/people/Tecnotec-Electronica/61579226104491/', 'https://www.instagram.com/tecnotecelectronica', false, array['Hasta 12 Cuotas por medio de la Mutual (Presupuesto del local + una Orden de compras Autorizada por la Mutual)']::text[], null, false, 1500, '15% de Descuento Contado Efectivo en equipos, tecnología y accesorios.', 'tecnotec-servicio-tecnico/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/tecnologia/', true, 'activo')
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
select id, 'TECNOTECSERVICIO TÉCNICO', 'TECNOTECSERVICIO TÉCNICO', 'Bahía Blanca', null, '2915128580', null from comercios where slug = 'tecnotec-servicio-tecnico'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;
insert into sucursales (comercio_id, nombre, direccion, ciudad, telefono, whatsapp, horario)
select id, 'Alberdi 2745', 'Alberdi 2745', 'Bahía Blanca', null, '2915128580', null from comercios where slug = 'tecnotec-servicio-tecnico'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

-- Bhi Viajes y Turismo
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('Bhi Viajes y Turismo', 'Bhi Viajes y Turismo', 'bhi-viajes-y-turismo', (select id from rubros where slug = 'turismo'), 'BHI Viajes es una empresa bahiense con 12 años de trayectoria. Destinos regionales, nacionales e internacionales. Aéreos, Cruceros, Egresados. Destinos como Pigüe (Fiesta de la Omelette), Mar del Plata, Colonia San Martín (Lechón al Asador), Dufour, Camboriú, Cataratas, Termas de Médanos y Carhué, Puan, San Rafael. Consulte descuentos asociados.', null, '0291-4566070', 'info@bhiviajes.com.ar', 'https://www.bhiviajes.tur.ar', '2915037575', 'https://www.facebook.com/BHIVIAJESBAHIA', 'https://www.instagram.com/bhiviajesbahia', false, '{}'::text[], 'Te financiamos hasta 12 cuotas por medio de La Mutual. (Presupuesto del Local + una orden de compra autorizada por La Mutual).', false, 500, '5% de Descuento contado efectivo en viajes regionales (por el día o hasta una noche de pernocte).', 'bhi-viajes-y-turismo/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/turismo/', true, 'activo')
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
select id, 'Caronti 127', 'Caronti 127', 'Bahía Blanca', '0291-4566070', '2915037575', null from comercios where slug = 'bhi-viajes-y-turismo'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;
insert into sucursales (comercio_id, nombre, direccion, ciudad, telefono, whatsapp, horario)
select id, 'E-MAIL info@bhiviajes.com.ar', 'E-MAIL info@bhiviajes.com.ar', 'Bahía Blanca', null, '2915037575', null from comercios where slug = 'bhi-viajes-y-turismo'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

-- Termas de Luro Hotel & Spa
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('Termas de Luro Hotel & Spa', 'Termas de Luro Hotel & Spa', 'termas-de-luro-hotel-spa', (select id from rubros where slug = 'turismo'), 'EL Complejo Termas de Luro es el Lugar ideal para descansar y desconectarse de todo. A tan solo 400 metros de la ruta 3, el huésped puede utilizar nuestro lugar como descanso en la ruta, o bien puede hospedarse unos días para relajarse y disfrutar de las aguas termales, el paisaje, la playa del río, con ingreso privado desde el Hotel ; el parador Termal y también el mismo complejo Hotelero. Dependencias renovadas, Área de Spa y Bienestar, Masajes y Restaurant con comidas caseras, y cerveza artesanal.', null, '2916493194', null, null, '2916493194', 'https://www.facebook.com/people/Termas-de-Luro/100081574160431/', 'https://www.instagram.com/termasdeluro/', false, '{}'::text[], null, false, 1500, '10 % de Descuento débito o crédito.', 'termas-de-luro-hotel-spa/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/turismo/', true, 'activo')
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
select id, 'Ruta 3 Km. 809 Pedro Luro, Pcia. de Bs. As.', 'Ruta 3 Km. 809 Pedro Luro, Pcia. de Bs. As.', 'Bahía Blanca', null, '2916493194', null from comercios where slug = 'termas-de-luro-hotel-spa'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

-- El Cid Hotel
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('El Cid Hotel', 'El Cid Hotel', 'el-cid-hotel', (select id from rubros where slug = 'turismo'), 'En El Cid Hotel, contamos con 43 habitaciones alfombradas con baño privado, Televisión Digital y wi-fy. Dos salones comedor y playa de estacionamiento.Ubicado a 150 metros de la costa madrynense y en pleno centro de la ciudad, con el mejor desayuno continental y parrilla criolla. Siempre al mejor precio y la Mejor Opción.', null, '280600005', null, null, '5492804600005', 'https://www.facebook.com/elcidptomadryn', 'https://www.instagram.com/elciddemadryn/', false, '{}'::text[], 'Te financiamos hasta 12 cuotas por medio de La Mutual si querés una reserva por varios días (Presupuesto del Local + una orden de compra autorizada por La Mutual).', false, 2000, '20% de descuento contado efectivo.', 'el-cid-hotel/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/turismo/', true, 'activo')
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
select id, '25 de Mayo 850 Pto. Madryn, Pcia. de Chubut', '25 de Mayo 850 Pto. Madryn, Pcia. de Chubut', 'Bahía Blanca', null, '280600005', null from comercios where slug = 'el-cid-hotel'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

-- Neo Viajes y Turismo
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('Neo Viajes y Turismo', 'Neo Viajes y Turismo', 'neo-viajes-y-turismo', (select id from rubros where slug = 'turismo'), 'NEO VIAJES, es una Empresa Bahiense con 6 años de trayectoria en el servicio de Turismo, ofreciendo diferentes circuitos ya sean Regionales y/o Nacionales. También disponemos de opciones de paquetes personalizados (individuales) para lo que es Turismo Internacional. NEO contribuye al desarrollo de una cultura empresarial acorde con los nuevos tiempos y valores sociales.', null, '2915220715', null, 'https://neoviajesyturismo.com.ar/', '2915220715', 'https://www.facebook.com/Neoviajesyturismo', 'https://www.instagram.com/neoviajesyturismo/', false, '{}'::text[], 'Te financiamos hasta 12 cuotas por medio de La Mutual (Presupuesto del Local + una orden de compra autorizada por La Mutual).', false, 1000, '10% de descuento contado efectivo.', 'neo-viajes-y-turismo/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/turismo/', true, 'activo')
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
select id, 'Blandengues 64', 'Blandengues 64', 'Bahía Blanca', null, '2915220715', null from comercios where slug = 'neo-viajes-y-turismo'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

-- Hotel Aires de Mar Monte Hermoso
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('Hotel Aires de Mar Monte Hermoso', 'Hotel Aires de Mar Monte Hermoso', 'hotel-aires-de-mar-monte-hermoso', (select id from rubros where slug = 'turismo'), 'Nos encontramos ubicados en la calle Av. Bahía Blanca n°55 de la ciudad balnearia de Monte Hermoso. Estamos a 4 cuadras del Mar y 2 del centro; contamos con habitaciones con baño privado, Tv y ventilador. Las tarifas incluyen desayuno. Cochera sin techar sujeta a disponibilidad. Nos caracterizamos por ofrecerle al turista un trato cordial y atención personalizada las 24 Hs., como así también información sobre actividades recreativas, esperando que su estadía se desarrolle en un ambiente familiar y ameno.', null, '2915235585', null, null, '2915235585', null, 'https://www.instagram.com/hotelairesdemarmh', false, '{}'::text[], null, false, 1000, '10% de descuento contado efectivo.', 'hotel-aires-de-mar-monte-hermoso/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/turismo/', true, 'activo')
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
select id, 'HOTEL AIRES DE MARMONTE HERMOSO', 'HOTEL AIRES DE MARMONTE HERMOSO', 'Bahía Blanca', null, '2915235585', null from comercios where slug = 'hotel-aires-de-mar-monte-hermoso'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;
insert into sucursales (comercio_id, nombre, direccion, ciudad, telefono, whatsapp, horario)
select id, 'Av. Bahía Blanca 55 (Monte Hermoso)', 'Av. Bahía Blanca 55 (Monte Hermoso)', 'Bahía Blanca', null, '2915235585', null from comercios where slug = 'hotel-aires-de-mar-monte-hermoso'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

-- Cabañas la Ludmila
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('Cabañas la Ludmila', 'Cabañas la Ludmila', 'cabanas-la-ludmila', (select id from rubros where slug = 'turismo'), 'Cabañas ubicada frente al río zona paseo de la Ribera con pileta!Cabañas para 3, 4 y 5 personas.Contamos con pileta wifi, gas natural, cable tv LED, aire acondicionado, amplio terreno con parrillas afuera, heladera con freezer, microondas cocina completa y ropa blanca incluida.Zona muy tranquila de mucha naturaleza. Estamos en Necochea Pcia. de Buenos Aires.', null, '2262410865', null, null, '2262410865', 'https://www.facebook.com/pamezapico08/?locale=es_LA', 'https://www.instagram.com/cabanas_la_ludmila_necochea', false, '{}'::text[], 'Te financiamos hasta 12 cuotas por medio de La Mutual (Presupuesto del Local + una orden de compra autorizada por La Mutual).', false, 500, '5% de descuento contado efectivo.', 'cabanas-la-ludmila/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/turismo/', true, 'activo')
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
select id, '82 y Ribera (Necochea)', '82 y Ribera (Necochea)', 'Bahía Blanca', null, '2262410865', null from comercios where slug = 'cabanas-la-ludmila'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

-- La Casita del Bosque (mar del Plata)
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('La Casita del Bosque (mar del Plata)', 'La Casita del Bosque (mar del Plata)', 'la-casita-del-bosque-mar-del-plata', (select id from rubros where slug = 'turismo'), 'La Casita del Bosque (Mar del Plata), podés en cada verano, regalarte una pausa. Un lugar para frenar, respirar profundo y volver a conectar, rodeado de verde, silencio y naturaleza. La Casita del Bosque es una casa pensada para quienes buscan descanso y tranquilidad, a pocos minutos del mar y rodeada de naturaleza. Ideal para parejas o familias que quieren disfrutar Mar del Plata de una manera distinta. La casa dispone de una habitación con cama de dos plazas, fotón en el living de dos cuerpos con la posibilidad de descansar de 3 a 4 personas, cocina completa, baño con lavadero, lugar para estacionar bajo techo y patio arbolado, con chulengo para disfrutar de un asado. Solo se podrá alquila en temporada, siendo los meses de diciembre, enero y febrero.', null, '1139248876', null, null, '1139248876', null, 'https://www.instagram.com/lacasitadelbosquemp', false, '{}'::text[], null, false, 2000, '20% de descuento (mínimo 7 días).', 'la-casita-del-bosque-mar-del-plata/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/turismo/', true, 'activo')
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
select id, 'LA CASITA DEL BOSQUE(MAR DEL PLATA)', 'LA CASITA DEL BOSQUE(MAR DEL PLATA)', 'Bahía Blanca', null, '1139248876', null from comercios where slug = 'la-casita-del-bosque-mar-del-plata'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;
insert into sucursales (comercio_id, nombre, direccion, ciudad, telefono, whatsapp, horario)
select id, 'Estados Unidos y Coliqueo (Mar del Plata)', 'Estados Unidos y Coliqueo (Mar del Plata)', 'Bahía Blanca', null, '1139248876', null from comercios where slug = 'la-casita-del-bosque-mar-del-plata'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

-- Pianolandia
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('Pianolandia', 'Pianolandia', 'pianolandia', (select id from rubros where slug = 'varios'), 'Pianolandia es un negocio con más de 60 años dedicados al asesoramiento, servicio en ventas y posventas de instrumentos musicales y todo lo relacionado en su ámbito. En nuestro local vas a encontrar guitarras eléctricas, criollas y acústicos; contamos con bajos eléctricos, batería acústica, electrónica, mudas y de niños; ukeleles, instrumentos de percusión y muchos instrumentos más. También contamos con una amplia variedad de accesorios para guitarras, bajos, batería, percusión y amplificadores. Tu consulta no molesta, estamos a tu disposición, comunicate.', null, '0291-4517082', 'pianolandia@live.com.ar', null, '2915022223', 'https://www.facebook.com/profile.php?id=100054194963821', 'https://www.instagram.com/pianolandia', false, '{}'::text[], 'Te financiamos hasta 12 cuotas por medio de La Mutual. (Presupuesto del Local + una orden de compra autorizada por La Mutual).', false, 1000, '10% de descuento contado efectivo.', 'pianolandia/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/varios/', true, 'activo')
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
select id, 'Principal', null, 'Bahía Blanca', '0291-4517082', '2915022223', null from comercios where slug = 'pianolandia'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

-- Bahiamusic
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('Bahiamusic', 'Bahiamusic', 'bahiamusic', (select id from rubros where slug = 'varios'), 'En Bahíamusic encontrarás variedad y stock permanente de Instrumentos Musicales: vientos, cuerdas, teclados, percusión.Audio e iluminación para Eventos.Accesorios para instrumentos musicales, cables, encordados, micrófonos, fundas y estuches…..Cochera exclusiva para clientesLa música es felicidad… Potenciá tu desarrollo!!!', 'INSTRUMENTOS MUSICALES, SONIDO E ILUMINACIÓN', '0291-4565334', 'bahiamusiccenter@gmail.com', null, null, 'https://www.facebook.com/profile.php?id=100063856843510', 'https://www.instagram.com/bahia_music_1', false, '{}'::text[], 'Te financiamos hasta 12 cuotas por medio de La Mutual. (Presupuesto del Local + una orden de compra autorizada por La Mutual).', false, 1000, '10% de descuento contado efectivo.', 'bahiamusic/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/varios/', true, 'activo')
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
select id, 'INSTRUMENTOS MUSICALES, SONIDO E ILUMINACIÓN', 'INSTRUMENTOS MUSICALES, SONIDO E ILUMINACIÓN', 'Bahía Blanca', null, null, null from comercios where slug = 'bahiamusic'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;
insert into sucursales (comercio_id, nombre, direccion, ciudad, telefono, whatsapp, horario)
select id, 'Principal', null, 'Bahía Blanca', '0291-4565334', null, null from comercios where slug = 'bahiamusic'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

-- Complejo Barcelona
insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, perfil_publico, estado)
values ('Complejo Barcelona', 'Complejo Barcelona', 'complejo-barcelona', (select id from rubros where slug = 'varios'), 'VENÍ A JUGAR CON TU EQUIPO A COMPLEJO BARCELONA! Una de las Canchas más lindas de la ciudad con césped sintético forbex autorizado por AFA, la última tecnología y Calidad para que disfrutes al máximo el partido con tus amigos! El mejor servicio en alquiler de canchas los encontrás en Complejo Barcelona. Torres de iluminación de última generación con led, césped Premium, pechera, pelota de primera línea, acceso a estacionamiento, espacio para ver el partido en jardín o terraza, tercer tiempo con play 4, truco y Metegol, acceso a parilla, agua caliente para el mate sin cargo. También servicio de cantina con la mejor atención. ESCUELITA DE FÚTBOL RECREATIVA BARCELONA! Para niños de 6 a 12 años mixto, no es competitivo, la idea es que jueguen todos y todos se diviertan y a la vez puedan aprender. Las clases son con el profe de Educación física Diego Desh. Todos los martes y jueves a las 18hs, te esperamos en GASTAÑAGA 1836 – Altos del Pinar. Para pasarla genial, hacer amigos, aprendiendo y divirtiéndonos con lo más lindo que es el Fútbol. Llevar zapatillas o botines de futbol 5 por el cuidado del césped sintético. También ropa deportiva.', null, '2915374907', 'complejobarcelona@gmail.com', 'https://www.complejobarcelona.com', '2915374907', 'https://www.facebook.com/complejobarcelona', 'https://www.instagram.com/complejobarcelona', false, '{}'::text[], null, false, 2000, '20% de descuento contado efectivo en escuelita de fútbol infantil mixto y recreativo (6 a 12 años).', 'complejo-barcelona/principal.webp', 'sitio_anterior', 'https://ascmutualunidad1nov.com.ar/varios/', true, 'activo')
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
select id, 'Principal', null, 'Bahía Blanca', null, '2915374907', null from comercios where slug = 'complejo-barcelona'
on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,
  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;

