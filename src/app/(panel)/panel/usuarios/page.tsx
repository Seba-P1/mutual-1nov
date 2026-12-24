import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import { requireUsuario, tieneCapacidad } from '@/lib/auth/guardas';
import { esSuperAdminActivo } from '@/lib/auth/mfa';
import { crearClienteServidor } from '@/lib/supabase/server';

import {
  GestionUsuariosClient,
  type AsignacionRolItem,
  type CapacidadDef,
  type PerfilItem,
  type RolDef,
} from './GestionUsuariosClient';

export const metadata: Metadata = {
  title: 'Usuarios y Roles — Panel',
};

export default async function UsuariosPanelPage() {
  const usuario = await requireUsuario();
  const puedeGestionarUsuarios = tieneCapacidad(usuario, 'usuarios.gestionar');
  const puedeEditarMatriz = tieneCapacidad(usuario, 'config.roles.editar');
  const esSuperAdmin = esSuperAdminActivo(usuario.roles);

  if (!puedeGestionarUsuarios && !puedeEditarMatriz) {
    notFound();
  }

  const supabase = await crearClienteServidor();

  const [rolesRes, capRes, matrizRes, empRes, comRes, perfilesRes, asigRes] = await Promise.all([
    supabase.from('roles').select('codigo, nombre, descripcion').order('nombre'),
    supabase.from('capacidades').select('codigo, descripcion').order('codigo'),
    supabase.from('rol_capacidad').select('rol, capacidad'),
    supabase.from('empresas').select('id, nombre').eq('activa', true).order('nombre'),
    supabase.from('comercios').select('id, nombre_fantasia').order('nombre_fantasia'),
    puedeGestionarUsuarios
      ? supabase.from('perfiles').select('id, nombre, apellido, dni').order('apellido').limit(500)
      : Promise.resolve({ data: [] }),
    puedeGestionarUsuarios
      ? // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (supabase.from('usuario_rol') as any)
          .select(
            'id, usuario_id, rol, comercio_id, sucursal_id, empresa_id, activo, created_at, perfiles(nombre, apellido, dni), comercios(nombre_fantasia), empresas(nombre)',
          )
          .eq('activo', true)
          .order('created_at', { ascending: false })
          .limit(300)
      : Promise.resolve({ data: [] }),
  ]);

  const asignacionesRaw = (asigRes.data ?? []) as Array<{
    id: string;
    usuario_id: string;
    rol: string;
    comercio_id: string | null;
    sucursal_id: string | null;
    empresa_id: string | null;
    activo: boolean;
    created_at: string;
    perfiles: { nombre: string; apellido: string; dni: string | null } | null;
    comercios: { nombre_fantasia: string } | null;
    empresas: { nombre: string } | null;
  }>;

  const asignaciones: AsignacionRolItem[] = asignacionesRaw.map((a) => ({
    id: a.id,
    usuario_id: a.usuario_id,
    rol: a.rol,
    comercio_id: a.comercio_id,
    sucursal_id: a.sucursal_id,
    empresa_id: a.empresa_id,
    activo: a.activo,
    created_at: a.created_at,
    perfil: a.perfiles,
    comercioNombre: a.comercios?.nombre_fantasia ?? null,
    empresaNombre: a.empresas?.nombre ?? null,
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
            Seguridad y Accesos
          </span>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-neutral-900 sm:text-3xl dark:text-white">
            Usuarios, Roles y Matriz de Capacidades
          </h1>
          <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
            Asigná roles al personal, habilitá usuarios de empresas y revisá las capacidades por
            rol.
          </p>
        </div>
      </div>

      <GestionUsuariosClient
        asignaciones={asignaciones}
        perfiles={(perfilesRes.data ?? []) as PerfilItem[]}
        roles={(rolesRes.data ?? []) as RolDef[]}
        capacidades={(capRes.data ?? []) as CapacidadDef[]}
        matrizRoles={(matrizRes.data ?? []) as Array<{ rol: string; capacidad: string }>}
        empresas={(empRes.data ?? []) as Array<{ id: string; nombre: string }>}
        comercios={(comRes.data ?? []) as Array<{ id: string; nombre_fantasia: string }>}
        puedeEditarMatriz={puedeEditarMatriz}
        puedeGestionarUsuarios={puedeGestionarUsuarios}
        esSuperAdmin={esSuperAdmin}
      />
    </div>
  );
}
