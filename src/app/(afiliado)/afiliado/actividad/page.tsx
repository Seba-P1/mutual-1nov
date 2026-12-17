import type { Metadata } from 'next';
import Link from 'next/link';

import { requireUsuario } from '@/lib/auth/guardas';
import { consultarAfiliadoPorPerfilId } from '@/lib/queries/afiliados';
import { crearClienteServidor } from '@/lib/supabase/server';

export const metadata: Metadata = {
  title: 'Actividad de mi Credencial — Mutual 1° de Noviembre',
};

interface UsoRow {
  id: number;
  ts: string;
  via: string;
  resultado: string;
  comercios: { nombre_fantasia: string } | null;
  sucursales: { nombre: string; direccion: string | null } | null;
}

function etiquetaResultado(res: string) {
  if (res === 'valida')
    return {
      texto: 'Válida',
      cls: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300',
    };
  if (res === 'vencida')
    return {
      texto: 'QR vencido',
      cls: 'bg-amber-50 text-amber-800 dark:bg-amber-950/50 dark:text-amber-300',
    };
  if (res === 'inactiva')
    return {
      texto: 'No habilitada',
      cls: 'bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300',
    };
  return {
    texto: res,
    cls: 'bg-neutral-100 text-neutral-700 dark:bg-white/10 dark:text-neutral-300',
  };
}

export default async function AfiliadoActividadPage() {
  const usuario = await requireUsuario();
  const afiliado = await consultarAfiliadoPorPerfilId(usuario.id);

  let registros: UsoRow[] = [];
  if (afiliado) {
    const supabase = await crearClienteServidor();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data } = await (supabase.from('uso_credencial') as any)
      .select('id, ts, via, resultado, comercios(nombre_fantasia), sucursales(nombre, direccion)')
      .eq('afiliado_id', afiliado.id)
      .order('ts', { ascending: false })
      .limit(50);

    registros = (data ?? []) as UsoRow[];
  }

  return (
    <div className="min-h-screen bg-neutral-50 py-8 dark:bg-brand-950">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 space-y-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <Link
              href="/afiliado"
              className="text-xs font-semibold text-neutral-500 hover:text-brand-700 dark:text-neutral-400"
            >
              ← Volver a Mi Cuenta
            </Link>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-neutral-900 dark:text-white">
              Dónde se usó mi credencial
            </h1>
            <p className="text-sm text-neutral-600 dark:text-neutral-400">
              Últimas verificaciones registradas con tu credencial QR o DNI en comercios adheridos.
            </p>
          </div>

          <Link
            href="/afiliado/credencial"
            className="inline-flex h-11 items-center justify-center rounded-xl bg-brand-700 px-5 text-xs font-bold text-white hover:bg-brand-800 dark:bg-brand-600"
          >
            Ver Mi Credencial QR
          </Link>
        </div>

        <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-white dark:border-white/12 dark:bg-brand-900">
          {registros.length === 0 ? (
            <div className="p-10 text-center text-sm text-neutral-600 dark:text-neutral-300">
              Todavía no registramos lecturas o validaciones de tu credencial en comercios.
            </div>
          ) : (
            <div className="divide-y divide-neutral-100 dark:divide-white/10">
              {registros.map((r) => {
                const badge = etiquetaResultado(r.resultado);
                const fecha = new Date(r.ts);
                return (
                  <div
                    key={r.id}
                    className="flex flex-col justify-between gap-2 px-5 py-4 sm:flex-row sm:items-center"
                  >
                    <div>
                      <p className="text-sm font-semibold text-neutral-900 dark:text-white">
                        {r.comercios?.nombre_fantasia ?? 'Comercio adherido'}
                      </p>
                      <p className="text-xs text-neutral-500 dark:text-neutral-400">
                        {r.sucursales?.nombre ?? 'Sucursal'}
                        {r.sucursales?.direccion ? ` · ${r.sucursales.direccion}` : ''} · Vía{' '}
                        {r.via.toUpperCase()}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${badge.cls}`}
                      >
                        {badge.texto}
                      </span>
                      <span className="text-xs text-neutral-500 font-tabular dark:text-neutral-400">
                        {fecha.toLocaleString('es-AR', {
                          timeZone: 'America/Argentina/Buenos_Aires',
                          dateStyle: 'short',
                          timeStyle: 'short',
                        })}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
