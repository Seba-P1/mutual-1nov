import type { Metadata } from 'next';

import { requireCapacidad } from '@/lib/auth/guardas';
import { consultarAfiliadosPanel } from '@/lib/queries/afiliados';
import { consultarEmpresas } from '@/lib/queries/panel';
import type { Database } from '@/types/db.types';

import { GestionAfiliados } from './GestionAfiliados';

export const metadata: Metadata = {
  title: 'Padrón de Afiliados — Panel de Control',
};

interface AfiliadosPageProps {
  searchParams: Promise<{
    q?: string;
    empresa?: string;
    estado?: string;
    pagina?: string;
  }>;
}

export default async function AfiliadosPage({ searchParams }: AfiliadosPageProps) {
  await requireCapacidad('afiliados.ver');

  const resolvedParams = await searchParams;
  const q = resolvedParams.q || undefined;
  const empresaId = resolvedParams.empresa || undefined;
  const estado =
    (resolvedParams.estado as Database['public']['Enums']['estado_afiliado']) || undefined;
  const pagina = resolvedParams.pagina ? parseInt(resolvedParams.pagina, 10) : 1;

  const [resultadoAfiliados, empresas] = await Promise.all([
    consultarAfiliadosPanel({
      busqueda: q,
      empresaId,
      estado,
      pagina: Number.isNaN(pagina) ? 1 : pagina,
      porPagina: 25,
    }),
    consultarEmpresas(),
  ]);

  return (
    <GestionAfiliados
      afiliados={resultadoAfiliados.afiliados}
      total={resultadoAfiliados.total}
      pagina={resultadoAfiliados.pagina}
      totalPaginas={resultadoAfiliados.totalPaginas}
      empresas={empresas}
      filtros={{
        busqueda: q,
        empresaId,
        estado,
      }}
    />
  );
}
