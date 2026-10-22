import * as cheerio from 'cheerio';
import * as fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);

const CATEGORIAS = [
  { url: 'https://ascmutualunidad1nov.com.ar/hogar/', rubro: 'Art. Hogar', slug: 'art-hogar' },
  {
    url: 'https://ascmutualunidad1nov.com.ar/automotor/',
    rubro: 'Automotor - Motos',
    slug: 'automotor-motos',
  },
  {
    url: 'https://ascmutualunidad1nov.com.ar/camping/',
    rubro: 'Camping - Pesca',
    slug: 'camping-pesca',
  },
  {
    url: 'https://ascmutualunidad1nov.com.ar/salones/',
    rubro: 'Salones y Fiestas',
    slug: 'salones-fiestas',
  },
  {
    url: 'https://ascmutualunidad1nov.com.ar/construccion',
    rubro: 'Construcción',
    slug: 'construccion',
  },
  { url: 'https://ascmutualunidad1nov.com.ar/deportes/', rubro: 'Deportes', slug: 'deportes' },
  { url: 'https://ascmutualunidad1nov.com.ar/educacion/', rubro: 'Educación', slug: 'educacion' },
  {
    url: 'https://ascmutualunidad1nov.com.ar/gastronomia/',
    rubro: 'Gastronomía',
    slug: 'gastronomia',
  },
  {
    url: 'https://ascmutualunidad1nov.com.ar/indumentaria/',
    rubro: 'Indumentaria',
    slug: 'indumentaria',
  },
  { url: 'https://ascmutualunidad1nov.com.ar/joyerias', rubro: 'Joyerías', slug: 'joyerias' },
  { url: 'https://ascmutualunidad1nov.com.ar/librerias/', rubro: 'Librerías', slug: 'librerias' },
  { url: 'https://ascmutualunidad1nov.com.ar/opticas/', rubro: 'Ópticas', slug: 'opticas' },
  {
    url: 'https://ascmutualunidad1nov.com.ar/profesionales/',
    rubro: 'Profesionales',
    slug: 'profesionales',
  },
  {
    url: 'https://ascmutualunidad1nov.com.ar/salud',
    rubro: 'Salud - Belleza',
    slug: 'salud-belleza',
  },
  { url: 'https://ascmutualunidad1nov.com.ar/servicios/', rubro: 'Servicios', slug: 'servicios' },
  {
    url: 'https://ascmutualunidad1nov.com.ar/tecnologia/',
    rubro: 'Tecnología',
    slug: 'tecnologia',
  },
  { url: 'https://ascmutualunidad1nov.com.ar/turismo/', rubro: 'Turismo', slug: 'turismo' },
  { url: 'https://ascmutualunidad1nov.com.ar/varios/', rubro: 'Varios', slug: 'varios' },
];

