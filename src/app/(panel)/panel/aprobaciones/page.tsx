import type { Metadata } from 'next';
import Link from 'next/link';

import { requireCapacidad } from '@/lib/auth/guardas';
import { crearClienteServidor } from '@/lib/supabase/server';

import { AprobacionesClient, type OperacionColaItem } from './AprobacionesClient';

export const metadata: Metadata = {
  title: 'Cola de Aprobaciones — Panel',
};

export default async function AprobacionesPage() {
  const usuario = await requireCapacidad('operaciones.ver_todas');
  const supabase = await crearClienteServidor();

  const [opsRes, modoRes, planesRes] = await Promise.all([
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (supabase.from('operaciones') as any)
      .select(
        'id, numero, tipo, origen, precio_lista_centavos, cuotas_n, cuota_estandar_centavos, total_a_pagar_centavos, created_at, afiliados(nombre, apellido, dni, empresas(nombre)), comercios(nombre_fantasia), sucursales(nombre), operacion_items(descripcion, cantidad, precio_unitario_centavos)',
      )
      .eq('estado', 'solicitada')
      .order('created_at', { ascending: true })
      .limit(50),
    supabase
      .from('parametros_valor')
      .select('valor')
      .eq('clave', 'aprobacion.modo')
      .eq('estado', 'aprobado')
      .is('vigente_hasta', null)
      .order('vigente_desde', { ascending: false })
      .limit(1)
      .maybeSingle(),
    supabase.from('plan_familias').select('codigo').eq('activa', true).order('codigo'),
  ]);

  const cola: OperacionColaItem[] = (
    (opsRes.data ?? []) as Array<{
      id: string;
      numero: number;
      tipo: string;
      origen: string;
      precio_lista_centavos: number;
      cuotas_n: number | null;
      cuota_estandar_centavos: number | null;
      total_a_pagar_centavos: number | null;
      created_at: string;
      afiliados: {
        nombre: string;
        apellido: string;
        dni: string;
        empresas: { nombre: string } | null;
      } | null;
      comercios: { nombre_fantasia: string } | null;
      sucursales: { nombre: string } | null;
      operacion_items: Array<{
        descripcion: string;
        cantidad: number;
        precio_unitario_centavos: number;
      }> | null;
    }>
  ).map((o) => ({
    id: o.id,
    numero: o.numero,
    tipo: o.tipo,
    origen: o.origen,
    afiliadoNombre: o.afiliados ? `${o.afiliados.apellido}, ${o.afiliados.nombre}` : '—',
    afiliadoDni: o.afiliados?.dni ?? '—',
    empresaNombre: o.afiliados?.empresas?.nombre ?? null,
    comercioNombre: o.comercios?.nombre_fantasia ?? '—',
    sucursalNombre: o.sucursales?.nombre ?? '—',
    precio_lista_centavos: o.precio_lista_centavos,
    cuotas_n: o.cuotas_n,
    cuota_estandar_centavos: o.cuota_estandar_centavos,
    total_a_pagar_centavos: o.total_a_pagar_centavos,
    items: o.operacion_items ?? [],
    created_at: o.created_at,
  }));

  const modoRaw = (modoRes.data as { valor?: unknown } | null)?.valor;
  const modoAprobacion = typeof modoRaw === 'string' ? modoRaw : 'manual';
  const planesDisponibles = ((planesRes.data ?? []) as Array<{ codigo: string }>).map(
    (p) => p.codigo,
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            href="/panel"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white"
          >
            ← Volver al Panel
          </Link>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-neutral-900 sm:text-3xl dark:text-white">
            Cola de Aprobaciones
          </h1>
          <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
            Solicitudes pendientes de resolución ordenadas por antigüedad.
          </p>
        </div>

        <div className="flex gap-2">
          {usuario.capacidades.includes('operaciones.crear') && (
            <>
              <Link
                href="/panel/presupuestos/nuevo"
                className="rounded-xl bg-brand-800 px-4 py-2 text-xs font-bold text-white hover:bg-brand-900 dark:bg-brand-600"
              >
                + Cargar Presupuesto
              </Link>
              <Link
                href="/panel/ordenes/nueva"
                className="rounded-xl border border-brand-300 px-4 py-2 text-xs font-bold text-brand-800 hover:bg-brand-50 dark:border-brand-700 dark:text-brand-200"
              >
                + Nueva Orden por Monto
              </Link>
            </>
          )}
        </div>
      </div>

      <AprobacionesClient
        cola={cola}
        planesDisponibles={planesDisponibles}
        modoAprobacion={modoAprobacion}
        puedeAprobar={usuario.capacidades.includes('operaciones.aprobar')}
        puedeContraofertar={usuario.capacidades.includes('operaciones.contraoferta')}
      />
    </div>
  );
}
