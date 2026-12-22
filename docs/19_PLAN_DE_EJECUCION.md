# Execution plan

This is the implementation checklist for the complete platform. It does not replace
the business, UX, permissions, SQL, or architecture documents in `docs/01` through
`docs/39`; those documents remain the source of truth. **Priority:** newer documents
override older ones (`docs/30_REUNION_CLAUDIO_ANALISIS_Y_PLAN.md` and
`docs/31_CORRECCIONES_ETAPA_1_V2.md` take precedence over earlier specs).

## How to use this plan

1. Complete one module at a time and run its acceptance checks.
2. Run the security audit before starting the dependent module.
3. Do not turn a feature on merely because its screen exists. The UI reads
   `rpc_modulos_activos()` and the database remains the final authority.
4. Record an explicit decision when a task depends on a business rule that is still
   open. Do not invent the rule in the application.
5. No row may be marked `[x]` without concrete verification evidence in the `Evidencia` column.

## Delivery order

| Phase | Outcome | Canonical references |
|---|---|---|
| Foundation | Repository, database contract, access control, design system | P0-P3 |
| Stage 1 | Public directory, approved registration, QR credential, basic panel | `18_ARRANQUE_ETAPA_1.md`, `22`, `31` |
| Stage 1 Fixes | Auth/activation fix, roles, importer with `fecha_alta`, credential states, public texts, security | `31_CORRECCIONES_ETAPA_1_V2.md` (G0-G6) |
| Stage 2 | Financing, delivery, settlements, operational panel | `23`–`28` (E2-A..E2-K) |
| Stage 3 | Social fee, employer portal, 3 documents, extended roster, reports | `33`–`36` (E3-A..E3-H) |
| Cross-cutting | Edge functions, mobile/PWA, demo mode, launch controls | P11-P14 |

## 0. Governance and prerequisites

| Estado | Tarea | Evidencia |
|---|---|---|
| [ ] | Confirmar razón social, aviso de privacidad, consentimiento, retención y revisión legal (Ley 25.326 / INAES). | Pendiente revisión legal (`docs/27`, `docs/30`) |
| [ ] | Resolver decisiones comerciales abiertas (costo financiero, base 20% + cuota social, facturación, 3 convenios, cierre/depósito de 33 empresas). | Pendiente respuestas de la mutual (`docs/30`, `docs/37` §8) |
| [x] | Proyecto Supabase activo (`lycqjitmgmcexdfxdixe.supabase.co`) con SQL 01–07, 008, 009, 010, 012 y 015 aplicados. | Verificado (`55 tablas / 55 RLS / 60 RPC / 44 capacidades / 11 roles / 33 empresas / 10 alias / 3 plantillas`) |
| [ ] | Definir backups, rotación de secretos, responsables y proceso de release revisado. | Pendiente |
| [~] | Archivos de la mutual recibidos y cargados en `docs/` (`37`, `38`, `39`) y en `supabase/seed/015_datos_mutual.sql` (28 empresas con CUIT, 5 extra del padrón, 3 plantillas en estado `pendiente`). | Faltan: importar el Excel real del padrón (`BALANCE 2025`, 799 filas) vía `/panel/afiliados`, compromisos previos, días reales de cierre, CUIT de Expreso el Vasquito y 5 empresas extra, y matrícula/teléfono/mail en `mutual_datos` (`docs/39`) |

## 1. Foundation & Stage 1 Corrections (`docs/19`, `docs/22`, `docs/31`)

### P0 — Repository preparation & G0 (Docs sync)

| Estado | Tarea | Evidencia |
|---|---|---|
| [x] | Next.js App Router, Tailwind v4, TypeScript estricto, ESLint, Prettier, Vitest y pipeline `pnpm verificar`. | `package.json`, `vitest.config.ts`, `tsconfig.json` |
| [x] | Plantilla de variables de entorno y chequeo de secretos (`pnpm security:check`). | `.env.example`, `scripts/verificar-seguridad.mjs` |
| [x] | Formateo moneda/fecha y diccionario completo `MUTUAL_*`. | `src/lib/formato.ts`, `src/lib/errores.ts`, `tests/unit/formato.test.ts`, `tests/unit/errores.test.ts` |
| [x] | Reorganización de `docs/` planos, actualización de `AGENTS.md` (precedencia 30/31 y Server Actions vs Edge Functions) y extracción SQL `008`/`009`/`012`. | `docs/`, `AGENTS.md`, `scripts/verificar-migraciones.mjs` |
| [x] | Reemplazar `script-src 'unsafe-inline'` de la CSP por nonce (F5 / G6). | `src/middleware.ts` (`'nonce-'` + `'strict-dynamic'` + `challenges.cloudflare.com`, `img-src` restringido sin `https:`), `tests/unit/seguridad-g6.test.ts` |

