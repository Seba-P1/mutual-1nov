import type { Metadata } from 'next';

import { requireZona } from '@/lib/auth/guardas';

import { AfiliadoNav } from '@/components/nav/AfiliadoNav';

export const metadata: Metadata = {
  title: {
    template: '%s — Mi Cuenta',
    default: 'Mi Cuenta — Mutual',
  },
};

export default async function AfiliadoLayout({ children }: { children: React.ReactNode }) {
  const usuario = await requireZona('afiliado');

  return (
    <div className="flex min-h-screen flex-col bg-neutral-50/50 dark:bg-neutral-950">
      <AfiliadoNav usuario={usuario} />
      <main className="flex-1 pb-20 md:pb-8">{children}</main>
    </div>
  );
}
