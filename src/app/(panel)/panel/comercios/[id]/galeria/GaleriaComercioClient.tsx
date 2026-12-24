'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';

import { ImagenComercio } from '@/components/ui/ImagenComercio';
import { normalizarRutaImagenComercio } from '@/lib/formato';

import {
  actualizarDescripcionImagenAction,
  eliminarImagenGaleriaAction,
  fijarImagenPrincipalAction,
  subirImagenComercioAction,
  subirLogoComercioAction,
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
  logoPath,
  imagenPrincipalPath,
  imagenes,
}: {
  comercioId: string;
  nombreComercio: string;
  logoPath?: string | null;
  imagenPrincipalPath: string | null;
  imagenes: ImagenGaleriaItem[];
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<{ tipo: 'ok' | 'error'; texto: string } | null>(null);
  const [editandoId, setEditandoId] = useState<string | null>(null);
  const [editDesc, setEditDesc] = useState('');
  const [editOrden, setEditOrden] = useState(0);

  function handleSubir(formData: FormData, reset?: HTMLFormElement) {
    setFeedback(null);
    startTransition(async () => {
      const res = await subirImagenComercioAction(formData);
      setFeedback({ tipo: res.ok ? 'ok' : 'error', texto: res.mensaje });
      if (res.ok) {
        reset?.reset();
        router.refresh();
      }
    });
  }

  function handleSubirLogo(formData: FormData, reset?: HTMLFormElement) {
    setFeedback(null);
    startTransition(async () => {
      const res = await subirLogoComercioAction(formData);
      setFeedback({ tipo: res.ok ? 'ok' : 'error', texto: res.mensaje });
      if (res.ok) {
        reset?.reset();
        router.refresh();
      }
    });
  }

  function handleGuardarEdicion(imagenId: string) {
    setFeedback(null);
    startTransition(async () => {
      const res = await actualizarDescripcionImagenAction(
        imagenId,
        comercioId,
        editDesc,
        editOrden,
      );
      setFeedback({ tipo: res.ok ? 'ok' : 'error', texto: res.mensaje });
      if (res.ok) {
        setEditandoId(null);
        router.refresh();
      }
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
    if (!window.confirm('¿Seguro que querés eliminar esta imagen?')) return;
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
          role="status"
          className={`rounded-xl border p-4 text-xs font-semibold ${
            feedback.tipo === 'ok'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-800/40 dark:bg-emerald-950/30 dark:text-emerald-200'
              : 'border-red-200 bg-red-50 text-red-900 dark:border-red-800/40 dark:bg-red-950/30 dark:text-red-200'
          }`}
        >
          {feedback.texto}
        </div>
      )}

      {/* Hero + Logo row */}
      <div className="grid gap-5 lg:grid-cols-2">
        {/* Portada / Hero */}
        <div className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-xs space-y-4 dark:border-white/10 dark:bg-brand-900">
          <div>
            <h3 className="text-sm font-bold text-neutral-900 dark:text-white">
              Imagen de portada (Hero)
            </h3>
            <p className="mt-0.5 text-xs text-neutral-500 dark:text-neutral-400">
              Fondo principal grande arriba de la página del comercio. Se convierte sola a WebP.
            </p>
          </div>
          <div className="relative aspect-[16/9] overflow-hidden rounded-xl border border-neutral-200 bg-neutral-100 dark:border-white/10 dark:bg-brand-950">
            <ImagenComercio
              src={normalizarRutaImagenComercio(imagenPrincipalPath)}
              nombre={nombreComercio}
              className="h-full w-full object-cover"
            />
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const form = e.currentTarget;
              const fd = new FormData(form);
              fd.set('principal', 'true');
              handleSubir(fd, form);
            }}
            className="flex flex-wrap items-center gap-3"
          >
            <input type="hidden" name="comercioId" value={comercioId} />
            <input
              type="file"
              name="archivo"
              required
              accept="image/jpeg,image/png,image/webp,image/avif"
              className="min-w-0 flex-1 text-xs"
            />
            <button
              type="submit"
              disabled={isPending}
              className="h-10 shrink-0 rounded-xl bg-brand-800 px-4 text-xs font-bold text-white transition-colors hover:bg-brand-900 disabled:opacity-50 dark:bg-brand-700 dark:hover:bg-brand-600 cursor-pointer"
            >
              {isPending ? 'Optimizando…' : 'Subir portada'}
            </button>
          </form>
        </div>

        {/* Logo */}
        <div className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-xs space-y-4 dark:border-white/10 dark:bg-brand-900">
          <div>
            <h3 className="text-sm font-bold text-neutral-900 dark:text-white">
              Logo del comercio
            </h3>
            <p className="mt-0.5 text-xs text-neutral-500 dark:text-neutral-400">
              Se muestra dentro de la portada y en las tarjetas del directorio. Se optimiza a WebP.
            </p>
          </div>
          <div className="flex aspect-[16/9] items-center justify-center overflow-hidden rounded-xl border border-neutral-200 bg-neutral-100 p-6 dark:border-white/10 dark:bg-brand-950">
            <div className="relative h-28 w-28 overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-xs dark:border-white/10">
              <ImagenComercio
                src={normalizarRutaImagenComercio(logoPath ?? null)}
                nombre={nombreComercio}
                sizes="112px"
                className="object-contain p-1.5"
              />
            </div>
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const form = e.currentTarget;
              handleSubirLogo(new FormData(form), form);
            }}
            className="flex flex-wrap items-center gap-3"
          >
            <input type="hidden" name="comercioId" value={comercioId} />
            <input
              type="file"
              name="archivo"
              required
              accept="image/jpeg,image/png,image/webp,image/avif"
              className="min-w-0 flex-1 text-xs"
            />
            <button
              type="submit"
              disabled={isPending}
              className="h-10 shrink-0 rounded-xl bg-brand-800 px-4 text-xs font-bold text-white transition-colors hover:bg-brand-900 disabled:opacity-50 dark:bg-brand-700 dark:hover:bg-brand-600 cursor-pointer"
            >
              {isPending ? 'Optimizando…' : 'Subir logo'}
            </button>
          </form>
        </div>
      </div>

      {/* Add Gallery image */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const form = e.currentTarget;
          handleSubir(new FormData(form), form);
        }}
        className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-xs space-y-4 dark:border-white/10 dark:bg-brand-900"
      >
        <input type="hidden" name="comercioId" value={comercioId} />
        <div>
          <h3 className="text-sm font-bold text-neutral-900 dark:text-white">
            Agregar foto a la galería / publicidad
          </h3>
          <p className="mt-0.5 text-xs text-neutral-500 dark:text-neutral-400">
            Todas las imágenes se convierten automáticamente a WebP liviano. Para mostrar título y
            descripción en la tarjeta, escribí: <code>Título | Descripción breve</code>.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-bold text-neutral-700 dark:text-neutral-200">
              Archivo de imagen
            </label>
            <input
              type="file"
              name="archivo"
              required
              accept="image/jpeg,image/png,image/webp,image/avif"
              className="block w-full text-xs"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-neutral-700 dark:text-neutral-200">
              Título | Descripción (opcional)
            </label>
            <input
              name="descripcion"
              placeholder="Ej: Salón principal | Espacios renovados para socios"
              className="h-10 w-full rounded-xl border border-neutral-300 bg-white px-3 text-xs text-neutral-900 dark:border-white/15 dark:bg-brand-950 dark:text-neutral-100"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-neutral-700 dark:text-neutral-200">
              Orden
            </label>
            <input
              type="number"
              name="orden"
              defaultValue={imagenes.length + 1}
              className="h-10 w-full rounded-xl border border-neutral-300 bg-white px-3 text-xs text-neutral-900 dark:border-white/15 dark:bg-brand-950 dark:text-neutral-100"
            />
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-end gap-4">
          <button
            type="submit"
            disabled={isPending}
            className="h-10 rounded-xl bg-brand-800 px-5 text-xs font-bold text-white transition-colors hover:bg-brand-900 disabled:opacity-50 dark:bg-brand-700 dark:hover:bg-brand-600 cursor-pointer"
          >
            {isPending ? 'Convirtiendo a WebP…' : 'Agregar a la galería'}
          </button>
        </div>
      </form>

      {/* Gallery items grid */}
      {imagenes.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {imagenes.map((img) => {
            const url = normalizarRutaImagenComercio(img.path);
            const esPrincipal = imagenPrincipalPath === img.path;
            const enEdicion = editandoId === img.id;

            return (
              <div
                key={img.id}
                className="overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-xs dark:border-white/10 dark:bg-brand-900"
              >
                <div className="relative aspect-[16/10] bg-neutral-100 dark:bg-brand-950">
                  <ImagenComercio
                    src={url}
                    nombre={nombreComercio}
                    className="h-full w-full object-cover"
                  />
                  {esPrincipal && (
                    <span className="absolute left-3 top-3 rounded-full bg-brand-900/90 px-2.5 py-1 text-[11px] font-bold text-white">
                      Portada actual
                    </span>
                  )}
                </div>
                <div className="space-y-3 p-4">
                  {enEdicion ? (
                    <div className="space-y-2">
                      <input
                        value={editDesc}
                        onChange={(e) => setEditDesc(e.target.value)}
                        placeholder="Título | Descripción"
                        className="h-9 w-full rounded-lg border border-neutral-300 bg-white px-2.5 text-xs text-neutral-900 dark:border-white/15 dark:bg-brand-950 dark:text-neutral-100"
                      />
                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          value={editOrden}
                          onChange={(e) => setEditOrden(Number(e.target.value) || 0)}
                          className="h-9 w-20 rounded-lg border border-neutral-300 bg-white px-2.5 text-xs text-neutral-900 dark:border-white/15 dark:bg-brand-950 dark:text-neutral-100"
                        />
                        <button
                          type="button"
                          disabled={isPending}
                          onClick={() => handleGuardarEdicion(img.id)}
                          className="h-9 rounded-lg bg-emerald-700 px-3 text-xs font-bold text-white hover:bg-emerald-800 cursor-pointer"
                        >
                          Guardar
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditandoId(null)}
                          className="h-9 rounded-lg border border-neutral-300 px-3 text-xs font-semibold text-neutral-700 dark:border-white/15 dark:text-neutral-200 cursor-pointer"
                        >
                          Cancelar
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <p className="text-xs font-semibold text-neutral-800 dark:text-neutral-200">
                        {img.descripcion || 'Sin título ni descripción'} · Orden {img.orden}
                      </p>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setEditandoId(img.id);
                            setEditDesc(img.descripcion ?? '');
                            setEditOrden(img.orden);
                          }}
                          className="rounded-lg border border-neutral-300 px-2.5 py-1.5 text-xs font-semibold text-neutral-700 hover:bg-neutral-100 dark:border-white/15 dark:text-neutral-200 dark:hover:bg-brand-800 cursor-pointer"
                        >
                          Editar texto
                        </button>
                        {!esPrincipal && (
                          <button
                            type="button"
                            disabled={isPending}
                            onClick={() => handleFijarPrincipal(img.path)}
                            className="rounded-lg border border-neutral-300 px-2.5 py-1.5 text-xs font-semibold text-neutral-700 hover:bg-neutral-100 dark:border-white/15 dark:text-neutral-200 dark:hover:bg-brand-800 cursor-pointer"
                          >
                            Usar como portada
                          </button>
                        )}
                        <button
                          type="button"
                          disabled={isPending}
                          onClick={() => handleEliminar(img.id, img.path)}
                          className="rounded-lg border border-red-300 px-2.5 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50 dark:border-red-800/50 dark:text-red-300 dark:hover:bg-red-950/30 cursor-pointer"
                        >
                          Eliminar
                        </button>
                      </div>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
