'use client';

import { useEffect } from 'react';

const RELOAD_FLAG = 'mutual-pwa-reloaded-version';

export function RegistradorServiceWorker() {
  useEffect(() => {
    if (
      typeof window === 'undefined' ||
      !('serviceWorker' in navigator) ||
      process.env.NODE_ENV !== 'production'
    ) {
      return;
    }

    let cancelled = false;
    let refreshing = false;
    let registrationRef: ServiceWorkerRegistration | null = null;
    let currentVersion = 'v2';

    const onControllerChange = () => {
      if (refreshing) return;
      try {
        if (window.sessionStorage.getItem(RELOAD_FLAG) === currentVersion) return;
        window.sessionStorage.setItem(RELOAD_FLAG, currentVersion);
      } catch {
        // ignore storage errors in restricted contexts
      }
      refreshing = true;
      window.location.reload();
    };

    const registrar = async () => {
      try {
        const res = await fetch('/api/pwa-version', { cache: 'no-store' });
        if (res.ok) {
          const data = (await res.json()) as { version?: string };
          if (data.version) currentVersion = encodeURIComponent(data.version);
        }
      } catch {
        // fallback to default version
      }

      if (cancelled) return;

      try {
        const registration = await navigator.serviceWorker.register(`/sw.js?v=${currentVersion}`, {
          scope: '/',
          updateViaCache: 'none',
        });
        registrationRef = registration;

        if (registration.waiting) {
          registration.waiting.postMessage({ type: 'SKIP_WAITING' });
        }

        registration.addEventListener('updatefound', () => {
          const installing = registration.installing;
          if (!installing) return;
          installing.addEventListener('statechange', () => {
            if (installing.state === 'installed' && navigator.serviceWorker.controller) {
              installing.postMessage({ type: 'SKIP_WAITING' });
            }
          });
        });

        await registration.update().catch(() => {});
      } catch (err) {
        console.warn('[PWA] Error al registrar service worker:', err);
      }
    };

    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        registrationRef?.update().catch(() => {});
      }
    };

    navigator.serviceWorker.addEventListener('controllerchange', onControllerChange);
    document.addEventListener('visibilitychange', onVisibilityChange);

    if (document.readyState === 'complete') {
      void registrar();
    } else {
      window.addEventListener('load', () => void registrar(), { once: true });
    }

    return () => {
      cancelled = true;
      navigator.serviceWorker.removeEventListener('controllerchange', onControllerChange);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, []);

  return null;
}
