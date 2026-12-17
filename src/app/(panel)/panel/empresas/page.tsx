import type { Metadata } from 'next';
import Link from 'next/link';

import { requireCapacidad } from '@/lib/auth/guardas';
import { crearClienteServidor } from '@/lib/supabase/server';

import { GestionEmpresasClient, type EmpresaItem, type FeriadoItem } from './GestionEmpresasClient';

export const metadata: Metadata = {
  title: 'Empresas y Calendario — Panel',
};

export default async function EmpresasPanelPage() {
  await requireCapacidad('config.calendario.editar');
  const supabase = await crearClienteServidor();

  const [empRes, aliasRes, ferRes] = await Promise.all([
    supabase
      .from('empresas')
      .select(
        'id, nombre, razon_social, cuit, domicilio, localidad, cierre_dia, deposito_dia, contacto_nombre, contacto_email, contacto_telefono, convenio_descuento, activa, formato_planilla',
      )
      .order('nombre'),
    supabase.from('empresa_alias').select('empresa_id, alias').order('alias'),
    supabase.from('feriados').select('fecha, descripcion').order('fecha'),
  ]);

  const aliasPorEmpresa = new Map<string, string[]>();
  for (const row of (aliasRes.data ?? []) as Array<{ empresa_id: string; alias: string }>) {
    const arr = aliasPorEmpresa.get(row.empresa_id) ?? [];
    arr.push(row.alias);
    aliasPorEmpresa.set(row.empresa_id, arr);
  }

  const empresas: EmpresaItem[] = (
    (empRes.data ?? []) as Array<{
      id: string;
      nombre: string;
      razon_social: string | null;
      cuit: string | null;
      domicilio: string | null;
      localidad: string | null;
      cierre_dia: number;
      deposito_dia: number | null;
      contacto_nombre: string | null;
      contacto_email: string | null;
      contacto_telefono: string | null;
      convenio_descuento: boolean;
      activa: boolean;
      formato_planilla: Record<string, unknown> | null;
    }>
  ).map((e) => ({
    id: e.id,
    nombre: e.nombre,
    razon_social: e.razon_social,
    cuit: e.cuit,
    domicilio: e.domicilio,
    localidad: e.localidad,
    cierre_dia: e.cierre_dia,
    deposito_dia: e.deposito_dia,
    contacto_nombre: e.contacto_nombre,
    contacto_email: e.contacto_email,
    contacto_telefono: e.contacto_telefono,
    convenio_descuento: e.convenio_descuento,
    activa: e.activa,
    cierreAConfirmar: Boolean(e.formato_planilla?.cierre_a_confirmar),
    aliases: aliasPorEmpresa.get(e.id) ?? [],
  }));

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
            Calendario y Convenios
          </span>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-neutral-900 sm:text-3xl dark:text-white">
            Empresas Empleadoras y Feriados
          </h1>
          <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
            Administrá las 33+ empresas adheridas, sus días de cierre y depósito, aliases para el
            padrón y feriados.
          </p>
        </div>
      </div>

      <GestionEmpresasClient empresas={empresas} feriados={(ferRes.data ?? []) as FeriadoItem[]} />
    </div>
  );
}
