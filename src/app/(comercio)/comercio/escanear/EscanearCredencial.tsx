'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { normalizarRutaImagenAfiliado } from '@/lib/formato';
import type { ResultadoIdentificacion } from '@/lib/rpc/credencial';
import { verificarCredencialQrAction, identificarPorDniAction } from './actions';

interface Props {
  sucursalId?: string | undefined;
  nombreSucursal?: string | undefined;
}

type Modo = 'qr' | 'dni';

export function EscanearCredencial({ sucursalId, nombreSucursal }: Props) {
  const [modo, setModo] = useState<Modo>('qr');
  const [cargando, setCargando] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [resultado, setResultado] = useState<ResultadoIdentificacion | null>(null);
  const [linternaActiva, setLinternaActiva] = useState<boolean>(false);
  const [dniManual, setDniManual] = useState<string>('');

  const videoRef = useRef<HTMLVideoElement | null>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const scannerRef = useRef<any>(null);

  const procesarCodigoQr = useCallback(
    async (tokenQr: string) => {
      if (cargando) return;
      try {
        setCargando(true);
        setError(null);

        if (scannerRef.current) {
          scannerRef.current.stop();
        }

        const res = await verificarCredencialQrAction(tokenQr, sucursalId);

        if (!res.ok) {
          setError(res.mensaje);
          // Reanudar escaneo tras error después de un breve delay
          setTimeout(() => {
            if (scannerRef.current && !resultado) {
              void scannerRef.current.start();
            }
          }, 2000);
          return;
        }

        setResultado(res.datos);
      } catch {
        setError('Error al procesar la credencial.');
      } finally {
        setCargando(false);
      }
    },
    [cargando, sucursalId, resultado],
  );

  const procesarRef = useRef(procesarCodigoQr);
  useEffect(() => {
    procesarRef.current = procesarCodigoQr;
  }, [procesarCodigoQr]);

  // Inicializar QR Scanner dinámicamente en el cliente
  useEffect(() => {
    if (modo !== 'qr' || resultado) {
      if (scannerRef.current) {
        scannerRef.current.stop();
        scannerRef.current.destroy();
        scannerRef.current = null;
      }
      return;
    }

    let montado = true;

    async function iniciarScanner() {
      if (!videoRef.current) return;

      try {
        const QrScannerModule = (await import('qr-scanner')).default;

        if (!montado) return;

        const scanner = new QrScannerModule(
          videoRef.current,
          (result) => {
            if (result && result.data) {
              void procesarRef.current(result.data);
            }
          },
          {
            returnDetailedScanResult: true,
            highlightScanRegion: true,
            highlightCodeOutline: true,
            maxScansPerSecond: 4,
          },
        );

        scannerRef.current = scanner;
        await scanner.start();
      } catch {
        if (montado) {
          setError('No pudimos acceder a la cámara. Podés usar la búsqueda manual por DNI.');
        }
      }
    }

    void iniciarScanner();

    return () => {
      montado = false;
      if (scannerRef.current) {
        scannerRef.current.stop();
        scannerRef.current.destroy();
        scannerRef.current = null;
      }
    };
  }, [modo, resultado]);

  const handleBuscarDni = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!dniManual || cargando) return;

    try {
      setCargando(true);
      setError(null);
      const res = await identificarPorDniAction(dniManual, sucursalId);

      if (!res.ok) {
        setError(res.mensaje);
        return;
      }

      setResultado(res.datos);
    } catch {
      setError('Error al consultar por DNI.');
    } finally {
      setCargando(false);
    }
  };

  const toggleLinterna = async () => {
    if (!scannerRef.current) return;
    try {
      if (linternaActiva) {
        await scannerRef.current.turnFlashOff();
        setLinternaActiva(false);
      } else {
        await scannerRef.current.turnFlashOn();
        setLinternaActiva(true);
      }
    } catch {
      // Linterna no disponible en este dispositivo
    }
  };

  const reiniciarEscaneo = () => {
    setResultado(null);
    setError(null);
    setDniManual('');
    setLinternaActiva(false);
  };

  return (
    <div className="mx-auto max-w-md">
      {/* Selector de modo (Pestañas) si no hay resultado */}
      {!resultado && (
        <div className="mb-6 flex rounded-2xl border border-neutral-200/80 bg-white/70 p-1 backdrop-blur-md dark:border-white/10 dark:bg-white/[0.03]">
          <button
            type="button"
            onClick={() => {
              setModo('qr');
              setError(null);
            }}
            className={`flex-1 rounded-xl py-2.5 text-xs font-semibold transition-all ${
              modo === 'qr'
                ? 'bg-brand-700 text-white shadow-sm'
                : 'text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white'
            }`}
          >
            Escanear Código QR
          </button>
          <button
            type="button"
            onClick={() => {
              setModo('dni');
              setError(null);
            }}
            className={`flex-1 rounded-xl py-2.5 text-xs font-semibold transition-all ${
              modo === 'dni'
                ? 'bg-brand-700 text-white shadow-sm'
                : 'text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white'
            }`}
          >
            Buscar por DNI
          </button>
        </div>
      )}

      {/* Pantalla con Resultado (C2) */}
      {resultado && (
        <div className="space-y-6 animate-in">
          {resultado.encontrado && resultado.estado === 'activo' ? (
            /* Afiliado Activo y Válido */
            <div className="overflow-hidden rounded-3xl border border-emerald-200 bg-white p-6 shadow-xl dark:border-emerald-900/40 dark:bg-neutral-900">
              <div className="flex items-center justify-between border-b border-neutral-100 pb-4 dark:border-white/5">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 ring-1 ring-emerald-600/20 dark:bg-emerald-950/50 dark:text-emerald-400">
                  <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                  Credencial Activa
                </span>
                {nombreSucursal && (
                  <span className="text-[11px] font-medium text-neutral-400">{nombreSucursal}</span>
                )}
              </div>

              {/* Identidad del afiliado */}
              <div className="mt-5 flex items-center gap-4">
                <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-neutral-200 bg-neutral-50 shadow-inner dark:border-white/10 dark:bg-white/5">
                  {normalizarRutaImagenAfiliado(resultado.foto_path) ? (
                    <Image
                      src={normalizarRutaImagenAfiliado(resultado.foto_path)!}
                      alt="Foto del afiliado"
                      width={80}
                      height={80}
                      unoptimized
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <span className="text-2xl font-bold text-brand-700 dark:text-brand-400">
                      {resultado.nombre?.charAt(0)}
                      {resultado.apellido?.charAt(0)}
                    </span>
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <h3 className="truncate text-lg font-bold text-neutral-900 dark:text-white">
                    {resultado.apellido}, {resultado.nombre}
                  </h3>
                  <p className="mt-0.5 text-xs text-emerald-600 dark:text-emerald-400 font-medium">
                    Identidad acreditada por la Mutual
                  </p>
                </div>
              </div>

              {/* Tarjeta de Descuento acordado */}
              <div className="mt-6 rounded-2xl border border-accent-200/80 bg-accent-50/80 p-5 dark:border-accent-800/30 dark:bg-accent-950/30">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-accent-800 dark:text-accent-300">
                    Beneficio con Credencial
                  </span>
                </div>
                {resultado.descuento_contado_bps ? (
                  <div className="mt-2">
                    <span className="text-3xl font-extrabold text-accent-900 dark:text-accent-200 font-tabular">
                      {(resultado.descuento_contado_bps / 100).toFixed(0)}% de descuento
                    </span>
                    <p className="mt-1 text-xs text-accent-800 dark:text-accent-300">
                      {resultado.descuento_contado_detalle ||
                        'Descuento sobre el precio de contado efectivo.'}
                    </p>
                  </div>
                ) : (
                  <p className="mt-2 text-xs font-medium text-accent-800 dark:text-accent-300">
                    {resultado.descuento_contado_detalle ||
                      'Descuento especial vigente para afiliados.'}
                  </p>
                )}
              </div>

              <div className="mt-6">
                <button
                  type="button"
                  onClick={reiniciarEscaneo}
                  className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-brand-700 px-6 text-sm font-semibold text-white shadow-sm transition-all hover:bg-brand-800 active:scale-[0.98]"
                >
                  Escanear Siguiente Afiliado
                </button>
              </div>
            </div>
          ) : (
            /* Afiliado en Período de Espera, Inactivo o No Encontrado (Cero revelación de datos personales) */
            <div
              className={`rounded-3xl border p-8 text-center backdrop-blur-xl ${
                resultado.encontrado && resultado.estado === 'en_espera'
                  ? 'border-amber-200 bg-amber-50/70 dark:border-amber-900/40 dark:bg-amber-950/30'
                  : 'border-red-200 bg-red-50/70 dark:border-red-900/40 dark:bg-red-950/30'
              }`}
            >
              <div
                className={`mx-auto flex h-14 w-14 items-center justify-center rounded-2xl ${
                  resultado.encontrado && resultado.estado === 'en_espera'
                    ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-300'
                    : 'bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-300'
                }`}
              >
                <svg
                  className="h-7 w-7"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d={
                      resultado.encontrado && resultado.estado === 'en_espera'
                        ? 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z'
                        : 'M6 18L18 6M6 6l12 12'
                    }
                  />
                </svg>
              </div>
              <h3 className="mt-4 text-lg font-bold text-neutral-900 dark:text-white">
                {resultado.encontrado
                  ? resultado.estado === 'en_espera'
                    ? 'Afiliado en período de espera'
                    : 'Credencial No Habilitada'
                  : 'Afiliado No Encontrado'}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-neutral-600 dark:text-neutral-300">
                {resultado.encontrado
                  ? resultado.estado === 'en_espera'
                    ? 'La cuenta se encuentra dentro del período inicial de carencia y aún no está habilitada para operar.'
                    : 'Esta credencial no se encuentra activa para acceder a descuentos en este momento. El afiliado debe comunicarse con la mutual.'
                  : 'No encontramos un registro activo con esos datos.'}
              </p>
              <div className="mt-6">
                <button
                  type="button"
                  onClick={reiniciarEscaneo}
                  className="inline-flex h-11 items-center justify-center rounded-xl bg-neutral-800 px-6 text-xs font-semibold text-white shadow-sm hover:bg-neutral-900 active:scale-[0.98]"
                >
                  Volver a intentar
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Visor de Cámara para Escaneo QR */}
      {!resultado && modo === 'qr' && (
        <div className="overflow-hidden rounded-3xl border border-neutral-200/80 bg-neutral-900 p-4 shadow-xl backdrop-blur-xl">
          <div className="relative aspect-square w-full overflow-hidden rounded-2xl bg-black">
            <video ref={videoRef} className="h-full w-full object-cover" muted playsInline />

            {/* Guía visual de enfoque */}
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <div className="h-56 w-56 rounded-2xl border-2 border-dashed border-white/60 shadow-[0_0_0_9999px_rgba(0,0,0,0.45)]" />
            </div>

            {/* Indicador de carga */}
            {cargando && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/60 backdrop-blur-xs">
                <div className="flex flex-col items-center gap-2 text-white">
                  <svg className="h-8 w-8 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    />
                  </svg>
                  <span className="text-xs font-semibold">Verificando credencial…</span>
                </div>
              </div>
            )}
          </div>

          {/* Controles de cámara */}
          <div className="mt-4 flex items-center justify-between">
            <button
              type="button"
              onClick={toggleLinterna}
              className={`flex h-10 items-center gap-2 rounded-xl border px-4 text-xs font-semibold transition-all active:scale-[0.98] ${
                linternaActiva
                  ? 'border-yellow-400 bg-yellow-400/20 text-yellow-300'
                  : 'border-white/10 bg-white/5 text-neutral-300 hover:bg-white/10'
              }`}
            >
              <svg
                className="h-4 w-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
              <span>{linternaActiva ? 'Apagar Linterna' : 'Linterna'}</span>
            </button>

            <span className="text-[11px] text-neutral-400">Apuntá al código QR del afiliado</span>
          </div>
        </div>
      )}

      {/* Formulario de Búsqueda Manual por DNI */}
      {!resultado && modo === 'dni' && (
        <div className="rounded-3xl border border-neutral-200/80 bg-white/80 p-6 shadow-sm backdrop-blur-xl sm:p-8 dark:border-white/10 dark:bg-white/[0.03]">
          <h3 className="text-base font-bold text-neutral-900 dark:text-white">
            Búsqueda Manual por DNI
          </h3>
          <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
            Ingresá el DNI del afiliado si presenta credencial física o no dispone de cámara.
          </p>

          <form onSubmit={handleBuscarDni} className="mt-5 space-y-4">
            <div>
              <label
                htmlFor="dniManual"
                className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300"
              >
                DNI del Afiliado
              </label>
              <input
                id="dniManual"
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                required
                value={dniManual}
                onChange={(e) => setDniManual(e.target.value)}
                placeholder="Sin puntos (ej: 32456789)"
                className="input mt-1.5 font-tabular"
              />
            </div>

            <button
              type="submit"
              disabled={cargando || !dniManual.trim()}
              className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-brand-700 px-6 text-sm font-semibold text-white shadow-sm transition-all hover:bg-brand-800 active:scale-[0.98] disabled:opacity-50"
            >
              {cargando ? 'Buscando afiliado…' : 'Consultar Credencial'}
            </button>
          </form>
        </div>
      )}

      {/* Mensajes de error inline */}
      {error && !resultado && (
        <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-4 text-xs font-medium text-red-700 dark:border-red-900/40 dark:bg-red-950/40 dark:text-red-300">
          {error}
        </div>
      )}
    </div>
  );
}
