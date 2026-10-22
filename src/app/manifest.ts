import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Asociación Mutual Unidad 1° de Noviembre',
    short_name: 'Mutual 1° Nov',
    description:
      'Credencial digital, convenios comerciales y portal de la Asociación Mutual Unidad 1° de Noviembre (Bahía Blanca).',
    start_url: '/',
    display: 'standalone',
    background_color: '#0a0d14',
    theme_color: '#0f172a',
    icons: [
      {
        src: '/icon.svg',
        sizes: 'any',
        type: 'image/svg+xml',
      },
      {
        src: '/imagenes/logo-mutual.png',
        sizes: '823x738',
        type: 'image/png',
      },
    ],
  };
}
