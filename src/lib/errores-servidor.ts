import 'server-only';

import type { DetalleErrorTecnico } from '@/lib/errores';

/**
 * Registro seguro para rutas y acciones de servidor. Nunca recibe ni registra el
 * objeto de error original: podría contener DNI, teléfono, tokens o texto SQL.
 */
export function registrarErrorTecnico(detalle: DetalleErrorTecnico): void {
  console.error(
    JSON.stringify({
      evento: 'mutual_error_base',
      categoria: detalle.categoria,
      codigo: detalle.codigo,
      ...(detalle.origen === undefined ? {} : { origen: detalle.origen }),
    }),
  );
}