### P1 — Database contract and data access

| Estado | Tarea | Evidencia |
|---|---|---|
| [x] | SQL de producción Etapa 1 (`001`–`007`) copiados y verificados contra docs (`pnpm migrations:check`). | `supabase/migrations/001_base.sql` .. `007_modulos.sql` |
| [x] | SQL de producción Etapa 2 (`008_etapa2.sql`) y Etapa 3 (`009_etapa3.sql`) + `012_config_inicial.sql` + `015_datos_mutual.sql` extraídos en el repositorio y ejecutados en Supabase. | `supabase/migrations/008_etapa2.sql`, `009_etapa3.sql`, `supabase/seed/012_config_inicial.sql`, `015_datos_mutual.sql` |
| [x] | Ejecutar SQL `28` (`008`), `33` (`009`), `32` (`012`) y `38` (`015`) + `010_rate_limit_persistente.sql` en Supabase y verificar conteos/cálculos. | Ejecutado en `lycqjitmgmcexdfxdixe`: `55 tablas / 55 RLS / 60 RPC / 44 capacidades / 11 roles / 33 empresas / 10 alias / 3 plantillas / CUIT 33-71481153-9`; 8 cuotas = `$1.400.000` (pendiente `pnpm supabase:types`) |
| [x] | Clientes Supabase browser, server-cookie y server-only admin implementados. | `src/lib/supabase/browser.ts`, `server.ts`, `admin.ts`, `middleware.ts` |
| [x] | Wrappers RPC validados con Zod para Etapas 1, 2 y 3 implementados (`credencial`, `modulos`, `solicitudes`, `operaciones`, `configuracion`, `liquidaciones`, `seguridad`, `ordenes`, `compromisos`, `cuotaSocial`, `empresas`, `documentos`, `facturacion`, `usuarios`). | `src/lib/rpc/*.ts`, `tests/unit/rpc-contratos.test.ts`, `tests/unit/errores.test.ts` (`pnpm test`: 12 files / 54 tests) |
| [~] | Edge Functions (`otp-enviar`, `whatsapp-despachar`, `autorizacion-pdf`, `vencer-operaciones`, `orden-qr`, `orden-verificar`) y documentación de despliegue/`pg_cron` implementadas. | `supabase/functions/`, `supabase/functions/README.md` (pendiente `supabase functions deploy`, secretos y cron en proyecto) |
| [ ] | Correr baterías SQL `13`, `29`, `34` en proyecto de prueba (222 + 69 + 95 OK). | Pendiente (el usuario eligió trabajar directo sobre producción) |

### P2 & G1/G4/G6 — Authentication, roles, route protection & security

