# Informe de Extracción de Comercios — Mutual Unidad 1° de Noviembre

Fecha: 2026-10-20
Total de comercios extraídos: 134

## 1. Cantidad de comercios por rubro

| Rubro             | Comercios |
| ----------------- | --------- |
| Art. Hogar        | 11        |
| Automotor - Motos | 14        |
| Camping - Pesca   | 3         |
| Salones y Fiestas | 8         |
| Construcción      | 10        |
| Deportes          | 4         |
| Educación         | 2         |
| Gastronomía       | 16        |
| Indumentaria      | 14        |
| Joyerías          | 2         |
| Librerías         | 4         |
| Ópticas           | 9         |
| Profesionales     | 9         |
| Salud - Belleza   | 13        |
| Servicios         | 1         |
| Tecnología        | 4         |
| Turismo           | 7         |
| Varios            | 3         |
| **Total**         | **134**   |

## 2. Auditoría de Calidad de Datos

- **Comercios sin teléfono ni celular:** 1 (Big Six)
- **Comercios físicos sin dirección:** 7 (Gota Representaciones, Planeta Sport, Las Gurisas, Jp Indumentaria, Farmacia Chistik, Pianolandia, Complejo Barcelona)
- **Comercios sin imagen:** 0 (ninguno)
- **Comercios sin descuento especificado:** 9 (Pau Eventos, Tartaglia Christian Ignacio Odontólogo, Dr. Matías Fernández, Dra. María Victoria Muguerza, Vgs Odontología, Rigoglio Juárez, Consultorio Dental, Dra. Aguilar Paula Lorena, Heat N Cold Refrigeraciones)
- **Comercios duplicados por slug:** 0 (ninguno)

## 3. Estado de Descarga de Imágenes

- Imágenes procesadas (WebP 80, máx 1600px): 134
- Imágenes con error de descarga: 0 (todas descargadas y optimizadas)

## 4. Conclusión y Próximos Pasos

Todos los comercios fueron extraídos directamente del sitio anterior sin modificar los datos de origen.
El archivo SQL `salida/comercios_seed.sql` contiene la carga completa idempotente con rubros, comercios y sucursales.
