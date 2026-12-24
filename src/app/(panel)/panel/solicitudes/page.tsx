import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import { requireUsuario, tieneCapacidad } from '@/lib/auth/guardas';
import { listarSolicitudesAcceso, type TipoSolicitudAcceso } from '@/lib/auth/solicitudes-acceso';
import {
  consultarSolicitudesAfiliacion,
  consultarSolicitudesComercio,
  consultarEmpresas,
  consultarDnisExistentes,
} from '@/lib/queries/panel';
import { consultarRubros } from '@/lib/queries/directorio';
import { GestionSolicitudes } from './GestionSolicitudes';
import { SolicitudesAccesoPanel } from './SolicitudesAccesoPanel';

export const metadata: Metadata = {
  title: 'Gestión de Solicitudes — Panel',
};

export default async function SolicitudesPage() {
  const usuario = await requireUsuario();

  const tieneCapAfiliacion = tieneCapacidad(usuario, 'solicitudes.afiliacion.gestionar');
  const tieneCapComercio = tieneCapacidad(usuario, 'solicitudes.comercio.gestionar');

  if (!tieneCapAfiliacion && !tieneCapComercio) {
    notFound();
  }

  // Regla 6: El administrador de plataforma ve solo las solicitudes de comercios, nunca las de afiliación.
  const soloAdminPlataforma = usuario.roles.every((r) => r.rol === 'admin_plataforma');
  const puedeGestionarAfiliaciones = tieneCapAfiliacion && !soloAdminPlataforma;
  const puedeGestionarComercios = tieneCapComercio;

  const puedeGestionarEmpresas =
    tieneCapacidad(usuario, 'usuarios.gestionar') ||
    tieneCapacidad(usuario, 'config.calendario.editar');
  const tiposAccesoPermitidos: TipoSolicitudAcceso[] = [
    ...(puedeGestionarAfiliaciones ? (['afiliado'] as const) : []),
    ...(puedeGestionarComercios || tieneCapacidad(usuario, 'usuarios.gestionar')
      ? (['comercio_admin', 'comercio_vendedor'] as const)
      : []),
    ...(puedeGestionarEmpresas ? (['empresa'] as const) : []),
  ];

  const [afiliacionesRes, comerciosRes, empresas, rubros, solicitudesAcceso] = await Promise.all([
    puedeGestionarAfiliaciones
      ? consultarSolicitudesAfiliacion({ pagina: 1 })
      : Promise.resolve({ solicitudes: [], total: 0 }),
    puedeGestionarComercios
      ? consultarSolicitudesComercio({ pagina: 1 })
      : Promise.resolve({ solicitudes: [], total: 0 }),
    consultarEmpresas(),
    consultarRubros(),
    tiposAccesoPermitidos.length > 0
      ? listarSolicitudesAcceso({ estado: 'pendiente', tipos: tiposAccesoPermitidos })
      : Promise.resolve([]),
  ]);

  const dnis = afiliacionesRes.solicitudes.map((s) => s.dni);
  const dnisExistentes = await consultarDnisExistentes(dnis);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Cabecera y Navegación */}
      <div className="mb-8">
        <Link
          href="/panel"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white"
        >
          <svg
            className="h-4 w-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
          Volver al Panel
        </Link>

        <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="text-xs font-semibold tracking-wider text-accent-700 uppercase dark:text-accent-400">
              Módulo de Solicitudes
            </span>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-neutral-900 sm:text-3xl dark:text-white">
              Revisión y Aprobación
            </h1>
            <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
              Evaluá las solicitudes entrantes de afiliación y comercios, verificá el padrón y
              activá accesos.
            </p>
          </div>
        </div>
      </div>

      {/* Solicitudes de primer ingreso (auto-registro con clave propia) */}
      <SolicitudesAccesoPanel iniciales={solicitudesAcceso} />

      {/* Interfaz de gestión */}
      <GestionSolicitudes
        solicitudesAfiliacion={afiliacionesRes.solicitudes}
        solicitudesComercio={comerciosRes.solicitudes}
        dnisExistentes={dnisExistentes}
        empresas={empresas}
        rubros={rubros.map((r) => ({ id: r.id, nombre: r.nombre }))}
        puedeGestionarAfiliaciones={puedeGestionarAfiliaciones}
        puedeGestionarComercios={puedeGestionarComercios}
      />
    </div>
  );
}
