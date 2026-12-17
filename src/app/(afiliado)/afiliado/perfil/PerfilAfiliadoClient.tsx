'use client';

import { useState, useTransition } from 'react';

import { subirReciboSueldoAction, toggleFamiliarRetiroAction } from './actions';

export interface FamiliarPerfilItem {
  id: string;
  nombre: string;
  apellido: string;
  dni: string | null;
  parentesco: string;
  puede_retirar: boolean;
}

export interface ReciboPerfilItem {
  id: string;
  periodo: string;
  estado: 'pendiente' | 'verificado' | 'rechazado';
  motivo_rechazo: string | null;
  created_at: string;
}

interface Props {
  familiares: FamiliarPerfilItem[];
  recibos: ReciboPerfilItem[];
  mesesDisponibles: Array<{ valor: string; etiqueta: string }>;
  financiacionActiva: boolean;
}

async function comprimirImagenCliente(file: File): Promise<File> {
  if (!file.type.startsWith('image/')) return file;
  if (typeof document === 'undefined' || typeof createImageBitmap === 'undefined') return file;

  try {
    const bitmap = await createImageBitmap(file);
    const maxDim = 1600;
    const escala = Math.min(1, maxDim / Math.max(bitmap.width, bitmap.height));
    const ancho = Math.max(1, Math.round(bitmap.width * escala));
    const alto = Math.max(1, Math.round(bitmap.height * escala));

    const canvas = document.createElement('canvas');
    canvas.width = ancho;
    canvas.height = alto;
    const ctx = canvas.getContext('2d');
    if (!ctx) return file;

    ctx.drawImage(bitmap, 0, 0, ancho, alto);
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, 'image/jpeg', 0.82),
    );
    if (!blob) return file;

    return new File([blob], file.name.replace(/\.[^.]+$/, '.jpg'), { type: 'image/jpeg' });
  } catch {
    return file;
  }
}

