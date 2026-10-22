import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';

import { RegistradorServiceWorker } from '@/components/pwa/RegistradorServiceWorker';

import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
});

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f8fafc' },
    { media: '(prefers-color-scheme: dark)', color: '#080f22' },
  ],
  width: 'device-width',
  initialScale: 1,
};

export const metadata: Metadata = {
  title: {
    template: '%s — Mutual Unidad 1° de Noviembre',
    default: 'Mutual Unidad 1° de Noviembre',
  },
  description: 'Plataforma digital de la Asociación Mutual Unidad 1° de Noviembre.',
  icons: {
    icon: '/imagenes/logo-mutual.png',
    apple: '/imagenes/logo-mutual.png',
  },
  robots: {
    index: false,
    follow: false,
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es-AR" className={inter.variable}>
      <body>
        {children}
        <RegistradorServiceWorker />
      </body>
    </html>
  );
}