| Estado | Tarea | Evidencia |
|---|---|---|
| [x] | **G1:** Unificar correo sintético (`lib/auth/identidad.ts` con `@interno.mutual.local`), sincronizar `app_metadata.roles`, cambio de clave obligatorio en primer ingreso y activación desde `/panel/afiliados` y `/panel/comercios`. | `src/lib/auth/identidad.ts`, `activacion.ts`, `/cambiar-clave`, `tests/unit/identidad.test.ts` |
| [x] | **G6 / F5:** MFA (TOTP AAL2) obligatorio para personal en `/panel` con códigos de recuperación. | `src/app/mfa/`, `src/lib/auth/mfa.ts`, `mfa-codigos.ts`, `guardas.ts`, `src/middleware.ts`, `tests/unit/seguridad-g6.test.ts` |
| [x] | Redirección por zona, guardas server-side y `SelectorZona` implementados con `ROLES_POR_ZONA` centralizado y alineado con BD (`G4`). | `src/lib/config/index.ts`, `src/middleware.ts`, `src/lib/auth/guardas.ts`, `tests/unit/roles-permisos.test.ts` |
| [x] | **G4:** Centralizar `ROLES_POR_ZONA`, exigir `actividad.ver` en `/panel/actividad`, `config.ver` en `/panel/modulos`, resolver `/panel/auditoria`, exigir capacidad en `verificarCredencialQrAction`, URLs firmadas para fotos privadas y auditar `'use server'`. | `actividad/page.tsx`, `modulos/page.tsx`, `auditoria/page.tsx`, `escanear/actions.ts`, `src/lib/storage/firmas.ts`, `tests/unit/use-server-exports.test.ts` |
| [x] | Limpieza de sesión y caché de Service Worker al cerrar sesión. | `src/components/nav/BotonCerrarSesion.tsx`, `public/sw.js` |
| [x] | **G6 / F5:** Reemplazar rate limit en memoria por persistente, separar DNI vs email (solo fallidos) y agregar CAPTCHA Turnstile en formularios públicos e ingreso. | `supabase/migrations/010_rate_limit_persistente.sql` (pendiente correr en Supabase), `rate-limit-persistente.ts`, `turnstile.ts`, `TurnstileWidget.tsx`, `tests/unit/seguridad-g6.test.ts` |

### P3 & F2 — Design system and PWA shell

| Estado | Tarea | Evidencia |
|---|---|---|
| [x] | **F2:** Tokens `@theme`, `@custom-variant dark`, `SelectorTema` (Claro/Oscuro/Sistema), eliminación de `GlassCard`/blur, `PublicHeader` sólido con foco atrapado y `verificar:tokens`. | `src/app/globals.css`, `src/components/ui/SelectorTema.tsx`, `Card.tsx`, `PublicHeader.tsx`, `scripts/verificar-tokens.mjs` (`pnpm verificar:tokens`: 22 tokens / 189 archivos) |

### E1-A — Merchant extraction and import

| Estado | Tarea | Evidencia |
|---|---|---|
| [x] | Extractor reproducible ejecutado (134 comercios, 18 rubros), imágenes WebP y seed SQL generados y cargados en Supabase. | `scripts/extraccion/extractor.mjs`, `supabase/seed/comercios_seed.sql`, Supabase (`comercios: 134`, `rubros: 18`) |
| [x] | **F1:** Unificación de imágenes en Supabase Storage (`logos-comercios`, `134/134` subidas sin errores), `remotePatterns`, `ImagenComercio` con fallback e auditoría de duplicados (`0` duplicados). | `scripts/db/subir-imagenes.mjs`, `src/lib/formato.ts`, `next.config.ts`, `src/components/ui/ImagenComercio.tsx` |

### E1-B & G5 — Public site

| Estado | Tarea | Evidencia |
|---|---|---|
| [x] | **F3/F4 + E1-B:** Portada `/` completa (buscador, 18 rubros, 3 pasos, 6 comercios destacados diarios, CTA comercios, 5 FAQs, pie Bahía Blanca), directorio con filtros/paginación/loading y fichas de comercios con galería. | `src/app/(publico)/page.tsx`, `directorio/`, `institucional/`, `contacto/`, `privacidad/` (`pnpm build`: `/` dinámica + todas las rutas en verde) |
| [x] | **G5:** Quitar `"financiación"`, `"créditos"`, `"Promociones"` y `"% OFF"`, mostrar descuento real en `/directorio/[id]`, quitar porcentajes hardcodeados de portada. | `tests/unit/textos-publicos.test.ts` (verificado en `pnpm verificar`) |

### E1-C — Approved registration

| Estado | Tarea | Evidencia |
|---|---|---|
| [~] | Formularios públicos `/afiliarse` y `/adherir-comercio` + cola `/panel/solicitudes` implementados con anti-enumeración y regla `admin_plataforma`. | `src/app/(publico)/afiliarse/`, `adherir-comercio/`, `src/app/(panel)/panel/solicitudes/` |
| [x] | Agregar CAPTCHA Turnstile + rate limit persistente (`G6`) y corregir activación (`G1`). | `afiliarse/`, `adherir-comercio/`, `solicitudes/`, `tests/unit/seguridad-g6.test.ts` (`pnpm verificar`: 10 files / 42 tests + build) |

