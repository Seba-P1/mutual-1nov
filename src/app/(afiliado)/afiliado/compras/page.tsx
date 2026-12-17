import type { Metadata } from 'next';
import Link from 'next/link';

import { requireUsuario } from '@/lib/auth/guardas';
import { pesos } from '@/lib/formato';
import { consultarAfiliadoPorPerfilId } from '@/lib/queries/afiliados';
import { crearClienteServidor } from '@/lib/supabase/server';

export const metadata: Metadata = {
  title: 'Mis Operaciones — Mutual 1° de Noviembre',
};

interface OperacionAfiliadoRow {
  id: string;
  numero: number;
  tipo: string;
  estado: string;
  precio_lista_centavos: number;
  created_at: string;
  comercios: { nombre_fantasia: string } | null;
}

const ETIQUETAS_ESTADO: Record<string, string> = {
  borrador: 'Borrador',
  solicitada: 'En evaluación',
  aprobada: 'Aprobada — pasar a firmar por la mutual',
  contraoferta: 'Contraoferta — acercate a secretaría',
  autorizada: 'Lista para retirar en comercio',
  entregada: 'Entregada',
  pagada: 'Pagada / En cuotas',
  rechazada: 'Rechazada',
  vencida: 'Vencida',
  anulada: 'Anulada',
};

export default async function AfiliadoComprasPage() {
  const usuario = await requireUsuario();
  const afiliado = await consultarAfiliadoPorPerfilId(usuario.id);

  let operaciones: OperacionAfiliadoRow[] = [];
  if (afiliado) {
    const supabase = await crearClienteServidor();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data } = await (supabase.from('operaciones') as any)
      .select(
        'id, numero, tipo, estado, precio_lista_centavos, created_at, comercios(nombre_fantasia)',
      )
      .eq('afiliado_id', afiliado.id)
      .neq('tipo', 'cuota_social')
      .order('created_at', { ascending: false })
      .limit(30);

    operaciones = (data ?? []) as OperacionAfiliadoRow[];
  }

  return (
    <div className="min-h-screen bg-neutral-50 py-8 dark:bg-brand-950">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 space-y-6">
        <div>
          <Link
            href="/afiliado"
            className="text-xs font-semibold text-neutral-500 hover:text-brand-700 dark:text-neutral-400"
          >
            ← Volver a Mi Cuenta
          </Link>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-neutral-900 dark:text-white">
            Mis Solicitudes y Operaciones
          </h1>
          <p className="text-sm text-neutral-600 dark:text-neutral-400">
            Consultá el estado de tus solicitudes iniciadas en comercios o en la secretaría de la
            mutual.
          </p>
        </div>

        <div className="space-y-3">
          {operaciones.length === 0 ? (
            <div className="rounded-2xl border border-neutral-200 bg-white p-10 text-center text-sm text-neutral-600 dark:border-white/12 dark:bg-brand-900 dark:text-neutral-300">
              No tenés solicitudes u operaciones registradas.
            </div>
          ) : (
            operaciones.map((op) => (
              <div
                key={op.id}
                className="flex flex-col justify-between gap-3 rounded-2xl border border-neutral-200 bg-white p-5 sm:flex-row sm:items-center dark:border-white/12 dark:bg-brand-900"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-brand-700 font-tabular dark:text-accent-400">
                      Op. #{op.numero}
                    </span>
                    <span className="text-xs text-neutral-500 dark:text-neutral-400">
                      {op.tipo === 'orden_consumo' ? 'Orden por monto' : 'Operación financiada'}
                    </span>
                  </div>
                  <h2 className="text-base font-bold text-neutral-900 dark:text-white">
                    {op.comercios?.nombre_fantasia ?? 'Comercio adherido'}
                  </h2>
                  <p className="text-xs text-neutral-600 dark:text-neutral-300">
                    {ETIQUETAS_ESTADO[op.estado] ?? op.estado}
                  </p>
                </div>

                <div className="text-left sm:text-right">
                  <p className="text-base font-bold text-neutral-900 font-tabular dark:text-white">
                    {pesos(op.precio_lista_centavos)}
                  </p>
                  <p className="text-xs text-neutral-500 font-tabular dark:text-neutral-400">
                    {new Date(op.created_at).toLocaleDateString('es-AR')}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