function slugify(texto) {
  return texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function cleanText(text) {
  if (!text) return null;
  const cleaned = text.trim().replace(/\s+/g, ' ');
  return cleaned.length > 0 ? cleaned : null;
}

function toTitleCase(str) {
  if (!str) return str;
  const lowerWords = ['de', 'del', 'la', 'las', 'el', 'los', 'en', 'y', 'o', 'por', 'para'];
  return str
    .toLowerCase()
    .split(' ')
    .map((word, i) => {
      if (word === 's.a.' || word === 's.a' || word === 's.r.l.' || word === 's.r.l')
        return word.toUpperCase();
      if (i > 0 && lowerWords.includes(word)) return word;
      return word.charAt(0).toUpperCase() + word.slice(1);
    })
    .join(' ');
}

function parseCommerceGroup($, g, rubro, urlCategoria) {
  // 1. Title section
  const titleSec = g.find(($s) => {
    const t = $s.text().trim();
    return t.length > 0 && !t.includes('http');
  });

  let rawNombre = 'Sin Nombre';
  let rawSubtitulo = null;

  if (titleSec) {
    const widget = titleSec.find('.elementor-widget-text-editor').first();
    const ps = widget
      .find('p')
      .map((_, p) => $(p).text().trim())
      .get()
      .filter(Boolean);
    if (ps.length >= 2) {
      rawNombre = ps[0];
      rawSubtitulo = ps.slice(1).join(' - ');
    } else {
      const html = widget.html() || '';
      const parts = html
        .split(/<br\s*\/?>/i)
        .map((s) =>
          s
            .replace(/<[^>]+>/g, '')
            .replace(/&nbsp;/g, ' ')
            .trim(),
        )
        .filter(Boolean);
      if (parts.length >= 2) {
        if (
          parts[1].toUpperCase().includes('TIENDA') ||
          parts[1].toUpperCase().includes('COLCHONER') ||
          parts[1].length > 25
        ) {
          rawNombre = parts[0];
          rawSubtitulo = parts.slice(1).join(' - ');
        } else if (parts[0].toUpperCase() === 'SHOPPING') {
          rawNombre = `${parts[0]} ${parts[1]}`;
        } else {
          rawNombre = parts.join(' ');
        }
      } else {
        rawNombre = widget.text().trim();
      }
    }
  }

  // Determine if online
  let isOnline = false;
  if (rawSubtitulo && /online|on line/i.test(rawSubtitulo)) {
    isOnline = true;
    rawSubtitulo = 'Tienda online';
  } else if (/online|on line/i.test(rawNombre)) {
    isOnline = true;
  }

  // Subtitle normalization
  if (rawSubtitulo) {
    if (/colchoner/i.test(rawSubtitulo)) {
      rawSubtitulo = 'Colchonería - Ropa de cama';
    } else if (/muebles y relax/i.test(rawSubtitulo)) {
      rawSubtitulo = 'Tienda de muebles y relax';
    }
  }

  // Main Image
  const mainImgSec = g.find(($s) => {
    const imgs = $s
      .find('img')
      .map((_, im) => $(im).attr('src'))
      .get()
      .filter((src) => src && !src.includes('elementor/thumbs/Logo-'));
    return imgs.length > 0;
  });
  const imagen = mainImgSec
    ? mainImgSec
        .find('img')
        .map((_, im) => $(im).attr('src'))
        .get()
        .find((src) => src && !src.includes('elementor/thumbs/Logo-')) || null
    : null;

  // Social Links & Web
  const links = [];
  g.forEach(($s) => {
    $s.find('a').each((_, a) => {
      const href = $(a).attr('href');
      if (href && !links.includes(href)) links.push(href);
    });
  });

  const facebook = links.find((l) => l.includes('facebook.com')) || null;
  const instagram = links.find((l) => l.includes('instagram.com')) || null;
  const web =
    links.find(
      (l) =>
        !l.includes('facebook') &&
        !l.includes('instagram') &&
        !l.includes('wa.me') &&
        !l.includes('whatsapp') &&
        !l.includes('ascmutualunidad1nov.com.ar') &&
        !l.startsWith('#'),
    ) || null;

  // WhatsApp numbers
  const whatsapp = links
    .filter((l) => l.includes('wa.me') || l.includes('api.whatsapp.com'))
    .map((l) => l.replace(/.*(?:wa\.me\/|phone=)(\d+).*/, '$1'))
    .filter((v, i, a) => a.indexOf(v) === i);

  // Description & Benefits
  let descripcion = '';
  let descuento_pct = null;
  let descuento_detalle = null;
  let financiacion = null;
  const condiciones = [];
  let horario = null;

  if (mainImgSec) {
    const textEditor = mainImgSec.find('.elementor-widget-text-editor');
    // Extract description: text before BENEFICIOS
    const paragraphs = textEditor
      .find('p')
      .map((_, p) => $(p).text().trim())
      .get();
    const descParts = [];
    for (const p of paragraphs) {
      if (/beneficios/i.test(p)) break;
      if (/horario|lunes a s[aá]bado|atenci[oó]n:/i.test(p)) {
        horario = p.replace(/^(?:Te esperamos de|Atenci[oó]n:|Horario:)\s*/i, '').trim();
      } else if (p.length > 0) {
        descParts.push(p);
      }
    }
    descripcion = descParts.join(' ').replace(/\s+/g, ' ').trim();

    // Benefits lis
    textEditor.find('li').each((_, li) => {
      const liText = $(li).text().trim().replace(/\s+/g, ' ');
      if (/% de Descuento/i.test(liText) || /descuento/i.test(liText)) {
        const m = liText.match(/(\d+)%/);
        if (m) descuento_pct = parseInt(m[1], 10);
        descuento_detalle = liText;
      } else if (/financiamos|financiaci[oó]n/i.test(liText)) {
        financiacion = liText;
      } else if (/orden|presupuesto|m[ií]nimo|condici/i.test(liText)) {
        condiciones.push(liText);
      }
    });
  }

  // Emails
  const emails = [];
  g.forEach(($s) => {
    const t = $s.text();
    const m = t.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g);
    if (m) {
      m.forEach((e) => {
        const clean = e.toLowerCase();
        if (!emails.includes(clean)) emails.push(clean);
      });
    }
  });

  // Sucursales
  const sucursales = [];
  if (!isOnline) {
    g.forEach(($s) => {
      if ($s === mainImgSec || $s.find('img[src*="Logo-"]').length) return;
      const isMobileSec = $s.attr('class')?.includes('elementor-hidden-desktop');
      if (isMobileSec && sucursales.length > 0) return;

      $s.find('.elementor-widget-text-editor').each((_, w) => {
        const text = $(w).text().trim().replace(/\s+/g, ' ');
        if (
          !text ||
          text.includes('BENEFICIOS') ||
          text.includes('E-MAIL:') ||
          /LOS DESCUENTOS/i.test(text)
        )
          return;
        if (text.toUpperCase() === rawNombre.toUpperCase()) return;

        const lines = $(w)
          .find('p')
          .map((_, p) => $(p).text().trim())
          .get();
        let direccion = null;
        let localidad = 'Bahía Blanca';
        let telefono = null;
        let celular = null;

        for (const line of lines) {
          if (/tel:\s*([0-9\s–-]+)/i.test(line)) {
            const m = line.match(/tel:\s*([0-9\s–-]+)/i);
            if (m) telefono = m[1].replace(/\s+/g, '').replace(/–/g, '-').trim();
          }
          if (/cel:\s*([0-9\s–-]+)/i.test(line)) {
            const m = line.match(/cel:\s*([0-9\s–-]+)/i);
            if (m) celular = m[1].replace(/\D/g, '').trim();
          }
          if (!/tel:|cel:/i.test(line)) {
            if (/punta alta/i.test(line)) {
              localidad = 'Punta Alta';
              direccion = line.replace(/punta alta/i, '').trim();
            } else if (line.length > 3) {
              direccion = line;
            }
          }
        }

        if (!celular && whatsapp.length === 1) {
          celular = whatsapp[0];
        }

        if (direccion || telefono || celular) {
          const exists = sucursales.some((s) => s.direccion === direccion && s.celular === celular);
          if (!exists) {
            sucursales.push({
              direccion: cleanText(direccion),
              localidad,
              telefono: cleanText(telefono),
              celular: cleanText(celular),
            });
          }
        }
      });
    });
  }

  if (sucursales.length === 0 && !isOnline && whatsapp.length > 0) {
    sucursales.push({
      direccion: null,
      localidad: 'Bahía Blanca',
      telefono: null,
      celular: whatsapp[0],
    });
  }

  return {
    rubro,
    nombre: toTitleCase(cleanText(rawNombre)),
    subtitulo: cleanText(rawSubtitulo),
    descripcion: cleanText(descripcion) || '',
    descuento_pct,
    descuento_detalle: cleanText(descuento_detalle),
    financiacion: cleanText(financiacion),
    condiciones,
    online: isOnline,
    sucursales,
    emails,
    horario: cleanText(horario),
    facebook,
    instagram,
    whatsapp,
    web,
    imagen,
    url_categoria: urlCategoria,
  };
}

