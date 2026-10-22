# 19 · Arquitectura del proyecto — carpetas, capas, rutas y contratos

Versión 1 · 15 de octubre de 2026 · Es el documento que dice **cómo se construye** la aplicación: estructura de carpetas, qué va en cada una, cómo se conectan las capas y qué hace cada pantalla y función de borde.

Complementa a `14_PROMPTS_ANTIGRAVITY.md` (qué pedirle a Antigravity) y a `18_ARRANQUE_ETAPA_1.md` (qué construir primero).

---

## 1. Cómo usar este documento

1. Crear la aplicación con el prompt P0 (sección 13).
2. Ejecutar `19a_crear_estructura.mjs` (copiarlo a `scripts/crear-estructura.mjs`): crea **todas** las carpetas de este documento, con un `README.md` en cada una que explica qué va y qué no, el archivo `AGENTS.md` con las reglas del proyecto para Antigravity, `.env.example` y la integración continua. No pisa ningún archivo existente.
3. Copiar los archivos `.md` (del 00 al 19) a la carpeta `docs/`.
4. Pegar los prompts del documento 14 de a uno. Cada prompt completa carpetas concretas (sección 14).

## 2. Verificar la base de datos que ya ejecutaste

Antes de construir, confirmá que los SQL 01 a 07 quedaron bien. En el SQL Editor de Supabase, pegá y ejecutá:

```sql
select
  (select count(*) from pg_tables where schemaname = 'public')                              as tablas,        -- 49
  (select count(*) from pg_tables where schemaname = 'public' and rowsecurity)              as con_rls,       -- 49
  (select count(*) from pg_proc where pronamespace = 'public'::regnamespace
                                  and proname like 'rpc\_%')                                as funciones_rpc, -- 42
  (select count(*) from capacidades)                                                        as capacidades,   -- 37
  (select count(*) from roles)                                                              as roles,         -- 8
  (select count(*) from parametros_def)                                                     as parametros,    -- 31
  (select count(*) from reglas_control)                                                     as reglas,        -- 11
  (select count(*) from operacion_transiciones)                                             as transiciones,  -- 22
  (select count(*) from storage.buckets)                                                    as buckets;       -- 8
```

Si algún número no coincide, frená y mandame el resultado: significa que un módulo no se ejecutó completo.

Comprobación de seguridad (no debe devolver filas, salvo las funciones que usan las políticas de acceso):

```sql
select p.proname
from pg_proc p
where p.pronamespace = 'public'::regnamespace
  and (has_function_privilege('anon', p.oid, 'execute')
       or (has_function_privilege('authenticated', p.oid, 'execute') and p.proname not like 'rpc\_%'))
order by 1;
-- Esperado: solo fn_afiliado_actual, fn_comercios_del_usuario, fn_es_afiliado_de, fn_es_vendedor_de,
--           fn_puede_ver_operacion, fn_sucursales_del_usuario y fn_tiene_capacidad.
```

## 3. Decisiones de arquitectura

