import { mensajeErrorDesconocido, mensajesMutual, mensajesResultado } from '@/messages/es-AR';

export type CodigoMutual = keyof typeof mensajesMutual;
export type CodigoResultado = keyof typeof mensajesResultado;

export type DetalleErrorTecnico = {
  categoria: 'mutual' | 'desconocido';
  codigo: string | null;
  origen?: string;
};

type OpcionesTraduccion = {
  origen?: string;
  registrarDetalle?: (detalle: DetalleErrorTecnico) => void;
};

function esRegistro(valor: unknown): valor is Record<string, unknown> {
  return typeof valor === 'object' && valor !== null;
}

function extraerCodigo(error: unknown): string | null {
  if (typeof error === 'string') {
    return error.match(/MUTUAL_[A-Z_]+/)?.[0] ?? null;
  }

  if (!esRegistro(error)) {
    return null;
  }

  const codigo = error.code;
  if (typeof codigo === 'string' && codigo.startsWith('MUTUAL_')) {
    return codigo;
  }

  const mensaje = error.message;
  return typeof mensaje === 'string' ? (mensaje.match(/MUTUAL_[A-Z_]+/)?.[0] ?? null) : null;
}

function esCodigoMutual(codigo: string | null): codigo is CodigoMutual {
  return codigo !== null && Object.hasOwn(mensajesMutual, codigo);
}

function esCodigoResultado(codigo: string): codigo is CodigoResultado {
  return Object.hasOwn(mensajesResultado, codigo);
}

/**
 * Convierte errores de la base a texto apto para la interfaz. El detalle técnico
 * se informa solo al registrador provisto por el servidor, sin serializar el error.
 */
export function traducirError(error: unknown, opciones: OpcionesTraduccion = {}): string {
  const codigo = extraerCodigo(error);

  opciones.registrarDetalle?.({
    categoria: esCodigoMutual(codigo) ? 'mutual' : 'desconocido',
    codigo,
    ...(opciones.origen === undefined ? {} : { origen: opciones.origen }),
  });

  return esCodigoMutual(codigo) ? mensajesMutual[codigo] : mensajeErrorDesconocido;
}

export function traducirResultado(codigo: string): string {
  return esCodigoResultado(codigo) ? mensajesResultado[codigo] : mensajeErrorDesconocido;
}
