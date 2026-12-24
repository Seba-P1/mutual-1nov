import type { Metadata } from 'next';
import Link from 'next/link';

import { requireCapacidad } from '@/lib/auth/guardas';
import { listarSolicitudesAcceso, type SolicitudAccesoRow } from '@/lib/auth/solicitudes-acceso';
import { crearClienteAdmin } from '@/lib/supabase/admin';
import {
  agregarVendedorComercioAction,
  aprobarVendedorSolicitudAction,
  quitarRolEquipoComercioAction,
  rechazarVendedorSolicitudAction,
} from './actions';

export const metadata: Metadata = {
  title: 'Equipo y Sucursales — Comercio',
};

interface MiembroEquipoRow {
  id: string;
  rol: string;
  activo: boolean;
  sucursales: { nombre: string } | null;
  perfiles: { nombre: string; apellido: string; dni: string | null } | null;
}

export default async function ComercioEquipoPage() {
  const usuario = await requireCapacidad('comercio.gestionar_vendedores');
  const comercioIds = Array.from(
    new Set(usuario.roles.map((r) => r.comercio_id).filter((id): id is string => Boolean(id))),
  );

  let miembros: MiembroEquipoRow[] = [];
  let solicitudesPendientes: SolicitudAccesoRow[] = [];
  let sucursales: Array<{
    id: string;
    nombre: string;
    comercio_id: string;
    direccion: string | null;
  }> = [];

  if (comercioIds.length > 0) {
    const admin = crearClienteAdmin();
    const [rolesRes, sucRes, solRes] = await Promise.all([
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (admin.from('usuario_rol') as any)
        .select('id, rol, activo, sucursales(nombre), perfiles(nombre, apellido, dni)')
        .in('comercio_id', comercioIds)
        .eq('activo', true)
        .order('created_at', { ascending: false }),
      admin
        .from('sucursales')
        .select('id, nombre, comercio_id, direccion')
        .in('comercio_id', comercioIds)
        .eq('activa', true)
        .order('nombre'),
      listarSolicitudesAcceso({
        estado: 'pendiente',
        comercioIds,
        tipos: ['comercio_vendedor'],
      }),
    ]);

    miembros = (rolesRes.data ?? []) as MiembroEquipoRow[];
    solicitudesPendientes = solRes;
    sucursales = (sucRes.data ?? []) as Array<{
      id: string;
      nombre: string;
      comercio_id: string;
      direccion: string | null;
    }>;
  }

  return (
    <div className="min-h-screen bg-neutral-50 py-8 dark:bg-brand-950">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 space-y-6">
        <div>
          <Link
            href="/comercio"
            className="text-xs font-semibold text-neutral-500 hover:text-brand-700 dark:text-neutral-400"
          >
            ← Volver al Panel del Comercio
          </Link>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-neutral-900 dark:text-white">
            Equipo y Sucursales
          </h1>
          <p className="text-sm text-neutral-600 dark:text-neutral-400">
            Vendedores habilitados y sucursales activas para operar en mostrador.
          </p>
        </div>

        {/* Alta rápida de vendedor */}
        {comercioIds[0] && (
          <form
            action={async (fd) => {
              'use server';
              await agregarVendedorComercioAction(fd);
            }}
            className="rounded-2xl border border-neutral-200 bg-white p-6 space-y-4 dark:border-white/12 dark:bg-brand-900"
          >
            <h2 className="text-base font-bold text-neutral-900 dark:text-white">
              Agregar vendedor al equipo
            </h2>
            <input type="hidden" name="comercioId" value={comercioIds[0]} />
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <input
                name="dni"
                required
                placeholder="DNI (6 a 9 dígitos)"
                className="h-11 rounded-xl border border-neutral-300 bg-white px-3 text-sm dark:border-white/15 dark:bg-brand-950 dark:text-white"
              />
              <input
                name="nombre"
                required
                placeholder="Nombre"
                className="h-11 rounded-xl border border-neutral-300 bg-white px-3 text-sm dark:border-white/15 dark:bg-brand-950 dark:text-white"
              />
              <input
                name="apellido"
                required
                placeholder="Apellido"
                className="h-11 rounded-xl border border-neutral-300 bg-white px-3 text-sm dark:border-white/15 dark:bg-brand-950 dark:text-white"
              />
              <input
                name="telefono"
                placeholder="Teléfono / WhatsApp"
                className="h-11 rounded-xl border border-neutral-300 bg-white px-3 text-sm dark:border-white/15 dark:bg-brand-950 dark:text-white"
              />
              <select
                name="sucursalId"
                className="h-11 rounded-xl border border-neutral-300 bg-white px-3 text-sm dark:border-white/15 dark:bg-brand-950 dark:text-white"
              >
                <option value="">Todas las sucursales</option>
                {sucursales.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.nombre}
                  </option>
                ))}
              </select>
              <button
                type="submit"
                className="inline-flex h-11 items-center justify-center rounded-xl bg-brand-700 px-4 text-xs font-bold text-white hover:bg-brand-800 cursor-pointer"
              >
                Habilitar vendedor
              </button>
            </div>
          </form>
        )}

        {/* Solicitudes pendientes de vendedores auto-registrados */}
        {solicitudesPendientes.length > 0 && (
          <section className="rounded-2xl border border-accent-200/70 bg-white overflow-hidden dark:border-accent-800/40 dark:bg-brand-900">
            <div className="border-b border-neutral-100 px-5 py-4 dark:border-white/10">
              <h2 className="text-base font-bold text-neutral-900 dark:text-white">
                Solicitudes pendientes de aprobación ({solicitudesPendientes.length})
              </h2>
              <p className="text-xs text-neutral-500 dark:text-neutral-400">
                Vendedores que ya eligieron su contraseña y esperan tu habilitación.
              </p>
            </div>
            <div className="divide-y divide-neutral-100 dark:divide-white/10">
              {solicitudesPendientes.map((sol) => (
                <div
                  key={sol.id}
                  className="flex flex-col justify-between gap-3 px-5 py-4 sm:flex-row sm:items-center"
                >
                  <div>
                    <p className="text-sm font-bold text-neutral-900 dark:text-white">
                      {sol.apellido}, {sol.nombre}{' '}
                      <span className="font-mono text-xs font-normal text-neutral-500">
                        DNI {sol.dni}
                      </span>
                    </p>
                    <p className="text-xs text-neutral-500 dark:text-neutral-400">
                      {sol.telefono ? `Tel: ${sol.telefono}` : ''}
                      {sol.sucursales?.nombre ? ` · ${sol.sucursales.nombre}` : ''}
                      {sol.direccion_sucursal ? ` · ${sol.direccion_sucursal}` : ''}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <form
                      action={async () => {
                        'use server';
                        await aprobarVendedorSolicitudAction(sol.id);
                      }}
                    >
                      <button
                        type="submit"
                        className="inline-flex h-9 items-center rounded-xl bg-brand-700 px-3.5 text-xs font-bold text-white hover:bg-brand-800 cursor-pointer"
                      >
                        Aprobar
                      </button>
                    </form>
                    <form
                      action={async () => {
                        'use server';
                        await rechazarVendedorSolicitudAction(
                          sol.id,
                          'Rechazado por el responsable del comercio',
                        );
                      }}
                    >
                      <button
                        type="submit"
                        className="inline-flex h-9 items-center rounded-xl border border-rose-200 px-3 text-xs font-semibold text-rose-700 hover:bg-rose-50 cursor-pointer"
                      >
                        Rechazar
                      </button>
                    </form>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Miembros */}
        <section className="rounded-2xl border border-neutral-200 bg-white overflow-hidden dark:border-white/12 dark:bg-brand-900">
          <div className="border-b border-neutral-100 px-5 py-4 dark:border-white/10">
            <h2 className="text-base font-bold text-neutral-900 dark:text-white">
              Usuarios habilitados ({miembros.length})
            </h2>
          </div>
          <div className="divide-y divide-neutral-100 dark:divide-white/10">
            {miembros.map((m) => (
              <div
                key={m.id}
                className="flex flex-col justify-between gap-2 px-5 py-4 sm:flex-row sm:items-center"
              >
                <div>
                  <p className="text-sm font-bold text-neutral-900 dark:text-white">
                    {m.perfiles?.apellido}, {m.perfiles?.nombre}
                  </p>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400">
                    Rol: {m.rol} {m.sucursales?.nombre ? `· ${m.sucursales.nombre}` : ''}{' '}
                    {m.perfiles?.dni ? `· DNI ${m.perfiles.dni}` : ''}
                  </p>
                </div>
                {m.rol === 'vendedor' && (
                  <form
                    action={async () => {
                      'use server';
                      await quitarRolEquipoComercioAction(m.id);
                    }}
                  >
                    <button
                      type="submit"
                      className="inline-flex h-10 items-center rounded-xl border border-rose-200 px-3 text-xs font-semibold text-rose-700 hover:bg-rose-50 cursor-pointer"
                    >
                      Quitar acceso
                    </button>
                  </form>
                )}
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
