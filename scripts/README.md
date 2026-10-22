# Scripts de mantenimiento

E1-A agregará el extractor del sitio público actual. REA se usará únicamente como
herramienta de investigación autorizada para observar ese sitio o artefactos propios; no
es una dependencia de ejecución de la aplicación.

# Project scripts

- `verificar-migraciones.mjs` confirms that the versioned SQL is an exact copy of its
  approved documentation source.
- `verificar-seguridad.mjs` rejects versioned secrets and browser-exposed service keys.
