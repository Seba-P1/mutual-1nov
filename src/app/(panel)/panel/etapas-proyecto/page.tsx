import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import { requireUsuario } from '@/lib/auth/guardas';
import { esSuperAdminActivo } from '@/lib/auth/mfa';
import { crearClienteServidor } from '@/lib/supabase/server';

export const metadata: Metadata = {
  title: 'Etapas Proyecto — Panel',
};

interface ParamDef {
  clave: string;
  descripcion: string;
  valor_defecto: unknown;
}

interface ParamVal {
  clave: string;
  valor: unknown;
}

const ETAPAS = [
  {
    numero: 'Etapa 1',
    titulo: 'Base Pública, Credencial Digital y Seguridad',
    estado: 'Activa en plataforma',
    resumen:
      'Digitaliza la vidriera institucional, el directorio real de los 134 comercios adheridos (con financiación y descuentos en efectivo), la credencial QR rotativa y el blindaje de acceso para toda la Mutual.',
    queSeHizo: [
      'Sitio público completo con portada, 18 rubros visuales, buscador, filtros y fichas reales de 134 comercios.',
      'Credencial digital con QR dinámico firmado HMAC-SHA256 que rota cada 2 minutos (evita capturas reutilizadas).',
      'Validación en comercios por cámara QR o por DNI, con registro auditable de escaneos y respeto de privacidad.',
      'Primer ingreso guiado (/activar-acceso) con clave propia, auto-aprobación para datos coincidentes y revisión manual para empresas.',
      'Seguridad profesional: RLS en 55 tablas, rate limit persistente, Cloudflare Turnstile, MFA obligatorio para /panel y restablecimiento auditado por Super Admin.',
    ],
    porQueEsCompleja:
      'Construir la base segura desde cero evita filtraciones de DNI/recibos, robo de cuentas y fallas de permisos que después obligarían a rehacer todo el sistema. Todo el control vive en PostgreSQL y en el servidor, no solo en la pantalla.',
    claves: ['modulo.credencial_qr', 'modulo.registro_uso_credencial'],
  },
  {
    numero: 'Etapa 2',
    titulo: 'Financiación en Cuotas, Documentación Legal y Facturación',
    estado: 'Lista para activar',
    resumen:
      'Convierte el circuito manual de presupuestos, papeles y planillas en un flujo digital trazable desde la cotización en el comercio hasta la liquidación mensual y el control de facturas.',
    queSeHizo: [
      'Motor paramétrico de planes de cuotas, tasas configurables y simulador con doble control (propuesta + aprobación).',
      'Control automático del tope legal del 20% del sueldo neto y de antigüedad/período de gracia desde la fecha real de alta.',
      'Importador de padrón de afiliados y de compromisos previos para no duplicar deuda ya vigente.',
      'Generación de los 3 documentos legales por operación y Edge Functions desplegadas (PDF, cola WhatsApp, QR de retiro, vencimientos automáticos).',
      'Flujo de entrega con factura obligatoria configurable y reporte de facturación por comercio y período.',
    ],
    porQueEsCompleja:
      'Combina matemática financiera en centavos (sin errores de redondeo), reglas legales inmutables, archivos privados firmados, tareas programadas en segundo plano (Edge Functions) y doble control para que nadie altere tasas ni aprobaciones sin dejar huella en auditoría.',
    claves: [
      'modulo.financiacion',
      'modulo.ordenes_consumo',
      'modulo.liquidaciones',
      'modulo.pagos_comercio',
      'entrega.factura_obligatoria',
    ],
  },
  {
    numero: 'Etapa 3',
    titulo: 'Cuota Social, Portal de Empresas y Roles Extendidos',
    estado: 'Lista para activar',
    resumen:
      'Integra la cuota social mensual con el desglose INAES, habilita un portal exclusivo para empleadores y separa las funciones de comisión, secretaría, tesorería y responsable de comercios.',
    queSeHizo: [
      'Módulo de Cuota Social mensual con cálculo configurable (importe total, base INAES y porcentaje 1% separado automáticamente).',
      'Portal de Empresas (/empresa) con acceso independiente por empresa, planillas enviadas y exportación en Excel/CSV.',
      'Separación estricta de privacidad: la empresa ve importes, conceptos y cuotas necesarias para descontar, sin exponer qué productos compró el empleado.',
      'Estructura completa de 11 roles con matriz editable de capacidades (comisión directiva, gestor de comercios, secretaría, tesorería, contador, etc.).',
      'Tablero de reportes operativos, alertas de anomalías y auditoría inmutable.',
    ],
    porQueEsCompleja:
      'Exige aislar datos entre múltiples empresas y roles sin fugas (Ley 25.326), conciliar cargos mensuales recurrentes (cuota social + compras en cuotas + diferencias) y mantener flexibilidad para que la comisión cambie reglas de negocio sin tocar código.',
    claves: [
      'cuota_social.activa',
      'afectacion.incluye_cuota_social',
      'modulo.compras_contado',
      'modulo.promociones',
    ],
  },
];

