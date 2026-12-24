import type { Metadata } from 'next';
import Link from 'next/link';

import { requireUsuario, tieneCapacidad } from '@/lib/auth/guardas';
import { consultarMetricasPanel } from '@/lib/queries/panel';
import { rpcModulosActivos } from '@/lib/rpc/modulos';

export const metadata: Metadata = {
  title: 'Panel de Control — Mutual 1° de Noviembre',
};

export default async function PanelPage() {
  const usuario = await requireUsuario();
  const [metricas, modulosRes] = await Promise.all([consultarMetricasPanel(), rpcModulosActivos()]);

  const modulos = modulosRes.ok ? modulosRes.dato : null;
  const pendientesTotales =
    metricas.solicitudesAfiliacionPendientes + metricas.solicitudesComercioPendientes;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-neutral-200/80 pb-6 dark:border-white/10">
        <div>
          <span className="text-xs font-semibold tracking-wider text-accent-700 uppercase dark:text-accent-400">
            Administración Central
          </span>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-neutral-900 sm:text-3xl dark:text-white">
            Tablero de Control
          </h1>
          <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
            Bienvenido, {usuario.nombre} {usuario.apellido}. Roles:{' '}
            <span className="font-semibold">{usuario.roles.map((r) => r.rol).join(', ')}</span>.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/directorio"
            target="_blank"
            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-neutral-200 bg-white px-4 text-xs font-semibold text-neutral-700 shadow-sm transition-all hover:bg-neutral-50 active:scale-[0.98] dark:border-white/10 dark:bg-neutral-800 dark:text-neutral-200"
          >
            <svg
              className="h-4 w-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
              />
            </svg>
            Ver Sitio Público
          </Link>
        </div>
      </div>

      {/* Grid de Métricas Principales */}
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* Afiliados */}
        <div className="rounded-2xl border border-neutral-200/80 bg-white/70 p-5 shadow-sm backdrop-blur-xl dark:border-white/10 dark:bg-neutral-900/70">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-neutral-500">Afiliados Activos</span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-50 text-brand-700 dark:bg-brand-950/40 dark:text-brand-300">
              <svg
                className="h-4 w-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                />
              </svg>
            </div>
          </div>
          <div className="mt-3">
            <span className="text-2xl font-extrabold text-neutral-900 dark:text-white font-tabular">
              {metricas.totalAfiliadosActivos}
            </span>
            <p className="mt-1 text-[11px] text-neutral-500">Padrón activo habilitado</p>
          </div>
        </div>

        {/* Comercios */}
        <div className="rounded-2xl border border-neutral-200/80 bg-white/70 p-5 shadow-sm backdrop-blur-xl dark:border-white/10 dark:bg-neutral-900/70">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-neutral-500">Comercios Adheridos</span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
              <svg
                className="h-4 w-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                />
              </svg>
            </div>
          </div>
          <div className="mt-3">
            <span className="text-2xl font-extrabold text-neutral-900 dark:text-white font-tabular">
              {metricas.totalComerciosActivos}
            </span>
            <p className="mt-1 text-[11px] text-neutral-500">
              Convenios comerciales en Bahía Blanca
            </p>
          </div>
        </div>

        {/* Solicitudes Pendientes */}
        <Link
          href="/panel/solicitudes"
          className="group rounded-2xl border border-amber-300/80 bg-gradient-to-br from-amber-50/80 to-white/90 p-5 shadow-sm backdrop-blur-xl transition-all hover:border-amber-400 hover:shadow-md dark:border-amber-700/30 dark:from-amber-950/20 dark:to-neutral-900/70"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-amber-900 dark:text-amber-300">
              Solicitudes Pendientes
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-200/80 text-amber-900 dark:bg-amber-900/40 dark:text-amber-300">
              <svg
                className="h-4 w-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>
          </div>
          <div className="mt-3">
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-extrabold text-amber-950 dark:text-amber-200 font-tabular">
                {pendientesTotales}
              </span>
              {pendientesTotales > 0 && (
                <span className="rounded-full bg-amber-400/30 px-2 py-0.5 text-[10px] font-bold text-amber-900 dark:text-amber-300">
                  Requieren atención
                </span>
              )}
            </div>
            <p className="mt-1 text-[11px] text-amber-800/80 dark:text-amber-400">
              {metricas.solicitudesAfiliacionPendientes} afiliaciones ·{' '}
              {metricas.solicitudesComercioPendientes} comercios
            </p>
          </div>
        </Link>

        {/* Escaneos */}
        <Link
          href="/panel/actividad"
          className="rounded-2xl border border-neutral-200/80 bg-white/70 p-5 shadow-sm backdrop-blur-xl transition-all hover:border-neutral-300 dark:border-white/10 dark:bg-neutral-900/70"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-neutral-500">Escaneos Totales</span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-neutral-100 text-neutral-700 dark:bg-white/10 dark:text-neutral-200">
              <svg
                className="h-4 w-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <rect x="3" y="3" width="7" height="7" rx="1" />
                <rect x="14" y="3" width="7" height="7" rx="1" />
                <rect x="3" y="14" width="7" height="7" rx="1" />
                <circle cx="17.5" cy="17.5" r="2.5" />
              </svg>
            </div>
          </div>
          <div className="mt-3">
            <span className="text-2xl font-extrabold text-neutral-900 dark:text-white font-tabular">
              {metricas.escaneosPeriodo}
            </span>
            <p className="mt-1 text-[11px] text-neutral-500">Ver historial de validaciones</p>
          </div>
        </Link>
      </div>

      {/* Alerta de calidad de comercios si aplica */}
      {metricas.comerciosSinDescuentoOImagen > 0 && (
        <div className="mt-6 flex items-center justify-between rounded-2xl border border-amber-200 bg-amber-50/70 p-4 text-xs text-amber-900 backdrop-blur-md dark:border-amber-900/30 dark:bg-amber-950/20 dark:text-amber-300">
          <div className="flex items-center gap-2.5">
            <svg
              className="h-4 w-4 text-amber-700 dark:text-amber-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
              />
            </svg>
            <span>
              Hay <strong>{metricas.comerciosSinDescuentoOImagen} comercios</strong> con datos
              incompletos (sin logo cargado o sin descuento de contado configurado).
            </span>
          </div>
        </div>
      )}

      {/* Estado general de servicios activos */}
      <div className="mt-8 rounded-2xl border border-neutral-200 bg-white p-6 shadow-xs dark:border-white/10 dark:bg-brand-900">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
              Servicios de la Plataforma
            </span>
            <h2 className="text-base font-bold text-neutral-900 dark:text-white">
              Estado operativo de los módulos principales
            </h2>
          </div>
          <Link
            href="/panel/modulos"
            className="text-xs font-semibold text-neutral-800 underline underline-offset-4 hover:text-neutral-950 dark:text-neutral-200 dark:hover:text-white"
          >
            Ver módulos →
          </Link>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <div className="flex items-center gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-900 dark:border-emerald-500/20 dark:bg-emerald-950/30 dark:text-emerald-300">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            <span>
              Credencial QR: <strong>{modulos?.['credencial_qr'] ? 'Activa' : 'Apagada'}</strong>
            </span>
          </div>
          <div className="flex items-center gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-900 dark:border-emerald-500/20 dark:bg-emerald-950/30 dark:text-emerald-300">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            <span>
              Control y Escaneo:{' '}
              <strong>{modulos?.['registro_uso_credencial'] ? 'Activo' : 'Apagado'}</strong>
            </span>
          </div>
          <div className="flex items-center gap-2.5 rounded-xl border border-neutral-200 bg-neutral-100 p-3 text-xs text-neutral-700 dark:border-white/10 dark:bg-brand-800 dark:text-neutral-300">
            <span
              className={`h-2 w-2 rounded-full ${modulos?.['financiacion'] ? 'bg-emerald-500' : 'bg-neutral-400'}`}
            />
            <span>
              Financiación en Cuotas:{' '}
              <strong>{modulos?.['financiacion'] ? 'Activa' : 'Desactivada'}</strong>
            </span>
          </div>
        </div>
      </div>

      {/* Accesos de Gestión y Módulos Operativos */}
      <h2 className="mt-10 text-sm font-bold uppercase tracking-wider text-neutral-500">
        Módulos del Panel
      </h2>

      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {(tieneCapacidad(usuario, 'solicitudes.afiliacion.gestionar') ||
          tieneCapacidad(usuario, 'solicitudes.comercio.gestionar')) && (
          <DashboardCard
            titulo="Solicitudes"
            descripcion="Revisión, aprobación y alta por WhatsApp de afiliaciones y comercios."
            href="/panel/solicitudes"
            destacado={pendientesTotales > 0}
            contador={pendientesTotales}
          />
        )}

        {tieneCapacidad(usuario, 'actividad.ver') && (
          <DashboardCard
            titulo="Actividad de Escaneos"
            descripcion="Registro auditable de validaciones de credencial por fecha y comercio."
            href="/panel/actividad"
          />
        )}

        {tieneCapacidad(usuario, 'config.ver') && (
          <DashboardCard
            titulo="Módulos del Sistema"
            descripcion="Consulta del estado operativo de los servicios y módulos configurables."
            href="/panel/modulos"
          />
        )}

        {(tieneCapacidad(usuario, 'afiliados.ver') ||
          tieneCapacidad(usuario, 'afiliados.editar')) && (
          <DashboardCard
            titulo="Afiliados"
            descripcion="Administrá el padrón de afiliados y asignación de empresas."
            href="/panel/afiliados"
          />
        )}

        {(tieneCapacidad(usuario, 'comercios.ver') ||
          tieneCapacidad(usuario, 'comercios.editar')) && (
          <DashboardCard
            titulo="Comercios"
            descripcion="Gestioná los comercios adheridos, galerías y sucursales."
            href="/panel/comercios"
          />
        )}

        {tieneCapacidad(usuario, 'recibos.ver') && (
          <DashboardCard
            titulo="Recibos de Sueldo"
            descripcion="Verificá ingresos y sueldos netos para habilitar capacidad mensual."
            href="/panel/recibos"
          />
        )}

        {tieneCapacidad(usuario, 'operaciones.ver_todas') && (
          <>
            <DashboardCard
              titulo="Cola de Aprobaciones"
              descripcion="Aprobá, contraofertá o rechazá operaciones solicitadas."
              href="/panel/aprobaciones"
            />
            <DashboardCard
              titulo="Operaciones"
              descripcion="Seguimiento completo, documentos legales, facturas y pagos."
              href="/panel/operaciones"
            />
          </>
        )}

        {tieneCapacidad(usuario, 'liquidaciones.ver') && (
          <DashboardCard
            titulo="Liquidaciones por Empresa"
            descripcion="Generá planillas, exportá para RR.HH., registrá depósitos y conciliá."
            href="/panel/liquidaciones"
          />
        )}

        {tieneCapacidad(usuario, 'cuota_social.ver') && (
          <DashboardCard
            titulo="Cuota Social y Reparto INAES"
            descripcion="Generá la cuota mensual y consultá la distribución cobrada."
            href="/panel/cuota-social"
          />
        )}

        {tieneCapacidad(usuario, 'facturacion.ver') && (
          <DashboardCard
            titulo="Facturación por Comercio"
            descripcion="Compará montos financiados contra facturas cargadas."
            href="/panel/comercios/facturacion"
          />
        )}

        {tieneCapacidad(usuario, 'compromisos.importar') && (
          <DashboardCard
            titulo="Compromisos Previos"
            descripcion="Importá cuotas vigentes de operaciones anteriores a la plataforma."
            href="/panel/afiliados/compromisos"
          />
        )}

        {tieneCapacidad(usuario, 'config.calendario.editar') && (
          <DashboardCard
            titulo="Empresas y Calendario"
            descripcion="Administrá empresas adheridas, aliases de padrón y feriados."
            href="/panel/empresas"
          />
        )}

        {tieneCapacidad(usuario, 'contenido.editar') && (
          <DashboardCard
            titulo="Rubros Públicos"
            descripcion="Organizá las categorías visibles en portada y directorio."
            href="/panel/rubros"
          />
        )}

        {tieneCapacidad(usuario, 'config.ver') && (
          <DashboardCard
            titulo="Configuración y Plantillas"
            descripcion="Parámetros globales, doble control, simulador, documentos y datos de la Mutual."
            href="/panel/configuracion"
          />
        )}

        {(tieneCapacidad(usuario, 'usuarios.gestionar') ||
          tieneCapacidad(usuario, 'config.roles.editar')) && (
          <DashboardCard
            titulo="Usuarios y Roles"
            descripcion="Gestioná cuentas del personal, empresas y matriz de capacidades."
            href="/panel/usuarios"
          />
        )}

        {tieneCapacidad(usuario, 'reportes.ver') && (
          <DashboardCard
            titulo="Reportes y Anomalías"
            descripcion="Exportá indicadores operativos, recaudación y diferencias pendientes."
            href="/panel/reportes"
          />
        )}

        {tieneCapacidad(usuario, 'auditoria.ver') && (
          <DashboardCard
            titulo="Auditoría"
            descripcion="Consultá el registro criptográfico de acciones del sistema."
            href="/panel/auditoria"
          />
        )}
      </div>
    </div>
  );
}