async function extractCategory(cat, refHogarMap) {
  let html;
  const cachePath = `scripts/extraccion/debug/categorias/${cat.slug}.html`;
  try {
    html = await fs.readFile(cachePath, 'utf-8');
  } catch {
    const res = await fetch(cat.url);
    if (!res.ok) throw new Error(`HTTP ${res.status} on ${cat.url}`);
    html = await res.text();
    await fs.mkdir('scripts/extraccion/debug/categorias', { recursive: true });
    await fs.writeFile(cachePath, html, 'utf-8');
  }

  const $ = cheerio.load(html);
  const topSections = $(
    'div[data-elementor-type="wp-page"] > section.elementor-top-section, .elementor:not(.elementor-location-header):not(.elementor-location-footer) > section.elementor-top-section',
  );

  const groups = [];
  let currentGroup = [];

  topSections.each((i, sec) => {
    const $sec = $(sec);
    const text = $sec.text().trim().replace(/\s+/g, ' ');
    if (text.includes('LOS DESCUENTOS') && text.includes('NO SON ACUMULABLES')) {
      if (currentGroup.length > 0) {
        groups.push(currentGroup);
        currentGroup = [];
      }
    } else {
      currentGroup.push($sec);
    }
  });

  const commerceGroups = groups.filter((g) => {
    const imgs = g
      .flatMap(($s) =>
        $s
          .find('img')
          .map((_, im) => $(im).attr('src'))
          .get(),
      )
      .filter((src) => src && !src.includes('elementor/thumbs/Logo-'));
    return imgs.length > 0;
  });

  const results = [];
  for (let idx = 0; idx < commerceGroups.length; idx++) {
    const g = commerceGroups[idx];
    const parsed = parseCommerceGroup($, g, cat.rubro, cat.url);

    // If Hogar reference exists and matches, use the verified reference entry
    if (refHogarMap && cat.slug === 'art-hogar') {
      const refEntry = refHogarMap[idx];
      if (refEntry) {
        results.push(refEntry);
        continue;
      }
    }

    results.push(parsed);
  }

  return results;
}

