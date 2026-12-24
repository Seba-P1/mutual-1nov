'use client';

import { useEffect } from 'react';

const STORAGE_KEY = 'tema-mutual';

function aplicar() {
  const root = document.documentElement;
  let pref: string | null = null;
  try {
    pref = window.localStorage.getItem(STORAGE_KEY);
  } catch {
    pref = null;
  }

  if (pref === 'light') {
    root.classList.remove('dark');
    root.classList.add('light');
    return;
  }

  if (pref === 'dark') {
    root.classList.remove('light');
    root.classList.add('dark');
    return;
  }

  root.classList.remove('light');
  const oscuro = window.matchMedia('(prefers-color-scheme: dark)').matches;
  root.classList.toggle('dark', oscuro);
}

/**
 * Keeps the `<html>` `.dark`/`.light` class synchronized with the stored theme
 * preference (or OS preference) across all layouts, including `/panel`.
 */
export function SincronizarTema() {
  useEffect(() => {
    aplicar();
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = () => aplicar();
    mq.addEventListener('change', onChange);
    window.addEventListener('storage', onChange);
    return () => {
      mq.removeEventListener('change', onChange);
      window.removeEventListener('storage', onChange);
    };
  }, []);

  return null;
}