| Tema | Decisión | Por qué |
|---|---|---|
| Aplicación | **Una sola app Next.js** (App Router, TypeScript estricto) con cuatro zonas por grupos de rutas: público, afiliado, comercio y panel | Un solo despliegue y una sola base de código; las zonas comparten componentes y reglas |
| Lógica de dinero | **Toda en la base de datos** (funciones `fn_*` y `rpc_*`) | Es transaccional, auditable y probada (222 verificaciones). El cliente no calcula nada |
| Acceso a datos | Escrituras **solo por `rpc_*`**; lecturas por consultas permitidas por RLS | Un cambio de estado no se puede hacer salteando las reglas |
| Datos y mutaciones | Server Components para leer; **server actions** para llamar a las `rpc_*`; route handlers solo para exportaciones y chequeo de salud | Menos JavaScript en el celular y los secretos quedan en el servidor |
| Funciones de borde | Supabase Edge Functions (Deno) para lo que necesita secretos: WhatsApp, QR firmado, captcha, activar cuentas, PDF | La clave `service_role` y los secretos nunca llegan al navegador |
| Estado del cliente | Mínimo: **Zustand** solo para estado de interfaz (filtros, diálogos) | No hay estado global de datos: el servidor es la fuente de verdad |
| Estilos | **Tailwind CSS** con variables de color (modo claro y oscuro) y componentes propios | Liviano; sin librería de componentes pesada |
| Animación | **Ninguna librería.** Si hace falta una transición, solo `transform` y `opacity` | Evita consumo de CPU en equipos modestos |
| Validación | **zod** en todos los bordes (formularios, funciones de borde, respuestas) | Una sola definición de cada dato |
| PWA | **Serwist**: guarda solo la cáscara de la app. Nunca datos financieros | Instalable sin tiendas, sin riesgo de datos viejos |
| QR y cámara | `qr-scanner` y `qrcode` con **importación dinámica**, solo en las pantallas que los usan | No cargan en el resto de la app |
| Exportaciones | Excel, CSV y PDF **solo en route handlers del servidor** (con `server-only`) | Las librerías pesadas no deben terminar en el JavaScript del cliente |
| Pruebas | **Vitest** (unitarias) y **Playwright** (punta a punta, solo Chromium) | Rápido en equipos modestos; E2E completo en integración continua |
| Despliegue | **Netlify** para la app; Supabase para base y funciones; variables por ambiente | Es lo que ya usás en otros proyectos |
| Zona horaria y moneda | `America/Argentina/Buenos_Aires` y pesos en centavos | Coincide con el cálculo de la base |
| Idioma | Interfaz en español rioplatense desde un único archivo de textos | Un solo lugar para corregir textos |
| Windows | Scripts en **Node (`.mjs`)**, no en bash; `.gitattributes` con finales de línea LF | Se ejecutan igual en Windows, sin WSL |

## 4. Árbol de carpetas

```
mutual-plataforma/
├─ AGENTS.md                      reglas del proyecto para Antigravity (las crea el script)
├─ README.md
├─ package.json  tsconfig.json  next.config.ts  eslint.config.mjs  vitest.config.ts  playwright.config.ts
├─ .env.example  .gitignore  .gitattributes
├─ .github/workflows/ci.yml       integración continua
│
├─ docs/                          los archivos .md del 00 al 19
│  └─ diseno/                     referencias aprobadas de Stitch
│
├─ supabase/
│  ├─ migrations/                 001_base.sql … 007_modulos.sql (SQL de producción) y siguientes
│  ├─ demo/                       008_demo.sql, 009_pruebas.sql (solo bases de prueba)
│  ├─ seed/                       SQL de comercios y rubros generado por el extractor
│  └─ functions/                  funciones de borde (Deno)
│     ├─ _shared/                 cors, autenticación, cliente admin, límites, HMAC, logs
│     ├─ otp-enviar/   credencial-qr/   credencial-verificar/   foto-firmada/
│     ├─ orden-qr/     orden-verificar/ vencer-operaciones/     afiliado-activar/
│     └─ comercio-activar/   solicitud-enviar/   autorizacion-pdf/
│
├─ scripts/
│  ├─ crear-estructura.mjs        este mismo script de estructura
│  ├─ extraccion/                 extractor de comercios (salida/ no se sube al repositorio)
│  ├─ importadores/               padrón y comercios por lotes
│  └─ db/                         generar tipos, verificar la base, cargar seeds
│
├─ public/
│  └─ icons/                      íconos de la PWA
│
├─ src/
│  ├─ middleware.ts               sesión y protección de zonas
│  ├─ app/
│  │  ├─ layout.tsx   globals.css   not-found.tsx   error.tsx   manifest.ts   sw.ts
│  │  ├─ (publico)/               sitio público + ingresar
│  │  ├─ (afiliado)/afiliado/     app del afiliado
│  │  ├─ (comercio)/comercio/     app del comercio
│  │  ├─ (panel)/panel/           panel de la mutual
│  │  └─ api/                     exportar/ y health/ (solo servidor)
│  ├─ components/
│  │  ├─ ui/  layout/  forms/     base común
│  │  └─ publico/  afiliado/  comercio/  panel/
│  ├─ lib/
│  │  ├─ supabase/                browser.ts  server.ts  admin.ts  middleware.ts
│  │  ├─ rpc/                     base.ts + un archivo por área
│  │  ├─ queries/                 lecturas permitidas por RLS
│  │  ├─ auth/                    guardas, contexto de usuario, redirección por rol
│  │  ├─ modulos/                 lectura de rpc_modulos_activos
│  │  ├─ errores/                 diccionario MUTUAL_* y traducirError
│  │  ├─ formato/                 pesos, fechas, mes
│  │  ├─ validacion/              esquemas zod
│  │  └─ config/                  rutas, buckets, límites de interfaz
│  ├─ messages/es-AR.ts           todos los textos de la interfaz
│  └─ types/                      db.types.ts (generado) y dominio.ts
│
└─ tests/
   ├─ unit/   e2e/   fixtures/
```

