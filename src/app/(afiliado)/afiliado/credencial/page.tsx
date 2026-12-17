import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import { requireUsuario } from '@/lib/auth/guardas';
import { consultarAfiliadoPorPerfilId } from '@/lib/queries/afiliados';
import { miHabilitacion } from '@/lib/rpc/credencial';
import { firmarFotoAfiliado } from '@/lib/storage/firmas';
import { CredencialDigital } from './CredencialDigital';

export const metadata: Metadata = {
  title: 'Mi Credencial Digital — Mutual 1° de Noviembre',
  description: 'Credencial digital con código QR dinámico para presentar en comercios adheridos.',
};

export default async function CredencialPage() {
  const usuario = await requireUsuario();
  const [afiliado, habilitacionRes] = await Promise.all([
    consultarAfiliadoPorPerfilId(usuario.id),
    miHabilitacion(),
  ]);

  if (!afiliado) {
    notFound();
  }

  const fotoFirmada = afiliado.foto_path ? await firmarFotoAfiliado(afiliado.foto_path) : null;
  const estadoHabilitacion = habilitacionRes.ok ? habilitacionRes.dato.estado : afiliado.estado;
  const habilitadoDesde = habilitacionRes.ok ? habilitacionRes.dato.habilitado_desde : null;

  return (
    <div className="min-h-screen bg-gradient-to-b from-neutral-50 via-white to-neutral-50/50 py-8 dark:from-neutral-950 dark:via-neutral-900 dark:to-neutral-950">
      <div className="container-page max-w-lg">
        {/* Breadcrumb / Back button */}
        <div className="mb-6 flex items-center justify-between">
          <Link
            href="/afiliado"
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
            Volver a Mi Cuenta
          </Link>
          <span className="text-[11px] font-medium text-neutral-400">
            {afiliado.empresas ? afiliado.empresas.nombre : 'Afiliado Directo'}
          </span>
        </div>

        {/* Credencial Interactiva */}
        <CredencialDigital
          nombre={afiliado.nombre}
          apellido={afiliado.apellido}
          nroAfiliado={afiliado.nro_afiliado}
          dni={afiliado.dni}
          fotoPath={fotoFirmada}
          estado={estadoHabilitacion}
          habilitadoDesde={habilitadoDesde}
        />
      </div>
    </div>
  );
}
