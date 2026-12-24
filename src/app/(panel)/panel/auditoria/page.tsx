import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import { requireUsuario } from '@/lib/auth/guardas';
import { esSuperAdminActivo } from '@/lib/auth/mfa';
import { crearClienteServidor } from '@/lib/supabase/server';

import { AuditoriaTabla, type RegistroAuditoriaLegible } from './AuditoriaTabla';

export const metadata: Metadata = {
  title: 'Auditoría del Sistema — Panel',
};

const ACCIONES_LEGIBLES: Record<string, string> = {
  INSERT: 'Creó un registro',
  UPDATE: 'Modificó datos',
  DELETE: 'Eliminó un registro',
  APROBAR_CAMBIO: 'Aprobó un cambio',
  RECHAZAR_CAMBIO: 'Rechazó un cambio',
  PROPONER_PARAMETRO: 'Propuso un cambio',
  COMERCIO_ACTUALIZAR: 'Editó ficha de comercio',
  COMERCIO_CAMBIAR_ESTADO: 'Cambió estado de comercio',
  COMERCIO_PUBLICAR: 'Cambió publicación de comercio',
  COMERCIO_HERO_SUBIR: 'Subió portada de comercio',
  COMERCIO_LOGO_SUBIR: 'Subió logo de comercio',
  COMERCIO_IMAGEN_SUBIR: 'Agregó foto a galería',
  COMERCIO_IMAGEN_EDITAR: 'Editó foto de galería',
  COMERCIO_IMAGEN_PRINCIPAL: 'Cambió portada principal',
  COMERCIO_IMAGEN_ELIMINAR: 'Eliminó foto de galería',
  MFA_RESTABLECER: 'Restableció 2º factor',
  USUARIO_ALTA: 'Creó un usuario',
  ROL_ASIGNAR: 'Asignó un rol',
  ROL_REVOCAR: 'Quitó un rol',
};

const ENTIDADES_LEGIBLES: Record<string, string> = {
  plantillas: 'Documentos legales',
  parametros_valor: 'Configuración del sistema',
  planes: 'Planes de financiación',
  plan_tramos: 'Tasas de cuotas',
  promociones: 'Promociones',
  reglas_control: 'Reglas de control',
  comercios: 'Comercios',
  comercio_imagenes: 'Galería de comercios',
  sucursales: 'Sucursales',
  afiliados: 'Afiliados',
  empresas: 'Empresas',
  operaciones: 'Operaciones',
  cuotas: 'Cuotas',
  liquidaciones: 'Liquidaciones',
  recibos_sueldo: 'Recibos de sueldo',
  facturas_comercio: 'Facturas de comercios',
  pagos_comercio: 'Pagos a comercios',
  usuario_rol: 'Roles y permisos',
  perfiles: 'Perfiles de usuario',
  solicitudes_afiliacion: 'Solicitudes de afiliación',
  solicitudes_comercio: 'Solicitudes de comercio',
};

const ORIGEN_LEGIBLE: Record<string, string> = {
  app: 'Panel administrativo',
  rpc: 'Acción del sistema',
  trigger: 'Registro automático BD',
};

function resumirCambio(
  entidad: string,
  accion: string,
  antes: Record<string, unknown> | null,
  despues: Record<string, unknown> | null,
): string {
  const fuente = despues ?? antes ?? {};
  const nombre =
    (fuente.nombre_fantasia as string | undefined) ||
    (fuente.nombre as string | undefined) ||
    (fuente.clave as string | undefined) ||
    (fuente.codigo as string | undefined) ||
    (fuente.motivo as string | undefined);

  if (antes && despues && typeof antes === 'object' && typeof despues === 'object') {
    const cambiados = Object.keys(despues).filter(
      (k) =>
        !['updated_at', 'created_at'].includes(k) &&
        JSON.stringify(antes[k]) !== JSON.stringify(despues[k]),
    );
    if (cambiados.length > 0 && cambiados.length <= 5) {
      return `Campos modificados: ${cambiados.join(', ')}${nombre ? ` (${nombre})` : ''}`;
    }
  }

  if (nombre) {
    return `${ACCIONES_LEGIBLES[accion] ?? accion} en ${ENTIDADES_LEGIBLES[entidad] ?? entidad}: ${nombre}`;
  }

  return `${ACCIONES_LEGIBLES[accion] ?? accion} en ${ENTIDADES_LEGIBLES[entidad] ?? entidad}`;
}

