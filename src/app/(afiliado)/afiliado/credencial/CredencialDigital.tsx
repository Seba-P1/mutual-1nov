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
}

export function CredencialDigital({ nombre, apellido, nroAfiliado, dni, fotoPath, estado }: Props) {
  const [qrSvg, setQrSvg] = useState<string>('');
  const [segundosRestantes, setSegundosRestantes] = useState<number>(120);
  const [cargando, setCargando] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [brilloMaximo, setBrilloMaximo] = useState<boolean>(false);
  const [rotacionKey, setRotacionKey] = useState<number>(0);

  // Generación y rotación del token QR
  useEffect(() => {
    let activo = true;

    async function obtenerToken() {
      try {
        const res = await renovarTokenQr();
        if (!activo) return;

        if (!res.ok) {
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
          setError('No pudimos generar el código QR. Verificá tu conexión.');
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
  }, [rotacionKey]);

  // Temporizador de cuenta regresiva y rotación automática
  useEffect(() => {
    const interval = setInterval(() => {
      setSegundosRestantes((prev) => {
        if (prev <= 1) {
          setCargando(true);
          setRotacionKey((k) => k + 1);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const toggleBrillo = () => {
    setBrilloMaximo((prev) => !prev);
  };

  const handleRenovar = () => {
    setCargando(true);
    setRotacionKey((k) => k + 1);
  };

  const formatoMinutos = (seg: number) => {
    const m = Math.floor(seg / 60);
    const s = seg % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <div className={`transition-all duration-300 ${brilloMaximo ? 'brightness-125' : ''}`}>
      {/* Contenedor Credencial estilo Tarjeta de Alta Fidelidad */}
      <div className="relative mx-auto max-w-sm overflow-hidden rounded-3xl border border-neutral-200/90 bg-gradient-to-b from-white via-neutral-50 to-neutral-100/90 p-6 shadow-2xl backdrop-blur-2xl dark:border-white/10 dark:from-neutral-900 dark:via-neutral-950 dark:to-neutral-900">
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

          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 ring-1 ring-emerald-600/20 dark:bg-emerald-950/40 dark:text-emerald-400">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
            {estado === 'activo' ? 'Activa' : estado}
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

        {/* Zona Central: Código QR Dinámico Grande */}
        <div className="relative mt-6 flex flex-col items-center justify-center rounded-2xl border border-neutral-200/60 bg-white p-5 shadow-sm dark:border-white/5 dark:bg-white">
          {cargando && !qrSvg ? (
            <div className="flex h-60 w-60 items-center justify-center">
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
            </div>
          ) : error ? (
            <div className="flex h-60 w-60 flex-col items-center justify-center text-center p-4">
              <p className="text-xs text-red-600 dark:text-red-400">{error}</p>
              <button
                type="button"
                onClick={handleRenovar}
                className="mt-3 text-xs font-semibold text-brand-700 underline"
              >
                Reintentar
              </button>
            </div>
          ) : (
            <div
              className="h-60 w-60 [&_svg]:h-full [&_svg]:w-full"
              dangerouslySetInnerHTML={{ __html: qrSvg }}
            />
          )}

          {/* Temporizador de rotación */}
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
        </div>

        {/* Botones de acción accesibles */}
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

        {/* Aviso de seguridad */}
        <p className="mt-5 text-center text-[10px] leading-relaxed text-neutral-400 dark:text-neutral-500">
          Mostrá este código en el mostrador para acreditar tu identidad y acceder a los descuentos
          acordados. El código rota de manera continua para evitar capturas de pantalla no
          autorizadas.
        </p>
      </div>
    </div>
  );
}
