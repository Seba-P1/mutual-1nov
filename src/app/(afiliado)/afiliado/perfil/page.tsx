import type { Metadata } from 'next';
import Link from 'next/link';

import { requireUsuario } from '@/lib/auth/guardas';
import { pesos } from '@/lib/formato';
import { consultarAfiliadoPorPerfilId } from '@/lib/queries/afiliados';
import { rpcModulosActivos } from '@/lib/rpc/modulos';
import { crearClienteAdmin } from '@/lib/supabase/admin';
import { crearClienteServidor } from '@/lib/supabase/server';
import {
  PerfilAfiliadoClient,
  type FamiliarPerfilItem,
  type ReciboPerfilItem,
} from './PerfilAfiliadoClient';

export const metadata: Metadata = {
  title: 'Mi Perfil y Grupo Familiar — Mutual 1° de Noviembre',
};

function ultimosTresMeses(): Array<{ valor: string; etiqueta: string }> {
  const resultado: Array<{ valor: string; etiqueta: string }> = [];
  const ahora = new Date();

  for (let i = 0; i < 3; i += 1) {
    const d = new Date(ahora.getFullYear(), ahora.getMonth() - i, 1);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const etiqueta = d.toLocaleDateString('es-AR', { month: 'long', year: 'numeric' });
    resultado.push({
      valor: `${yyyy}-${mm}-01`,
      etiqueta: etiqueta.charAt(0).toUpperCase() + etiqueta.slice(1),
    });
  }

  return resultado;
}

export default async function AfiliadoPerfilPage() {
  const usuario = await requireUsuario();
  const [afiliado, modulosRes] = await Promise.all([
    consultarAfiliadoPorPerfilId(usuario.id),
    rpcModulosActivos(),
  ]);

  let familiares: FamiliarPerfilItem[] = [];
  let recibos: ReciboPerfilItem[] = [];
  let limiteMensualCentavos: number | null = null;
  let reciboVencido = false;

  if (afiliado) {
    const supabase = await crearClienteServidor();
    const admin = crearClienteAdmin();

    // Note: query recibos WITHOUT sueldo_neto_centavos / otros_descuentos_centavos so salary never reaches client props
    const [famRes, recRes, capRes] = await Promise.all([
      supabase
        .from('grupo_familiar')
        .select('id, nombre, apellido, dni, parentesco, puede_retirar')
        .eq('afiliado_id', afiliado.id)
        .order('apellido'),
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (supabase.from('recibos_sueldo') as any)
        .select('id, periodo, estado, motivo_rechazo, created_at')
        .eq('afiliado_id', afiliado.id)
        .order('periodo', { ascending: false })
        .limit(12),
      // Server-only monthly limit lookup (returns only final limit, NEVER salary)
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (admin.rpc as any)('fn_capacidad_centavos', { p_afiliado: afiliado.id }),
    ]);

    familiares = (famRes.data ?? []) as unknown as FamiliarPerfilItem[];
    recibos = (recRes.data ?? []) as ReciboPerfilItem[];

    if (typeof capRes.data === 'number' && Number.isSafeInteger(capRes.data)) {
      limiteMensualCentavos = capRes.data;
    } else if (recibos.some((r) => r.estado === 'verificado')) {
      reciboVencido = true;
    }
  }

  const financiacionActiva = Boolean(modulosRes.ok && modulosRes.dato.financiacion);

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
            Mi Perfil y Grupo Familiar
          </h1>
          <p className="text-sm text-neutral-600 dark:text-neutral-400">
            Consultá tus datos personales, administrá tu grupo familiar y mantené actualizado tu
            recibo.
          </p>
        </div>

        {/* Resumen del afiliado + límite mensual (sin sueldo) */}
        {afiliado && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-neutral-200 bg-white p-5 space-y-1.5 dark:border-white/12 dark:bg-brand-900">
              <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                Datos de legajo
              </p>
              <p className="text-base font-bold text-neutral-900 dark:text-white">
                {afiliado.apellido}, {afiliado.nombre}
              </p>
              <p className="text-xs text-neutral-600 font-tabular dark:text-neutral-300">
                DNI: {afiliado.dni}
                {afiliado.cuil ? ` · CUIL: ${afiliado.cuil}` : ''}
                {afiliado.nro_afiliado ? ` · Socio N° ${afiliado.nro_afiliado}` : ''}
              </p>
              <p className="text-xs text-neutral-500 dark:text-neutral-400">
                {afiliado.empresas ? `Empresa: ${afiliado.empresas.nombre}` : 'Afiliado Directo'}
              </p>
            </div>

            <div className="rounded-2xl border border-neutral-200 bg-white p-5 space-y-1.5 dark:border-white/12 dark:bg-brand-900">
              <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                Límite Mensual Disponible
              </p>
              {limiteMensualCentavos !== null ? (
                <>
                  <p className="text-2xl font-bold text-brand-700 font-tabular dark:text-accent-400">
                    {pesos(limiteMensualCentavos)}
                  </p>
                  <p className="text-xs text-neutral-600 dark:text-neutral-400">
                    Tope mensual calculado según tu recibo verificado vigente.
                  </p>
                </>
              ) : reciboVencido ? (
                <>
                  <p className="text-base font-bold text-amber-700 dark:text-amber-300">
                    Falta actualizar tu recibo
                  </p>
                  <p className="text-xs text-neutral-600 dark:text-neutral-400">
                    Tu último recibo superó el período de vigencia. Subí uno reciente abajo.
                  </p>
                </>
              ) : (
                <>
                  <p className="text-base font-bold text-neutral-800 dark:text-neutral-200">
                    Sin recibo vigente
                  </p>
                  <p className="text-xs text-neutral-600 dark:text-neutral-400">
                    Cargá tu recibo de sueldo para habilitar tu límite mensual.
                  </p>
                </>
              )}
            </div>
          </div>
        )}

        <PerfilAfiliadoClient
          familiares={familiares}
          recibos={recibos}
          mesesDisponibles={ultimosTresMeses()}
          financiacionActiva={financiacionActiva}
        />
      </div>
    </div>
  );
}
