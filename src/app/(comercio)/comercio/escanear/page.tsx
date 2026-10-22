import type { Metadata } from 'next';
import Link from 'next/link';
import { requireCapacidad } from '@/lib/auth/guardas';
import { EscanearCredencial } from './EscanearCredencial';

export const metadata: Metadata = {
  title: 'Escanear Credencial — Portal de Comercios',
  description:
    'Verificación de credenciales QR y descuentos para afiliados de la Mutual 1° de Noviembre.',
};

export default async function EscanearPage() {
  const usuario = await requireCapacidad('comercio.cotizar');

  // Encontrar la sucursal asignada al vendedor o comercio
  const rolComercio = usuario.roles.find((r) => r.rol === 'vendedor' || r.rol === 'admin_comercio');

  return (
    <div className="min-h-screen bg-gradient-to-b from-neutral-50 via-white to-neutral-50/50 py-8 dark:from-neutral-950 dark:via-neutral-900 dark:to-neutral-950">
      <div className="container-page max-w-lg">
        {/* Navigation Breadcrumb */}
        <div className="mb-6 flex items-center justify-between">
          <Link
            href="/comercio"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-500 hover:text-brand-600 dark:text-neutral-400 dark:hover:text-brand-400"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 19l-7-7 7-7"
              />
            </svg>
            Volver al Panel
          </Link>
          <span className="text-[11px] font-medium text-neutral-400">Punto de Atención</span>
        </div>

        {/* Header */}
        <div className="mb-6 text-center">
          <h1 className="text-2xl font-bold tracking-tight text-neutral-900 dark:text-white">
            Validación de Credenciales
          </h1>
          <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
            Escaneá el código QR del afiliado o ingresá su DNI para verificar el descuento de
            contado.
          </p>
        </div>

        {/* Escáner de Credencial */}
        <EscanearCredencial sucursalId={rolComercio?.sucursal_id ?? undefined} />
      </div>
    </div>
  );
}
