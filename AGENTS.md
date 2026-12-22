# AGENTS.md

> Reglas obligatorias para CUALQUIER agente en este repo.

## Stack
- TypeScript estricto
- Next.js 16 App Router
- React 19
- Tailwind v4 + shadcn/ui
- Postgres 17 + Drizzle ORM
- Better-Auth, TanStack Query
- pnpm (build, test, lint)

## Reglas
1. NUNCA inventes APIs sin documentación
2. NUNCA borres archivos sin pedir
3. SIEMPRE tests antes de codear (pnpm test + typecheck)
4. REALizar code reviews con /skills o revise (auto)
5. Si un documento nuevo contradice a uno anterior, manda el más reciente. Los documentos 30 y 31 mandan sobre los anteriores.
6. Arquitectura de servidor: usar Server Actions para todo lo que hace el usuario autenticado, y Edge Functions solo para lo que necesita ejecutarse sin el servidor de la app (tareas programadas como vencimientos/WhatsApp y generación de PDF si hay límites de tiempo).

## Comandos
- pnpm dev
- pnpm build
- pnpm test
- pnpm lint
- pnpm typecheck

## Cómo se da por terminada una tarea
- Una fila del plan maestro solo se marca completa (✅) con evidencia: captura de pantalla, salida de una prueba o un comando. Compilar no es evidencia de que funcione.
- Cada fila del plan maestro lleva su criterio de aceptación y el enlace a su evidencia.
- Las pantallas se revisan con capturas a 1366×768, 1024×768, 768×1024 y 390×844, en claro y oscuro.
- Si algo se desvía del documento de referencia, avisar y proponer la corrección; no resolverlo en silencio.
- Prohibido afirmar «listo para producción» sin que estén cumplidas las listas de salida de los documentos 18 y 22.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