export default async function EtapasProyectoPage() {
  const usuario = await requireUsuario();

  if (!esSuperAdminActivo(usuario.roles)) {
    notFound();
  }

  const supabase = await crearClienteServidor();
  const [defsRes, valsRes] = await Promise.all([
    supabase
      .from('parametros_def')
      .select('clave, descripcion, valor_defecto')
      .in(
        'clave',
        ETAPAS.flatMap((e) => e.claves),
      ),
    supabase
      .from('parametros_valor')
      .select('clave, valor')
      .eq('estado', 'aprobado')
      .is('vigente_hasta', null),
  ]);

  const defs = new Map<string, ParamDef>();
  for (const d of (defsRes.data ?? []) as ParamDef[]) defs.set(d.clave, d);

  const vals = new Map<string, unknown>();
  for (const v of (valsRes.data ?? []) as ParamVal[]) vals.set(v.clave, v.valor);

  const estaActivo = (clave: string): boolean => {
    const raw = vals.has(clave) ? vals.get(clave) : defs.get(clave)?.valor_defecto;
    return raw === true || raw === 'true';
  };

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Link
            href="/panel"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white"
          >
            ← Volver al Panel
          </Link>
          <span className="mt-3 block text-xs font-bold tracking-wider text-accent-700 uppercase dark:text-accent-400">
            Solo Super Administradores · Dirección
          </span>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-neutral-900 sm:text-3xl dark:text-white">
            Etapas Proyecto
          </h1>
          <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-300">
            Resumen ejecutivo de lo construido en las tres etapas, el estado real de sus
            interruptores y el acceso para activar cada módulo con doble control.
          </p>
        </div>

        <Link
          href="/panel/configuracion"
          className="inline-flex h-11 shrink-0 items-center justify-center rounded-xl bg-brand-800 px-5 text-xs font-bold text-white transition-colors hover:bg-brand-900 dark:bg-brand-700 dark:hover:bg-brand-600"
        >
          Activar o ajustar parámetros →
        </Link>
      </div>

      {/* Nota operativa de activación */}
      <div className="rounded-2xl border border-accent-300 bg-accent-50 p-4 text-xs leading-relaxed text-accent-950 dark:border-accent-700/40 dark:bg-accent-950/30 dark:text-accent-200">
        <strong className="font-bold">Cómo se encienden las Etapas 2 y 3:</strong> los módulos
        críticos funcionan por <strong>doble control</strong> para seguridad institucional. Desde{' '}
        <Link href="/panel/configuracion" className="font-bold underline underline-offset-2">
          Configuración del Sistema
        </Link>
        , un administrador <strong>propone</strong> pasar el interruptor a <code>true</code> y un
        segundo usuario autorizado (o Comisión Directiva) lo <strong>aprueba</strong> en la pestaña{' '}
        <em>Pendientes</em>. Ningún usuario fuera de Super Admin ve esta vista.
      </div>

      {/* Tarjetas de las 3 etapas */}
      <div className="space-y-6">
        {ETAPAS.map((etapa) => {
          const activosCount = etapa.claves.filter((c) => estaActivo(c)).length;

          return (
            <section
              key={etapa.numero}
              className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-xs space-y-5 dark:border-white/10 dark:bg-brand-900"
            >
              <div className="flex flex-col gap-3 border-b border-neutral-200 pb-4 sm:flex-row sm:items-start sm:justify-between dark:border-white/10">
                <div className="space-y-1">
                  <span className="inline-flex rounded-full bg-neutral-100 px-3 py-1 text-[11px] font-bold text-neutral-800 dark:bg-brand-800 dark:text-neutral-200">
                    {etapa.numero} · {activosCount}/{etapa.claves.length} interruptores activos
                  </span>
                  <h2 className="text-xl font-bold text-neutral-900 dark:text-white">
                    {etapa.titulo}
                  </h2>
                  <p className="text-sm text-neutral-600 dark:text-neutral-300">{etapa.resumen}</p>
                </div>
              </div>

              <div className="grid gap-6 lg:grid-cols-3">
                <div className="lg:col-span-2 space-y-2.5">
                  <h3 className="text-xs font-bold tracking-wider text-neutral-500 uppercase dark:text-neutral-400">
                    Alcance construido
                  </h3>
                  <ul className="space-y-2 text-sm text-neutral-700 dark:text-neutral-200">
                    {etapa.queSeHizo.map((item) => (
                      <li key={item} className="flex items-start gap-2.5">
                        <span
                          aria-hidden="true"
                          className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent-500"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-4">
                  <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-4 dark:border-white/10 dark:bg-brand-950">
                    <h3 className="text-xs font-bold tracking-wider text-neutral-500 uppercase dark:text-neutral-400">
                      Por qué es importante y compleja
                    </h3>
                    <p className="mt-2 text-xs leading-5 text-neutral-700 dark:text-neutral-300">
                      {etapa.porQueEsCompleja}
                    </p>
                  </div>

                  <div className="space-y-2">
                    <h3 className="text-xs font-bold tracking-wider text-neutral-500 uppercase dark:text-neutral-400">
                      Interruptores reales en base de datos
                    </h3>
                    <ul className="space-y-1.5">
                      {etapa.claves.map((clave) => {
                        const on = estaActivo(clave);
                        const desc = defs.get(clave)?.descripcion ?? clave;
                        return (
                          <li
                            key={clave}
                            className="flex items-center justify-between gap-2 rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-2 text-xs dark:border-white/10 dark:bg-brand-950"
                          >
                            <span
                              className="truncate text-neutral-700 dark:text-neutral-200"
                              title={desc}
                            >
                              {clave}
                            </span>
                            <span
                              className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                on
                                  ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                                  : 'bg-neutral-200 text-neutral-700 dark:bg-brand-800 dark:text-neutral-300'
                              }`}
                            >
                              {on ? 'Activo' : 'Apagado'}
                            </span>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                </div>
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
