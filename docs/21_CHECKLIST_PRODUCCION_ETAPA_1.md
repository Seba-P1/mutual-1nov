# Checklist de Salida a Producción — Etapa 1
## Asociación Mutual Unidad 1° de Noviembre (Bahía Blanca)

**Versión:** 1.0.0  
**Fecha de corte:** 20/10/2026  
**Estado:** Listo para despliegue y homologación piloto

---

## 1. Estado de Implementación Técnica (Etapa 1)

| Módulo / Función | Estado | Detalle |
|---|---|---|
| **Sitio Público y Directorio** | 100% | 134 comercios en 18 rubros, fotos optimizadas WebP en `public/imagenes/comercios/`, buscador en vivo, filtro por rubros, vista detalle con sucursales y horarios. |
| **Formularios con Aprobación** | 100% | `/afiliarse` y `/adherir-comercio` con validación Zod, rate limit (5 intentos/10 min) y alta protegida en cola de solicitudes. |
| **Credencial Digital QR** | 100% | Token dinámico firmado con HMAC-SHA256 (Web Crypto), rotación obligatoria cada 120 segundos, modo alto contraste. |
| **Punto de Venta / Escáner** | 100% | `/comercio/escanear` con cámara `qr-scanner`, linterna, verificación RPC y registro inmutable en `uso_credencial`. Vendedor solo ve nombre, estado, foto y porcentaje de descuento. |
| **Panel Administrativo Mutual** | 100% | `/panel` con métricas, importador de padrón con validación fila a fila, gestión y ficha de comercios con advertencia fija («Sin cuotas ni financiación»), historial de actividad y módulos en solo lectura. |
| **PWA & Modo Offline** | 100% | Web App Manifest, Service Worker shell-only y `offline.html`. Purga total de almacenamiento local en cierre de sesión. |
| **Sistema de Diseño Accesible** | 100% | Directiva cero emojis, contraste WCAG AA, paleta Deep Navy + Warm Gold, tipografía Inter con cifras tabulares y touch targets $\ge 44$px. Catálogo en `/diseno`. |

---

## 2. Auditoría de Seguridad y Cumplimiento

### 2.1 Políticas RLS y Aislamiento de Datos
- **Consultas anónimas:** El rol `anon` **no tiene acceso directo** a las tablas `rubros`, `comercios`, `sucursales` ni `comercio_imagenes`. Todas las consultas públicas van exclusivamente a través de las vistas seguras `directorio_publico` y `rubros_publicos`.
- **Privacidad PII:** El personal administrativo y los comercios no tienen acceso a sueldos, recibos de haberes ni datos financieros sensibles en esta etapa.
- **Protección contra enumeración:** Las acciones de autenticación y registro devuelven mensajes genéricos sin indicar si un DNI o CUIT existe en la base.

### 2.2 Cabeceras HTTP de Seguridad
Configuradas en `next.config.ts`:
- **Content-Security-Policy (CSP):** `default-src 'self'; frame-ancestors 'none'; object-src 'none'; img-src 'self' data: blob: https:; connect-src 'self' https://*.supabase.co wss://*.supabase.co;` (en producción con `upgrade-insecure-requests`).
- **Strict-Transport-Security (HSTS):** `max-age=63072000; includeSubDomains; preload` (activo en producción).
- **X-Frame-Options:** `DENY` (mitiga clickjacking).
- **X-Content-Type-Options:** `nosniff` (mitiga MIME sniffing).
- **Referrer-Policy:** `strict-origin-when-cross-origin`.
- **Permissions-Policy:** `camera=(self), geolocation=(), microphone=()`.

### 2.3 Rate Limiting
- Implementado en `src/lib/seguridad/rate-limit.ts` con algoritmo de ventana deslizante por IP.
- `/ingresar`: Máximo 5 intentos por IP cada 15 minutos.
- `/afiliarse` y `/adherir-comercio`: Máximo 5 solicitudes por IP cada 10 minutos.

---

## 3. Protocolo de Operación y Salida a Producción

### 3.1 Prerrequisitos de Infraestructura y Variables de Entorno
Configurar las siguientes variables en el entorno de producción (`.env.production`):
```env
NEXT_PUBLIC_SUPABASE_URL=https://<proyecto>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon_jwt_token>
SUPABASE_SERVICE_ROLE_KEY=<service_role_secret>
```
*Regla crítica:* La clave `SUPABASE_SERVICE_ROLE_KEY` nunca debe exponerse en el cliente ni en variables públicas con prefijo `NEXT_PUBLIC_`.

### 3.2 Pasos de Despliegue
1. **Verificación local previa:**
   ```bash
   pnpm verificar
   ```
   (Debe pasar 100% de los 7 pasos: secretos, migraciones, Prettier, TypeScript, ESLint, Vitest y compilación de rutas).
2. **Despliegue de aplicación:** Desplegar en la plataforma elegida (Vercel, Cloudflare Pages con Node runtime, o contenedor Docker).
3. **Verificación de certificados SSL:** Comprobar que el dominio institucional posea HTTPS válido con TLS 1.3.

### 3.3 Protocolo Piloto
1. **Comercios seleccionados para prueba inicial (3 a 5 comercios):**
   - 1 de indumentaria / calzado.
   - 1 de gastronomía.
   - 1 de artículos del hogar / óptica.
2. **Grupo de afiliados piloto (20 a 30 afiliados):**
   - Probar ingreso con DNI y contraseña.
   - Probar visualización de credencial digital con auto-renovación cada 120 segundos.
   - Probar escaneo en el punto de venta del comercio con cámara de celular.
   - Confirmar que el registro de uso quede asentado en `/panel/actividad`.

### 3.4 Plan de Contingencia Offline
Si un comercio o afiliado se encuentra temporalmente sin conectividad a internet en el local:
1. El comercio puede solicitar la presentación del DNI físico del afiliado cuando la credencial digital no disponga de conexión (la credencial no muestra códigos QR sin renovar ni almacena imágenes previas).
2. El comerciante anota el número de afiliado o DNI y registra la operación manualmente una vez restablecida la conexión.

---

## 4. Compromisos Legales y Regulatorios (Ley 25.326)

- [x] Política de Privacidad accesible públicamente en `/privacidad`.
- [x] Finalidad del tratamiento de datos explícita: gestión de membresía, emisión de credenciales y convenios con comercios.
- [x] Consentimiento informado obligatorio mediante checkbox en solicitudes de alta.
- [x] Identificación de la Asociación Mutual Unidad 1° de Noviembre como responsable del tratamiento.