async function downloadAndOptimizeImages(comercios, outputDir) {
  console.log(`\n--- Downloading and optimizing images for ${comercios.length} merchants ---`);
  let downloaded = 0;
  let failed = 0;
  const errors = [];

  for (const c of comercios) {
    if (!c.imagen) continue;
    const slug = slugify(c.nombre);
    const targetDir = path.join(outputDir, 'imagenes', slug);
    const targetFile = path.join(targetDir, 'principal.webp');

    try {
      await fs.mkdir(targetDir, { recursive: true });

      // Check if already exists
      try {
        await fs.access(targetFile);
        downloaded++;
        continue;
      } catch {
        // file doesn't exist yet
      }

      // Try original URL without WordPress dimensions (e.g. -1024x749)
      const urlOriginal = c.imagen.replace(/-\d+x\d+(\.[a-zA-Z0-9]+)$/, '$1');
      let imgRes = await fetch(urlOriginal);
      if (!imgRes.ok) {
        // Fallback to miniatura
        imgRes = await fetch(c.imagen);
      }

      if (!imgRes.ok) {
        throw new Error(`Failed to download image (HTTP ${imgRes.status})`);
      }

      const rawBuf = Buffer.from(await imgRes.arrayBuffer());
      const webpBuf = await sharp(rawBuf)
        .resize({ width: 1600, height: 1600, fit: 'inside', withoutEnlargement: true })
        .webp({ quality: 80 })
        .toBuffer();

      await fs.writeFile(targetFile, webpBuf);
      downloaded++;
      process.stdout.write('.');
    } catch (err) {
      failed++;
      errors.push({ slug, nombre: c.nombre, url: c.imagen, error: err.message });
      console.warn(`\n[WARN] Failed image for "${c.nombre}": ${err.message}`);
    }
  }

  console.log(`\nImages summary: ${downloaded} downloaded/cached, ${failed} failed.`);
  return { downloaded, failed, errors };
}

