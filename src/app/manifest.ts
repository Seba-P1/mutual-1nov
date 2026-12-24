import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: '/ingresar',
    name: 'Asociación Mutual Unidad 1° de Noviembre',
    short_name: 'Mutual 1° Nov',
    description:
      'Credencial digital, convenios comerciales y portal de la Asociación Mutual Unidad 1° de Noviembre (Bahía Blanca).',
    start_url: '/ingresar',
    scope: '/',
    display: 'standalone',
    orientation: 'portrait',
    background_color: '#0f0f11',
    theme_color: '#0f0f11',
    lang: 'es-AR',
    icons: [
      {
        src: '/icon-192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icon-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icon-maskable-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
      {
        src: '/icon.svg',
        sizes: 'any',
        type: 'image/svg+xml',
      },
    ],
  };
}
