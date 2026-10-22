import type { Metadata } from 'next';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { GlassCard } from '@/components/ui/GlassCard';

export const metadata: Metadata = {
  title: 'Galería de Diseño — Mutual Unidad 1° de Noviembre',
  description: 'Catálogo de tokens visuales, componentes y directivas de accesibilidad.',
};

export default function DisenoPage() {
  return (
    <div className="min-h-screen bg-neutral-50/50 py-12 dark:bg-neutral-950">
      <div className="container-page max-w-6xl space-y-12">
        {/* Header */}
        <div className="space-y-3">
          <Badge variant="brand" size="md">
            Design System &amp; Componentes
          </Badge>
          <h1 className="text-3xl font-extrabold tracking-tight text-neutral-900 sm:text-4xl dark:text-white font-heading">
            Catálogo Visual y Guía de Tokens
          </h1>
          <p className="max-w-3xl text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
            Especificación oficial de la plataforma digital de la Mutual Unidad 1° de Noviembre.
            Diseñado bajo la directiva de estética líquida oscura y oro cálido, contraste WCAG AA,
            tipografía Inter variable con cifras tabulares y cero emojis.
          </p>
        </div>

        {/* Section 1: Color Tokens */}
        <section className="space-y-6">
          <div className="border-b border-neutral-200 pb-2 dark:border-white/10">
            <h2 className="text-lg font-bold text-neutral-900 dark:text-neutral-100 font-heading">
              1. Tokens de Color
            </h2>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              Paleta armónica Deep Navy + Warm Gold con escala completa de contrastes.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {/* Brand Navy */}
            <GlassCard className="p-5 space-y-3">
              <h3 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                Brand Navy (Azul Institucional)
              </h3>
              <div className="grid grid-cols-5 gap-1.5">
                {[
                  { name: '50', bg: 'bg-brand-50' },
                  { name: '100', bg: 'bg-brand-100' },
                  { name: '300', bg: 'bg-brand-300' },
                  { name: '500', bg: 'bg-brand-500' },
                  { name: '700', bg: 'bg-brand-700' },
                  { name: '800', bg: 'bg-brand-800' },
                  { name: '900', bg: 'bg-brand-900' },
                  { name: '950', bg: 'bg-brand-950' },
                ].map((c) => (
                  <div key={c.name} className="flex flex-col items-center">
                    <div
                      className={`h-10 w-full rounded-lg ${c.bg} shadow-inner border border-black/5`}
                    />
                    <span className="mt-1 text-[10px] text-neutral-500 font-tabular">{c.name}</span>
                  </div>
                ))}
              </div>
            </GlassCard>

            {/* Accent Gold */}
            <GlassCard className="p-5 space-y-3">
              <h3 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                Warm Gold (Acento Mutual)
              </h3>
              <div className="grid grid-cols-5 gap-1.5">
                {[
                  { name: '50', bg: 'bg-amber-50' },
                  { name: '100', bg: 'bg-amber-100' },
                  { name: '300', bg: 'bg-amber-300' },
                  { name: '400', bg: 'bg-amber-400' },
                  { name: '500', bg: 'bg-amber-500' },
                  { name: '600', bg: 'bg-amber-600' },
                  { name: '700', bg: 'bg-amber-700' },
                  { name: '900', bg: 'bg-amber-900' },
                ].map((c) => (
                  <div key={c.name} className="flex flex-col items-center">
                    <div
                      className={`h-10 w-full rounded-lg ${c.bg} shadow-inner border border-black/5`}
                    />
                    <span className="mt-1 text-[10px] text-neutral-500 font-tabular">{c.name}</span>
                  </div>
                ))}
              </div>
            </GlassCard>

            {/* Semantic Colors */}
            <GlassCard className="p-5 space-y-3">
              <h3 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                Semántica y Estados
              </h3>
              <div className="space-y-2 text-xs">
                <div className="flex items-center justify-between rounded-lg bg-emerald-50 p-2 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300">
                  <span className="font-semibold">Éxito / Activo</span>
                  <span className="font-mono text-[11px]">#059669</span>
                </div>
                <div className="flex items-center justify-between rounded-lg bg-amber-50 p-2 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300">
                  <span className="font-semibold">Atención / Pendiente</span>
                  <span className="font-mono text-[11px]">#d97706</span>
                </div>
                <div className="flex items-center justify-between rounded-lg bg-rose-50 p-2 dark:bg-rose-950/40 text-rose-800 dark:text-rose-300">
                  <span className="font-semibold">Alerta / Inactivo</span>
                  <span className="font-mono text-[11px]">#dc2626</span>
                </div>
              </div>
            </GlassCard>
          </div>
        </section>

        {/* Section 2: Typography & Tabular Figures */}
        <section className="space-y-6">
          <div className="border-b border-neutral-200 pb-2 dark:border-white/10">
            <h2 className="text-lg font-bold text-neutral-900 dark:text-neutral-100 font-heading">
              2. Tipografía y Cifras Tabulares
            </h2>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              Uso de fuente Inter con variante variable y cifras tabulares obligatorias en importes
              y porcentajes.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <GlassCard className="p-6 space-y-4">
              <h3 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                Jerarquía Tipográfica
              </h3>
              <div className="space-y-3">
                <div>
                  <span className="text-2xl font-bold text-neutral-900 dark:text-white font-heading">
                    Título Principal H1
                  </span>
                  <p className="text-xs text-neutral-400">font-heading / font-extrabold</p>
                </div>
                <div>
                  <span className="text-lg font-semibold text-neutral-800 dark:text-neutral-200 font-heading">
                    Encabezado de Sección H2
                  </span>
                  <p className="text-xs text-neutral-400">font-heading / font-semibold</p>
                </div>
                <div>
                  <span className="text-sm text-neutral-600 dark:text-neutral-300">
                    Párrafo descriptivo y texto de lectura continua optimizado para contraste WCAG
                    AA.
                  </span>
                  <p className="text-xs text-neutral-400">text-sm / leading-relaxed</p>
                </div>
              </div>
            </GlassCard>

            <GlassCard className="p-6 space-y-4">
              <h3 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                Alineación Financiera (Tabular Numbers)
              </h3>
              <p className="text-xs text-neutral-500">
                Con{' '}
                <code className="rounded bg-neutral-100 px-1 py-0.5 dark:bg-white/10">
                  font-tabular
                </code>{' '}
                los números tienen el mismo ancho exacto, evitando saltos visuales en tablas y
                contadores.
              </p>
              <div className="rounded-xl border border-neutral-200 bg-white/50 p-4 font-tabular text-sm space-y-1.5 dark:border-white/5 dark:bg-black/20">
                <div className="flex justify-between border-b border-neutral-100 pb-1 dark:border-white/5">
                  <span className="text-neutral-600 dark:text-neutral-400">
                    Ahorro en Farmacias
                  </span>
                  <span className="font-bold text-emerald-600 dark:text-emerald-400">25% OFF</span>
                </div>
                <div className="flex justify-between border-b border-neutral-100 pb-1 dark:border-white/5">
                  <span className="text-neutral-600 dark:text-neutral-400">Descuento Óptica</span>
                  <span className="font-bold text-emerald-600 dark:text-emerald-400">10% OFF</span>
                </div>
                <div className="flex justify-between border-b border-neutral-100 pb-1 dark:border-white/5">
                  <span className="text-neutral-600 dark:text-neutral-400">Token QR dinámico</span>
                  <span className="font-mono text-xs text-brand-600 dark:text-brand-400">
                    119 seg restantes
                  </span>
                </div>
              </div>
            </GlassCard>
          </div>
        </section>

        {/* Section 3: Buttons & Interactive Components */}
        <section className="space-y-6">
          <div className="border-b border-neutral-200 pb-2 dark:border-white/10">
            <h2 className="text-lg font-bold text-neutral-900 dark:text-neutral-100 font-heading">
              3. Botones y Microinteracciones
            </h2>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              Touch target mínimo de 44px, estados hover/active y soporte de carga.
            </p>
          </div>

          <GlassCard className="p-6 space-y-6">
            <div className="flex flex-wrap items-center gap-3">
              <Button variant="primary">Botón Principal</Button>
              <Button variant="accent">Acento Gold</Button>
              <Button variant="secondary">Secundario Glass</Button>
              <Button variant="ghost">Ghost Acción</Button>
              <Button variant="danger">Peligro / Rechazar</Button>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-neutral-100 dark:border-white/5">
              <Button variant="primary" isLoading>
                Procesando
              </Button>
              <Button variant="secondary" disabled>
                Deshabilitado
              </Button>
              <Button
                variant="primary"
                leftIcon={
                  <svg
                    className="h-4 w-4"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                  </svg>
                }
              >
                Con Ícono SVG
              </Button>
            </div>
          </GlassCard>
        </section>

        {/* Section 4: Badges */}
        <section className="space-y-6">
          <div className="border-b border-neutral-200 pb-2 dark:border-white/10">
            <h2 className="text-lg font-bold text-neutral-900 dark:text-neutral-100 font-heading">
              4. Badges y Estados
            </h2>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              Etiquetas sin emojis con indicador lumínico opcional.
            </p>
          </div>

          <GlassCard className="p-6">
            <div className="flex flex-wrap items-center gap-3">
              <Badge variant="brand" withDot>
                Mutual 1° Nov
              </Badge>
              <Badge variant="accent">25% OFF</Badge>
              <Badge variant="success" withDot>
                Afiliado Activo
              </Badge>
              <Badge variant="warning" withDot>
                Pendiente de Aprobación
              </Badge>
              <Badge variant="danger" withDot>
                Credencial Inactiva
              </Badge>
              <Badge variant="neutral">Bahía Blanca</Badge>
            </div>
          </GlassCard>
        </section>

        {/* Section 5: Accessible Inputs */}
        <section className="space-y-6">
          <div className="border-b border-neutral-200 pb-2 dark:border-white/10">
            <h2 className="text-lg font-bold text-neutral-900 dark:text-neutral-100 font-heading">
              5. Controles de Formulario Accesibles
            </h2>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              Labels semánticos, `aria-invalid`, helper text y botón de limpieza instantánea.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
            <GlassCard className="p-5">
              <Input
                label="DNI del Afiliado"
                placeholder="Ej. 34567890"
                helperText="Sin puntos ni espacios."
              />
            </GlassCard>

            <GlassCard className="p-5">
              <Input
                label="Búsqueda con Limpieza"
                defaultValue="Hogar y electrodomésticos"
                onClear={() => {}}
                helperText="Incluye botón para limpiar texto."
              />
            </GlassCard>

            <GlassCard className="p-5">
              <Input
                label="Estado con Error"
                defaultValue="34.567.890"
                error="Ingresá solo números, sin puntos."
              />
            </GlassCard>
          </div>
        </section>

        {/* Section 6: Zero Emojis Compliance */}
        <section className="space-y-6">
          <div className="border-b border-neutral-200 pb-2 dark:border-white/10">
            <h2 className="text-lg font-bold text-neutral-900 dark:text-neutral-100 font-heading">
              6. Directiva Cero Emojis &amp; Iconografía
            </h2>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              Toda la interfaz emplea exclusivamente trazados vectoriales SVG limpios, manteniendo
              el estándar profesional de la mutual.
            </p>
          </div>

          <GlassCard className="p-6">
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 text-center">
              {[
                {
                  name: 'Ubicación',
                  d: 'M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z',
                },
                { name: 'Horario', d: 'M12 6v6l4 2' },
                {
                  name: 'Teléfono',
                  d: 'M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z',
                },
                {
                  name: 'Credencial QR',
                  d: 'M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z',
                },
              ].map((item) => (
                <div
                  key={item.name}
                  className="flex flex-col items-center justify-center p-4 rounded-xl border border-neutral-100 bg-white/40 dark:border-white/5 dark:bg-white/[0.02]"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-700 dark:bg-brand-950/60 dark:text-brand-300">
                    <svg
                      className="h-5 w-5"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={1.8}
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" d={item.d} />
                    </svg>
                  </div>
                  <span className="mt-2 text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                    {item.name}
                  </span>
                </div>
              ))}
            </div>
          </GlassCard>
        </section>
      </div>
    </div>
  );
}