### E1-D & G3 — QR credential and scanning

| Estado | Tarea | Evidencia |
|---|---|---|
| [x] | Emisión y verificación HMAC-SHA256 con expiración de 120s, `timingSafeEqual`, escáner cámara + DNI fallback y registro en `uso_credencial`. | `src/lib/credencial/token.ts`, `tests/unit/credencial-qr.test.ts`, `src/app/(comercio)/comercio/escanear/` |
| [x] | **G3 (Parte A y B):** Corregida vista de credencial cuando `estado !== 'activo'` y soporte de período de espera (`rpc_mi_habilitacion()`, estado `en_espera` de 3 meses). | `src/lib/rpc/credencial.ts`, `CredencialDigital.tsx`, `afiliado/page.tsx`, `EscanearCredencial.tsx`, `tests/unit/credencial-qr.test.ts` |

### E1-E, G2 & F6 — Staff, affiliate and merchant panels

| Estado | Tarea | Evidencia |
|---|---|---|
| [~] | `/panel`, `/panel/afiliados`, `/panel/comercios`, `/panel/solicitudes`, `/panel/actividad`, `/panel/modulos` implementados. | `src/app/(panel)/panel/` |
| [x] | **G2:** Mapear `fecha_alta` en importador (regla de seguridad si falta), soportar `.xlsx` server-side, quitar estado `'inactivo'`, sumar campos y reporte descargable. | `src/lib/importador/padron.ts`, `padron-servidor.ts`, `afiliados/actions.ts`, `GestionAfiliados.tsx`, `tests/unit/importador-padron.test.ts` |
| [x] | **F6:** Pantallas faltantes de Etapa 1 implementadas y compiladas: `/afiliado/{actividad,avisos,perfil}`, `/comercio/{retiros,historial,equipo}`, `/panel/{usuarios,rubros,empresas,auditoria,comercios/[id]/galeria}` (pendiente capturas en vivo a 1366×768, 1024×768, 768×1024 y 390×844 / E2E Playwright en celular real). | `pnpm verificar` (54 tests en verde + `next build` 52 rutas) |

## 2. Stage 2 — Financial workflow (`docs/23`–`28`)

| Estado | Tarea | Evidencia |
|---|---|---|
| [x] | **E2-A a E2-K:** Contratos RPC, diccionario `MUTUAL_*`, `/afiliado/compras`, `/comercio/cotizar`, `/panel/recibos`, `/panel/aprobaciones`, `/panel/presupuestos/nuevo`, `/panel/ordenes/nueva`, `/panel/operaciones/[id]`, `/panel/liquidaciones` (+ export XLSX/CSV/PDF), `/panel/afiliados/compromisos`, `/panel/configuracion`, `/panel/reportes` y 6 Edge Functions en `supabase/functions/`. Interruptores de Etapa 2 permanecen apagados hasta definición comercial. | `pnpm verificar` (`12 files / 54 passed`, `next build` en verde, `0` leaks en `.next/static`) + `supabase/functions/README.md` |

## 3. Stage 3 — Social fee, employer portal & reports (`docs/33`–`36`)

| Estado | Tarea | Evidencia |
|---|---|---|
| [x] | **E3-A a E3-H:** Roles nuevos (`comision`, `gestor_comercios`, `empresa`), `/empresa` y `/empresa/[liquidacionId]` + export Excel/PDF, importador `BALANCE 2025` (`rpc_resolver_empresas`, `rpc_agregar_alias_empresa`, `ficha_afiliacion_path`, `cuil`, `domicilio`, `localidad`), `/panel/cuota-social`, editor/generador/PDF 3-en-1 de documentos legales (`autorizacion_compra`, `mutuo_asociado`, `debito_empresa`), `mutual_datos`, `/panel/comercios/facturacion` y pruebas unitarias de matriz/plantillas. Interruptor `cuota_social.activa` permanece `false`. | `pnpm verificar` (`roles-permisos.test.ts`, `importador-padron.test.ts`, `plantillas-documentos.test.ts`, `next build` en verde) |
