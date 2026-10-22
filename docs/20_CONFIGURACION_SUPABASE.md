# Configuración manual de Supabase

Esta guía conecta el repositorio con el proyecto Supabase que ya tiene SQL 01 a 07
aplicado. No aplica migraciones y no requiere compartir secretos en un chat.

## Antes de empezar

- Trabajar primero contra el proyecto de **desarrollo**, nunca producción.
- No ejecutar `supabase db push` todavía. Las migraciones iniciales fueron aplicadas
  manualmente y hay que revisar su historial antes de adoptar el flujo de CLI.
- No pegar en el repositorio, chat, URL ni capturas: `SUPABASE_ACCESS_TOKEN`, contraseña
  de base, `service_role`, QR secrets ni tokens de WhatsApp.

## 1. Verificar la base que ya existe

1. Abrir el proyecto de desarrollo en Supabase Dashboard.
2. Ir a **SQL Editor** y ejecutar `scripts/db/verificar-base.sql` completo.
3. Confirmar la primera fila: `49, 49, 42, 37, 8, 31, 11, 22, 8`.
4. Confirmar que la segunda consulta devuelve solo las siete funciones listadas en el
   comentario del archivo.
5. Si cualquier resultado difiere, detenerse: no aplicar ni reparar migraciones.

## 2. Autenticar y vincular la CLI

En PowerShell, dentro de `C:\mutual-1nov`:

```powershell
pnpm supabase login
pnpm supabase link --project-ref <referencia-de-20-caracteres>
pnpm supabase migration list --linked
```

La CLI solicita un Personal Access Token creado en el dashboard de Supabase. Ingresarlo
solo en la terminal local. Si pide la contraseña de base y solo se está generando tipos,
se puede omitir; para tareas de migración posteriores, usarla solo localmente.

Guardar la salida de `migration list`. Si los módulos `001` a `007` no figuran como
aplicados, no ejecutar `db push` ni `migration repair` por cuenta propia: hay que alinear
primero el historial con el estado real de la base.

## 3. Generar tipos reales

Cuando los pasos anteriores estén correctos:

```powershell
$env:SUPABASE_PROJECT_REF = '<referencia-de-20-caracteres>'
pnpm supabase:types
pnpm typecheck
```

El comando obtiene las definiciones desde el esquema `public` real, escribe
`src/lib/db.types.ts` y actualiza el re-export estable en `src/types/db.types.ts`.

## 4. Configurar la app local

1. En Dashboard, abrir **Project Settings → API**.
2. Copiar solo la URL del proyecto y la clave pública para el navegador.
3. Crear `C:\mutual-1nov\.env.local` desde `.env.example` y completar:

```dotenv
NEXT_PUBLIC_SUPABASE_URL=https://<referencia>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<clave-publica>
```

4. Conservar `SUPABASE_SERVICE_ROLE_KEY` vacío hasta implementar los límites de servidor
   y funciones de borde que realmente lo necesiten. Nunca usar ese valor en `NEXT_PUBLIC_*`.

## Resultado esperado

Después de esta guía, el repositorio puede generar tipos contra el proyecto correcto y
continuar P1 con clientes tipados y envoltorios RPC. La configuración de funciones de
borde, secretos y tareas programadas se realiza más adelante, dentro de P11.
