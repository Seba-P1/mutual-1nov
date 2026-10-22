import 'server-only';

import { cache } from 'react';
import { notFound } from 'next/navigation';

import type { Modulos } from '@/types/dominio';
import { rpcModulosActivos } from '@/lib/rpc/modulos';

/**
 * Returns the active modules for the current context. Cached per request
 * using React's `cache()` so multiple components can call it without
 * duplicate RPC calls.
 *
 * @param comercioId - Optional merchant ID for merchant-specific modules
 */
export const getModulosActivos = cache(async (comercioId?: string): Promise<Modulos> => {
  const resultado = await rpcModulosActivos(comercioId ? { p_comercio: comercioId } : {});

  if (!resultado.ok) {
    // If modules can't be loaded, return all disabled as a safe default
    return {
      financiacion: false,
      compras_contado: false,
      credencial_qr: false,
      solicitudes: false,
      liquidaciones: false,
      pagos: false,
    };
  }

  return resultado.dato;
});

/**
 * Guard that throws notFound() if a required module is disabled.
 * Use in page components to gate entire routes by module status.
 *
 * @example
 * ```ts
 * // In a page.tsx
 * const modulos = await getModulosActivos();
 * exigirModulo(modulos, 'financiacion');
 * ```
 */
export function exigirModulo(modulos: Modulos, nombre: keyof Modulos): void {
  if (!modulos[nombre]) {
    notFound();
  }
}
