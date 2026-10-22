import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Política de Privacidad y Tratamiento de Datos',
  description:
    'Aviso de privacidad y condiciones de tratamiento de datos personales de la Mutual Unidad 1° de Noviembre conforme a la Ley 25.326.',
};

export default function PrivacidadPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-neutral-50 via-white to-neutral-50/50 py-12 dark:from-neutral-950 dark:via-neutral-900 dark:to-neutral-950">
      <div className="container-page max-w-4xl">
        {/* Navigation Breadcrumb */}
        <div className="mb-6">
          <Link
            href="/directorio"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-500 hover:text-brand-600 dark:text-neutral-400 dark:hover:text-brand-400"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 19l-7-7 7-7"
              />
            </svg>
            Volver al inicio
          </Link>
        </div>

        {/* Content Card */}
        <article className="overflow-hidden rounded-3xl border border-neutral-200/80 bg-white/80 p-8 shadow-sm backdrop-blur-xl sm:p-12 dark:border-white/10 dark:bg-white/[0.03]">
          <div className="border-b border-neutral-100 pb-6 dark:border-white/5">
            <span className="inline-flex items-center rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700 dark:bg-brand-950/60 dark:text-brand-300">
              Versión vigente: v1 — Octubre 2026
            </span>
            <h1 className="mt-3 text-3xl font-bold tracking-tight text-neutral-900 sm:text-4xl dark:text-white">
              Política de Privacidad y Protección de Datos
            </h1>
            <p className="mt-2 text-sm text-neutral-500 dark:text-neutral-400">
              Asociación Mutual Unidad 1° de Noviembre — Matrícula INAES vigente.
            </p>
          </div>

          <div className="mt-8 space-y-6 text-sm leading-relaxed text-neutral-700 dark:text-neutral-300">
            <section>
              <h2 className="text-base font-semibold text-neutral-900 dark:text-white">
                1. Marco Legal y Compromiso
              </h2>
              <p className="mt-2">
                La Asociación Mutual Unidad 1° de Noviembre (en adelante, «la Mutual») se compromete
                a proteger la privacidad y confidencialidad de los datos personales de sus
                asociados, postulantes a afiliación y comercios adheridos, en estricto cumplimiento
                con la Ley Nacional de Protección de los Datos Personales N° 25.326 y sus normas
                complementarias.
              </p>
            </section>

            <section>
              <h2 className="text-base font-semibold text-neutral-900 dark:text-white">
                2. Datos Recolectados y Finalidad
              </h2>
              <p className="mt-2">
                Los datos solicitados a través de nuestros formularios públicos y de gestión interna
                (nombre, apellido, Documento Nacional de Identidad, número de contacto, correo
                electrónico y empresa o comercio de pertenencia) son requeridos exclusivamente para:
              </p>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-neutral-600 dark:text-neutral-400">
                <li>
                  Gestionar solicitudes de afiliación social y adhesión de convenios comerciales.
                </li>
                <li>
                  Validar la identidad de los asociados en la red de comercios mediante la
                  credencial digital.
                </li>
                <li>
                  Brindar información institucional, beneficios y canales de comunicación oficial.
                </li>
                <li>
                  Dar cumplimiento a las obligaciones estatutarias y normativas ante el INAES.
                </li>
              </ul>
            </section>

            <section>
              <h2 className="text-base font-semibold text-neutral-900 dark:text-white">
                3. Seguridad y Confidencialidad
              </h2>
              <p className="mt-2">
                Todos los datos se almacenan en bases de datos protegidas con cifrado en reposo y en
                tránsito (TLS/SSL). El acceso está restringido mediante políticas de seguridad por
                nivel de fila (Row Level Security) y control de accesos basado en roles. La Mutual
                jamás comercializa ni cede datos a terceros con fines publicitarios.
              </p>
            </section>

            <section>
              <h2 className="text-base font-semibold text-neutral-900 dark:text-white">
                4. Derechos del Titular de los Datos
              </h2>
              <p className="mt-2">
                Usted tiene derecho a acceder, rectificar o solicitar la actualización de sus datos
                personales de manera gratuita a intervalos no inferiores a seis meses, salvo que
                acredite un interés legítimo al efecto, conforme a lo establecido en el artículo 14,
                inciso 3 de la Ley N° 25.326.
              </p>
              <p className="mt-2">
                Para ejercer sus derechos de acceso, rectificación o cancelación, puede comunicarse
                de manera fehaciente con nuestra secretaría mediante los canales oficiales de
                contacto.
              </p>
            </section>

            <section>
              <h2 className="text-base font-semibold text-neutral-900 dark:text-white">
                5. Autoridad de Control
              </h2>
              <p className="mt-2 text-xs text-neutral-500 dark:text-neutral-400">
                La AGENCIA DE ACCESO A LA INFORMACIÓN PÚBLICA, en su carácter de Órgano de Control
                de la Ley N° 25.326, tiene la atribución de atender las denuncias y reclamos que
                interpongan quienes resulten afectados en sus derechos por incumplimiento de las
                normas vigentes en materia de protección de datos personales.
              </p>
            </section>
          </div>
        </article>
      </div>
    </div>
  );
}
