'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import QRCode from 'qrcode';
import { renovarTokenQr } from './actions';

interface Props {
  nombre: string;
  apellido: string;
  nroAfiliado: string | null;
  dni: string;
  fotoPath: string | null;
  estado: string;
  habilitadoDesde?: string | null | undefined;
}

function formatearFechaIso(iso?: string | null): string {
  if (!iso) return 'la fecha indicada por secretaría';
  const partes = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso.trim());
  if (!partes) return iso;
  return `${partes[3]}/${partes[2]}/${partes[1]}`;
}

export function CredencialDigital({
  nombre,
  apellido,
  nroAfiliado,
  dni,
  fotoPath,
  estado,
  habilitadoDesde,
}: Props) {
  const esActivo = estado === 'activo';
  const esEnEspera = estado === 'en_espera';
  const [qrSvg, setQrSvg] = useState<string>('');
  const [segundosRestantes, setSegundosRestantes] = useState<number>(120);
  const [cargando, setCargando] = useState<boolean>(esActivo);
  const [error, setError] = useState<string | null>(null);
  const [brilloMaximo, setBrilloMaximo] = useState<boolean>(false);
  const [rotacionKey, setRotacionKey] = useState<number>(0);
  const [conectado, setConectado] = useState<boolean>(true);

  const textoEstado =
    estado === 'activo'
      ? 'Activa'
      : estado === 'en_espera'
        ? 'En período de espera'
        : estado === 'suspendido'
          ? 'Credencial suspendida'
          : 'Credencial dada de baja';

  // Detección estricta de estado online/offline (solo cuando el afiliado está activo)
  useEffect(() => {
    if (!esActivo || typeof window === 'undefined') return;

    const actualizarEstadoRed = () => {
      const estaOnline = typeof navigator !== 'undefined' ? navigator.onLine : true;
      setConectado(estaOnline);

      if (!estaOnline) {
        // REGLA DE SEGURIDAD: Nunca mostrar ningún QR cuando no puede renovarlo.
        // Se descarta cualquier imagen previa de la memoria.
        setQrSvg('');
        setError(
          'Sin conexión a internet. Por seguridad, la credencial digital no muestra códigos QR sin renovar.',
        );
        setCargando(false);
      } else {
        // Al volver la conexión, intentar renovar inmediatamente
        setError(null);
        setCargando(true);
        setRotacionKey((k) => k + 1);
      }
    };

    window.addEventListener('online', actualizarEstadoRed);
    window.addEventListener('offline', actualizarEstadoRed);

    // Verificación inicial
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      actualizarEstadoRed();
    }

    return () => {
      window.removeEventListener('online', actualizarEstadoRed);
      window.removeEventListener('offline', actualizarEstadoRed);
    };
  }, [esActivo]);

  // Generación y rotación del token QR (solo cuando el afiliado está activo)
  useEffect(() => {
    if (!esActivo) {
      return;
    }

    let activo = true;

    async function obtenerToken() {
      // Si el navegador está fuera de línea, descartar QR y abortar
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        if (activo) {
          setQrSvg('');
          setError(
            'Sin conexión a internet. La credencial QR no puede emitirse ni renovarse sin conexión.',
          );
          setCargando(false);
        }
        return;
      }

      try {
        const res = await renovarTokenQr();
        if (!activo) return;

        if (!res.ok) {
          // Descartar imagen previa en caso de falla de renovación
          setQrSvg('');
          setError(res.error);
          setCargando(false);
          return;
        }

        // Generar SVG del QR con alta nitidez y contraste
        const svg = await QRCode.toString(res.token, {
          type: 'svg',
          margin: 1,
          color: {
            dark: '#0f172a',
            light: '#ffffff',
          },
          errorCorrectionLevel: 'M',
        });

        if (!activo) return;

        setQrSvg(svg);
        const restante = Math.max(1, Math.floor((res.expiraEnMs - Date.now()) / 1000));
        setSegundosRestantes(restante);
        setError(null);
      } catch {
        if (activo) {
          // Descartar imagen previa en caso de excepción
          setQrSvg('');
          setError('No pudimos renovar el código QR. Verificá tu conexión a internet.');
        }
      } finally {
        if (activo) {
          setCargando(false);
        }
      }
    }

    void obtenerToken();

    return () => {
      activo = false;
    };
  }, [esActivo, rotacionKey]);

  // Temporizador de cuenta regresiva y rotación automática (cortado si no está activo)
  useEffect(() => {
    if (!esActivo) return;

    const interval = setInterval(() => {
      setSegundosRestantes((prev) => {
        if (prev <= 1) {
          // Al vencer el tiempo, DESCARTAR el QR inmediatamente antes de buscar el nuevo
          setQrSvg('');
          setCargando(true);
          setRotacionKey((k) => k + 1);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [esActivo]);

  const toggleBrillo = () => {
    setBrilloMaximo((prev) => !prev);
  };

  const handleRenovar = () => {
    setQrSvg('');
    setError(null);
    setCargando(true);
    setRotacionKey((k) => k + 1);
  };

  const formatoMinutos = (seg: number) => {
    const m = Math.floor(seg / 60);
    const s = seg % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div
      className={`mx-auto max-w-sm rounded-3xl p-6 transition-all duration-300 ${
        brilloMaximo
          ? 'bg-white text-neutral-900 shadow-2xl ring-4 ring-brand-500/30'
          : 'border border-neutral-200/80 bg-gradient-to-b from-white to-neutral-50/50 shadow-xl backdrop-blur-md dark:border-white/10 dark:from-neutral-900 dark:to-neutral-950'
      }`}
    >
      <div className="relative overflow-hidden">
        {/* Glow sutil institucional */}
        <div className="pointer-events-none absolute -right-20 -top-20 h-48 w-48 rounded-full bg-brand-500/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-20 -left-20 h-48 w-48 rounded-full bg-accent-500/10 blur-3xl" />

        {/* Cabecera de la credencial */}
        <div className="relative flex items-center justify-between border-b border-neutral-200/60 pb-4 dark:border-white/10">
          <div className="flex items-center gap-2.5">
            <Image
              src="/imagenes/logo-mutual.png"
              alt="Escudo Mutual 1° de Noviembre"
              width={42}
              height={38}
              className="h-10 w-auto object-contain shrink-0 drop-shadow-xs"
            />
            <div>
              <h2 className="text-xs font-bold uppercase tracking-wider text-neutral-900 dark:text-white">
                Mutual 1° de Noviembre
              </h2>
              <p className="text-[10px] text-neutral-500 dark:text-neutral-400">
                Credencial Digital de Afiliado
              </p>
            </div>
          </div>

          <span
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ${
              esActivo
                ? 'bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-950/40 dark:text-emerald-400'
                : estado === 'suspendido' || esEnEspera
                  ? 'bg-amber-50 text-amber-800 ring-amber-600/20 dark:bg-amber-950/40 dark:text-amber-300'
                  : 'bg-rose-50 text-rose-800 ring-rose-600/20 dark:bg-rose-950/40 dark:text-rose-300'
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                esActivo
                  ? 'bg-emerald-500 animate-pulse'
                  : estado === 'suspendido' || esEnEspera
                    ? 'bg-amber-500'
                    : 'bg-rose-500'
              }`}
            />
            {textoEstado}
          </span>
        </div>

        {/* Datos del afiliado */}
        <div className="relative mt-5 flex items-center gap-4">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-neutral-200/80 bg-white shadow-inner dark:border-white/10 dark:bg-white/5">
            {fotoPath ? (
              <Image
                src={fotoPath}
                alt={`${nombre} ${apellido}`}
                width={64}
                height={64}
                unoptimized
                className="h-full w-full object-cover"
              />
            ) : (
              <span className="text-xl font-bold tracking-tight text-brand-700 dark:text-brand-400">
                {nombre.charAt(0)}
                {apellido.charAt(0)}
              </span>
            )}
          </div>

          <div className="min-w-0 flex-1">
            <h3 className="truncate text-base font-bold text-neutral-900 dark:text-white">
              {apellido}, {nombre}
            </h3>
            <p className="mt-0.5 text-xs text-neutral-500 dark:text-neutral-400 font-tabular">
              DNI: {dni}
            </p>
            {nroAfiliado && (
              <p className="text-xs font-medium text-brand-700 dark:text-brand-400 font-tabular">
                Socio N°: {nroAfiliado}
              </p>
            )}
          </div>
        </div>

        {/* Zona Central: Código QR Dinámico, Credencial Inhabilitada o Sin Conexión */}
        <div className="relative mt-6 flex flex-col items-center justify-center rounded-2xl border border-neutral-200/60 bg-white p-5 shadow-sm dark:border-white/5 dark:bg-white">
          {!esActivo ? (
            <div className="flex h-60 w-60 flex-col items-center justify-center text-center p-4">
              <div
                className={`mb-3 rounded-full p-3 ${
                  estado === 'suspendido' || esEnEspera
                    ? 'bg-amber-100 text-amber-700'
                    : 'bg-rose-100 text-rose-700'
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
                      esEnEspera
                        ? 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z'
                        : 'M12 9v2m0 4h.01M5.07 19h13.86c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.73 3z'
                    }
                  />
                </svg>
              </div>
              <p className="text-sm font-bold text-neutral-900">{textoEstado}</p>
              <p className="mt-1.5 text-xs leading-relaxed text-neutral-600">
                {esEnEspera
                  ? `Tu credencial se habilita el ${formatearFechaIso(habilitadoDesde)}. Mientras tanto no podés financiar compras.`
                  : 'Consultá en la secretaría de la mutual para regularizar tu situación.'}
              </p>
            </div>
          ) : cargando ? (
            <div className="flex h-60 w-60 flex-col items-center justify-center gap-2">
              <svg className="h-8 w-8 animate-spin text-brand-600" fill="none" viewBox="0 0 24 24">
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
              <p className="text-[11px] text-neutral-500">Renovando credencial...</p>
            </div>
          ) : !conectado || error || !qrSvg ? (
            <div className="flex h-60 w-60 flex-col items-center justify-center text-center p-4">
              <div className="mb-2 rounded-full bg-amber-100 p-2.5 text-amber-600 dark:bg-amber-950/50 dark:text-amber-400">
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M18.364 5.636a9 9 0 010 12.728m0 0l-2.829-2.829m2.829 2.829L21 21M15.536 8.464a5 5 0 010 7.072m0 0l-2.829-2.829m-4.243 4.243a9 9 0 01-12.728 0m0 0l2.829-2.829m-2.829 2.829L3 21m2.828-15.536a5 5 0 017.072 0m0 0l2.829 2.829"
                  />
                </svg>
              </div>
              <p className="text-xs font-semibold text-neutral-800 dark:text-neutral-200">
                {error ?? 'Credencial no disponible'}
              </p>
              <p className="mt-1 text-[10px] text-neutral-400">
                Por seguridad, no se muestran códigos QR sin renovar.
              </p>
              <button
                type="button"
                onClick={handleRenovar}
                className="mt-3 rounded-lg bg-brand-50 px-3 py-1.5 text-xs font-semibold text-brand-700 hover:bg-brand-100 dark:bg-brand-950/40 dark:text-brand-300"
              >
                Reintentar renovación
              </button>
            </div>
          ) : (
            <div
              className="h-60 w-60 [&_svg]:h-full [&_svg]:w-full"
              dangerouslySetInnerHTML={{ __html: qrSvg }}
            />
          )}

          {/* Temporizador de rotación */}
          {qrSvg && (
            <div className="mt-4 flex items-center justify-center gap-1.5 text-xs text-neutral-500">
              <svg
                className="h-3.5 w-3.5 text-neutral-400"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <circle cx="12" cy="12" r="9" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6l4 2" />
              </svg>
              <span>Se actualiza en:</span>
              <span className="font-semibold text-neutral-800 font-tabular">
                {formatoMinutos(segundosRestantes)}
              </span>
            </div>
          )}
        </div>

        {/* Botones de acción accesibles (solo cuando la credencial está activa) */}
        {esActivo && (
          <div className="mt-6 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={toggleBrillo}
              className={`flex h-10 flex-1 items-center justify-center gap-2 rounded-xl border text-xs font-semibold transition-all active:scale-[0.98] ${
                brilloMaximo
                  ? 'border-accent-400 bg-accent-50 text-accent-800 dark:bg-accent-950/40 dark:text-accent-300'
                  : 'border-neutral-200 bg-white/70 text-neutral-700 hover:bg-neutral-100 dark:border-white/10 dark:bg-white/5 dark:text-neutral-300'
              }`}
            >
              <svg
                className="h-4 w-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <circle cx="12" cy="12" r="5" />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 1v2m0 18v2M4.22 4.22l1.42 1.42m12.72 12.72l1.42 1.42M1 12h2m18 0h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"
                />
              </svg>
              <span>{brilloMaximo ? 'Brillo Normal' : 'Brillo Máximo'}</span>
            </button>

            <button
              type="button"
              onClick={handleRenovar}
              disabled={cargando}
              aria-label="Renovar código QR ahora"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-neutral-200 bg-white/70 text-neutral-700 shadow-sm transition-all hover:bg-neutral-100 active:scale-[0.98] disabled:opacity-50 dark:border-white/10 dark:bg-white/5 dark:text-neutral-300"
            >
              <svg
                className={`h-4 w-4 ${cargando ? 'animate-spin' : ''}`}
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                />
              </svg>
            </button>
          </div>
        )}

        {/* Aviso de seguridad */}
        {esActivo && (
          <p className="mt-5 text-center text-[10px] leading-relaxed text-neutral-400 dark:text-neutral-500">
            Mostrá este código en el mostrador para acreditar tu identidad y acceder a los
            descuentos acordados. El código rota de manera continua para evitar capturas de pantalla
            no autorizadas.
          </p>
        )}
      </div>
    </div>
  );
}
