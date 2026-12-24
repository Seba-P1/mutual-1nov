import { describe, expect, it } from 'vitest';

import {
  coincideAfiliadoParaAutoAprobacion,
  coincideComercioAdminParaAutoAprobacion,
} from '@/lib/auth/verificacion-alta';

describe('verificacion-alta (auto-aprobación por coincidencia)', () => {
  it('auto-aprueba afiliado cuando coinciden apellido, primer nombre y teléfono', () => {
    expect(
      coincideAfiliadoParaAutoAprobacion({
        input: {
          nombre: 'Juan Carlos',
          apellido: 'Pérez',
          telefono: '0291-15-4123456',
        },
        registro: {
          perfil_id: null,
          nombre: 'Juan',
          apellido: 'Perez',
          telefono_whatsapp: '+54 9 291 412-3456',
          email: null,
        },
      }),
    ).toBe(true);
  });

  it('auto-aprueba afiliado cuando coincide email aunque cambie el teléfono', () => {
    expect(
      coincideAfiliadoParaAutoAprobacion({
        input: {
          nombre: 'María',
          apellido: 'Gómez',
          telefono: '2919999999',
          emailContacto: 'Maria.Gomez@Ejemplo.com',
        },
        registro: {
          perfil_id: null,
          nombre: 'María Elena',
          apellido: 'Gomez',
          telefono_whatsapp: '2914000000',
          email: 'maria.gomez@ejemplo.com',
        },
      }),
    ).toBe(true);
  });

  it('rechaza auto-aprobación de afiliado si ya está vinculado o si no coincide contacto', () => {
    expect(
      coincideAfiliadoParaAutoAprobacion({
        input: { nombre: 'Juan', apellido: 'Perez', telefono: '2914123456' },
        registro: {
          perfil_id: 'ya-vinculado',
          nombre: 'Juan',
          apellido: 'Perez',
          telefono_whatsapp: '2914123456',
          email: null,
        },
      }),
    ).toBe(false);

    expect(
      coincideAfiliadoParaAutoAprobacion({
        input: { nombre: 'Juan', apellido: 'Perez', telefono: '2919998888' },
        registro: {
          perfil_id: null,
          nombre: 'Juan',
          apellido: 'Perez',
          telefono_whatsapp: '2914123456',
          email: null,
        },
      }),
    ).toBe(false);
  });

  it('auto-aprueba responsable de comercio solo sin admin previo y con contacto coincidente', () => {
    const comercio = { telefono: '0291-4889898', whatsapp: '2915050620', email: null };
    const sucursales = [{ telefono: '2914001122', whatsapp: null }];

    expect(
      coincideComercioAdminParaAutoAprobacion({
        yaTieneAdminActivo: false,
        input: { telefono: '+54 9 291 505-0620' },
        comercio,
        sucursales,
      }),
    ).toBe(true);

    expect(
      coincideComercioAdminParaAutoAprobacion({
        yaTieneAdminActivo: false,
        input: { telefono: '2914001122' },
        comercio,
        sucursales,
      }),
    ).toBe(true);

    expect(
      coincideComercioAdminParaAutoAprobacion({
        yaTieneAdminActivo: true,
        input: { telefono: '2915050620' },
        comercio,
        sucursales,
      }),
    ).toBe(false);

    expect(
      coincideComercioAdminParaAutoAprobacion({
        yaTieneAdminActivo: false,
        input: { telefono: '2919997777' },
        comercio,
        sucursales,
      }),
    ).toBe(false);
  });
});
