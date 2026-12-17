'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';

import {
  agregarAliasEmpresaAction,
  agregarFeriadoAction,
  eliminarFeriadoAction,
  guardarEmpresaAction,
  importarEmpresasAction,
} from './actions';

export interface EmpresaItem {
  id: string;
  nombre: string;
  razon_social: string | null;
  cuit: string | null;
  domicilio: string | null;
  localidad: string | null;
  cierre_dia: number;
  deposito_dia: number | null;
  contacto_nombre: string | null;
  contacto_email: string | null;
  contacto_telefono: string | null;
  convenio_descuento: boolean;
  activa: boolean;
  cierreAConfirmar: boolean;
  aliases: string[];
}

export interface FeriadoItem {
  fecha: string;
  descripcion: string;
}

export function GestionEmpresasClient({
  empresas,
  feriados,
}: {
  empresas: EmpresaItem[];
  feriados: FeriadoItem[];
}) {
  const router = useRouter();
  const [tab, setTab] = useState<'empresas' | 'importar' | 'feriados'>('empresas');
  const [seleccionada, setSeleccionada] = useState<EmpresaItem | null>(null);
  const [busqueda, setBusqueda] = useState('');
  const [isPending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<{ tipo: 'ok' | 'error'; texto: string } | null>(null);

  const filtradas = empresas.filter((e) => {
    if (!busqueda.trim()) return true;
    const q = busqueda.trim().toLowerCase();
    return (
      e.nombre.toLowerCase().includes(q) ||
      (e.razon_social?.toLowerCase().includes(q) ?? false) ||
      (e.cuit?.includes(q) ?? false) ||
      e.aliases.some((a) => a.toLowerCase().includes(q))
    );
  });

  function runAction(fn: () => Promise<{ ok: boolean; mensaje: string }>, resetSelection = false) {
    setFeedback(null);
    startTransition(async () => {
      const res = await fn();
      setFeedback({ tipo: res.ok ? 'ok' : 'error', texto: res.mensaje });
      if (res.ok) {
        if (resetSelection) setSeleccionada(null);
        router.refresh();
      }
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2 border-b border-neutral-200 pb-3 dark:border-white/10">
        <button
          type="button"
          onClick={() => setTab('empresas')}
          className={`rounded-xl px-4 py-2 text-xs font-bold ${
            tab === 'empresas'
              ? 'bg-brand-800 text-white dark:bg-brand-600'
              : 'bg-neutral-100 text-neutral-700 dark:bg-white/10 dark:text-neutral-200'
          }`}
        >
          Empresas ({empresas.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('importar')}
          className={`rounded-xl px-4 py-2 text-xs font-bold ${
            tab === 'importar'
              ? 'bg-brand-800 text-white dark:bg-brand-600'
              : 'bg-neutral-100 text-neutral-700 dark:bg-white/10 dark:text-neutral-200'
          }`}
        >
          Importar Excel/CSV
        </button>
        <button
          type="button"
          onClick={() => setTab('feriados')}
          className={`rounded-xl px-4 py-2 text-xs font-bold ${
            tab === 'feriados'
              ? 'bg-brand-800 text-white dark:bg-brand-600'
              : 'bg-neutral-100 text-neutral-700 dark:bg-white/10 dark:text-neutral-200'
          }`}
        >
          Feriados ({feriados.length})
        </button>
      </div>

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

      {tab === 'empresas' && (
        <div className="space-y-6">
          <form
            action={(fd) => runAction(() => guardarEmpresaAction(fd), true)}
            key={seleccionada?.id ?? 'nueva'}
            className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-xs space-y-4 dark:border-white/12 dark:bg-brand-900"
          >
            <input type="hidden" name="id" value={seleccionada?.id ?? ''} />
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-neutral-900 dark:text-white">
                {seleccionada ? `Editando: ${seleccionada.nombre}` : 'Nueva empresa adherida'}
              </h2>
              {seleccionada && (
                <button
                  type="button"
                  onClick={() => setSeleccionada(null)}
                  className="text-xs font-bold text-brand-700 hover:underline dark:text-brand-300"
                >
                  + Crear nueva
                </button>
              )}
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <label className="block text-xs font-bold">Nombre corto *</label>
                <input
                  name="nombre"
                  required
                  defaultValue={seleccionada?.nombre ?? ''}
                  className="mt-1 h-10 w-full rounded-xl border border-neutral-300 px-3 text-sm dark:border-white/15 dark:bg-brand-950"
                />
              </div>
              <div>
                <label className="block text-xs font-bold">Razón Social</label>
                <input
                  name="razon_social"
                  defaultValue={seleccionada?.razon_social ?? ''}
                  className="mt-1 h-10 w-full rounded-xl border border-neutral-300 px-3 text-sm dark:border-white/15 dark:bg-brand-950"
                />
              </div>
              <div>
                <label className="block text-xs font-bold">CUIT</label>
                <input
                  name="cuit"
                  defaultValue={seleccionada?.cuit ?? ''}
                  placeholder="30-00000000-0"
                  className="mt-1 h-10 w-full rounded-xl border border-neutral-300 px-3 text-sm dark:border-white/15 dark:bg-brand-950"
                />
              </div>
              <div>
                <label className="block text-xs font-bold">Domicilio</label>
                <input
                  name="domicilio"
                  defaultValue={seleccionada?.domicilio ?? ''}
                  className="mt-1 h-10 w-full rounded-xl border border-neutral-300 px-3 text-sm dark:border-white/15 dark:bg-brand-950"
                />
              </div>
              <div>
                <label className="block text-xs font-bold">Localidad</label>
                <input
                  name="localidad"
                  defaultValue={seleccionada?.localidad ?? 'Bahía Blanca'}
                  className="mt-1 h-10 w-full rounded-xl border border-neutral-300 px-3 text-sm dark:border-white/15 dark:bg-brand-950"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-bold">Día cierre (1-28)</label>
                  <input
                    name="cierre_dia"
                    type="number"
                    min={1}
                    max={28}
                    defaultValue={seleccionada?.cierre_dia ?? 20}
                    className="mt-1 h-10 w-full rounded-xl border border-neutral-300 px-3 text-sm dark:border-white/15 dark:bg-brand-950"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold">Día depósito</label>
                  <input
                    name="deposito_dia"
                    type="number"
                    min={1}
                    max={28}
                    defaultValue={seleccionada?.deposito_dia ?? ''}
                    className="mt-1 h-10 w-full rounded-xl border border-neutral-300 px-3 text-sm dark:border-white/15 dark:bg-brand-950"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold">Contacto RR.HH.</label>
                <input
                  name="contacto_nombre"
                  defaultValue={seleccionada?.contacto_nombre ?? ''}
                  className="mt-1 h-10 w-full rounded-xl border border-neutral-300 px-3 text-sm dark:border-white/15 dark:bg-brand-950"
                />
              </div>
              <div>
                <label className="block text-xs font-bold">Email contacto</label>
                <input
                  name="contacto_email"
                  type="email"
                  defaultValue={seleccionada?.contacto_email ?? ''}
                  className="mt-1 h-10 w-full rounded-xl border border-neutral-300 px-3 text-sm dark:border-white/15 dark:bg-brand-950"
                />
              </div>
              <div>
                <label className="block text-xs font-bold">Teléfono contacto</label>
                <input
                  name="contacto_telefono"
                  defaultValue={seleccionada?.contacto_telefono ?? ''}
                  className="mt-1 h-10 w-full rounded-xl border border-neutral-300 px-3 text-sm dark:border-white/15 dark:bg-brand-950"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-6 pt-1 text-xs font-semibold">
              <label className="inline-flex items-center gap-2">
                <input
                  type="checkbox"
                  name="cierre_a_confirmar"
                  defaultChecked={seleccionada?.cierreAConfirmar ?? false}
                />
                <span>Fecha de cierre a confirmar con la empresa</span>
              </label>
              <label className="inline-flex items-center gap-2">
                <input
                  type="checkbox"
                  name="convenio_descuento"
                  defaultChecked={seleccionada?.convenio_descuento ?? true}
                />
                <span>Convenio de descuento por planilla</span>
              </label>
              <label className="inline-flex items-center gap-2">
                <input
                  type="checkbox"
                  name="activa"
                  defaultChecked={seleccionada?.activa ?? true}
                />
                <span>Activa</span>
              </label>
            </div>

            <button
              type="submit"
              disabled={isPending}
              className="h-10 rounded-xl bg-brand-800 px-5 text-xs font-bold text-white hover:bg-brand-900 disabled:opacity-50 dark:bg-brand-600"
            >
              {isPending ? 'Guardando...' : 'Guardar empresa'}
            </button>
          </form>

          {seleccionada && (
            <form
              action={(fd) => runAction(() => agregarAliasEmpresaAction(fd))}
              className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-xs dark:border-white/12 dark:bg-brand-900"
            >
              <input type="hidden" name="empresaId" value={seleccionada.id} />
              <h3 className="text-sm font-bold">Aliases para importador ({seleccionada.nombre})</h3>
              <p className="mt-1 text-xs text-neutral-500">
                Nombres alternativos que aparecen en planillas históricas (ej: siglas o razón social
                abreviada).
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {seleccionada.aliases.map((a) => (
                  <span
                    key={a}
                    className="rounded-full bg-brand-100 px-3 py-1 text-xs font-bold text-brand-800 dark:bg-brand-800 dark:text-brand-100"
                  >
                    {a}
                  </span>
                ))}
              </div>
              <div className="mt-3 flex gap-2 max-w-md">
                <input
                  name="alias"
                  required
                  placeholder="Nuevo alias..."
                  className="h-9 flex-1 rounded-xl border border-neutral-300 px-3 text-sm dark:border-white/15 dark:bg-brand-950"
                />
                <button
                  type="submit"
                  disabled={isPending}
                  className="h-9 rounded-xl bg-brand-700 px-4 text-xs font-bold text-white"
                >
                  Agregar alias
                </button>
              </div>
            </form>
          )}

          <input
            type="search"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar empresa por nombre, razón social, CUIT o alias..."
            className="h-10 w-full max-w-md rounded-xl border border-neutral-300 bg-white px-3 text-sm dark:border-white/15 dark:bg-brand-900"
          />

          <div className="overflow-x-auto rounded-2xl border border-neutral-200 bg-white shadow-xs dark:border-white/12 dark:bg-brand-900">
            <table className="min-w-full divide-y divide-neutral-200 text-sm dark:divide-white/10">
              <thead className="bg-neutral-50 text-left text-xs font-bold uppercase text-neutral-500 dark:bg-brand-950/60 dark:text-neutral-400">
                <tr>
                  <th className="px-4 py-3">Empresa</th>
                  <th className="px-4 py-3">CUIT</th>
                  <th className="px-4 py-3">Localidad</th>
                  <th className="px-4 py-3">Cierre</th>
                  <th className="px-4 py-3">Aliases</th>
                  <th className="px-4 py-3 text-right">Acción</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100 dark:divide-white/10">
                {filtradas.map((e) => (
                  <tr key={e.id}>
                    <td className="px-4 py-3">
                      <span className="block font-bold text-neutral-900 dark:text-white">
                        {e.nombre}
                      </span>
                      {e.razon_social && (
                        <span className="block text-xs text-neutral-500">{e.razon_social}</span>
                      )}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs">{e.cuit ?? '—'}</td>
                    <td className="px-4 py-3 text-xs">{e.localidad ?? '—'}</td>
                    <td className="px-4 py-3 text-xs">
                      Día {e.cierre_dia}
                      {e.cierreAConfirmar && (
                        <span className="ml-1.5 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800">
                          A confirmar
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs text-neutral-500">
                      {e.aliases.join(', ') || '—'}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => setSeleccionada(e)}
                        className="rounded-lg border border-brand-300 px-3 py-1 text-xs font-bold text-brand-800 hover:bg-brand-50 dark:border-brand-700 dark:text-brand-200"
                      >
                        Editar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'importar' && (
        <form
          action={(fd) => runAction(() => importarEmpresasAction(fd))}
          className="max-w-xl rounded-2xl border border-neutral-200 bg-white p-6 shadow-xs space-y-4 dark:border-white/12 dark:bg-brand-900"
        >
          <h2 className="text-base font-bold">Importar empresas desde planilla Excel o CSV</h2>
          <p className="text-xs text-neutral-500">
            Columnas reconocidas: Nombre, Razón Social, CUIT, Domicilio, Localidad, Cierre,
            Depósito. Si la empresa ya existe por nombre, actualiza sus datos.
          </p>
          <input
            type="file"
            name="archivo"
            required
            accept=".xlsx,.csv,.txt"
            className="block w-full text-xs text-neutral-600 file:mr-3 file:rounded-lg file:border-0 file:bg-brand-100 file:px-3 file:py-2 file:text-xs file:font-bold file:text-brand-800"
          />
          <button
            type="submit"
            disabled={isPending}
            className="h-10 rounded-xl bg-brand-800 px-5 text-xs font-bold text-white"
          >
            {isPending ? 'Procesando...' : 'Importar empresas'}
          </button>
        </form>
      )}

      {tab === 'feriados' && (
        <div className="space-y-4 max-w-2xl">
          <form
            action={(fd) => runAction(() => agregarFeriadoAction(fd))}
            className="flex flex-wrap gap-3 rounded-2xl border border-neutral-200 bg-white p-5 shadow-xs dark:border-white/12 dark:bg-brand-900"
          >
            <input
              type="date"
              name="fecha"
              required
              className="h-10 rounded-xl border border-neutral-300 px-3 text-sm dark:border-white/15 dark:bg-brand-950"
            />
            <input
              name="descripcion"
              placeholder="Motivo del feriado"
              required
              className="h-10 flex-1 rounded-xl border border-neutral-300 px-3 text-sm dark:border-white/15 dark:bg-brand-950"
            />
            <button
              type="submit"
              disabled={isPending}
              className="h-10 rounded-xl bg-brand-800 px-4 text-xs font-bold text-white"
            >
              Agregar feriado
            </button>
          </form>

          <div className="divide-y divide-neutral-100 rounded-2xl border border-neutral-200 bg-white dark:divide-white/10 dark:border-white/12 dark:bg-brand-900">
            {feriados.map((f) => (
              <div key={f.fecha} className="flex items-center justify-between px-4 py-3 text-sm">
                <div>
                  <span className="font-mono font-bold">{f.fecha}</span>
                  <span className="ml-3 text-neutral-600 dark:text-neutral-300">
                    {f.descripcion}
                  </span>
                </div>
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() => runAction(() => eliminarFeriadoAction(f.fecha))}
                  className="text-xs font-bold text-red-700 hover:underline dark:text-red-300"
                >
                  Quitar
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
