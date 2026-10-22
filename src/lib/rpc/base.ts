import 'server-only';

import { z } from 'zod';

import type { Resultado } from '@/types/dominio';
import { traducirError } from '@/lib/errores';
import { registrarErrorTecnico } from '@/lib/errores-servidor';
import { crearClienteServidor } from '@/lib/supabase/server';

/**
 * Calls a Supabase RPC function with typed parameters, validates the response
 * with a zod schema, and translates errors to safe user-facing messages.
 *
 * This is the ONLY entry point for calling `rpc_*` functions. No other file
 * should call `supabase.rpc()` directly.
 *
 * @param nombre - The RPC function name (e.g. 'rpc_crear_operacion')
 * @param parametros - The arguments to pass to the RPC function
 * @param esquema - A zod schema to validate the successful response
 * @returns A Resultado<T> with either the validated data or a safe error
 */
export async function callRpc<T>(
  nombre: string,
  parametros: Record<string, unknown>,
  esquema: z.ZodType<T>,
): Promise<Resultado<T>> {
  const supabase = await crearClienteServidor();

  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- dynamic dispatch
  const { data, error } = await (supabase.rpc as any)(nombre, parametros);

  if (error) {
    const mensaje = traducirError(error, {
      origen: `rpc:${nombre}`,
      registrarDetalle: registrarErrorTecnico,
    });

    return { ok: false, codigo: 'RPC_ERROR', mensaje };
  }

  const resultado = esquema.safeParse(data);

  if (!resultado.success) {
    registrarErrorTecnico({
      categoria: 'desconocido',
      codigo: 'VALIDACION_RESPUESTA',
      origen: `rpc:${nombre}`,
    });

    return {
      ok: false,
      codigo: 'VALIDACION_RESPUESTA',
      mensaje: 'La respuesta del servidor no tiene el formato esperado.',
    };
  }

  return { ok: true, dato: resultado.data };
}

/**
 * Calls an RPC function that returns void (no data).
 * Validates that no error occurred and returns a simple ok/error result.
 */
export async function callRpcVoid(
  nombre: string,
  parametros: Record<string, unknown>,
): Promise<Resultado<null>> {
  const supabase = await crearClienteServidor();

  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- dynamic dispatch
  const { error } = await (supabase.rpc as any)(nombre, parametros);

  if (error) {
    const mensaje = traducirError(error, {
      origen: `rpc:${nombre}`,
      registrarDetalle: registrarErrorTecnico,
    });

    return { ok: false, codigo: 'RPC_ERROR', mensaje };
  }

  return { ok: true, dato: null };
}

// ---------------------------------------------------------------------------
// Common zod schemas for RPC responses
// ---------------------------------------------------------------------------

/** Schema for RPC functions that return a JSONB result with ok/motivo. */
export const rpcResultSchema = z.object({
  ok: z.boolean(),
  motivo: z.string().optional(),
});

/** Schema for RPC functions that return a UUID. */
export const uuidSchema = z.string().uuid();

/** Generic JSON schema for complex/nested responses. */
export const jsonSchema = z.unknown();
