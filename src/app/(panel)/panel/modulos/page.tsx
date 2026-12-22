import type { Metadata } from 'next';
import Link from 'next/link';

import { requireCapacidad } from '@/lib/auth/guardas';
import { rpcModulosActivos } from '@/lib/rpc/modulos';

export const metadata: Metadata = {
  title: 'Módulos del Sistema — Panel',
};

interface ModuloInfo {
  clave: string;
  nombre: string;
  etapa: 'Etapa 1' | 'Etapa 2';
  descripcion: string;
  activo: boolean;
  detalles: string;
}

export default async function ModulosPage() {
  await requireCapacidad('config.ver');
  const modulosRes = await rpcModulosActivos();
  const modulos = modulosRes.ok ? modulosRes.dato : null;

  const catalogoModulos: ModuloInfo[] = [
    {
      clave: 'credencial_qr',
      nombre: 'Credencial Digital con QR Dinámico',
      etapa: 'Etapa 1',
      descripcion:
        'Generación de token firmado HMAC-SHA256 con rotación cada 2 minutos para acreditación de identidad.',
      activo: modulos ? Boolean(modulos['credencial_qr']) : true,
      detalles:
        'Protege contra capturas de pantalla y asegura que solo afiliados activos gocen de beneficios.',
    },
    {
      clave: 'registro_uso_credencial',
      nombre: 'Escaneo y Verificación en Comercios',
      etapa: 'Etapa 1',
      descripcion:
        'Lector de QR y consulta por DNI desde la cámara del comercio, con registro auditable inmutable.',
      activo: modulos ? Boolean(modulos['registro_uso_credencial']) : true,
      detalles:
        'Solo muestra foto, nombre, estado y porcentaje de descuento de contado. Sin filtrar saldos ni sueldos.',
    },
    {
      clave: 'solicitudes',
      nombre: 'Solicitudes Públicas y Aprobación',
      etapa: 'Etapa 1',
      descripcion:
        'Formularios web de afiliación y adhesión comercial con anti-enumeración y cola de aprobación.',
      activo: true,
      detalles:
        'Aprobación manual por secretaría, generación de credenciales temporales y alta por WhatsApp.',
    },
    {
      clave: 'compras_contado',
      nombre: 'Compras de Contado Registradas',
      etapa: 'Etapa 2',
      descripcion:
        'Registro optativo de ticket de compra en mostrador para acumulación de puntos o reintegros.',
      activo: modulos ? Boolean(modulos['compras_contado']) : false,
      detalles:
        'Permanece desactivado para simplificar la operatoria inicial en los comercios adheridos.',
    },
    {
      clave: 'financiacion',
      nombre: 'Financiación en Cuotas por la Mutual',
      etapa: 'Etapa 2',
      descripcion:
        'Sistema de cálculo de cuotas fijas, órdenes de compra por monto y descuento por recibo de sueldo.',
      activo: modulos ? Boolean(modulos['financiacion']) : false,
      detalles:
        'Desactivado por resolución de la mutual hasta acordar fórmula de interés, acuerdos empresa y firma digital.',
    },
    {
      clave: 'ordenes_consumo',
      nombre: 'Órdenes de Consumo y Autorizaciones',
      etapa: 'Etapa 2',
      descripcion:
        'Emisión de autorizaciones de descuento firmadas con validez temporal para retiro en comercio.',
      activo: modulos ? Boolean(modulos['ordenes_consumo']) : false,
      detalles:
        'Se activará junto con el módulo de financiación tras la homologación del circuito legal.',
    },
    {
      clave: 'liquidaciones',
      nombre: 'Liquidaciones Mensuales a Empresas',
      etapa: 'Etapa 2',
      descripcion:
        'Generación automática de planillas de descuento para empleadores y conciliación de depósitos.',
      activo: modulos ? Boolean(modulos['liquidaciones']) : false,
      detalles:
        'Estructura lista en la base de datos para procesamiento contable en la segunda fase.',
    },
    {
      clave: 'pagos_comercio',
      nombre: 'Liquidación y Pago a Comercios',
      etapa: 'Etapa 2',
      descripcion:
        'Conciliación de facturas comerciales, retención de diferencias y órdenes de transferencia bancaria.',
      activo: modulos ? Boolean(modulos['pagos_comercio']) : false,
      detalles:
        'Construido y probado; queda apagado durante la etapa de descuentos directos en mostrador.',
    },
    {
      clave: 'promociones',
      nombre: 'Promociones Especiales y Convenios Cupo',
      etapa: 'Etapa 2',
      descripcion:
        'Campañas temporales con tasa subsidiada o financiación compartida entre mutual y comercio.',
      activo: modulos ? Boolean(modulos['promociones']) : false,
      detalles: 'Habilitación programada para fechas especiales una vez estabilizado el padrón.',
    },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Cabecera */}
      <div className="mb-8">
        <Link
          href="/panel"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white"
        >
          <svg
            className="h-4 w-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
          Volver al Panel
        </Link>

        <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="text-xs font-semibold tracking-wider text-accent-700 uppercase dark:text-accent-400">
              Arquitectura Modular
            </span>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-neutral-900 sm:text-3xl dark:text-white">
              Estado de Módulos (Solo Lectura)
            </h1>
            <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
              Visualizá qué módulos funcionales se encuentran encendidos en la Etapa 1 y qué
              servicios se activarán en la Etapa 2.
            </p>
          </div>
        </div>
      </div>

      {/* Grid de módulos */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {catalogoModulos.map((mod) => (
          <div
            key={mod.clave}
            className={`flex flex-col justify-between rounded-2xl border p-5 backdrop-blur-xl transition-all ${
              mod.activo
                ? 'border-emerald-200/90 bg-emerald-50/40 shadow-sm dark:border-emerald-500/20 dark:bg-emerald-950/20'
                : 'border-neutral-200/80 bg-white/70 shadow-sm dark:border-white/10 dark:bg-neutral-900/70'
            }`}
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                    mod.activo
                      ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                      : 'bg-neutral-100 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-400'
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      mod.activo ? 'bg-emerald-500 animate-pulse' : 'bg-neutral-400'
                    }`}
                  />
                  {mod.activo ? 'Activo' : 'Apagado'}
                </span>

                <span className="text-[11px] font-medium text-neutral-400">{mod.etapa}</span>
              </div>

              <h2 className="mt-3 text-base font-bold text-neutral-900 dark:text-white">
                {mod.nombre}
              </h2>

              <p className="mt-1.5 text-xs leading-relaxed text-neutral-600 dark:text-neutral-300">
                {mod.descripcion}
              </p>
            </div>

            <div className="mt-4 border-t border-neutral-100 pt-3 dark:border-white/5">
              <p className="text-[11px] italic text-neutral-500 dark:text-neutral-400">
                {mod.detalles}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
