import type { Metadata } from 'next';

import { requireZona } from '@/lib/auth/guardas';

import { PanelNav } from '@/components/nav/PanelNav';

export const metadata: Metadata = {
  title: {
    template: '%s — Panel',
    default: 'Panel — Mutual',
  },
};

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const usuario = await requireZona('panel');

  return <PanelNav usuario={usuario}>{children}</PanelNav>;
}
