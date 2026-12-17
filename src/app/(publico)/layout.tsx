import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';

import { PublicHeader } from '@/components/nav/PublicHeader';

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
    <div className="flex min-h-screen flex-col bg-neutral-50 text-neutral-900 selection:bg-brand-500/20 selection:text-brand-900 dark:bg-brand-950 dark:text-neutral-100">
      <PublicHeader />

      {/* Main Content Area */}
      <main id="contenido-principal" className="flex-1">
        {children}
      </main>

      {/* Institutional Footer */}
      <footer className="border-t border-neutral-200 bg-white dark:border-white/10 dark:bg-brand-950">
        <div className="mx-auto max-w-[1200px] px-4 py-12 sm:px-6">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
            {/* Column 1: Info */}
            <div className="space-y-3 md:col-span-1">
              <div className="flex items-center gap-3">
                <Image
                  src="/imagenes/logo-mutual.png"
                  alt="Logo Mutual 1° de Noviembre"
                  width={40}
                  height={40}
                  className="h-10 w-10 object-contain"
                />
                <span className="text-sm font-bold text-neutral-900 dark:text-white">
                  Mutual 1° de Noviembre
                </span>
              </div>
              <p className="text-xs leading-relaxed text-neutral-600 dark:text-neutral-400">
                Asociación Mutual brindando servicios sociales y red de beneficios comerciales a
                nuestros afiliados en Bahía Blanca.
              </p>
              <div className="pt-1 text-xs text-neutral-500 dark:text-neutral-400">
                General Paz 319, Bahía Blanca
              </div>
              <div className="text-xs text-neutral-500 dark:text-neutral-400">
                Lunes a viernes de 9:00 a 17:00
              </div>
            </div>

            {/* Column 2: Red de Beneficios */}
            <div className="space-y-2 text-xs">
              <span className="font-semibold text-neutral-900 uppercase tracking-wider dark:text-white">
                Comercios & Afiliación
              </span>
              <ul className="mt-3 space-y-2 text-neutral-600 dark:text-neutral-400">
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
              <ul className="mt-3 space-y-2 text-neutral-600 dark:text-neutral-400">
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

            {/* Column 4: Atención y Seguridad */}
            <div className="space-y-2 text-xs">
              <span className="font-semibold text-neutral-900 uppercase tracking-wider dark:text-white">
                Atención y Seguridad
              </span>
              <p className="mt-3 text-neutral-600 dark:text-neutral-400">
                Consultas presenciales en sede o por nuestros canales oficiales (Ley 25.326).
              </p>
              <div className="pt-1 flex flex-wrap gap-3">
                <Link
                  href="/contacto"
                  className="font-semibold text-brand-700 underline underline-offset-4 dark:text-brand-400"
                >
                  Teléfono y WhatsApp
                </Link>
              </div>
              <div className="pt-2 flex items-center gap-2 text-xs text-emerald-700 dark:text-emerald-400">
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

          <div className="mt-10 border-t border-neutral-200 pt-6 text-center text-xs text-neutral-500 dark:border-white/10 dark:text-neutral-400">
            © {new Date().getFullYear()} Asociación Mutual Unidad 1° de Noviembre. Bahía Blanca,
            Argentina.
          </div>
        </div>
      </footer>
    </div>
  );
}
