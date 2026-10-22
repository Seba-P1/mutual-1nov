import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';

export const metadata: Metadata = {
  title: {
    template: '%s — Mutual Unidad 1° de Noviembre',
    default: 'Mutual Unidad 1° de Noviembre — Portal Oficial',
  },
  description:
    'Portal de servicios, beneficios y comercios adheridos de la Mutual Unidad 1° de Noviembre.',
};

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-neutral-50 text-neutral-900 selection:bg-brand-500/20 selection:text-brand-900 dark:bg-neutral-950 dark:text-neutral-100">
      {/* Sticky Liquid Glass Navbar */}
      <header className="sticky top-0 z-40 border-b border-neutral-200/80 bg-white/80 backdrop-blur-xl transition-all dark:border-white/10 dark:bg-neutral-950/80">
        <div className="container-page relative flex h-20 items-center justify-between gap-4">
          {/* Brand Logo & Name */}
          <Link
            href="/"
            className="flex items-center gap-3 transition-opacity hover:opacity-90 active:scale-[0.99] shrink-0"
          >
            <Image
              src="/imagenes/logo-mutual.png"
              alt="Escudo Asociación Mutual Unidad 1° de Noviembre"
              width={56}
              height={50}
              className="h-12 w-auto object-contain drop-shadow-xs"
              priority
            />
            <div className="flex flex-col">
              <span className="text-base font-extrabold tracking-tight text-neutral-900 dark:text-white leading-tight">
                Mutual 1° de Noviembre
              </span>
              <span className="text-[11px] font-bold tracking-wider text-brand-600 dark:text-accent-400 uppercase">
                Red de Beneficios
              </span>
            </div>
          </Link>

          {/* Desktop Nav links - Horizontally Centered in Header */}
          <nav
            className="hidden lg:flex absolute left-1/2 -translate-x-1/2 items-center gap-8"
            aria-label="Navegación principal"
          >
            <Link
              href="/directorio"
              className="text-sm font-semibold text-neutral-700 hover:text-brand-600 dark:text-neutral-200 dark:hover:text-accent-400 transition-colors py-1"
            >
              Comercios
            </Link>
            <Link
              href="/afiliarse"
              className="text-sm font-semibold text-neutral-700 hover:text-brand-600 dark:text-neutral-200 dark:hover:text-accent-400 transition-colors py-1"
            >
              Afiliarse
            </Link>
            <Link
              href="/adherir-comercio"
              className="text-sm font-semibold text-neutral-700 hover:text-brand-600 dark:text-neutral-200 dark:hover:text-accent-400 transition-colors py-1 whitespace-nowrap"
            >
              Adherir Comercio
            </Link>
            <Link
              href="/institucional"
              className="text-sm font-semibold text-neutral-700 hover:text-brand-600 dark:text-neutral-200 dark:hover:text-accent-400 transition-colors py-1"
            >
              Institucional
            </Link>
            <Link
              href="/contacto"
              className="text-sm font-semibold text-neutral-700 hover:text-brand-600 dark:text-neutral-200 dark:hover:text-accent-400 transition-colors py-1"
            >
              Contacto
            </Link>
          </nav>

          {/* Right Action / CTA */}
          <div className="hidden lg:flex items-center gap-3 shrink-0">
            <Link
              href="/ingresar"
              className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-brand-700 px-5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-brand-800 active:scale-[0.98] dark:bg-brand-600 dark:hover:bg-brand-700"
            >
              <svg
                className="h-4 w-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1"
                />
              </svg>
              <span>Ingresar</span>
            </Link>
          </div>

          {/* Mobile links & CTA */}
          <div className="flex items-center gap-2 lg:hidden">
            <Link
              href="/afiliarse"
              className="inline-flex h-9 items-center justify-center rounded-xl border border-neutral-200 bg-white/70 px-3 text-xs font-semibold text-neutral-700 dark:border-white/10 dark:bg-white/5 dark:text-neutral-200"
            >
              Afiliarse
            </Link>
            <Link
              href="/ingresar"
              className="inline-flex h-9 items-center justify-center rounded-xl bg-brand-700 px-3.5 text-xs font-semibold text-white shadow-sm transition-all hover:bg-brand-800 active:scale-[0.98]"
            >
              Ingresar
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1">{children}</main>

      {/* Institutional Footer */}
      <footer className="border-t border-neutral-200/80 bg-white/80 backdrop-blur-md dark:border-white/10 dark:bg-neutral-950/80">
        <div className="container-page py-12">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
            {/* Column 1: Info */}
            <div className="space-y-3 md:col-span-1">
              <div className="flex items-center gap-3">
                <Image
                  src="/imagenes/logo-mutual.png"
                  alt="Logo Mutual 1° de Noviembre"
                  width={44}
                  height={40}
                  className="h-10 w-auto object-contain"
                />
                <span className="text-sm font-bold text-neutral-900 dark:text-white">
                  Mutual 1° de Noviembre
                </span>
              </div>
              <p className="text-xs leading-relaxed text-neutral-500 dark:text-neutral-400">
                Asociación Mutual brindando servicios sociales, créditos y red de beneficios
                comerciales a nuestros afiliados en Bahía Blanca.
              </p>
              <div className="pt-2 text-[11px] text-neutral-400">Matrícula INAES vigente.</div>
            </div>

            {/* Column 2: Red de Beneficios */}
            <div className="space-y-2 text-xs">
              <span className="font-semibold text-neutral-900 uppercase tracking-wider dark:text-white">
                Comercios & Afiliación
              </span>
              <ul className="mt-3 space-y-2 text-neutral-500 dark:text-neutral-400">
                <li>
                  <Link
                    href="/directorio"
                    className="hover:text-brand-600 dark:hover:text-brand-400"
                  >
                    Directorio de Comercios
                  </Link>
                </li>
                <li>
                  <Link
                    href="/afiliarse"
                    className="hover:text-brand-600 dark:hover:text-brand-400"
                  >
                    Quiero Afiliarme
                  </Link>
                </li>
                <li>
                  <Link
                    href="/adherir-comercio"
                    className="hover:text-brand-600 dark:hover:text-brand-400"
                  >
                    Adherir mi Comercio
                  </Link>
                </li>
              </ul>
            </div>

            {/* Column 3: Institucional */}
            <div className="space-y-2 text-xs">
              <span className="font-semibold text-neutral-900 uppercase tracking-wider dark:text-white">
                Institucional
              </span>
              <ul className="mt-3 space-y-2 text-neutral-500 dark:text-neutral-400">
                <li>
                  <Link
                    href="/institucional"
                    className="hover:text-brand-600 dark:hover:text-brand-400"
                  >
                    Nuestra Organización
                  </Link>
                </li>
                <li>
                  <Link href="/contacto" className="hover:text-brand-600 dark:hover:text-brand-400">
                    Sede y Contacto
                  </Link>
                </li>
                <li>
                  <Link
                    href="/privacidad"
                    className="hover:text-brand-600 dark:hover:text-brand-400"
                  >
                    Política de Privacidad
                  </Link>
                </li>
                <li>
                  <Link href="/ingresar" className="hover:text-brand-600 dark:hover:text-brand-400">
                    Portal de Afiliados
                  </Link>
                </li>
              </ul>
            </div>

            {/* Column 4: Trust & Security */}
            <div className="space-y-2 text-xs">
              <span className="font-semibold text-neutral-900 uppercase tracking-wider dark:text-white">
                Seguridad & Datos
              </span>
              <p className="mt-3 text-neutral-500 dark:text-neutral-400">
                Plataforma cifrada con autenticación segura, control de acceso RLS y protección
                conforme a la Ley 25.326.
              </p>
              <div className="mt-4 flex items-center gap-2 text-[11px] text-emerald-600 dark:text-emerald-400">
                <svg
                  className="h-3.5 w-3.5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                  />
                </svg>
                <span>Conexión segura SSL / TLS</span>
              </div>
            </div>
          </div>

          <div className="mt-10 border-t border-neutral-100 pt-6 text-center text-xs text-neutral-400 dark:border-white/5">
            © {new Date().getFullYear()} Asociación Mutual Unidad 1° de Noviembre. Todos los
            derechos reservados.
          </div>
        </div>
      </footer>
    </div>
  );
}