En cada carpeta de ruta (por ejemplo `src/app/(panel)/panel/solicitudes/`) conviven un `README.md` (lo crea el script) y los archivos de Next.js: `page.tsx`, `loading.tsx`, `error.tsx` y, si hace falta, `actions.ts` (server actions de esa pantalla).

## 5. Capas y reglas de dependencia

```
  Pantalla (page.tsx, componentes)
        │  llama a
        ▼
  Server action / route handler  (actions.ts, api/…)         ← valida con zod, comprueba permisos
        │  llama a
        ▼
  src/lib/rpc/*  (escrituras)     src/lib/queries/*  (lecturas)
        │
        ▼
  src/lib/supabase/server.ts  →  Supabase (RLS + rpc_*)
                                      ▲
  Funciones de borde (supabase/functions) ── usan service_role, solo lo que la base no puede hacer
```

Reglas, que el lint debe hacer cumplir (`no-restricted-imports`):

1. Un componente **no importa** `lib/supabase/*`: usa server actions o lee datos desde la página.
2. `lib/supabase/admin.ts` solo se importa desde archivos con `import 'server-only'` y nunca desde `components/`.
3. `lib/rpc/*` es el **único** lugar que llama a `rpc_*`. Cada función valida la respuesta con zod y traduce el error con `traducirError`.
4. `exceljs`, `pdf-lib` y similares solo se importan dentro de `app/api/exportar/**`.
5. `qr-scanner` y `qrcode` solo con `import()` dinámico.
6. Ningún archivo fuera de `lib/formato` convierte centavos a pesos, y nadie suma ni multiplica dinero.
7. Las zonas no se importan entre sí: `components/afiliado` no usa nada de `components/panel`.

## 6. Mapa de rutas

Generado por el mismo script (`node scripts/crear-estructura.mjs --mapa`), así el mapa y las carpetas nunca difieren. «Etapa 1» es lo que se construye primero; «2» es financiación y control; «después» queda apagado hasta que la mutual lo pida.

{{MAPA}}

La columna **Módulo** indica qué interruptor `modulo.*` debe estar activo para que la ruta se muestre. La interfaz lo lee de `rpc_modulos_activos` una vez por pedido (en el `layout` de cada zona) y oculta lo apagado; la base lo rechaza igual si alguien insiste.

## 7. Contratos de los archivos centrales

Solo firmas y responsabilidades. El código lo escribe Antigravity siguiendo estos contratos.

**`src/lib/rpc/base.ts`**
```ts
// Llama a una función rpc_* con el cliente del servidor, valida la respuesta con zod y traduce los errores.
callRpc<T>(nombre: string, parametros: Record<string, unknown>, esquema: z.ZodType<T>): Promise<Resultado<T>>
// Resultado<T> = { ok: true, dato: T } | { ok: false, codigo: string, mensaje: string }
// Los resultados que no son errores (CODIGO_INCORRECTO, DNI_NO_COINCIDE…) llegan como { ok: true, dato: { ok: false, motivo } }.
```

