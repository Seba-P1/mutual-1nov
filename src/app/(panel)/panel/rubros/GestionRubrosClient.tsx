'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';

import { actualizarRubroAction, crearRubroAction, eliminarRubroAction } from './actions';

export interface RubroAdminItem {
  id: string;
  nombre: string;
  slug: string;
  orden: number;
  activo: boolean;
  cantidadComercios: number;
}

export function GestionRubrosClient({ rubros }: { rubros: RubroAdminItem[] }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<{ tipo: 'ok' | 'error'; texto: string } | null>(null);

  function handleCrear(formData: FormData) {
    setFeedback(null);
    startTransition(async () => {
      const res = await crearRubroAction(formData);
      setFeedback({ tipo: res.ok ? 'ok' : 'error', texto: res.mensaje });
      if (res.ok) router.refresh();
    });
  }

  function handleActualizar(formData: FormData) {
    setFeedback(null);
    startTransition(async () => {
      const res = await actualizarRubroAction(formData);
      setFeedback({ tipo: res.ok ? 'ok' : 'error', texto: res.mensaje });
      if (res.ok) router.refresh();
    });
  }

  function handleEliminar(id: string) {
    setFeedback(null);
    startTransition(async () => {
      const res = await eliminarRubroAction(id);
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
        action={handleCrear}
        className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-xs dark:border-white/12 dark:bg-brand-900"
      >
        <h2 className="text-sm font-bold text-neutral-900 dark:text-white">Agregar nuevo rubro</h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-4">
          <input
            name="nombre"
            required
            placeholder="Nombre (ej: Veterinarias)"
            className="h-10 rounded-xl border border-neutral-300 px-3 text-sm dark:border-white/15 dark:bg-brand-950"
          />
          <input
            name="slug"
            placeholder="Slug (opcional)"
            className="h-10 rounded-xl border border-neutral-300 px-3 text-sm dark:border-white/15 dark:bg-brand-950"
          />
          <input
            name="orden"
            type="number"
            defaultValue={rubros.length + 1}
            className="h-10 rounded-xl border border-neutral-300 px-3 text-sm dark:border-white/15 dark:bg-brand-950"
          />
          <button
            type="submit"
            disabled={isPending}
            className="h-10 rounded-xl bg-brand-800 px-4 text-xs font-bold text-white hover:bg-brand-900 disabled:opacity-50 dark:bg-brand-600"
          >
            {isPending ? 'Guardando...' : 'Crear rubro'}
          </button>
        </div>
      </form>

      <div className="overflow-x-auto rounded-2xl border border-neutral-200 bg-white shadow-xs dark:border-white/12 dark:bg-brand-900">
        <table className="min-w-full divide-y divide-neutral-200 text-sm dark:divide-white/10">
          <thead className="bg-neutral-50 text-left text-xs font-bold uppercase text-neutral-500 dark:bg-brand-950/60 dark:text-neutral-400">
            <tr>
              <th className="px-4 py-3">Nombre</th>
              <th className="px-4 py-3">Slug</th>
              <th className="px-4 py-3">Orden</th>
              <th className="px-4 py-3">Comercios</th>
              <th className="px-4 py-3">Activo</th>
              <th className="px-4 py-3 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100 dark:divide-white/10">
            {rubros.map((r) => (
              <tr key={r.id}>
                <td colSpan={6} className="p-0">
                  <form
                    action={handleActualizar}
                    className="grid grid-cols-6 items-center gap-2 px-4 py-2.5"
                  >
                    <input type="hidden" name="id" value={r.id} />
                    <input
                      name="nombre"
                      defaultValue={r.nombre}
                      required
                      className="h-9 rounded-lg border border-neutral-200 px-2.5 text-sm font-semibold dark:border-white/15 dark:bg-brand-950"
                    />
                    <span className="font-mono text-xs text-neutral-500 truncate">{r.slug}</span>
                    <input
                      name="orden"
                      type="number"
                      defaultValue={r.orden}
                      className="h-9 w-20 rounded-lg border border-neutral-200 px-2.5 text-sm dark:border-white/15 dark:bg-brand-950"
                    />
                    <span className="text-xs font-semibold text-neutral-600 dark:text-neutral-300">
                      {r.cantidadComercios}
                    </span>
                    <label className="inline-flex items-center gap-2 text-xs">
                      <input type="checkbox" name="activo" defaultChecked={r.activo} />
                      <span>{r.activo ? 'Visible' : 'Oculto'}</span>
                    </label>
                    <div className="flex justify-end gap-2">
                      <button
                        type="submit"
                        disabled={isPending}
                        className="rounded-lg bg-brand-700 px-2.5 py-1 text-xs font-bold text-white hover:bg-brand-800 disabled:opacity-50"
                      >
                        Guardar
                      </button>
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() => handleEliminar(r.id)}
                        className="rounded-lg border border-red-200 px-2.5 py-1 text-xs font-bold text-red-700 hover:bg-red-50 disabled:opacity-50 dark:border-red-800/40 dark:text-red-300"
                      >
                        Eliminar
                      </button>
                    </div>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
