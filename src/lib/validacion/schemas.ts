import { z } from 'zod';

// ---------------------------------------------------------------------------
// Reusable primitives
// ---------------------------------------------------------------------------

const dniSchema = z.string().regex(/^[0-9]{6,9}$/, 'DNI inválido (6 a 9 dígitos numéricos).');
const uuidSchema = z.string().uuid('Identificador inválido.');
const telefonoSchema = z
  .string()
  .min(8, 'El teléfono debe tener al menos 8 caracteres.')
  .max(20, 'El teléfono es demasiado largo.')
  .optional();
const emailSchema = z.string().email('Dirección de email inválida.').optional();

const centavosPositivos = z
  .number()
  .int('El importe debe ser un número entero de centavos.')
  .positive('El importe debe ser mayor que cero.');

// ---------------------------------------------------------------------------
// Login
// ---------------------------------------------------------------------------

export const loginDniSchema = z.object({
  dni: dniSchema,
  password: z.string().min(6, 'La contraseña debe tener al menos 6 caracteres.'),
});

export const loginEmailSchema = z.object({
  email: z.string().email('Email inválido.'),
  password: z.string().min(8, 'La contraseña debe tener al menos 8 caracteres.'),
});

// ---------------------------------------------------------------------------
// Registration requests (public forms)
// ---------------------------------------------------------------------------

export const solicitudAfiliacionSchema = z.object({
  nombre: z.string().min(2, 'Ingresá tu nombre.').max(100),
  apellido: z.string().min(2, 'Ingresá tu apellido.').max(100),
  dni: dniSchema,
  telefono: telefonoSchema,
  email: emailSchema,
  empresa_nombre: z.string().max(200).optional(),
});

export const solicitudComercioSchema = z.object({
  razon_social: z.string().min(2, 'Ingresá la razón social.').max(200),
  nombre_fantasia: z.string().min(2, 'Ingresá el nombre de fantasía.').max(200),
  cuit: z
    .string()
    .regex(/^[0-9]{11}$/, 'CUIT inválido (11 dígitos).')
    .optional(),
  rubro_nombre: z.string().max(100).optional(),
  contacto_nombre: z.string().min(2, 'Ingresá el nombre de contacto.').max(100),
  contacto_telefono: telefonoSchema,
  contacto_email: emailSchema,
  direccion: z.string().max(300).optional(),
});

// ---------------------------------------------------------------------------
// Operations
// ---------------------------------------------------------------------------

export const itemOperacionSchema = z.object({
  descripcion: z.string().min(1, 'Agregá una descripción del producto.').max(500),
  cantidad: z.number().int().min(1, 'La cantidad debe ser al menos 1.'),
  precio_unitario_centavos: centavosPositivos,
});

export const crearOperacionSchema = z.object({
  afiliado_id: uuidSchema,
  sucursal_id: uuidSchema,
  items: z.array(itemOperacionSchema).min(1, 'Agregá al menos un producto.'),
});

export const simularSchema = z.object({
  operacion_id: uuidSchema,
  plan_id: uuidSchema,
  cuotas: z.number().int().min(1).max(120),
  anticipo_centavos: z.number().int().min(0).optional(),
  promo_id: uuidSchema.optional(),
});

export const solicitarSchema = z.object({
  operacion_id: uuidSchema,
  plan_id: uuidSchema,
  cuotas: z.number().int().min(1).max(120),
  anticipo_centavos: z.number().int().min(0).optional(),
  promo_id: uuidSchema.optional(),
});

export const aprobarOperacionSchema = z.object({
  operacion_id: uuidSchema,
  motivo: z.string().max(500).optional(),
});

export const rechazarOperacionSchema = z.object({
  operacion_id: uuidSchema,
  motivo: z.string().min(3, 'Escribí un motivo.').max(500),
});

export const contraofertaSchema = z.object({
  operacion_id: uuidSchema,
  cuotas: z.number().int().min(1).max(120),
  monto_centavos: centavosPositivos,
  motivo: z.string().max(500).optional(),
});

export const firmaAutorizacionSchema = z.object({
  operacion_id: uuidSchema,
  codigo: z.string().min(4, 'El código debe tener al menos 4 caracteres.').max(10),
});

export const confirmarEntregaSchema = z.object({
  operacion_id: uuidSchema,
  factura_numero: z.string().min(1, 'Ingresá el número de factura.').max(50),
  factura_importe_centavos: centavosPositivos,
  factura_path: z.string().min(1, 'Subí la foto de la factura.'),
});

export const anularOperacionSchema = z.object({
  operacion_id: uuidSchema,
  motivo: z.string().min(3, 'Escribí un motivo.').max(500),
});

// ---------------------------------------------------------------------------
// Cash purchases
// ---------------------------------------------------------------------------

export const compraContadoSchema = z.object({
  afiliado_id: uuidSchema,
  sucursal_id: uuidSchema,
  importe_centavos: centavosPositivos,
  ticket_path: z.string().optional(),
});

// ---------------------------------------------------------------------------
// Settlements
// ---------------------------------------------------------------------------

export const generarLiquidacionSchema = z.object({
  empresa_id: uuidSchema,
  mes: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Formato de fecha inválido (YYYY-MM-DD).'),
});

export const registrarDepositoSchema = z.object({
  liquidacion_id: uuidSchema,
  importe_centavos: centavosPositivos,
  comprobante_path: z.string().min(1, 'Subí el comprobante del depósito.'),
});

// ---------------------------------------------------------------------------
// Payroll receipts
// ---------------------------------------------------------------------------

export const verificarReciboSchema = z.object({
  recibo_id: uuidSchema,
  sueldo_neto_centavos: centavosPositivos,
});

export const rechazarReciboSchema = z.object({
  recibo_id: uuidSchema,
  motivo: z.string().min(3, 'Escribí un motivo.').max(500),
});

// ---------------------------------------------------------------------------
// Roles
// ---------------------------------------------------------------------------

export const asignarRolSchema = z.object({
  usuario_id: uuidSchema,
  rol: z.string().min(1),
  comercio_id: uuidSchema.optional(),
  sucursal_id: uuidSchema.optional(),
});

// ---------------------------------------------------------------------------
// Configuration
// ---------------------------------------------------------------------------

export const proponerParametroSchema = z.object({
  parametro: z.string().min(1),
  valor: z.unknown(),
  vigente_desde: z.string().datetime(),
});

// ---------------------------------------------------------------------------
// Re-exports for convenience
// ---------------------------------------------------------------------------

export { dniSchema, uuidSchema, centavosPositivos };
