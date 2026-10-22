# Plataforma Mutual Unidad 1° de Noviembre

Aplicación única de la Asociación Mutual Unidad 1° de Noviembre. La fuente de verdad
funcional, de seguridad y de UX está en [`docs/`](./docs/).

## Estado actual

P0 está aprobado. P1 está en curso: las migraciones aprobadas, la configuración local
de Supabase y la herramienta CLI ya están versionadas. Faltan los tipos generados desde
el proyecto Supabase aplicado, los clientes tipados y los envoltorios RPC. No hay
pantallas de negocio ni flujos financieros implementados.

## Requisitos locales

- Node.js 22 LTS o superior.
- Corepack y pnpm 10.
- Git.

Luego de instalar Node.js:

```powershell
corepack enable
corepack prepare pnpm@10.28.1 --activate
pnpm install
pnpm verificar
```

En una red corporativa con certificados administrados por Windows, el repositorio usa
el almacén de certificados del sistema (`node-options=--use-system-ca`) sin desactivar
la verificación TLS.

Copiá `.env.example` a `.env.local` y cargá los valores del proyecto de Supabase. Nunca
subas `.env.local`, claves de servicio, DNI, sueldos, OTP ni exportaciones con datos reales.

## Calidad

`pnpm verificar` ejecuta detección de secretos, formato, chequeo de tipos estricto,
ESLint, pruebas unitarias y build de producción. Debe pasar antes de avanzar de módulo.

## Arquitectura

- Next.js App Router + TypeScript estricto + Tailwind CSS v4.
- Supabase es la plataforma de autenticación, datos, Storage y funciones de borde.
- Todo cálculo de dinero y transición de estados pertenece a RPC de la base de datos.
- `SUPABASE_SERVICE_ROLE_KEY` solo puede ser leída en código servidor o Edge Functions.

No se usa Better-Auth ni Drizzle: duplicarían la capa de autorización definida en
Supabase, las RPC y RLS del proyecto.
