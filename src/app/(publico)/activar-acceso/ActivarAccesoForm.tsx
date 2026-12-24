'use client';

import Link from 'next/link';
import { useActionState, useMemo, useState } from 'react';

import { TurnstileWidget } from '@/components/seguridad/TurnstileWidget';
import { crearSolicitudAccesoAction, type EstadoActivarAcceso } from './actions';

export interface EmpresaOpcion {
  id: string;
  nombre: string;
  cuit: string | null;
}

export interface ComercioOpcion {
  id: string;
  nombre: string;
  sucursales: Array<{ id: string; nombre: string; direccion: string | null }>;
}

type CategoriaTab = 'afiliado' | 'comercio' | 'empresa';
type RolComercio = 'comercio_admin' | 'comercio_vendedor';

const estadoInicial: EstadoActivarAcceso = {};

export function ActivarAccesoForm({
  empresas,
  comercios,
  tipoInicial = 'afiliado',
}: {
  empresas: EmpresaOpcion[];
  comercios: ComercioOpcion[];
  tipoInicial?: CategoriaTab;
}) {
  const [tab, setTab] = useState<CategoriaTab>(tipoInicial);
  const [rolComercio, setRolComercio] = useState<RolComercio>('comercio_vendedor');
  const [comercioId, setComercioId] = useState('');
  const [sucursalId, setSucursalId] = useState('');
  const [mostrarClave, setMostrarClave] = useState(false);
  const [resetCaptcha, setResetCaptcha] = useState(0);

  const [estado, accion, pendiente] = useActionState(
    async (prev: EstadoActivarAcceso, fd: FormData) => {
      const res = await crearSolicitudAccesoAction(prev, fd);
      setResetCaptcha((n) => n + 1);
      return res;
    },
    estadoInicial,
  );

  const sucursalesComercio = useMemo(() => {
    const com = comercios.find((c) => c.id === comercioId);
    return com?.sucursales ?? [];
  }, [comercios, comercioId]);

  const tipoEnvio = tab === 'comercio' ? rolComercio : tab;

  if (estado.ok) {
    return (
      <div className="rounded-3xl border border-emerald-200 bg-white p-6 text-center shadow-xl sm:p-8 space-y-5 dark:border-emerald-900/50 dark:bg-neutral-900">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
          <svg
            className="h-6 w-6"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2.2}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h2 className="text-lg font-bold text-neutral-900 dark:text-white">Solicitud recibida</h2>
        <p className="text-sm leading-6 text-neutral-600 dark:text-neutral-300">{estado.ok}</p>
        <div className="flex flex-col gap-2.5 sm:flex-row sm:justify-center">
          <Link
            href="/ingresar"
            className="inline-flex h-11 items-center justify-center rounded-full bg-brand-700 px-6 text-sm font-semibold text-white transition-colors hover:bg-brand-800 dark:bg-brand-600 dark:hover:bg-brand-700"
          >
            Ir a ingresar
          </Link>
          <Link
            href="/"
            className="inline-flex h-11 items-center justify-center rounded-full border border-neutral-300 px-6 text-sm font-semibold text-neutral-700 transition-colors hover:border-neutral-400 dark:border-white/15 dark:text-neutral-200"
          >
            Volver al inicio
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-3xl border border-neutral-200/80 bg-white/95 p-6 shadow-xl sm:p-8 dark:border-white/10 dark:bg-neutral-900/95">
      {/* Category tabs */}
      <div
        role="tablist"
        aria-label="Tipo de cuenta a activar"
        className="mb-6 grid grid-cols-3 gap-1 rounded-2xl border border-neutral-200/60 bg-neutral-100 p-1.5 dark:border-white/5 dark:bg-neutral-800/80"
      >
        {(
          [
            { id: 'afiliado', label: 'Afiliado' },
            { id: 'comercio', label: 'Comercio' },
            { id: 'empresa', label: 'Empresa' },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={tab === item.id}
            onClick={() => setTab(item.id)}
            className={`rounded-xl px-2 py-2.5 text-xs leading-tight transition-all cursor-pointer ${
              tab === item.id
                ? 'bg-white font-bold text-neutral-900 shadow-sm dark:bg-neutral-700 dark:text-white'
                : 'font-medium text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Security note */}
      <div className="mb-6 rounded-2xl border border-neutral-200 bg-neutral-50 px-4 py-3 text-xs leading-5 text-neutral-600 dark:border-white/10 dark:bg-neutral-800/60 dark:text-neutral-300">
        {tab === 'empresa' ? (
          <>
            Elegí tu contraseña personal. Por seguridad, los accesos de{' '}
            <strong className="font-semibold text-neutral-900 dark:text-white">empresas</strong> se
            habilitan tras verificación manual de la Mutual.
          </>
        ) : (
          <>
            Elegí tu contraseña personal. Si tus datos coinciden con el padrón de la Mutual, tu
            acceso se{' '}
            <strong className="font-semibold text-neutral-900 dark:text-white">
              habilita al instante
            </strong>
            .
          </>
        )}
      </div>

      {estado.error && (
        <div
          role="alert"
          className="mb-6 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800 dark:border-rose-900/50 dark:bg-rose-950/40 dark:text-rose-300"
        >
          {estado.error}
        </div>
      )}

      <form action={accion} className="space-y-4">
        <input type="hidden" name="tipo" value={tipoEnvio} />

        {/* Merchant-specific fields */}
        {tab === 'comercio' && (
          <div className="space-y-4 rounded-2xl border border-neutral-200/80 bg-neutral-50/70 p-4 dark:border-white/10 dark:bg-neutral-950/40">
            <div>
              <label
                htmlFor="act-comercio"
                className="mb-1.5 block text-xs font-semibold text-neutral-700 dark:text-neutral-300"
              >
                Comercio adherido
              </label>
              <select
                id="act-comercio"
                name="comercioId"
                required
                value={comercioId}
                onChange={(e) => {
                  setComercioId(e.target.value);
                  setSucursalId('');
                }}
                className="h-11 w-full rounded-xl border border-neutral-300 bg-white px-3 text-sm text-neutral-900 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 focus:outline-none dark:border-neutral-700 dark:bg-neutral-800 dark:text-white"
              >
                <option value="">Seleccioná tu comercio…</option>
                {comercios.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nombre}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <span className="mb-1.5 block text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                Tu función en el comercio
              </span>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-neutral-300 bg-white px-3 py-2.5 text-xs font-medium text-neutral-800 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-200">
                  <input
                    type="radio"
                    name="rolComercioUi"
                    checked={rolComercio === 'comercio_vendedor'}
                    onChange={() => setRolComercio('comercio_vendedor')}
                  />
                  Vendedor / Empleado
                </label>
                <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-neutral-300 bg-white px-3 py-2.5 text-xs font-medium text-neutral-800 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-200">
                  <input
                    type="radio"
                    name="rolComercioUi"
                    checked={rolComercio === 'comercio_admin'}
                    onChange={() => setRolComercio('comercio_admin')}
                  />
                  Dueño / Responsable
                </label>
              </div>
            </div>

            {sucursalesComercio.length > 0 && (
              <div>
                <label
                  htmlFor="act-sucursal"
                  className="mb-1.5 block text-xs font-semibold text-neutral-700 dark:text-neutral-300"
                >
                  Sucursal / sede donde trabajás
                </label>
                <select
                  id="act-sucursal"
                  name="sucursalId"
                  value={sucursalId}
                  onChange={(e) => setSucursalId(e.target.value)}
                  className="h-11 w-full rounded-xl border border-neutral-300 bg-white px-3 text-sm text-neutral-900 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 focus:outline-none dark:border-neutral-700 dark:bg-neutral-800 dark:text-white"
                >
                  <option value="">Otra dirección / nueva sucursal…</option>
                  {sucursalesComercio.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.nombre}
                      {s.direccion ? ` — ${s.direccion}` : ''}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label
                htmlFor="act-dir-sucursal"
                className="mb-1.5 block text-xs font-semibold text-neutral-700 dark:text-neutral-300"
              >
                Dirección exacta del local{' '}
                {sucursalId ? '(opcional si ya elegiste sucursal)' : '(obligatoria)'}
              </label>
              <input
                id="act-dir-sucursal"
                name="direccionSucursal"
                type="text"
                required={!sucursalId}
                placeholder="Ej: Avenida Alem 1234, Bahía Blanca"
                className="h-11 w-full rounded-xl border border-neutral-300 bg-white px-3 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 focus:outline-none dark:border-neutral-700 dark:bg-neutral-800 dark:text-white dark:placeholder:text-neutral-500"
              />
            </div>
          </div>
        )}

        {/* Company-specific fields */}
        {tab === 'empresa' && (
          <div className="space-y-4 rounded-2xl border border-neutral-200/80 bg-neutral-50/70 p-4 dark:border-white/10 dark:bg-neutral-950/40">
            <div>
              <label
                htmlFor="act-empresa"
                className="mb-1.5 block text-xs font-semibold text-neutral-700 dark:text-neutral-300"
              >
                Empresa
              </label>
              <select
                id="act-empresa"
                name="empresaId"
                required
                className="h-11 w-full rounded-xl border border-neutral-300 bg-white px-3 text-sm text-neutral-900 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 focus:outline-none dark:border-neutral-700 dark:bg-neutral-800 dark:text-white"
              >
                <option value="">Seleccioná tu empresa…</option>
                {empresas.map((emp) => (
                  <option key={emp.id} value={emp.id}>
                    {emp.nombre}
                    {emp.cuit ? ` (${emp.cuit})` : ''}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label
                htmlFor="act-cargo"
                className="mb-1.5 block text-xs font-semibold text-neutral-700 dark:text-neutral-300"
              >
                Cargo o área
              </label>
              <input
                id="act-cargo"
                name="cargo"
                type="text"
                required
                placeholder="Ej: Liquidación de sueldos / RRHH / Administración"
                className="h-11 w-full rounded-xl border border-neutral-300 bg-white px-3 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 focus:outline-none dark:border-neutral-700 dark:bg-neutral-800 dark:text-white dark:placeholder:text-neutral-500"
              />
            </div>
          </div>
        )}

        {/* Common personal identity fields */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="act-nombre"
              className="mb-1.5 block text-xs font-semibold text-neutral-700 dark:text-neutral-300"
            >
              Nombre
            </label>
            <input
              id="act-nombre"
              name="nombre"
              type="text"
              required
              autoComplete="given-name"
              placeholder="Tu nombre"
              className="h-11 w-full rounded-xl border border-neutral-300 bg-white px-3.5 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 focus:outline-none dark:border-neutral-700 dark:bg-neutral-800 dark:text-white"
            />
          </div>
          <div>
            <label
              htmlFor="act-apellido"
              className="mb-1.5 block text-xs font-semibold text-neutral-700 dark:text-neutral-300"
            >
              Apellido
            </label>
            <input
              id="act-apellido"
              name="apellido"
              type="text"
              required
              autoComplete="family-name"
              placeholder="Tu apellido"
              className="h-11 w-full rounded-xl border border-neutral-300 bg-white px-3.5 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 focus:outline-none dark:border-neutral-700 dark:bg-neutral-800 dark:text-white"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="act-dni"
              className="mb-1.5 block text-xs font-semibold text-neutral-700 dark:text-neutral-300"
            >
              DNI (sin puntos)
            </label>
            <input
              id="act-dni"
              name="dni"
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              minLength={6}
              maxLength={9}
              required
              placeholder="Ej: 30123456"
              className="h-11 w-full rounded-xl border border-neutral-300 bg-white px-3.5 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 focus:outline-none dark:border-neutral-700 dark:bg-neutral-800 dark:text-white"
            />
          </div>
          <div>
            <label
              htmlFor="act-telefono"
              className="mb-1.5 block text-xs font-semibold text-neutral-700 dark:text-neutral-300"
            >
              Teléfono / WhatsApp
            </label>
            <input
              id="act-telefono"
              name="telefono"
              type="tel"
              required
              placeholder="Ej: 2914000000"
              className="h-11 w-full rounded-xl border border-neutral-300 bg-white px-3.5 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 focus:outline-none dark:border-neutral-700 dark:bg-neutral-800 dark:text-white"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="act-email"
            className="mb-1.5 block text-xs font-semibold text-neutral-700 dark:text-neutral-300"
          >
            Correo electrónico {tab === 'empresa' ? '(laboral, obligatorio)' : '(opcional)'}
          </label>
          <input
            id="act-email"
            name="emailContacto"
            type="email"
            required={tab === 'empresa'}
            autoComplete="email"
            placeholder={tab === 'empresa' ? 'rrhh@tuempresa.com.ar' : 'tu-correo@ejemplo.com'}
            className="h-11 w-full rounded-xl border border-neutral-300 bg-white px-3.5 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 focus:outline-none dark:border-neutral-700 dark:bg-neutral-800 dark:text-white"
          />
        </div>

        {/* Password fields */}
        <div className="space-y-4 border-t border-neutral-200 pt-4 dark:border-white/10">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-neutral-800 dark:text-neutral-200">
              Elegí tu contraseña de ingreso
            </span>
            <button
              type="button"
              onClick={() => setMostrarClave((v) => !v)}
              className="text-xs font-semibold text-neutral-600 underline underline-offset-2 hover:text-neutral-900 dark:text-neutral-300 dark:hover:text-white cursor-pointer"
            >
              {mostrarClave ? 'Ocultar' : 'Mostrar'}
            </button>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="act-pass"
                className="mb-1.5 block text-xs font-semibold text-neutral-700 dark:text-neutral-300"
              >
                Contraseña
              </label>
              <input
                id="act-pass"
                name="password"
                type={mostrarClave ? 'text' : 'password'}
                autoComplete="new-password"
                required
                minLength={8}
                placeholder="Mín. 8, letras y números"
                className="h-11 w-full rounded-xl border border-neutral-300 bg-white px-3.5 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 focus:outline-none dark:border-neutral-700 dark:bg-neutral-800 dark:text-white"
              />
            </div>
            <div>
              <label
                htmlFor="act-pass2"
                className="mb-1.5 block text-xs font-semibold text-neutral-700 dark:text-neutral-300"
              >
                Confirmar contraseña
              </label>
              <input
                id="act-pass2"
                name="confirmarPassword"
                type={mostrarClave ? 'text' : 'password'}
                autoComplete="new-password"
                required
                minLength={8}
                placeholder="Repetí tu clave"
                className="h-11 w-full rounded-xl border border-neutral-300 bg-white px-3.5 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 focus:outline-none dark:border-neutral-700 dark:bg-neutral-800 dark:text-white"
              />
            </div>
          </div>
        </div>

        <TurnstileWidget resetKey={resetCaptcha} />

        <button
          type="submit"
          disabled={pendiente}
          className="inline-flex h-12 w-full items-center justify-center rounded-full bg-brand-700 text-sm font-bold text-white shadow-md transition-all hover:bg-brand-800 active:scale-[0.98] disabled:opacity-50 dark:bg-brand-600 dark:hover:bg-brand-700 cursor-pointer"
        >
          {pendiente ? 'Registrando solicitud…' : 'Crear mi acceso y enviar a verificación'}
        </button>
      </form>
    </div>
  );
}
