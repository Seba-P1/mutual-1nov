import type { Metadata } from 'next';
import Link from 'next/link';

import { requireCapacidad } from '@/lib/auth/guardas';
import { pesos } from '@/lib/formato';
import { crearClienteServidor } from '@/lib/supabase/server';

export const metadata: Metadata = {
  title: 'Historial del Comercio — Mutual 1° de Noviembre',
};

interface EscaneoRow {
  id: number;
  ts: string;
  via: string;
  resultado: string;
  sucursales: { nombre: string } | null;
}

interface OperacionComercioRow {
  id: string;
  numero: number;
  tipo: string;
  estado: string;
  precio_lista_centavos: number;
  created_at: string;
  sucursales: { nombre: string } | null;
}

export default async function ComercioHistorialPage() {
  const usuario = await requireCapacidad('comercio.cotizar');
  const comercioIds = Array.from(
    new Set(usuario.roles.map((r) => r.comercio_id).filter((id): id is string => Boolean(id))),
  );

  let escaneos: EscaneoRow[] = [];
  let operaciones: OperacionComercioRow[] = [];

  if (comercioIds.length > 0) {
    const supabase = await crearClienteServidor();
    const [escRes, opRes] = await Promise.all([
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (supabase.from('uso_credencial') as any)
        .select('id, ts, via, resultado, sucursales(nombre)')
        .in('comercio_id', comercioIds)
        .order('ts', { ascending: false })
        .limit(40),
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (supabase.from('operaciones') as any)
        .select('id, numero, tipo, estado, precio_lista_centavos, created_at, sucursales(nombre)')
        .in('comercio_id', comercioIds)
        .order('created_at', { ascending: false })
        .limit(40),
    ]);

    escaneos = (escRes.data ?? []) as EscaneoRow[];
    operaciones = (opRes.data ?? []) as OperacionComercioRow[];
  }

  return (
    <div className="min-h-screen bg-neutral-50 py-8 dark:bg-brand-950">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 space-y-8">
        <div>
          <Link
            href="/comercio"
            className="text-xs font-semibold text-neutral-500 hover:text-brand-700 dark:text-neutral-400"
          >
            ← Volver al Panel del Comercio
          </Link>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-neutral-900 dark:text-white">
            Historial de Escaneos y Operaciones
          </h1>
        </div>

        <section className="rounded-2xl border border-neutral-200 bg-white overflow-hidden dark:border-white/12 dark:bg-brand-900">
          <div className="border-b border-neutral-100 px-5 py-4 dark:border-white/10">
            <h2 className="text-base font-bold text-neutral-900 dark:text-white">
              Últimos escaneos de credencial ({escaneos.length})
            </h2>
          </div>
          {escaneos.length === 0 ? (
            <p className="p-6 text-sm text-neutral-600 dark:text-neutral-400">
              No hay escaneos registrados todavía.
            </p>
          ) : (
            <div className="divide-y divide-neutral-100 dark:divide-white/10">
              {escaneos.map((e) => (
                <div
                  key={e.id}
                  className="flex items-center justify-between gap-3 px-5 py-3 text-xs"
                >
                  <div>
                    <span className="font-semibold text-neutral-900 dark:text-white">
                      {e.sucursales?.nombre ?? 'Sucursal'} · Vía {e.via.toUpperCase()}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="rounded-full bg-neutral-100 px-2.5 py-0.5 font-semibold text-neutral-700 dark:bg-white/10 dark:text-neutral-200">
                      {e.resultado}
                    </span>
                    <span className="text-neutral-500 font-tabular dark:text-neutral-400">
                      {new Date(e.ts).toLocaleString('es-AR', {
                        dateStyle: 'short',
                        timeStyle: 'short',
                      })}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-neutral-200 bg-white overflow-hidden dark:border-white/12 dark:bg-brand-900">
          <div className="border-b border-neutral-100 px-5 py-4 dark:border-white/10">
            <h2 className="text-base font-bold text-neutral-900 dark:text-white">
              Operaciones del comercio ({operaciones.length})
            </h2>
          </div>
          {operaciones.length === 0 ? (
            <p className="p-6 text-sm text-neutral-600 dark:text-neutral-400">
              Sin operaciones registradas.
            </p>
          ) : (
            <div className="divide-y divide-neutral-100 dark:divide-white/10">
              {operaciones.map((op) => (
                <div
                  key={op.id}
                  className="flex items-center justify-between gap-3 px-5 py-3 text-xs"
                >
                  <div>
                    <span className="font-bold text-brand-700 font-tabular dark:text-accent-400">
                      Op. #{op.numero}
                    </span>{' '}
                    <span className="text-neutral-600 dark:text-neutral-300">
                      · {op.sucursales?.nombre ?? 'Sucursal'} · {op.tipo}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-bold font-tabular text-neutral-900 dark:text-white">
                      {pesos(op.precio_lista_centavos)}
                    </span>
                    <span className="rounded-full bg-neutral-100 px-2.5 py-0.5 font-semibold text-neutral-700 dark:bg-white/10 dark:text-neutral-200">
                      {op.estado}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