function DashboardCard({
  titulo,
  descripcion,
  href,
  destacado = false,
  contador = 0,
}: {
  titulo: string;
  descripcion: string;
  href: string;
  destacado?: boolean;
  contador?: number;
}) {
  return (
    <Link
      href={href}
      className={`group relative overflow-hidden rounded-2xl border p-5 shadow-sm backdrop-blur-xl transition-all active:scale-[0.99] ${
        destacado
          ? 'border-amber-300 bg-gradient-to-br from-amber-50/40 via-white to-white hover:border-amber-400 hover:shadow-md dark:border-amber-700/30 dark:from-amber-950/10 dark:to-neutral-900'
          : 'border-neutral-200/80 bg-white/70 hover:border-neutral-300 hover:shadow-md dark:border-white/10 dark:bg-neutral-900/70'
      }`}
    >
      <div className="flex items-center justify-between">
        <h2 className="text-base font-bold text-neutral-900 transition-colors group-hover:text-brand-700 dark:text-white dark:group-hover:text-brand-400">
          {titulo}
        </h2>
        {contador > 0 && (
          <span className="flex h-5 items-center justify-center rounded-full bg-amber-400 px-2 text-[11px] font-bold text-neutral-900">
            {contador}
          </span>
        )}
      </div>
      <p className="mt-1.5 text-xs text-neutral-500 dark:text-neutral-400">{descripcion}</p>
    </Link>
  );
}
