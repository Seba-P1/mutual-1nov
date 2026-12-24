import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';

import { crearClienteAdmin } from '@/lib/supabase/admin';
import { ActivarAccesoForm, type ComercioOpcion, type EmpresaOpcion } from './ActivarAccesoForm';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Primera vez — Crear mi acceso',
  description:
    'Registrá tu usuario personal con tu DNI y tu propia contraseña para afiliados, comercios y empresas.',
};

export default async function ActivarAccesoPage({
  searchParams,
}: {
  searchParams: Promise<{ tipo?: string }>;
}) {
  const { tipo } = await searchParams;
  const admin = crearClienteAdmin();

  const [empresasRes, comerciosRes, sucursalesRes] = await Promise.all([
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (admin.from('empresas') as any).select('id, nombre, cuit').eq('activa', true).order('nombre'),
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (admin.from('comercios') as any)
      .select('id, nombre_fantasia')
      .eq('estado', 'activo')
      .order('nombre_fantasia'),
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (admin.from('sucursales') as any)
      .select('id, comercio_id, nombre, direccion')
      .eq('activa', true)
      .order('nombre'),
  ]);

  const empresas = ((empresasRes.data ?? []) as EmpresaOpcion[]).filter((e) => Boolean(e.nombre));

  const sucPorComercio = new Map<
    string,
    Array<{ id: string; nombre: string; direccion: string | null }>
  >();
  for (const s of (sucursalesRes.data ?? []) as Array<{
    id: string;
    comercio_id: string;
    nombre: string;
    direccion: string | null;
  }>) {
    const arr = sucPorComercio.get(s.comercio_id) ?? [];
    arr.push({ id: s.id, nombre: s.nombre, direccion: s.direccion });
    sucPorComercio.set(s.comercio_id, arr);
  }

  const comercios: ComercioOpcion[] = (
    (comerciosRes.data ?? []) as Array<{ id: string; nombre_fantasia: string }>
  ).map((c) => ({
    id: c.id,
    nombre: c.nombre_fantasia,
    sucursales: sucPorComercio.get(c.id) ?? [],
  }));

  const tipoInicial =
    tipo === 'comercio' || tipo === 'empresa' || tipo === 'afiliado' ? tipo : 'afiliado';

  return (
    <main className="flex min-h-[calc(100vh-5rem)] items-center justify-center px-4 py-12 sm:px-6">
      <div className="w-full max-w-lg space-y-6">
        <div className="text-center">
          <Link href="/" className="inline-block">
            <Image
              src="/imagenes/logo-mutual.png"
              alt="Escudo Asociación Mutual Unidad 1° de Noviembre"
              width={72}
              height={66}
              className="mx-auto mb-3 h-16 w-auto object-contain"
              priority
            />
          </Link>
          <h1 className="text-2xl font-bold tracking-tight text-neutral-900 dark:text-white">
            Primera vez en la plataforma
          </h1>
          <p className="mt-1.5 text-sm text-neutral-600 dark:text-neutral-400">
            Creá tu acceso personal con tu DNI y tu propia contraseña.
          </p>
        </div>

        <ActivarAccesoForm empresas={empresas} comercios={comercios} tipoInicial={tipoInicial} />

        <p className="text-center text-xs text-neutral-500 dark:text-neutral-400">
          ¿Ya tenés cuenta activa?{' '}
          <Link
            href="/ingresar"
            className="font-semibold text-neutral-800 underline underline-offset-4 hover:text-neutral-950 dark:text-neutral-200 dark:hover:text-white"
          >
            Ingresá acá
          </Link>
        </p>
      </div>
    </main>
  );
}