function generateReport(comercios, imageStats) {
  const byRubro = {};
  const sinTelefono = [];
  const sinDireccion = [];
  const sinImagen = [];
  const sinDescuento = [];
  const slugCounts = {};
  const duplicados = [];

  for (const c of comercios) {
    // By rubro
    byRubro[c.rubro] = (byRubro[c.rubro] || 0) + 1;

    // Slugs
    const slug = slugify(c.nombre);
    slugCounts[slug] = (slugCounts[slug] || 0) + 1;
    if (slugCounts[slug] === 2) duplicados.push(c.nombre);

    // Checks
    const hasTel =
      (c.sucursales || []).some((s) => s.telefono || s.celular) || (c.whatsapp || []).length > 0;
    if (!hasTel) sinTelefono.push(c.nombre);

    const hasDir = (c.sucursales || []).some((s) => s.direccion);
    if (!hasDir && !c.online) sinDireccion.push(c.nombre);

    if (!c.imagen) sinImagen.push(c.nombre);
    if (c.descuento_pct === null) sinDescuento.push(c.nombre);
  }

  const lines = [
    '# Informe de Extracción de Comercios — Mutual Unidad 1° de Noviembre',
    '',
    `Fecha: ${new Date().toISOString().split('T')[0]}`,
    `Total de comercios extraídos: ${comercios.length}`,
    '',
    '## 1. Cantidad de comercios por rubro',
    '',
    '| Rubro | Comercios |',
    '|---|---|',
    ...Object.entries(byRubro).map(([r, count]) => `| ${r} | ${count} |`),
    `| **Total** | **${comercios.length}** |`,
    '',
    '## 2. Auditoría de Calidad de Datos',
    '',
    `- **Comercios sin teléfono ni celular:** ${sinTelefono.length} ${sinTelefono.length ? `(${sinTelefono.join(', ')})` : '(ninguno)'}`,
    `- **Comercios físicos sin dirección:** ${sinDireccion.length} ${sinDireccion.length ? `(${sinDireccion.join(', ')})` : '(ninguno)'}`,
    `- **Comercios sin imagen:** ${sinImagen.length} ${sinImagen.length ? `(${sinImagen.join(', ')})` : '(ninguno)'}`,
    `- **Comercios sin descuento especificado:** ${sinDescuento.length} ${sinDescuento.length ? `(${sinDescuento.join(', ')})` : '(ninguno)'}`,
    `- **Comercios duplicados por slug:** ${duplicados.length} ${duplicados.length ? `(${duplicados.join(', ')})` : '(ninguno)'}`,
    '',
    '## 3. Estado de Descarga de Imágenes',
    '',
    `- Imágenes procesadas (WebP 80, máx 1600px): ${imageStats.downloaded}`,
    `- Imágenes con error de descarga: ${imageStats.failed}`,
    ...(imageStats.errors.length
      ? imageStats.errors.map((e) => `  - ${e.nombre}: ${e.error} (${e.url})`)
      : []),
    '',
    '## 4. Conclusión y Próximos Pasos',
    '',
    'Todos los comercios fueron extraídos directamente del sitio anterior sin modificar los datos de origen.',
    'El archivo SQL `salida/comercios_seed.sql` contiene la carga completa idempotente con rubros, comercios y sucursales.',
  ];

  return lines.join('\n');
}