**`src/lib/auth/guardas.ts`**
```ts
requireUsuario(): Promise<UsuarioActual>                    // redirige a /ingresar si no hay sesión
requireZona(zona: 'afiliado'|'comercio'|'panel'): Promise<UsuarioActual>
requireCapacidad(capacidad: string): Promise<UsuarioActual> // consulta las capacidades del usuario; nunca el nombre del rol
tieneCapacidad(usuario: UsuarioActual, capacidad: string): boolean
```

**`src/lib/modulos/index.ts`**
```ts
getModulosActivos(): Promise<Modulos>   // llama a rpc_modulos_activos, una vez por pedido (React cache)
exigirModulo(m: Modulos, nombre: keyof Modulos): void  // notFound() si está apagado
```

**`src/middleware.ts`**
- Refresca la sesión con `@supabase/ssr`.
- Bloquea el acceso cruzado entre zonas (un afiliado no entra a `/panel` ni a `/comercio`).
- No decide permisos finos: eso lo hacen las guardas y la base.

**`src/lib/errores/index.ts`**
```ts
traducirError(error: unknown): { codigo: string, texto: string }   // diccionario del documento 03, sección 9
```

**`src/lib/formato/index.ts`**: `pesos(centavos)`, `fechaCorta(iso)`, `mes(isoFecha)`. Con pruebas unitarias.

**Server actions:** una por acción de usuario, siempre con la misma forma: validar entrada con zod → comprobar permiso → llamar a `lib/rpc` → `revalidatePath` → devolver un resultado serializable. Deshabilitar el botón mientras corre (sin doble envío).

## 8. Funciones de borde

Todas en `supabase/functions/<nombre>/index.ts` con el código común en `_shared/`.

| Función | La llama | Autenticación | Secretos | Usa de la base |
|---|---|---|---|---|
| `solicitud-enviar` | Formularios públicos | Anónima + captcha + límite por IP | `TURNSTILE_SECRET_KEY` | `fn_crear_solicitud_afiliacion`, `fn_crear_solicitud_comercio` |
| `afiliado-activar` | Panel (personal) | JWT con capacidad `afiliados.editar` | `SUPABASE_SERVICE_ROLE_KEY` | `fn_vincular_afiliado` |
| `comercio-activar` | Panel (personal) | JWT con capacidad `solicitudes.comercio.gestionar` | `SUPABASE_SERVICE_ROLE_KEY` | `fn_vincular_admin_comercio` |
| `credencial-qr` | App del afiliado | JWT de afiliado | `QR_SIGNING_SECRET` | — (firma el token) |
| `credencial-verificar` | App del comercio | JWT de vendedor | `QR_SIGNING_SECRET` | `rpc_identificar_afiliado`, tabla `uso_credencial` (QR vencidos) |
| `foto-firmada` | App del comercio | JWT de vendedor | `SUPABASE_SERVICE_ROLE_KEY` | `rpc_ver_identidad` |
| `orden-qr` | App del afiliado | JWT de afiliado | `QR_SIGNING_SECRET` | — |
| `orden-verificar` | App del comercio | JWT de vendedor | `QR_SIGNING_SECRET` | `rpc_ver_identidad` |
| `otp-enviar` | App del afiliado | JWT de afiliado | `SUPABASE_SERVICE_ROLE_KEY`, `WHATSAPP_API_TOKEN` | `fn_generar_otp` |
| `autorizacion-pdf` | Servidor (tras aprobar) | JWT de personal | `SUPABASE_SERVICE_ROLE_KEY` | `autorizaciones_descuento` |
| `vencer-operaciones` | Tarea programada | Secreto de la tarea | `SUPABASE_SERVICE_ROLE_KEY` | `fn_vencer_operaciones` |

Reglas comunes (en `_shared/`): CORS cerrado a los dominios propios; validar el JWT y la capacidad del llamador antes de usar `service_role`; límite de intentos por usuario e IP; **nunca** registrar DNI, teléfonos, códigos ni tokens en los logs; respuestas con el mismo formato (`{ ok, dato }` o `{ ok: false, codigo }`).

## 9. Variables de entorno

