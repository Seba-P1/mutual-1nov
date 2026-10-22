import type { Metadata } from 'next';

import { requireZona } from '@/lib/auth/guardas';

import { ComercioNav } from '@/components/nav/ComercioNav';

export const metadata: Metadata = {
  title: {
    template: '%s — Comercio',
    default: 'Panel Comercio — Mutual',
  },
};

export default async function ComercioLayout({ children }: { children: React.ReactNode }) {
  const usuario = await requireZona('comercio');

  return (
    <div className="flex min-h-screen flex-col bg-neutral-50/50 dark:bg-neutral-950">
      <ComercioNav usuario={usuario} />
      <main className="flex-1 pb-20 md:pb-8">{children}</main>
    </div>
  );
}
