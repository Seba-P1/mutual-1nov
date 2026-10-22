'use client';

import { useEffect } from 'react';

export function RegistradorServiceWorker() {
  useEffect(() => {
    if (
      typeof window !== 'undefined' &&
      'serviceWorker' in navigator &&
      process.env.NODE_ENV === 'production'
    ) {
      window.addEventListener('load', () => {
        navigator.serviceWorker
          .register('/sw.js')
          .then((registration) => {
            registration.onupdatefound = () => {
              const installingWorker = registration.installing;
              if (installingWorker) {
                installingWorker.onstatechange = () => {
                  if (installingWorker.state === 'installed') {
                    if (navigator.serviceWorker.controller) {
                      // New content is available
                      console.info('[PWA] Nueva versión disponible en segundo plano.');
                    }
                  }
                };
              }
            };
          })
          .catch((err) => {
            console.warn('[PWA] Error al registrar service worker:', err);
          });
      });
    }
  }, []);

  return null;
}
