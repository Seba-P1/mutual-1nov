import type { Metadata } from 'next';

import { requireCapacidad } from '@/lib/auth/guardas';
import {
  consultarComerciosPanel,
  consultarComercioDetallePanel,
  consultarRubrosParaSelect,
} from '@/lib/queries/comercios';
import type { EstadoComercio } from '@/types/db.types';

import { GestionComercios } from './GestionComercios';

export const metadata: Metadata = {
  title: 'Gestión de Comercios — Panel de Control',
};

interface ComerciosPageProps {
  searchParams: Promise<{
    q?: string;
    rubro?: string;
    estado?: string;
    publicado?: string;
    pagina?: string;
    id?: string;
  }>;
}

export default async function ComerciosPage({ searchParams }: ComerciosPageProps) {
  await requireCapacidad('comercios.ver');

  const resolvedParams = await searchParams;
  const q = resolvedParams.q?.trim() || undefined;
  const rubro = resolvedParams.rubro?.trim() || undefined;
  const estado = (resolvedParams.estado as EstadoComercio | undefined) || undefined;
  const publicadoParam = resolvedParams.publicado;
  const publicado =
    publicadoParam === 'true' ? true : publicadoParam === 'false' ? false : undefined;
  const pagina = Number.parseInt(resolvedParams.pagina ?? '1', 10);
  const comercioId = resolvedParams.id?.trim() || undefined;

  const [resultadoComercios, rubros, comercioSeleccionado] = await Promise.all([
    consultarComerciosPanel({
      busqueda: q,
      rubro,
      estado,
      publicado,
      pagina: Number.isNaN(pagina) ? 1 : pagina,
      porPagina: 20,
    }),
    consultarRubrosParaSelect(),
    comercioId ? consultarComercioDetallePanel(comercioId) : Promise.resolve(null),
  ]);

  return (
    <GestionComercios
      comercios={resultadoComercios.comercios}
      total={resultadoComercios.total}
      pagina={resultadoComercios.pagina}
      totalPaginas={resultadoComercios.totalPaginas}
      rubros={rubros}
      comercioSeleccionado={comercioSeleccionado}
      filtros={{
        busqueda: q,
        rubro,
        estado,
        publicado,
      }}
    />
  );
}