export default async function AuditoriaPage() {
  const usuario = await requireUsuario();

  if (!esSuperAdminActivo(usuario.roles)) {
    notFound();
  }

  const supabase = await crearClienteServidor();
  const { data: rawRows, count } = await supabase
    .from('auditoria')
    .select('id, ts, actor_id, accion, entidad, entidad_id, origen, antes, despues', {
      count: 'exact',
    })
    .order('ts', { ascending: false })
    .limit(150);

  const rows = (rawRows ?? []) as Array<{
    id: number;
    ts: string;
    actor_id: string | null;
    accion: string;
    entidad: string;
    entidad_id: string | null;
    origen: string | null;
    antes: Record<string, unknown> | null;
    despues: Record<string, unknown> | null;
  }>;

  const actorIds = Array.from(
    new Set(rows.map((r) => r.actor_id).filter((id): id is string => Boolean(id))),
  );

  const perfilesMap = new Map<string, string>();
  if (actorIds.length > 0) {
    const { data: perfiles } = await supabase
      .from('perfiles')
      .select('id, nombre, apellido')
      .in('id', actorIds);

    for (const p of (perfiles ?? []) as Array<{
      id: string;
      nombre: string | null;
      apellido: string | null;
    }>) {
      const nombreCompleto = `${p.nombre ?? ''} ${p.apellido ?? ''}`.trim();
      if (nombreCompleto) perfilesMap.set(p.id, nombreCompleto);
    }
  }

  const registros: RegistroAuditoriaLegible[] = rows.map((r) => {
    const entidadLegible = ENTIDADES_LEGIBLES[r.entidad] ?? r.entidad.replace(/_/g, ' ');
    const accionLegible = ACCIONES_LEGIBLES[r.accion] ?? r.accion.replace(/_/g, ' ');
    const actorNombre = r.actor_id
      ? (perfilesMap.get(r.actor_id) ?? 'Usuario del panel')
      : 'Sistema / proceso automático';
    const detalleObj = r.despues ?? r.antes;

    return {
      id: r.id,
      ts: r.ts,
      actorNombre,
      accionLegible,
      accionRaw: r.accion,
      entidadLegible,
      entidadRaw: r.entidad,
      origenLegible: ORIGEN_LEGIBLE[r.origen ?? 'app'] ?? r.origen ?? 'Panel',
      resumenCambio: resumirCambio(r.entidad, r.accion, r.antes, r.despues),
      detalleJson: detalleObj ? JSON.stringify(detalleObj, null, 2) : null,
    };
  });

  const entidadesOpciones = Array.from(new Set(registros.map((r) => r.entidadLegible))).sort();

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      <div>
        <Link
          href="/panel"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white"
        >
          ← Volver al Panel
        </Link>

        <div className="mt-3">
          <span className="text-xs font-semibold tracking-wider text-accent-700 uppercase dark:text-accent-400">
            Solo Super Administradores · Registro Inmutable
          </span>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-neutral-900 sm:text-3xl dark:text-white">
            Auditoría del Sistema
          </h1>
          <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
            Muestra quién hizo cada cambio, qué modificó y cuándo ({count ?? registros.length}{' '}
            registros históricos totales).
          </p>
        </div>
      </div>

      <AuditoriaTabla registros={registros} entidadesOpciones={entidadesOpciones} />
    </div>
  );
}
