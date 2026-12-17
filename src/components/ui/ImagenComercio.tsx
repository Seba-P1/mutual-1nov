'use client';

import Image from 'next/image';
import { useState } from 'react';

interface ImagenComercioProps {
  src: string | null | undefined;
  nombre: string;
  sizes?: string | undefined;
  priority?: boolean | undefined;
  className?: string | undefined;
}

/**
 * Displays a merchant image in 16:10 crop with a clean neutral initials fallback
 * whenever the image is missing or fails to load (never leaks raw alt text or broken icons).
 */
export function ImagenComercio({
  src,
  nombre,
  sizes = '(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw',
  priority = false,
  className = 'h-full w-full object-cover',
}: ImagenComercioProps) {
  const [fallo, setFallo] = useState(false);

  if (!src || fallo) {
    const iniciales = nombre
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((p) => p.charAt(0).toUpperCase())
      .join('');

    return (
      <div
        aria-hidden="true"
        className="flex h-full w-full flex-col items-center justify-center gap-2 bg-neutral-100 text-neutral-500 dark:bg-neutral-800 dark:text-neutral-400"
      >
        <svg
          className="h-7 w-7 opacity-60"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={1.6}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M3 21h18M4 10h16M5 10V7l7-4 7 4v3M6 10v11M18 10v11M10 14h4v7h-4v-7z"
          />
        </svg>
        <span className="text-xl font-bold tracking-tight text-brand-700 dark:text-brand-300">
          {iniciales || 'M'}
        </span>
      </div>
    );
  }

  return (
    <Image
      src={src}
      alt={nombre}
      fill
      sizes={sizes}
      priority={priority}
      className={className}
      onError={() => setFallo(true)}
    />
  );
}