| Variable | Dónde | Secreta | Para qué |
|---|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | App | No | Dirección del proyecto |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | App | No | Clave pública (todo se protege con RLS) |
| `NEXT_PUBLIC_SITE_URL` | App | No | Dirección del sitio |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | App | No | Captcha de los formularios |
| `SUPABASE_SERVICE_ROLE_KEY` | Servidor y funciones de borde | **Sí** | Nunca en el navegador |
| `QR_SIGNING_SECRET` | Funciones de borde | **Sí** | Firma de los QR |
| `TURNSTILE_SECRET_KEY` | Funciones de borde | **Sí** | Verifica el captcha |
| `WHATSAPP_PROVEEDOR` | Funciones de borde | No | `consola` en desarrollo, el real en producción |
| `WHATSAPP_API_URL`, `WHATSAPP_API_TOKEN` | Funciones de borde | **Sí** | Envío por WhatsApp |
| `APP_ENV` | App | No | `local`, `staging`, `production` |
| `MODO_DEMO` | App | No | Cartel de datos ficticios. Nunca activo en producción |

Las variables secretas de las funciones de borde se cargan con `supabase secrets set`; las de la app, en el panel de Netlify por ambiente.

## 10. Seguridad de la arquitectura

- **Cabeceras** (en `next.config.ts`): `Content-Security-Policy` estricta (solo el dominio propio, Supabase y el captcha), `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(self)`, `Strict-Transport-Security` y `frame-ancestors 'none'`.
- **Cookies de sesión** gestionadas por `@supabase/ssr`; cierre de sesión que limpia el almacenamiento local y la caché del service worker.
- **Nada sensible en el cliente:** ni sueldos, ni DNI completos, ni códigos, ni `service_role`.
- **Service worker** que no guarda respuestas de la base ni de las funciones de borde.
- **Límites de subida** por bucket (ya definidos en la base) y validación del tipo de archivo también en el servidor.
- **Dependencias:** pocas, fijas y revisadas; activar el aviso de vulnerabilidades del repositorio.
- **Auditoría:** cada acción relevante ya queda registrada por la base; la app no necesita un segundo registro.

## 11. Rendimiento

Presupuestos del documento 03 (JavaScript inicial menor a 170 KB en las apps móviles y 250 KB en el panel, carga en 4G menor a 2,5 s) más estas reglas de arquitectura:

1. Server Components por defecto; `"use client"` solo donde hace falta.
2. Listas paginadas del lado del servidor, de a 25, con filtros indexados. Revisar que la búsqueda siga funcionando después de paginar.
3. Imágenes con `next/image`, en WebP, con carga diferida y tamaños declarados.
4. Librerías pesadas (Excel, PDF) solo en el servidor; **medir el tamaño del paquete** en cada módulo y frenar si una librería agrega más de 30 KB al cliente.
5. Sin animaciones decorativas. Transiciones de 150 ms como máximo, solo `transform` y `opacity`.
6. Cargar de forma dinámica el escáner de QR, la cámara y los editores del panel.

**Para trabajar en una computadora modesta:** usar el servidor de desarrollo con Turbopack si la versión de Next.js lo ofrece, no correr Playwright en todos los navegadores (solo Chromium), dejar los E2E completos para la integración continua y correr `npm run verificar` antes de cada commit, no en cada cambio.

## 12. Convenciones

| Tema | Regla |
|---|---|
| Nombres | Términos de dominio en español (`afiliado`, `comercio`, `operacion`, `cuota`); construcciones técnicas en inglés (`callRpc`, `requireCapacidad`) |
| Archivos | Carpetas de rutas en español y minúsculas; componentes en `PascalCase.tsx`; utilidades en `camelCase.ts` |
| Commits | En español, `tipo: resumen` (`feat`, `fix`, `docs`, `test`, `refactor`, `chore`) |
| Ramas | `main` (producción), `dev` (integración), `feat/…` por módulo |
| Pull request | Una por módulo; con la lista «archivos, cómo probarlo, pendientes» y el informe del Agente Auditor |
| Definición de terminado | Compila, `npm run verificar` pasa, criterios de aceptación del prompt cumplidos, sin hallazgos críticos ni altos del auditor, README de la ruta actualizado |

