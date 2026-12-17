'use client';

import type { ComercioPublico } from '@/types/dominio';
import { ComercioCard } from './ComercioCard';

interface Props {
  comercios: ComercioPublico[];
}

export function DirectorioGrid({ comercios }: Props) {
  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {comercios.map((comercio, idx) => (
        <ComercioCard key={comercio.id} comercio={comercio} priority={idx < 3} />
      ))}
    </div>
  );
}