export function PerfilAfiliadoClient({
  familiares,
  recibos,
  mesesDisponibles,
  financiacionActiva,
}: Props) {
  const [pendienteFam, startFam] = useTransition();
  const [pendienteRecibo, startRecibo] = useTransition();
  const [mensaje, setMensaje] = useState<{ ok: boolean; texto: string } | null>(null);
  const [periodo, setPeriodo] = useState(mesesDisponibles[0]?.valor ?? '');
  const [archivo, setArchivo] = useState<File | null>(null);

  const handleToggleFamiliar = (familiarId: string, actual: boolean) => {
    startFam(async () => {
      const res = await toggleFamiliarRetiroAction(familiarId, !actual);
      setMensaje({ ok: res.ok, texto: res.mensaje });
    });
  };

  const handleSubmitRecibo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!archivo || !periodo) return;

    startRecibo(async () => {
      const comprimido = await comprimirImagenCliente(archivo);
      const fd = new FormData();
      fd.set('periodo', periodo);
      fd.set('archivo', comprimido);
      const res = await subirReciboSueldoAction(fd);
      setMensaje({ ok: res.ok, texto: res.mensaje });
      if (res.ok) {
        setArchivo(null);
      }
    });
  };

  return (
    <div className="space-y-6">
      {mensaje && (
        <div
          role="status"
          className={`rounded-2xl border px-4 py-3 text-sm font-medium ${
            mensaje.ok
              ? 'border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-800/40 dark:bg-emerald-950/40 dark:text-emerald-200'
              : 'border-rose-200 bg-rose-50 text-rose-900 dark:border-rose-800/40 dark:bg-rose-950/40 dark:text-rose-200'
          }`}
        >
          {mensaje.texto}
        </div>
      )}

      {/* Grupo Familiar */}
      <section className="rounded-2xl border border-neutral-200 bg-white p-6 space-y-4 dark:border-white/12 dark:bg-brand-900">
        <div>
          <h2 className="text-lg font-bold text-neutral-900 dark:text-white">Grupo Familiar</h2>
          <p className="text-xs text-neutral-600 dark:text-neutral-400">
            Habilitá qué integrantes de tu grupo familiar pueden retirar compras autorizadas en tu
            nombre.
          </p>
        </div>

        {familiares.length === 0 ? (
          <p className="rounded-xl bg-neutral-50 p-4 text-xs text-neutral-600 dark:bg-brand-950 dark:text-neutral-400">
            No tenés familiares cargados en tu legajo. Podés solicitar su incorporación en la
            secretaría de la mutual.
          </p>
        ) : (
          <div className="divide-y divide-neutral-100 dark:divide-white/10">
            {familiares.map((fam) => (
              <div
                key={fam.id}
                className="flex flex-col gap-3 py-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="text-sm font-semibold text-neutral-900 dark:text-white">
                    {fam.apellido}, {fam.nombre}
                  </p>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400">
                    {fam.parentesco} {fam.dni ? `· DNI ${fam.dni}` : ''}
                  </p>
                </div>

                <button
                  type="button"
                  disabled={pendienteFam}
                  onClick={() => handleToggleFamiliar(fam.id, fam.puede_retirar)}
                  className={`inline-flex h-11 items-center justify-center rounded-xl px-4 text-xs font-semibold transition-colors cursor-pointer ${
                    fam.puede_retirar
                      ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                      : 'border border-neutral-300 bg-white text-neutral-700 hover:border-brand-500 dark:border-white/15 dark:bg-brand-950 dark:text-neutral-200'
                  }`}
                >
                  {fam.puede_retirar ? 'Habilitado para retirar' : 'Habilitar retiro'}
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Recibos de Sueldo (Etapa 2) */}
      <section className="rounded-2xl border border-neutral-200 bg-white p-6 space-y-5 dark:border-white/12 dark:bg-brand-900">
        <div>
          <h2 className="text-lg font-bold text-neutral-900 dark:text-white">Recibos de Sueldo</h2>
          <p className="text-xs text-neutral-600 dark:text-neutral-400">
            {financiacionActiva
              ? 'Subí tu último recibo de sueldo (JPG, PNG, WebP o PDF hasta 10 MB) para mantener vigente tu límite mensual.'
              : 'Podés cargar tu recibo anticipadamente para agilizar la verificación cuando se habiliten operaciones en cuotas.'}
          </p>
        </div>

        <form onSubmit={handleSubmitRecibo} className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label
              htmlFor="recibo-periodo"
              className="mb-1.5 block text-xs font-semibold text-neutral-700 dark:text-neutral-300"
            >
              Mes del recibo
            </label>
            <select
              id="recibo-periodo"
              value={periodo}
              onChange={(e) => setPeriodo(e.target.value)}
              className="h-11 w-full rounded-xl border border-neutral-300 bg-white px-3 text-sm text-neutral-900 dark:border-white/15 dark:bg-brand-950 dark:text-white"
            >
              {mesesDisponibles.map((m) => (
                <option key={m.valor} value={m.valor}>
                  {m.etiqueta}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="recibo-archivo"
              className="mb-1.5 block text-xs font-semibold text-neutral-700 dark:text-neutral-300"
            >
              Foto o PDF del recibo
            </label>
            <input
              id="recibo-archivo"
              type="file"
              accept="image/jpeg,image/png,image/webp,application/pdf"
              required
              onChange={(e) => setArchivo(e.target.files?.[0] ?? null)}
              className="block w-full text-xs text-neutral-600 file:mr-3 file:h-11 file:rounded-xl file:border-0 file:bg-brand-50 file:px-4 file:text-xs file:font-semibold file:text-brand-700 hover:file:bg-brand-100 dark:text-neutral-300 dark:file:bg-brand-800 dark:file:text-white"
            />
          </div>

          <div className="flex items-end">
            <button
              type="submit"
              disabled={pendienteRecibo || !archivo}
              className="inline-flex h-11 w-full items-center justify-center rounded-xl bg-brand-700 px-4 text-xs font-bold text-white hover:bg-brand-800 disabled:opacity-50 cursor-pointer"
            >
              {pendienteRecibo ? 'Subiendo…' : 'Enviar recibo'}
            </button>
          </div>
        </form>

        {recibos.length > 0 && (
          <div className="divide-y divide-neutral-100 border-t border-neutral-100 pt-2 dark:divide-white/10 dark:border-white/10">
            {recibos.map((rec) => {
              const textoEstado =
                rec.estado === 'verificado'
                  ? 'Verificado'
                  : rec.estado === 'rechazado'
                    ? `Rechazado: ${rec.motivo_rechazo || 'verificá la legibilidad'}`
                    : 'En revisión';

              const clsEstado =
                rec.estado === 'verificado'
                  ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300'
                  : rec.estado === 'rechazado'
                    ? 'bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300'
                    : 'bg-amber-50 text-amber-800 dark:bg-amber-950/50 dark:text-amber-300';

              return (
                <div key={rec.id} className="flex items-center justify-between gap-3 py-3 text-xs">
                  <span className="font-semibold text-neutral-800 font-tabular dark:text-neutral-200">
                    Período {rec.periodo.slice(0, 7)}
                  </span>
                  <span className={`rounded-full px-2.5 py-0.5 font-semibold ${clsEstado}`}>
                    {textoEstado}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
