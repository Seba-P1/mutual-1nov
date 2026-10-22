#!/usr/bin/env python3
"""
Convierte el JSON de comercios extraídos del sitio anterior en:
  1) un SQL idempotente (rubros, comercios y sucursales) para cargar en Supabase;
  2) un manifiesto de imágenes (miniatura y original) para descargarlas y subirlas.

Uso:
  python3 generar_sql_comercios.py comercios.json comercios_seed.sql imagenes_manifest.json

Solo usa la biblioteca estándar de Python 3. Se puede ejecutar varias veces: el SQL actualiza
lo que ya existe (clave: slug del comercio; sucursales por comercio y nombre).
"""
import json, re, sys, unicodedata

RUBROS = [
    ("Art. Hogar", "art-hogar"), ("Automotor - Motos", "automotor-motos"), ("Camping - Pesca", "camping-pesca"),
    ("Salones y Fiestas", "salones-fiestas"), ("Construcción", "construccion"), ("Deportes", "deportes"),
    ("Educación", "educacion"), ("Gastronomía", "gastronomia"), ("Indumentaria", "indumentaria"),
    ("Joyerías", "joyerias"), ("Librerías", "librerias"), ("Ópticas", "opticas"),
    ("Profesionales", "profesionales"), ("Salud - Belleza", "salud-belleza"), ("Servicios", "servicios"),
    ("Tecnología", "tecnologia"), ("Turismo", "turismo"), ("Varios", "varios"),
]

def slugify(texto):
    s = unicodedata.normalize("NFD", texto)
    s = "".join(ch for ch in s if unicodedata.category(ch) != "Mn")
    s = re.sub(r"[^a-z0-9]+", "-", s.lower())
    return s.strip("-")

def q(valor):
    """Literal SQL de texto (o null)."""
    if valor is None or str(valor).strip() == "":
        return "null"
    return "'" + str(valor).replace("'", "''") + "'"

def arr(lista):
    if not lista:
        return "'{}'::text[]"
    return "array[" + ", ".join(q(x) for x in lista) + "]::text[]"

def digitos(valor):
    return re.sub(r"\D", "", valor) if valor else None

def original(url):
    """Quita el sufijo de tamaño de WordPress (-1024x749) para obtener la imagen original."""
    return re.sub(r"-\d+x\d+(\.[A-Za-z0-9]+)$", r"\1", url) if url else None

def main(entrada, salida_sql, salida_manifest):
    datos = json.load(open(entrada, encoding="utf-8"))
    comercios = datos["comercios"]
    rubros_slug = {nombre: slug for nombre, slug in RUBROS}
    sql = [
        "-- Comercios extraídos del sitio anterior. Generado por generar_sql_comercios.py",
        "-- Idempotente: se puede volver a ejecutar para corregir datos.",
        "",
        "insert into rubros (nombre, slug, orden) values",
        ",\n".join(f"  ({q(n)}, {q(s)}, {i + 1})" for i, (n, s) in enumerate(RUBROS)),
        "on conflict (slug) do nothing;",
        "",
    ]
    manifest, vistos = [], set()
    for c in comercios:
        slug = slugify(c["nombre"])
        if slug in vistos:
            raise SystemExit(f"Slug repetido: {slug} ({c['nombre']})")
        vistos.add(slug)
        rubro_slug = rubros_slug.get(c["rubro"])
        if rubro_slug is None:
            raise SystemExit(f"Rubro desconocido: {c['rubro']}")
        sucs = c.get("sucursales") or []
        tel = next((s.get("telefono") for s in sucs if s.get("telefono")), None) or next((s.get("celular") for s in sucs if s.get("celular")), None)
        wa = (c.get("whatsapp") or [None])[0]
        email = (c.get("emails") or [None])[0]
        bps = int(round(c["descuento_pct"] * 100)) if c.get("descuento_pct") is not None else None
        destino = f"{slug}/principal.webp" if c.get("imagen") else None
        sql.append(f"-- {c['nombre']}")
        sql.append(
            "insert into comercios (razon_social, nombre_fantasia, slug, rubro_id, descripcion, subtitulo, telefono, email, "
            "sitio_web, whatsapp, facebook, instagram, es_online, condiciones, financiacion_texto, mostrar_financiacion, "
            "descuento_credencial_bps, descuento_credencial_detalle, imagen_principal_path, origen_datos, url_origen, "
            "perfil_publico, estado)\nvalues ("
            f"{q(c['nombre'])}, {q(c['nombre'])}, {q(slug)}, (select id from rubros where slug = {q(rubro_slug)}), "
            f"{q(c.get('descripcion'))}, {q(c.get('subtitulo'))}, {q(tel)}, {q(email)}, {q(c.get('web'))}, {q(wa)}, "
            f"{q(c.get('facebook'))}, {q(c.get('instagram'))}, {'true' if c.get('online') else 'false'}, "
            f"{arr(c.get('condiciones'))}, {q(c.get('financiacion'))}, false, "
            f"{bps if bps is not None else 'null'}, {q(c.get('descuento_detalle'))}, {q(destino)}, "
            f"'sitio_anterior', {q(c.get('url_categoria'))}, true, 'activo')\n"
            "on conflict (slug) do update set\n"
            "  descripcion = excluded.descripcion, subtitulo = excluded.subtitulo, telefono = excluded.telefono,\n"
            "  email = excluded.email, sitio_web = excluded.sitio_web, whatsapp = excluded.whatsapp,\n"
            "  facebook = excluded.facebook, instagram = excluded.instagram, es_online = excluded.es_online,\n"
            "  condiciones = excluded.condiciones, financiacion_texto = excluded.financiacion_texto,\n"
            "  descuento_credencial_bps = excluded.descuento_credencial_bps,\n"
            "  descuento_credencial_detalle = excluded.descuento_credencial_detalle,\n"
            "  imagen_principal_path = excluded.imagen_principal_path, rubro_id = excluded.rubro_id,\n"
            "  url_origen = excluded.url_origen;")
        for s in sucs:
            nombre = s.get("direccion") or "Principal"
            sql.append(
                "insert into sucursales (comercio_id, nombre, direccion, ciudad, telefono, whatsapp, horario)\n"
                f"select id, {q(nombre)}, {q(s.get('direccion'))}, {q(s.get('localidad') or 'Bahía Blanca')}, {q(s.get('telefono'))}, "
                f"{q(digitos(s.get('celular')))}, {q(c.get('horario'))} from comercios where slug = {q(slug)}\n"
                "on conflict (comercio_id, nombre) do update set direccion = excluded.direccion, ciudad = excluded.ciudad,\n"
                "  telefono = excluded.telefono, whatsapp = excluded.whatsapp, horario = excluded.horario;")
        sql.append("")
        if c.get("imagen"):
            manifest.append({"slug": slug, "comercio": c["nombre"], "url_miniatura": c["imagen"],
                             "url_original": original(c["imagen"]), "destino": f"logos-comercios/{destino}"})
    open(salida_sql, "w", encoding="utf-8").write("\n".join(sql) + "\n")
    json.dump(manifest, open(salida_manifest, "w", encoding="utf-8"), ensure_ascii=False, indent=2)
    print(f"{len(comercios)} comercios, {sum(len(c.get('sucursales') or []) for c in comercios)} sucursales, {len(manifest)} imágenes")

if __name__ == "__main__":
    if len(sys.argv) != 4:
        raise SystemExit(__doc__)
    main(*sys.argv[1:])
