'use client';

import { useEffect, useRef, useState } from 'react';

const DEFAULT_TURNSTILE_TEST_KEY = '1x00000000000000000000AA';

declare global {
  interface Window {
    turnstile?: {
      render: (
        container: HTMLElement,
        options: {
          sitekey: string;
          callback: (token: string) => void;
          'expired-callback'?: () => void;
          'error-callback'?: () => void;
          theme?: 'auto' | 'light' | 'dark';
        },
      ) => string;
      reset: (widgetId?: string) => void;
      remove: (widgetId?: string) => void;
    };
  }
}

export function TurnstileWidget({ resetKey }: { resetKey?: number }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const widgetIdRef = useRef<string | null>(null);
  const [token, setToken] = useState('');
  const [cargandoScript, setCargandoScript] = useState(true);

  useEffect(() => {
    const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || DEFAULT_TURNSTILE_TEST_KEY;
    let montado = true;

    function renderizar() {
      if (!montado || !containerRef.current || !window.turnstile) return;
      if (widgetIdRef.current) {
        window.turnstile.remove(widgetIdRef.current);
      }
      widgetIdRef.current = window.turnstile.render(containerRef.current, {
        sitekey: siteKey,
        theme: 'auto',
        callback: (t) => {
          if (montado) setToken(t);
        },
        'expired-callback': () => {
          if (montado) setToken('');
        },
        'error-callback': () => {
          if (montado) setToken('');
        },
      });
      setCargandoScript(false);
    }

    if (window.turnstile) {
      renderizar();
    } else {
      const scriptExistente = document.querySelector<HTMLScriptElement>(
        'script[data-turnstile="true"]',
      );
      if (scriptExistente) {
        scriptExistente.addEventListener('load', renderizar, { once: true });
      } else {
        const script = document.createElement('script');
        script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
        script.async = true;
        script.defer = true;
        script.dataset.turnstile = 'true';
        script.onload = renderizar;
        document.head.appendChild(script);
      }
    }

    return () => {
      montado = false;
      if (widgetIdRef.current && window.turnstile) {
        window.turnstile.remove(widgetIdRef.current);
        widgetIdRef.current = null;
      }
    };
  }, [resetKey]);

  return (
    <div className="space-y-1.5">
      <div ref={containerRef} className="min-h-[65px]" />
      {cargandoScript && (
        <p className="text-[11px] text-neutral-400">Cargando verificación de seguridad…</p>
      )}
      <input type="hidden" name="cf-turnstile-response" value={token} />
    </div>
  );
}