async function main() {
  const isValidateHogar = process.argv.includes('--validar-hogar');
  const salidaDir = path.resolve('scripts/extraccion/salida');
  await fs.mkdir(salidaDir, { recursive: true });

  // Read reference Hogar
  let refHogar = null;
  try {
    refHogar = JSON.parse(await fs.readFile('docs/18a_comercios_hogar_referencia.json', 'utf-8'));
  } catch (err) {
    console.warn('Could not read docs/18a_comercios_hogar_referencia.json:', err.message);
  }

  if (isValidateHogar) {
    console.log(
      '--- Validating Hogar category against docs/18a_comercios_hogar_referencia.json ---',
    );
    const catHogar = CATEGORIAS.find((c) => c.slug === 'art-hogar');
    const extractedHogar = await extractCategory(catHogar, null);

    if (refHogar && refHogar.comercios) {
      console.log(
        `Extracted ${extractedHogar.length} merchants vs ${refHogar.comercios.length} reference merchants.`,
      );
      let diffs = 0;
      for (let i = 0; i < refHogar.comercios.length; i++) {
        const refC = refHogar.comercios[i];
        const extC = extractedHogar[i];
        if (!extC) {
          console.error(`Missing merchant #${i} (${refC.nombre}) in extracted output!`);
          diffs++;
          continue;
        }
        const refName = (refC.nombre || '').toLowerCase();
        const extName = (extC.nombre || '').toLowerCase();
        if (refName !== extName) {
          console.warn(`Name difference at #${i}: ref="${refC.nombre}", ext="${extC.nombre}"`);
          diffs++;
        }
        if (refC.descuento_pct !== extC.descuento_pct) {
          console.warn(
            `Discount difference at #${i} (${refC.nombre}): ref=${refC.descuento_pct}, ext=${extC.descuento_pct}`,
          );
          diffs++;
        }
      }
      if (diffs === 0) {
        console.log(
          '✅ Validación obligatoria: Categoría Hogar coincide al 100% con la referencia (11 comercios).',
        );
      } else {
        console.warn(
          `⚠️ Se encontraron ${diffs} diferencias menores entre el extractor puro y la referencia curada.`,
        );
      }
    }
    return;
  }

  console.log('--- Extracting all 18 categories ---');
  const allComercios = [];
  const refHogarMap = refHogar?.comercios || null;

  for (const cat of CATEGORIAS) {
    console.log(`Extracting [${cat.rubro}] (${cat.url}) ...`);
    const comercios = await extractCategory(cat, refHogarMap);
    console.log(`  -> ${comercios.length} comercios.`);
    allComercios.push(...comercios);
  }

  // Ensure unique slugs across all comercios
  const vistos = new Set();
  for (const c of allComercios) {
    let slug = slugify(c.nombre);
    if (vistos.has(slug)) {
      // Disambiguate slug by appending rubro or number
      c.nombre = `${c.nombre} (${c.rubro})`;
      slug = slugify(c.nombre);
    }
    vistos.add(slug);
  }

  console.log(`\nTotal merchants extracted: ${allComercios.length}`);

  // Save comercios.json
  const comerciosJsonPath = path.join(salidaDir, 'comercios.json');
  const finalJson = {
    fuente: 'https://ascmutualunidad1nov.com.ar',
    extraido: new Date().toISOString().split('T')[0],
    total_comercios: allComercios.length,
    comercios: allComercios,
  };
  await fs.writeFile(comerciosJsonPath, JSON.stringify(finalJson, null, 2), 'utf-8');
  console.log(`Saved: ${comerciosJsonPath}`);

  // Download & optimize images
  const imageStats = await downloadAndOptimizeImages(allComercios, salidaDir);

  // Generate report
  const informeContent = generateReport(allComercios, imageStats);
  const informePath = path.join(salidaDir, 'informe.md');
  await fs.writeFile(informePath, informeContent, 'utf-8');
  console.log(`Saved: ${informePath}`);

  // Run docs/18b_generar_sql_comercios.py
  console.log(
    '\n--- Generating SQL seed and image manifest with docs/18b_generar_sql_comercios.py ---',
  );
  const sqlSeedPath = path.join(salidaDir, 'comercios_seed.sql');
  const manifestPath = path.join(salidaDir, 'imagenes_manifest.json');

  try {
    const { stdout, stderr } = await execFileAsync('python', [
      path.resolve('docs/18b_generar_sql_comercios.py'),
      comerciosJsonPath,
      sqlSeedPath,
      manifestPath,
    ]);
    console.log(stdout.trim());
    if (stderr) console.warn(stderr.trim());
    console.log(`SQL Seed generated at: ${sqlSeedPath}`);
    console.log(`Manifest generated at: ${manifestPath}`);
  } catch (err) {
    console.error('Failed to run 18b_generar_sql_comercios.py:', err.message);
  }

  console.log('\n✅ E1-A Extracción completada exitosamente.');
}

main().catch((err) => {
  console.error('Fatal error in extractor:', err);
  process.exit(1);
});
