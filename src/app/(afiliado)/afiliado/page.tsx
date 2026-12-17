import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';

import { requireUsuario } from '@/lib/auth/guardas';
import { consultarAfiliadoPorPerfilId } from '@/lib/queries/afiliados';
import { miHabilitacion } from '@/lib/rpc/credencial';
import { firmarFotoAfiliado } from '@/lib/storage/firmas';

export const metadata: Metadata = {
  title: 'Mi Cuenta — Mutual 1° de Noviembre',
};

function formatearFechaIso(iso?: string | null): string {
  if (!iso) return '';
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso.trim());
  return m ? `${m[3]}/${m[2]}/${m[1]}` : iso;
}

export default async function AfiliadoPage() {
  const usuario = await requireUsuario();
  const [afiliado, habilitacionRes] = await Promise.all([
    consultarAfiliadoPorPerfilId(usuario.id),
    miHabilitacion(),
  ]);
  const fotoFirmada = afiliado?.foto_path ? await firmarFotoAfiliado(afiliado.foto_path) : null;
  const estadoEfectivo = habilitacionRes.ok
    ? habilitacionRes.dato.estado
    : (afiliado?.estado ?? 'baja');
  const habilitadoDesde = habilitacionRes.ok
    ? formatearFechaIso(habilitacionRes.dato.habilitado_desde)
    : '';

  return (
    <div className="min-h-screen bg-gradient-to-b from-neutral-50 via-white to-neutral-50/50 py-10 dark:from-neutral-950 dark:via-neutral-900 dark:to-neutral-950">
      <div className="container-page max-w-4xl space-y-8">
        {/* Welcome Header */}
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700 dark:bg-brand-950/60 dark:text-brand-300">
              Portal del Afiliado
            </span>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-neutral-900 sm:text-3xl dark:text-white">
              ¡Hola, {usuario.nombre}!
            </h1>
            <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
              Bienvenido a tu cuenta de la Mutual Unidad 1° de Noviembre.
            </p>
          </div>

          <Link
            href="/afiliado/credencial"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-brand-700 px-5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-brand-800 active:scale-[0.98] dark:bg-brand-600 dark:hover:bg-brand-700"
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
                d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z"
              />
            </svg>
            <span>Ver Mi Credencial QR</span>
          </Link>
        </div>

        {/* Credential Spotlight Card */}
        {afiliado && (
          <div className="relative overflow-hidden rounded-3xl border border-brand-200/90 bg-gradient-to-br from-brand-700 via-brand-800 to-brand-950 p-6 text-white shadow-xl sm:p-8">
            <div className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-accent-400/10 blur-2xl" />

            <div className="relative flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
              <div className="flex items-center gap-4">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-white/10 ring-1 ring-white/20">
                  {fotoFirmada ? (
                    <Image
                      src={fotoFirmada}
                      alt={`${afiliado.nombre} ${afiliado.apellido}`}
                      width={64}
                      height={64}
                      unoptimized
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <span className="text-xl font-bold tracking-tight text-white">
                      {afiliado.nombre.charAt(0)}
                      {afiliado.apellido.charAt(0)}
                    </span>
                  )}
                </div>

                <div>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ring-1 ${
                      estadoEfectivo === 'activo'
                        ? 'bg-emerald-500/20 text-emerald-300 ring-emerald-400/30'
                        : estadoEfectivo === 'suspendido' || estadoEfectivo === 'en_espera'
                          ? 'bg-amber-500/20 text-amber-200 ring-amber-400/30'
                          : 'bg-rose-500/20 text-rose-200 ring-rose-400/30'
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        estadoEfectivo === 'activo'
                          ? 'bg-emerald-400 animate-pulse'
                          : estadoEfectivo === 'suspendido' || estadoEfectivo === 'en_espera'
                            ? 'bg-amber-400'
                            : 'bg-rose-400'
                      }`}
                    />
                    {estadoEfectivo === 'activo'
                      ? 'Credencial Activa'
                      : estadoEfectivo === 'en_espera'
                        ? `En período de espera (desde ${habilitadoDesde})`
                        : estadoEfectivo === 'suspendido'
                          ? 'Credencial Suspendida'
                          : 'Credencial dada de baja'}
                  </span>
                  <h2 className="mt-1 text-lg font-bold">
                    {afiliado.apellido}, {afiliado.nombre}
                  </h2>
                  <p className="text-xs text-brand-200 font-tabular">
                    DNI: {afiliado.dni}{' '}
                    {afiliado.nro_afiliado ? `· Socio N° ${afiliado.nro_afiliado}` : ''}
                  </p>
                </div>
              </div>

              <div>
                <Link
                  href="/afiliado/credencial"
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-white px-5 text-xs font-bold text-brand-900 shadow-md transition-all hover:bg-neutral-100 active:scale-[0.98]"
                >
                  <span>Abrir en Pantalla Completa</span>
                  <svg
                    className="h-3.5 w-3.5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M14 5l7 7m0 0l-7 7m7-7H3"
                    />
                  </svg>
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* Dashboard Grid */}
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <Link
            href="/afiliado/credencial"
            className="group rounded-2xl border border-neutral-200/80 bg-white/80 p-6 shadow-sm transition-all hover:-translate-y-1 hover:border-brand-300 hover:shadow-md dark:border-white/10 dark:bg-white/[0.03]"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-brand-700 dark:bg-brand-950/60 dark:text-brand-300">
              <svg
                className="h-6 w-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={1.8}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z"
                />
              </svg>
            </div>
            <h3 className="mt-4 text-base font-bold text-neutral-900 group-hover:text-brand-700 dark:text-white dark:group-hover:text-brand-300">
              Mi Credencial QR
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-neutral-500 dark:text-neutral-400">
              Mostrá tu credencial digital dinámica en cualquier comercio adherido para acceder al
              beneficio.
            </p>
          </Link>

          <Link
            href="/directorio"
            className="group rounded-2xl border border-neutral-200/80 bg-white/80 p-6 shadow-sm transition-all hover:-translate-y-1 hover:border-brand-300 hover:shadow-md dark:border-white/10 dark:bg-white/[0.03]"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-neutral-100 text-neutral-700 dark:bg-white/10 dark:text-neutral-300">
              <svg
                className="h-6 w-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={1.8}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                />
              </svg>
            </div>
            <h3 className="mt-4 text-base font-bold text-neutral-900 group-hover:text-brand-700 dark:text-white dark:group-hover:text-brand-300">
              Comercios Adheridos
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-neutral-500 dark:text-neutral-400">
              Explorá la red de convenios por rubro y descubrí descuentos en locales de Bahía
              Blanca.
            </p>
          </Link>

          <Link
            href="/afiliado/actividad"
            className="group rounded-2xl border border-neutral-200 bg-white p-6 shadow-xs transition-colors hover:border-brand-500 dark:border-white/12 dark:bg-brand-900"
          >
            <h3 className="text-base font-bold text-neutral-900 group-hover:text-brand-700 dark:text-white dark:group-hover:text-brand-300">
              Actividad de Credencial
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-neutral-500 dark:text-neutral-400">
              Revisá dónde y cuándo se validó tu credencial digital.
            </p>
          </Link>

          <Link
            href="/afiliado/avisos"
            className="group rounded-2xl border border-neutral-200 bg-white p-6 shadow-xs transition-colors hover:border-brand-500 dark:border-white/12 dark:bg-brand-900"
          >
            <h3 className="text-base font-bold text-neutral-900 group-hover:text-brand-700 dark:text-white dark:group-hover:text-brand-300">
              Mis Avisos
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-neutral-500 dark:text-neutral-400">
              Notificaciones de tus solicitudes, recibos y entregas.
            </p>
          </Link>

          <Link
            href="/afiliado/perfil"
            className="group rounded-2xl border border-neutral-200 bg-white p-6 shadow-xs transition-colors hover:border-brand-500 dark:border-white/12 dark:bg-brand-900"
          >
            <h3 className="text-base font-bold text-neutral-900 group-hover:text-brand-700 dark:text-white dark:group-hover:text-brand-300">
              Perfil, Familia y Recibos
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-neutral-500 dark:text-neutral-400">
              Habilitá retiros familiares, consultá tu límite mensual y subí tu recibo.
            </p>
          </Link>

          <Link
            href="/afiliado/compras"
            className="group rounded-2xl border border-neutral-200 bg-white p-6 shadow-xs transition-colors hover:border-brand-500 dark:border-white/12 dark:bg-brand-900"
          >
            <h3 className="text-base font-bold text-neutral-900 group-hover:text-brand-700 dark:text-white dark:group-hover:text-brand-300">
              Mis Operaciones
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-neutral-500 dark:text-neutral-400">
              Seguí el estado de tus operaciones solicitadas y autorizadas.
            </p>
          </Link>

          <Link
            href="/contacto"
            className="group rounded-2xl border border-neutral-200/80 bg-white/80 p-6 shadow-sm transition-all hover:-translate-y-1 hover:border-brand-300 hover:shadow-md dark:border-white/10 dark:bg-white/[0.03]"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-neutral-100 text-neutral-700 dark:bg-white/10 dark:text-neutral-300">
              <svg
                className="h-6 w-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={1.8}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                />
              </svg>
            </div>
            <h3 className="mt-4 text-base font-bold text-neutral-900 group-hover:text-brand-700 dark:text-white dark:group-hover:text-brand-300">
              Atención y Consultas
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-neutral-500 dark:text-neutral-400">
              Comunicate con la secretaría de la Mutual por WhatsApp para trámites y consultas
              sociales.
            </p>
          </Link>
        </div>
      </div>
    </div>
  );
}