## 13. Crear el proyecto en Windows (PowerShell)

```powershell
# 1) Crear la aplicación (verificá las opciones con: npx create-next-app@latest --help)
npx create-next-app@latest mutual-plataforma --typescript --tailwind --eslint --app --src-dir --import-alias "@/*" --use-npm
cd mutual-plataforma

# 2) Borrar la página de ejemplo (choca con la del grupo (publico))
Remove-Item src\app\page.tsx

# 3) Crear la estructura completa
mkdir scripts
# copiar 19a_crear_estructura.mjs a scripts\crear-estructura.mjs y luego:
node scripts/crear-estructura.mjs

# 4) Copiar los .md a docs\ y abrir el proyecto en Antigravity

# 5) Dependencias (usar las últimas versiones estables)
npm install @supabase/supabase-js @supabase/ssr zod zustand server-only qr-scanner qrcode serwist @serwist/next
npm install -D vitest @playwright/test prettier supabase

# 6) Variables de entorno
Copy-Item .env.example .env.local   # completar con los datos de tu proyecto de Supabase
```

Scripts de `package.json` que debe agregar el prompt P0:

| Script | Hace |
|---|---|
| `verificar` | Tipos (`tsc --noEmit`), lint y pruebas unitarias |
| `db:tipos` | `supabase gen types typescript --linked > src/types/db.types.ts` |
| `db:estado` | Corre la verificación del apartado 2 contra la base |
| `test:e2e` | Playwright en Chromium |

Nota para Windows: ejecutá `db:tipos` **desde npm** (`npm run db:tipos`) y no pegando el comando en PowerShell, porque PowerShell antiguo guarda la redirección en UTF-16 y rompe el archivo.

## 14. Qué prompt completa qué carpeta

| Prompt | Carpetas y archivos que crea o completa |
|---|---|
| P0 | Proyecto Next.js, `package.json`, lint, `lib/formato`, `lib/errores`, `lib/config`, `messages/`, `tests/unit`, `.github/workflows` |
| P1 | `supabase/migrations`, `supabase/demo`, `types/`, `lib/supabase/`, `lib/rpc/`, `lib/queries/`, `lib/validacion/`, `scripts/db` |
| P2 | `middleware.ts`, `lib/auth/`, `lib/modulos/`, `(publico)/ingresar`, redirecciones por zona |
| P3 | `components/ui`, `components/layout`, `components/forms`, `globals.css`, `manifest.ts`, `sw.ts`, `public/icons` |
| P11 | `supabase/functions/**` (todas) |
| E1-A | `scripts/extraccion`, `supabase/seed` |
| E1-B | `(publico)/**`, `components/publico` |
| E1-C | `(publico)/como-afiliarse`, `(publico)/adherir-comercio`, `(panel)/panel/solicitudes`, `supabase/functions/solicitud-enviar`, `afiliado-activar`, `comercio-activar` |
| E1-D | `(afiliado)/afiliado/credencial`, `(comercio)/comercio/escanear`, `components/afiliado`, `components/comercio`, funciones de borde de QR |
| E1-E | `(panel)/panel/**` de la Etapa 1, `scripts/importadores` |
| P5, P6 | Resto de `(afiliado)` y `(comercio)` (Etapa 2) |
| P7, P9, P10 | `(panel)/panel/aprobaciones`, `operaciones`, `liquidaciones`, `pagos`, `configuracion/**` |
| P12 | `manifest.ts`, `sw.ts`, captura de foto, instalación |
| P13 | `(panel)/panel/demo`, modo demostración |
| P14 | `tests/e2e`, cabeceras de seguridad, monitoreo, lista de salida |

## 15. Primer día

1. Verificar la base (sección 2).
2. Crear el proyecto y la estructura (sección 13).
3. Pegar la regla global del documento 14 (ya quedó en `AGENTS.md`) y ejecutar **P0**.
4. Ejecutar **P1**; revisar con el Agente Auditor.
5. Ejecutar **P2** y **P3**.
6. Seguir con el documento 18: E1-A, E1-B, E1-C, E1-D y E1-E.
