import type { Metadata } from 'next';
import Link from 'next/link';

import { requireUsuario } from '@/lib/auth/guardas';
import { crearClienteServidor } from '@/lib/supabase/server';
import { marcarAvisoLeidoAction, marcarTodosAvisosLeidosAction } from './actions';

export const metadata: Metadata = {
  title: 'Mis Avisos — Mutual 1° de Noviembre',
};

interface AvisoRow {
  id: string;
  tipo: string;
  titulo: string;
  cuerpo: string;
  leida: boolean;
  operacion_id: string | null;
  created_at: string;
}

export default async function AfiliadoAvisosPage() {
  const usuario = await requireUsuario();
  const supabase = await crearClienteServidor();

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data } = await (supabase.from('notificaciones') as any)
    .select('id, tipo, titulo, cuerpo, leida, operacion_id, created_at')
    .eq('destinatario_id', usuario.id)
    .order('created_at', { ascending: false })
    .limit(50);

  const avisos = (data ?? []) as AvisoRow[];
  const sinLeer = avisos.filter((a) => !a.leida).length;

  return (
    <div className="min-h-screen bg-neutral-50 py-8 dark:bg-brand-950">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <Link
              href="/afiliado"
              className="text-xs font-semibold text-neutral-500 hover:text-brand-700 dark:text-neutral-400"
            >
              ← Volver a Mi Cuenta
            </Link>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-neutral-900 dark:text-white">
              Centro de Avisos
            </h1>
            <p className="text-sm text-neutral-600 dark:text-neutral-400">
              Notificaciones sobre tus operaciones, recibos de sueldo y estado de cuenta ({sinLeer}{' '}
              sin leer).
            </p>
          </div>

          {sinLeer > 0 && (
            <form
              action={async () => {
                'use server';
                await marcarTodosAvisosLeidosAction();
              }}
            >
              <button
                type="submit"
                className="inline-flex h-11 items-center justify-center rounded-xl border border-neutral-300 bg-white px-4 text-xs font-semibold text-neutral-800 hover:border-brand-500 dark:border-white/15 dark:bg-brand-900 dark:text-white cursor-pointer"
              >
                Marcar todos como leídos
              </button>
            </form>
          )}
        </div>

        <div className="space-y-3">
          {avisos.length === 0 ? (
            <div className="rounded-2xl border border-neutral-200 bg-white p-10 text-center text-sm text-neutral-600 dark:border-white/12 dark:bg-brand-900 dark:text-neutral-300">
              No tenés avisos registrados por el momento.
            </div>
          ) : (
            avisos.map((aviso) => (
              <div
                key={aviso.id}
                className={`rounded-2xl border p-5 ${
                  aviso.leida
                    ? 'border-neutral-200 bg-white dark:border-white/10 dark:bg-brand-900'
                    : 'border-brand-300 bg-brand-50 dark:border-brand-500/40 dark:bg-brand-800'
                }`}
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      {!aviso.leida && (
                        <span className="h-2 w-2 rounded-full bg-brand-600 dark:bg-accent-400" />
                      )}
                      <h2 className="text-sm font-bold text-neutral-900 dark:text-white">
                        {aviso.titulo}
                      </h2>
                    </div>
                    <p className="text-sm text-neutral-700 dark:text-neutral-300">{aviso.cuerpo}</p>
                    <p className="text-xs text-neutral-500 font-tabular dark:text-neutral-400">
                      {new Date(aviso.created_at).toLocaleString('es-AR', {
                        timeZone: 'America/Argentina/Buenos_Aires',
                        dateStyle: 'short',
                        timeStyle: 'short',
                      })}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    {aviso.operacion_id && (
                      <Link
                        href="/afiliado/compras"
                        className="inline-flex h-10 items-center rounded-xl bg-brand-700 px-3.5 text-xs font-semibold text-white hover:bg-brand-800"
                      >
                        Ver operación
                      </Link>
                    )}
                    {!aviso.leida && (
                      <form
                        action={async () => {
                          'use server';
                          await marcarAvisoLeidoAction(aviso.id);
                        }}
                      >
                        <button
                          type="submit"
                          className="inline-flex h-10 items-center rounded-xl border border-neutral-300 bg-white px-3 text-xs font-semibold text-neutral-700 hover:border-brand-500 dark:border-white/15 dark:bg-brand-950 dark:text-neutral-200 cursor-pointer"
                        >
                          Marcar leído
                        </button>
                      </form>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
