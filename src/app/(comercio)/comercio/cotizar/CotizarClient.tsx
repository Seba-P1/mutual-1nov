'use client';

import Image from 'next/image';
import { useEffect, useRef, useState, useTransition } from 'react';

import {
  identificarPorDniAction,
  verificarCredencialQrAction,
} from '@/app/(comercio)/comercio/escanear/actions';
import { normalizarRutaImagenAfiliado, pesos } from '@/lib/formato';
import type { ResultadoSimulacion } from '@/types/dominio';
import {
  consultarEstadoOperacionComercioAction,
  crearBorradorOperacionAction,
  obtenerPlanesOperacionAction,
  simularCuotasComercioAction,
  solicitarEnComercioAction,
} from './actions';

interface SucursalOpcion {
  id: string;
  nombre: string;
  comercio_id: string;
}

interface Props {
  sucursales: SucursalOpcion[];
  financiacionActiva: boolean;
}

export function CotizarClient({ sucursales, financiacionActiva }: Props) {
  const [sucursalId, setSucursalId] = useState(sucursales[0]?.id ?? '');
  const [dniInput, setDniInput] = useState('');
  const [tokenInput, setTokenInput] = useState('');
  const [afiliado, setAfiliado] = useState<{
    id: string;
    nombre: string;
    apellido: string;
    fotoPath: string | null;
  } | null>(null);
  const [items, setItems] = useState([{ descripcion: '', cantidad: 1, precioPesos: '' }]);
  const [operacionId, setOperacionId] = useState<string | null>(null);
  const [planes, setPlanes] = useState<
    Array<{ id: string; codigo: string; nombre?: string; cuotas_min: number; cuotas_max: number }>
  >([]);
  const [planId, setPlanId] = useState('');
  const [cuotas, setCuotas] = useState(3);
  const [anticipoPesos, setAnticipoPesos] = useState('');
  const [simulacion, setSimulacion] = useState<ResultadoSimulacion | null>(null);
  const [estadoSolicitud, setEstadoSolicitud] = useState<string | null>(null);
  const [mensaje, setMensaje] = useState<{ ok: boolean; texto: string } | null>(null);
  const [pendiente, startTransition] = useTransition();
  const simulacionReqRef = useRef(0);

  // Simulation debounce 250ms cancelling stale answers
  useEffect(() => {
    if (!operacionId || !planId || estadoSolicitud) return;
    const seq = ++simulacionReqRef.current;

    const timer = setTimeout(async () => {
      const res = await simularCuotasComercioAction({
        operacionId,
        planId,
        cuotas,
        anticipoPesos,
      });
      if (simulacionReqRef.current !== seq) return;
      if (res.ok && res.simulacion) {
        setSimulacion(res.simulacion);
        setMensaje(null);
      } else if (res.mensaje) {
        setSimulacion(null);
        setMensaje({ ok: false, texto: res.mensaje });
      }
    }, 250);

    return () => clearTimeout(timer);
  }, [operacionId, planId, cuotas, anticipoPesos, estadoSolicitud]);

  // Poll status every 15s once requested
  useEffect(() => {
    if (!operacionId || !estadoSolicitud) return;
    const interval = setInterval(async () => {
      const res = await consultarEstadoOperacionComercioAction(operacionId);
      if (res.ok && res.estado) {
        setEstadoSolicitud(res.estado);
      }
    }, 15000);
    return () => clearInterval(interval);
  }, [operacionId, estadoSolicitud]);

  const identificar = (via: 'dni' | 'qr') => {
    setMensaje(null);
    startTransition(async () => {
      const res =
        via === 'dni'
          ? await identificarPorDniAction(dniInput, sucursalId || undefined)
          : await verificarCredencialQrAction(tokenInput, sucursalId || undefined);

      if (!res.ok) {
        setMensaje({ ok: false, texto: res.mensaje });
        return;
      }

      if (!res.datos.encontrado || res.datos.estado !== 'activo' || !res.datos.afiliado_id) {
        const msg =
          res.datos.encontrado && res.datos.estado === 'en_espera'
            ? 'El afiliado está en período de espera y aún no puede financiar compras.'
            : 'La credencial no está habilitada para operar.';
        setMensaje({ ok: false, texto: msg });
        return;
      }

      // Note: Do NOT store or show DNI, salary, or monthly limit to seller UI
      setAfiliado({
        id: res.datos.afiliado_id,
        nombre: res.datos.nombre ?? '',
        apellido: res.datos.apellido ?? '',
        fotoPath: res.datos.foto_path ?? null,
      });
      setDniInput('');
      setTokenInput('');
      setOperacionId(null);
      setSimulacion(null);
      setEstadoSolicitud(null);
    });
  };

  const cargarBorrador = (e: React.FormEvent) => {
    e.preventDefault();
    if (!afiliado || !sucursalId) return;
    setMensaje(null);

    startTransition(async () => {
      const res = await crearBorradorOperacionAction({
        afiliadoId: afiliado.id,
        sucursalId,
        items,
      });
      if (!res.ok || !res.operacionId) {
        setMensaje({ ok: false, texto: res.mensaje ?? 'No se pudo iniciar la cotización.' });
        return;
      }

      setOperacionId(res.operacionId);
      const planesRes = await obtenerPlanesOperacionAction(res.operacionId);
      if (planesRes.ok && planesRes.planes && planesRes.planes.length > 0) {
        setPlanes(planesRes.planes);
        const primero = planesRes.planes[0]!;
        setPlanId(primero.id);
        setCuotas(Math.max(primero.cuotas_min, Math.min(3, primero.cuotas_max)));
      } else {
        setMensaje({ ok: false, texto: planesRes.mensaje ?? 'No hay planes habilitados.' });
      }
    });
  };

  const enviarSolicitud = () => {
    if (!operacionId || !planId) return;
    setMensaje(null);
    startTransition(async () => {
      const res = await solicitarEnComercioAction({
        operacionId,
        planId,
        cuotas,
        anticipoPesos,
      });
      if (!res.ok) {
        setMensaje({ ok: false, texto: res.mensaje ?? 'No se pudo enviar la solicitud.' });
        return;
      }
      setEstadoSolicitud(res.estado ?? 'solicitada');
      setMensaje({
        ok: true,
        texto:
          res.mensaje ??
          'Solicitud enviada a la mutual. El estado se actualiza automáticamente cada 15 segundos.',
      });
    });
  };

  if (!financiacionActiva) {
    return (
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-900 dark:border-amber-800/40 dark:bg-amber-950/30 dark:text-amber-200">
        El módulo de financiación en cuotas aún no está habilitado para operar. Cuando se active
        desde el panel central, vas a poder cotizar y enviar solicitudes desde acá.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {mensaje && (
        <div
          role="alert"
          className={`rounded-2xl border px-4 py-3 text-sm font-medium ${
            mensaje.ok
              ? 'border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-800/40 dark:bg-emerald-950/40 dark:text-emerald-200'
              : 'border-rose-200 bg-rose-50 text-rose-900 dark:border-rose-800/40 dark:bg-rose-950/40 dark:text-rose-200'
          }`}
        >
          {mensaje.texto}
        </div>
      )}

      {/* Paso 1: Sucursal e Identificación */}
      <section className="rounded-2xl border border-neutral-200 bg-white p-6 space-y-4 dark:border-white/12 dark:bg-brand-900">
        <h2 className="text-base font-bold text-neutral-900 dark:text-white">
          1. Identificar afiliado presente
        </h2>

        {sucursales.length > 1 && (
          <div>
            <label
              htmlFor="sucursal-select"
              className="mb-1 block text-xs font-semibold text-neutral-700 dark:text-neutral-300"
            >
              Sucursal
            </label>
            <select
              id="sucursal-select"
              value={sucursalId}
              onChange={(e) => setSucursalId(e.target.value)}
              className="h-12 w-full rounded-xl border border-neutral-300 bg-white px-3 text-sm dark:border-white/15 dark:bg-brand-950 dark:text-white"
            >
              {sucursales.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.nombre}
                </option>
              ))}
            </select>
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="flex gap-2">
            <input
              type="text"
              inputMode="numeric"
              value={dniInput}
              onChange={(e) => setDniInput(e.target.value.replace(/\D/g, ''))}
              placeholder="DNI del afiliado"
              className="h-12 flex-1 rounded-xl border border-neutral-300 bg-white px-3 text-sm dark:border-white/15 dark:bg-brand-950 dark:text-white"
            />
            <button
              type="button"
              disabled={pendiente || dniInput.length < 6}
              onClick={() => identificar('dni')}
              className="inline-flex h-12 items-center rounded-xl bg-brand-700 px-4 text-xs font-bold text-white hover:bg-brand-800 disabled:opacity-50 cursor-pointer"
            >
              Buscar DNI
            </button>
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              value={tokenInput}
              onChange={(e) => setTokenInput(e.target.value)}
              placeholder="Pegar token QR (si no usás cámara)"
              className="h-12 flex-1 rounded-xl border border-neutral-300 bg-white px-3 text-sm dark:border-white/15 dark:bg-brand-950 dark:text-white"
            />
            <button
              type="button"
              disabled={pendiente || !tokenInput.trim()}
              onClick={() => identificar('qr')}
              className="inline-flex h-12 items-center rounded-xl border border-neutral-300 bg-white px-4 text-xs font-bold text-neutral-800 hover:border-brand-500 dark:border-white/15 dark:bg-brand-950 dark:text-white cursor-pointer"
            >
              Validar QR
            </button>
          </div>
        </div>

        {afiliado && (
          <div className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-3 dark:border-emerald-800/40 dark:bg-emerald-950/30">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white">
              {afiliado.fotoPath && normalizarRutaImagenAfiliado(afiliado.fotoPath) ? (
                <Image
                  src={normalizarRutaImagenAfiliado(afiliado.fotoPath)!}
                  alt={`${afiliado.nombre} ${afiliado.apellido}`}
                  width={48}
                  height={48}
                  unoptimized
                  className="h-full w-full object-cover"
                />
              ) : (
                <span className="text-sm font-bold text-brand-700">
                  {afiliado.nombre.charAt(0)}
                  {afiliado.apellido.charAt(0)}
                </span>
              )}
            </div>
            <div>
              <p className="text-sm font-bold text-neutral-900 dark:text-white">
                {afiliado.apellido}, {afiliado.nombre}
              </p>
              <p className="text-xs text-emerald-700 dark:text-emerald-300">
                Afiliado habilitado para cotizar
              </p>
            </div>
          </div>
        )}
      </section>

      {/* Paso 2: Ítems de la compra */}
      {afiliado && !operacionId && (
        <form
          onSubmit={cargarBorrador}
          className="rounded-2xl border border-neutral-200 bg-white p-6 space-y-4 dark:border-white/12 dark:bg-brand-900"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-neutral-900 dark:text-white">
              2. Detalle de productos
            </h2>
            <button
              type="button"
              onClick={() =>
                setItems((prev) => [...prev, { descripcion: '', cantidad: 1, precioPesos: '' }])
              }
              className="text-xs font-bold text-brand-700 underline dark:text-accent-400 cursor-pointer"
            >
              + Agregar producto
            </button>
          </div>

          <div className="space-y-3">
            {items.map((item, idx) => (
              <div key={idx} className="grid grid-cols-1 gap-2 sm:grid-cols-12">
                <input
                  type="text"
                  required
                  value={item.descripcion}
                  onChange={(e) =>
                    setItems((prev) =>
                      prev.map((x, i) => (i === idx ? { ...x, descripcion: e.target.value } : x)),
                    )
                  }
                  placeholder="Descripción del producto"
                  className="h-12 rounded-xl border border-neutral-300 bg-white px-3 text-sm sm:col-span-6 dark:border-white/15 dark:bg-brand-950 dark:text-white"
                />
                <input
                  type="number"
                  min={1}
                  max={100}
                  value={item.cantidad}
                  onChange={(e) =>
                    setItems((prev) =>
                      prev.map((x, i) =>
                        i === idx ? { ...x, cantidad: Number(e.target.value) || 1 } : x,
                      ),
                    )
                  }
                  aria-label="Cantidad"
                  className="h-12 rounded-xl border border-neutral-300 bg-white px-3 text-sm sm:col-span-2 dark:border-white/15 dark:bg-brand-950 dark:text-white"
                />
                <input
                  type="text"
                  required
                  value={item.precioPesos}
                  onChange={(e) =>
                    setItems((prev) =>
                      prev.map((x, i) => (i === idx ? { ...x, precioPesos: e.target.value } : x)),
                    )
                  }
                  placeholder="Precio unit. ($)"
                  className="h-12 rounded-xl border border-neutral-300 bg-white px-3 text-sm sm:col-span-3 dark:border-white/15 dark:bg-brand-950 dark:text-white"
                />
                {items.length > 1 && (
                  <button
                    type="button"
                    onClick={() => setItems((prev) => prev.filter((_, i) => i !== idx))}
                    className="h-12 rounded-xl border border-rose-200 px-3 text-xs font-bold text-rose-700 sm:col-span-1 cursor-pointer"
                  >
                    Quitar
                  </button>
                )}
              </div>
            ))}
          </div>

          <button
            type="submit"
            disabled={pendiente}
            className="inline-flex h-12 items-center justify-center rounded-xl bg-brand-700 px-6 text-sm font-bold text-white hover:bg-brand-800 cursor-pointer"
          >
            {pendiente ? 'Calculando…' : 'Calcular planes disponibles'}
          </button>
        </form>
      )}

      {/* Paso 3: Plan, cuotas (calculadas en base) y envío a la mutual */}
      {operacionId && planes.length > 0 && (
        <section className="rounded-2xl border border-neutral-200 bg-white p-6 space-y-5 dark:border-white/12 dark:bg-brand-900">
          <h2 className="text-base font-bold text-neutral-900 dark:text-white">
            3. Elegir cuotas y enviar a la mutual
          </h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                Plan
              </label>
              <select
                value={planId}
                disabled={Boolean(estadoSolicitud)}
                onChange={(e) => setPlanId(e.target.value)}
                className="h-12 w-full rounded-xl border border-neutral-300 bg-white px-3 text-sm dark:border-white/15 dark:bg-brand-950 dark:text-white"
              >
                {planes.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.nombre || p.codigo} ({p.cuotas_min} a {p.cuotas_max} cuotas)
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                Cantidad de cuotas
              </label>
              <input
                type="number"
                min={1}
                max={24}
                disabled={Boolean(estadoSolicitud)}
                value={cuotas}
                onChange={(e) => setCuotas(Math.max(1, Number(e.target.value) || 1))}
                className="h-12 w-full rounded-xl border border-neutral-300 bg-white px-3 text-sm font-tabular dark:border-white/15 dark:bg-brand-950 dark:text-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                Anticipo en efectivo ($)
              </label>
              <input
                type="text"
                disabled={Boolean(estadoSolicitud)}
                value={anticipoPesos}
                onChange={(e) => setAnticipoPesos(e.target.value)}
                placeholder="0"
                className="h-12 w-full rounded-xl border border-neutral-300 bg-white px-3 text-sm font-tabular dark:border-white/15 dark:bg-brand-950 dark:text-white"
              />
            </div>
          </div>

          {simulacion && (
            <div className="grid grid-cols-1 gap-4 rounded-2xl border border-brand-200 bg-brand-50 p-5 sm:grid-cols-3 dark:border-brand-700 dark:bg-brand-950">
              <div>
                <p className="text-xs text-neutral-600 dark:text-neutral-400">Cuota estimada</p>
                <p className="text-2xl font-bold text-brand-700 font-tabular dark:text-accent-400">
                  {simulacion.cuotas_n} × {pesos(simulacion.cuota_estandar_centavos)}
                </p>
              </div>
              <div>
                <p className="text-xs text-neutral-600 dark:text-neutral-400">Monto financiado</p>
                <p className="text-lg font-bold text-neutral-900 font-tabular dark:text-white">
                  {pesos(simulacion.monto_financiado_centavos)}
                </p>
              </div>
              <div>
                <p className="text-xs text-neutral-600 dark:text-neutral-400">Total financiado</p>
                <p className="text-lg font-bold text-neutral-900 font-tabular dark:text-white">
                  {pesos(simulacion.total_a_pagar_centavos)}
                </p>
              </div>
            </div>
          )}

          {estadoSolicitud ? (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-semibold text-emerald-900 dark:border-emerald-800/40 dark:bg-emerald-950/30 dark:text-emerald-200">
              Estado actual de la solicitud: <span className="uppercase">{estadoSolicitud}</span>
            </div>
          ) : (
            <button
              type="button"
              disabled={pendiente || !simulacion}
              onClick={enviarSolicitud}
              className="inline-flex h-12 items-center justify-center rounded-xl bg-emerald-600 px-6 text-sm font-bold text-white hover:bg-emerald-700 disabled:opacity-50 cursor-pointer"
            >
              Enviar a la mutual
            </button>
          )}
        </section>
      )}
    </div>
  );
}
