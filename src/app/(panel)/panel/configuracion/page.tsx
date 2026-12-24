import type { Metadata } from 'next';
import Link from 'next/link';

import { requireCapacidad } from '@/lib/auth/guardas';
import { esSuperAdminActivo } from '@/lib/auth/mfa';
import { crearClienteServidor } from '@/lib/supabase/server';

import {
  ConfiguracionClient,
  type CambioPendienteItem,
  type MutualDatosItem,
  type ParametroConfigItem,
  type PlanConfigItem,
  type PlantillaConfigItem,
  type ReglaConfigItem,
} from './ConfiguracionClient';

export const metadata: Metadata = {
  title: 'Configuración y Motor — Panel',
};

function calcularHace24HorasIso(): string {
  return new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
}

export default async function ConfiguracionPage() {
  const usuario = await requireCapacidad('config.ver');
  const supabase = await crearClienteServidor();
  const hace24h = calcularHace24HorasIso();

  const [defsRes, valsRes, pendRes, planesRes, tramosRes, reglasRes, plantRes, mutRes, waRes] =
    await Promise.all([
      supabase
        .from('parametros_def')
        .select('clave, grupo, descripcion, tipo, valor_defecto, critico, opciones')
        .order('grupo')
        .order('clave'),
      supabase
        .from('parametros_valor')
        .select('clave, valor')
        .eq('estado', 'aprobado')
        .is('vigente_hasta', null),
      supabase
        .from('v_cambios_pendientes')
        .select(
          'tabla, id, detalle, version, vigente_desde, motivo, creado_por, created_at, critico',
        )
        .order('created_at', { ascending: false }),
      supabase
        .from('planes')
        .select('id, codigo, version, metodo, cuotas_min, cuotas_max, estado')
        .order('codigo')
        .order('version', { ascending: false }),
      supabase.from('plan_tramos').select('plan_id, cuotas_desde, cuotas_hasta, tasa_bps'),
      supabase
        .from('reglas_control')
        .select('id, codigo, nombre, severidad, activa, orden')
        .order('orden'),
      supabase
        .from('plantillas')
        .select('id, tipo, codigo, version, cuerpo, estado')
        .order('version', { ascending: false }),
      supabase.from('mutual_datos').select('*').eq('id', 1).maybeSingle(),
      supabase
        .from('notificaciones')
        .select('whatsapp_estado')
        .gte('created_at', hace24h)
        .neq('whatsapp_estado', 'no_aplica'),
    ]);

  const vigentesMap = new Map<string, unknown>();
  for (const v of (valsRes.data ?? []) as Array<{ clave: string; valor: unknown }>) {
    vigentesMap.set(v.clave, v.valor);
  }

  const parametros: ParametroConfigItem[] = (
    (defsRes.data ?? []) as Array<{
      clave: string;
      grupo: string;
      descripcion: string;
      tipo: string;
      valor_defecto: unknown;
      critico: boolean;
      opciones: string[] | null;
    }>
  ).map((d) => ({
    ...d,
    valor_vigente: vigentesMap.has(d.clave) ? vigentesMap.get(d.clave) : d.valor_defecto,
  }));

  const tramosPorPlan = new Map<
    string,
    Array<{ cuotas_desde: number; cuotas_hasta: number; tasa_bps: number }>
  >();
  for (const t of (tramosRes.data ?? []) as Array<{
    plan_id: string;
    cuotas_desde: number;
    cuotas_hasta: number;
    tasa_bps: number;
  }>) {
    const arr = tramosPorPlan.get(t.plan_id) ?? [];
    arr.push(t);
    tramosPorPlan.set(t.plan_id, arr);
  }

  const planes: PlanConfigItem[] = (
    (planesRes.data ?? []) as Array<{
      id: string;
      codigo: string;
      version: number;
      metodo: string;
      cuotas_min: number;
      cuotas_max: number;
      estado: string;
    }>
  ).map((p) => ({
    ...p,
    tramos: tramosPorPlan.get(p.id) ?? [],
  }));

  let enviadas = 0;
  let pendientesWa = 0;
  let erroresWa = 0;
  for (const n of (waRes.data ?? []) as Array<{ whatsapp_estado: string }>) {
    if (n.whatsapp_estado === 'enviada') enviadas++;
    else if (n.whatsapp_estado === 'pendiente') pendientesWa++;
    else if (n.whatsapp_estado === 'error') erroresWa++;
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8">
        <Link
          href="/panel"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white"
        >
          ← Volver al Panel
        </Link>
        <div className="mt-3">
          <span className="text-xs font-semibold tracking-wider text-accent-700 uppercase dark:text-accent-400">
            Motor Paramétrico y Doble Control
          </span>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-neutral-900 sm:text-3xl dark:text-white">
            Configuración del Sistema
          </h1>
          <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
            Parámetros globales, aprobaciones críticas, planes, reglas, documentos y datos de la
            Mutual.
          </p>
        </div>
      </div>

      <ConfiguracionClient
        usuarioId={usuario.id}
        esSuperAdmin={esSuperAdminActivo(usuario.roles)}
        parametros={parametros}
        pendientes={(pendRes.data ?? []) as CambioPendienteItem[]}
        planes={planes}
        reglas={(reglasRes.data ?? []) as ReglaConfigItem[]}
        plantillas={(plantRes.data ?? []) as PlantillaConfigItem[]}
        mutualDatos={(mutRes.data ?? null) as MutualDatosItem | null}
        whatsapp24h={{ enviadas, pendientes: pendientesWa, errores: erroresWa }}
        capacidades={usuario.capacidades}
      />
    </div>
  );
}
