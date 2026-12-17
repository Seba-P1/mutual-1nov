'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';

import { ImagenComercio } from '@/components/ui/ImagenComercio';
import { normalizarRutaImagenComercio } from '@/lib/formato';

import {
  eliminarImagenGaleriaAction,
  fijarImagenPrincipalAction,
  subirImagenComercioAction,
} from './actions';

export interface ImagenGaleriaItem {
  id: string;
  path: string;
  descripcion: string | null;
  orden: number;
}

export function GaleriaComercioClient({
  comercioId,
  nombreComercio,
  imagenPrincipalPath,
  imagenes,
}: {
  comercioId: string;
  nombreComercio: string;
  imagenPrincipalPath: string | null;
  imagenes: ImagenGaleriaItem[];
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<{ tipo: 'ok' | 'error'; texto: string } | null>(null);

  function handleSubir(formData: FormData) {
    setFeedback(null);
    startTransition(async () => {
      const res = await subirImagenComercioAction(formData);
      setFeedback({ tipo: res.ok ? 'ok' : 'error', texto: res.mensaje });
      if (res.ok) router.refresh();
    });
  }

  function handleFijarPrincipal(path: string) {
    setFeedback(null);
    startTransition(async () => {
      const res = await fijarImagenPrincipalAction(comercioId, path);
      setFeedback({ tipo: res.ok ? 'ok' : 'error', texto: res.mensaje });
      if (res.ok) router.refresh();
    });
  }

  function handleEliminar(id: string, path: string) {
    setFeedback(null);
    startTransition(async () => {
      const res = await eliminarImagenGaleriaAction(id, comercioId, path);
      setFeedback({ tipo: res.ok ? 'ok' : 'error', texto: res.mensaje });
      if (res.ok) router.refresh();
    });
  }

  return (
    <div className="space-y-6">
      {feedback && (
        <div
          className={`rounded-xl border p-4 text-sm font-semibold ${
            feedback.tipo === 'ok'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-800/40 dark:bg-emerald-950/30 dark:text-emerald-200'
              : 'border-red-200 bg-red-50 text-red-900 dark:border-red-800/40 dark:bg-red-950/30 dark:text-red-200'
          }`}
        >
          {feedback.texto}
        </div>
      )}

      <form
        action={handleSubir}
        className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-xs space-y-4 dark:border-white/12 dark:bg-brand-900"
      >
        <input type="hidden" name="comercioId" value={comercioId} />
        <h2 className="text-base font-bold text-neutral-900 dark:text-white">
          Subir imagen al bucket público (`logos-comercios`)
        </h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-xs font-bold text-neutral-700 dark:text-neutral-200">
              Archivo (JPG, PNG o WebP, máx. 5 MB)
            </label>
            <input
              type="file"
              name="archivo"
              required
              accept="image/jpeg,image/png,image/webp"
              className="mt-1 block w-full text-xs text-neutral-600 file:mr-3 file:rounded-lg file:border-0 file:bg-brand-100 file:px-3 file:py-2 file:text-xs file:font-bold file:text-brand-800"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-neutral-700 dark:text-neutral-200">
              Descripción breve
            </label>
            <input
              name="descripcion"
              placeholder="Frente del local o producto"
              className="mt-1 h-10 w-full rounded-xl border border-neutral-300 px-3 text-sm dark:border-white/15 dark:bg-brand-950"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-neutral-700 dark:text-neutral-200">
              Orden
            </label>
            <input
              type="number"
              name="orden"
              defaultValue={imagenes.length + 1}
              className="mt-1 h-10 w-full rounded-xl border border-neutral-300 px-3 text-sm dark:border-white/15 dark:bg-brand-950"
            />
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <label className="inline-flex items-center gap-2 text-xs font-semibold">
            <input type="checkbox" name="principal" />
            <span>Usar como imagen principal de portada</span>
          </label>
          <button
            type="submit"
            disabled={isPending}
            className="h-10 rounded-xl bg-brand-800 px-5 text-xs font-bold text-white hover:bg-brand-900 disabled:opacity-50 dark:bg-brand-600"
          >
            {isPending ? 'Subiendo...' : 'Subir imagen'}
          </button>
        </div>
      </form>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {imagenes.map((img) => {
          const url = normalizarRutaImagenComercio(img.path);
          const esPrincipal = imagenPrincipalPath === img.path;
          return (
            <div
              key={img.id}
              className="overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-xs dark:border-white/12 dark:bg-brand-900"
            >
              <div className="relative aspect-[16/10] bg-neutral-100 dark:bg-brand-950">
                <ImagenComercio
                  src={url}
                  nombre={nombreComercio}
                  className="h-full w-full object-cover"
                />
                {esPrincipal && (
                  <span className="absolute left-3 top-3 rounded-full bg-brand-800 px-2.5 py-1 text-[11px] font-bold text-white">
                    Principal
                  </span>
                )}
              </div>
              <div className="p-4 space-y-3">
                <p className="text-xs font-semibold text-neutral-700 dark:text-neutral-200">
                  {img.descripcion || 'Sin descripción'} · Orden {img.orden}
                </p>
                <div className="flex gap-2">
                  {!esPrincipal && (
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() => handleFijarPrincipal(img.path)}
                      className="rounded-lg border border-brand-300 px-3 py-1.5 text-xs font-bold text-brand-800 hover:bg-brand-50 dark:border-brand-700 dark:text-brand-200"
                    >
                      Fijar principal
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => handleEliminar(img.id, img.path)}
                    className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-bold text-red-700 hover:bg-red-50 dark:border-red-800/40 dark:text-red-300"
                  >
                    Eliminar
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
