import { describe, expect, it, vi } from 'vitest';

import { traducirError, traducirResultado } from '@/lib/errores';
import { mensajeErrorDesconocido, mensajesMutual } from '@/messages/es-AR';

describe('traducirError', () => {
  it('translates every documented MUTUAL code', () => {
    for (const [codigo, mensaje] of Object.entries(mensajesMutual)) {
      expect(traducirError({ code: codigo })).toBe(mensaje);
    }
  });

  it('does not expose an unknown database message', () => {
    const registrarDetalle = vi.fn();
    const mensaje = traducirError(
      { message: 'database timeout for a sensitive request' },
      { origen: 'rpc_ejemplo', registrarDetalle },
    );

    expect(mensaje).toBe(mensajeErrorDesconocido);
    expect(registrarDetalle).toHaveBeenCalledWith({
      categoria: 'desconocido',
      codigo: null,
      origen: 'rpc_ejemplo',
    });
  });
});

describe('traducirResultado', () => {
  it('translates documented non-error outcomes', () => {
    expect(traducirResultado('CODIGO_INCORRECTO')).toContain('código');
    expect(traducirResultado('DNI_NO_COINCIDE')).toContain('DNI');
  });
});
