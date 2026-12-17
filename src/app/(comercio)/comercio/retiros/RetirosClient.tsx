'use client';

import Image from 'next/image';
import { useState, useTransition } from 'react';

import { pesos } from '@/lib/formato';
import {
  confirmarEntregaOperacionAction,
  listarPendientesRetiroAction,
  obtenerIdentidadRetiroAction,
  validarIdentidadRetiroAction,
} from './actions';

export interface PendienteRetiroItem {
  operacion_id: string;
  numero: number;
  tipo: string;
  afiliado_nombre: string;
  afiliado_apellido: string;
  monto_autorizado_centavos: number;
  sucursal_nombre?: string;
  autorizado_en?: string;
}

export function RetirosClient({ iniciales }: { iniciales: PendienteRetiroItem[] }) {
  const [lista, setLista] = useState<PendienteRetiroItem[]>(iniciales);
  const [seleccionada, setSeleccionada] = useState<PendienteRetiroItem | null>(null);
  const [identidad, setIdentidad] = useState<{
    nombre: string;
    apellido: string;
    estado: string;
    fotoUrl: string | null;
  } | null>(null);
  const [identidadValidada, setIdentidadValidada] = useState(false);
  const [dni, setDni] = useState('');
  const [montoFinalPesos, setMontoFinalPesos] = useState('');
  const [ticketNumero, setTicketNumero] = useState('');
  const [ticketFile, setTicketFile] = useState<File | null>(null);
  const [facturaNumero, setFacturaNumero] = useState('');
  const [facturaFecha, setFacturaFecha] = useState(() => new Date().toISOString().slice(0, 10));
  const [facturaImportePesos, setFacturaImportePesos] = useState('');
  const [facturaFile, setFacturaFile] = useState<File | null>(null);
  const [mensaje, setMensaje] = useState<{ ok: boolean; texto: string } | null>(null);
  const [pendiente, startTransition] = useTransition();

  const abrirRetiro = (item: PendienteRetiroItem) => {
    setSeleccionada(item);
    setIdentidad(null);
    setIdentidadValidada(false);
    setDni('');
    setMensaje(null);

    startTransition(async () => {
      const res = await obtenerIdentidadRetiroAction(item.operacion_id);
      if (res.ok && res.nombre && res.apellido) {
        setIdentidad({
          nombre: res.nombre,
          apellido: res.apellido,
          estado: res.estado ?? 'activo',
          fotoUrl: res.fotoUrl ?? null,
        });
      } else if (res.mensaje) {
        setMensaje({ ok: false, texto: res.mensaje });
      }
    });
  };

  const validarDni = (e: React.FormEvent) => {
    e.preventDefault();
    if (!seleccionada) return;
    setMensaje(null);

    startTransition(async () => {
      const res = await validarIdentidadRetiroAction({
        operacionId: seleccionada.operacion_id,
        dni,
      });
      if (!res.ok) {
        setIdentidadValidada(false);
        setMensaje({ ok: false, texto: res.mensaje ?? 'Error al validar DNI.' });
        return;
      }
      setIdentidadValidada(true);
      setMensaje({ ok: true, texto: res.mensaje ?? 'Identidad validada.' });
    });
  };

  const facturaCompleta =
    facturaNumero.trim() !== '' &&
    facturaFecha.trim() !== '' &&
    facturaImportePesos.trim() !== '' &&
    facturaFile !== null;

  const confirmarEntrega = (e: React.FormEvent) => {
    e.preventDefault();
    if (!seleccionada || !identidadValidada) return;

    startTransition(async () => {
      const fd = new FormData();
      fd.set('operacionId', seleccionada.operacion_id);
      fd.set('tipo', seleccionada.tipo);
      fd.set('facturaNumero', facturaNumero);
      fd.set('facturaFecha', facturaFecha);
      fd.set('facturaImportePesos', facturaImportePesos);
      if (facturaFile) fd.set('facturaArchivo', facturaFile);
      if (seleccionada.tipo === 'orden_consumo') {
        fd.set('montoFinalPesos', montoFinalPesos);
        fd.set('ticketNumero', ticketNumero);
        if (ticketFile) fd.set('ticketArchivo', ticketFile);
      }

      const res = await confirmarEntregaOperacionAction(fd);
      setMensaje({ ok: res.ok, texto: res.mensaje });

      if (res.ok) {
        setSeleccionada(null);
        setIdentidadValidada(false);
        const recarga = await listarPendientesRetiroAction();
        if (recarga.ok && recarga.items) {
          setLista(recarga.items as PendienteRetiroItem[]);
        }
      }
    });
  };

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

      {/* Lista de pendientes */}
      {!seleccionada ? (
        <div className="space-y-3">
          {lista.length === 0 ? (
            <div className="rounded-2xl border border-neutral-200 bg-white p-10 text-center text-sm text-neutral-600 dark:border-white/12 dark:bg-brand-900 dark:text-neutral-300">
              No hay operaciones autorizadas pendientes de retiro en este momento.
            </div>
          ) : (
            lista.map((item) => (
              <div
                key={item.operacion_id}
                className="flex flex-col justify-between gap-3 rounded-2xl border border-neutral-200 bg-white p-5 sm:flex-row sm:items-center dark:border-white/12 dark:bg-brand-900"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-brand-700 font-tabular dark:text-accent-400">
                      Op. #{item.numero}
                    </span>
                    <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
                      {item.tipo === 'orden_consumo' ? 'Orden por monto' : 'Retiro habilitado'}
                    </span>
                  </div>
                  <h2 className="mt-1 text-base font-bold text-neutral-900 dark:text-white">
                    {item.afiliado_apellido}, {item.afiliado_nombre}
                  </h2>
                  <p className="text-xs text-neutral-500 font-tabular dark:text-neutral-400">
                    Monto autorizado: {pesos(item.monto_autorizado_centavos)}
                    {item.sucursal_nombre ? ` · ${item.sucursal_nombre}` : ''}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => abrirRetiro(item)}
                  className="inline-flex h-12 items-center justify-center rounded-xl bg-brand-700 px-5 text-xs font-bold text-white hover:bg-brand-800 cursor-pointer"
                >
                  Gestionar retiro
                </button>
              </div>
            ))
          )}
        </div>
      ) : (
        <div className="rounded-2xl border border-neutral-200 bg-white p-6 space-y-6 dark:border-white/12 dark:bg-brand-900">
          <div className="flex items-center justify-between border-b border-neutral-100 pb-4 dark:border-white/10">
            <div>
              <h2 className="text-lg font-bold text-neutral-900 dark:text-white">
                Op. #{seleccionada.numero} · Autorizado{' '}
                {pesos(seleccionada.monto_autorizado_centavos)}
              </h2>
              <p className="text-xs text-neutral-500 dark:text-neutral-400">
                {seleccionada.tipo === 'orden_consumo'
                  ? 'Orden de compra por monto'
                  : 'Operación financiada'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSeleccionada(null)}
              className="text-xs font-semibold text-neutral-600 underline dark:text-neutral-300 cursor-pointer"
            >
              Volver a la lista
            </button>
          </div>

          {identidad && (
            <div className="flex items-center gap-4 rounded-xl bg-neutral-50 p-4 dark:bg-brand-950">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white">
                {identidad.fotoUrl ? (
                  <Image
                    src={identidad.fotoUrl}
                    alt={`${identidad.nombre} ${identidad.apellido}`}
                    width={56}
                    height={56}
                    unoptimized
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span className="text-sm font-bold text-brand-700">
                    {identidad.nombre.charAt(0)}
                    {identidad.apellido.charAt(0)}
                  </span>
                )}
              </div>
              <div>
                <p className="text-base font-bold text-neutral-900 dark:text-white">
                  {identidad.apellido}, {identidad.nombre}
                </p>
                <p className="text-xs text-neutral-600 dark:text-neutral-400">
                  Estado: {identidad.estado}
                </p>
              </div>
            </div>
          )}

          {/* 1. Validar DNI */}
          <form onSubmit={validarDni} className="space-y-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-400">
              1. Validar DNI de quien retira
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                inputMode="numeric"
                required
                disabled={identidadValidada}
                value={dni}
                onChange={(e) => setDni(e.target.value.replace(/\D/g, ''))}
                placeholder="Ingresá DNI del titular o familiar habilitado"
                className="h-12 flex-1 rounded-xl border border-neutral-300 bg-white px-3 text-sm dark:border-white/15 dark:bg-brand-950 dark:text-white"
              />
              <button
                type="submit"
                disabled={pendiente || identidadValidada || dni.length < 6}
                className="inline-flex h-12 items-center rounded-xl bg-brand-700 px-5 text-xs font-bold text-white hover:bg-brand-800 disabled:opacity-50 cursor-pointer"
              >
                {identidadValidada ? 'Identidad OK' : 'Validar DNI'}
              </button>
            </div>
          </form>

          {/* 2. Factura obligatoria (y monto/ticket si es orden por monto) */}
          <form
            onSubmit={confirmarEntrega}
            className="space-y-4 border-t border-neutral-100 pt-4 dark:border-white/10"
          >
            <p className="text-xs font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-400">
              2. Factura obligatoria y cierre de entrega
            </p>

            {seleccionada.tipo === 'orden_consumo' && (
              <div className="grid grid-cols-1 gap-3 rounded-xl border border-brand-200 bg-brand-50 p-4 sm:grid-cols-3 dark:border-brand-700 dark:bg-brand-950">
                <div>
                  <label className="mb-1 block text-xs font-semibold">Monto gastado ($)</label>
                  <input
                    type="text"
                    required
                    value={montoFinalPesos}
                    onChange={(e) => setMontoFinalPesos(e.target.value)}
                    placeholder="Ej: 85000"
                    className="h-11 w-full rounded-xl border border-neutral-300 bg-white px-3 text-sm dark:border-white/15 dark:bg-brand-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">Número de ticket</label>
                  <input
                    type="text"
                    required
                    value={ticketNumero}
                    onChange={(e) => setTicketNumero(e.target.value)}
                    className="h-11 w-full rounded-xl border border-neutral-300 bg-white px-3 text-sm dark:border-white/15 dark:bg-brand-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">Foto del ticket</label>
                  <input
                    type="file"
                    accept="image/*,application/pdf"
                    required
                    onChange={(e) => setTicketFile(e.target.files?.[0] ?? null)}
                    className="block w-full text-xs"
                  />
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                  Número de factura *
                </label>
                <input
                  type="text"
                  required
                  value={facturaNumero}
                  onChange={(e) => setFacturaNumero(e.target.value)}
                  placeholder="0001-00001234"
                  className="h-12 w-full rounded-xl border border-neutral-300 bg-white px-3 text-sm dark:border-white/15 dark:bg-brand-950 dark:text-white"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                  Fecha de factura *
                </label>
                <input
                  type="date"
                  required
                  value={facturaFecha}
                  onChange={(e) => setFacturaFecha(e.target.value)}
                  className="h-12 w-full rounded-xl border border-neutral-300 bg-white px-3 text-sm dark:border-white/15 dark:bg-brand-950 dark:text-white"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                  Importe facturado ($) *
                </label>
                <input
                  type="text"
                  required
                  value={facturaImportePesos}
                  onChange={(e) => setFacturaImportePesos(e.target.value)}
                  placeholder="Ej: 150000"
                  className="h-12 w-full rounded-xl border border-neutral-300 bg-white px-3 text-sm dark:border-white/15 dark:bg-brand-950 dark:text-white"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                  Foto o PDF de la factura *
                </label>
                <input
                  type="file"
                  accept="image/*,application/pdf"
                  required
                  onChange={(e) => setFacturaFile(e.target.files?.[0] ?? null)}
                  className="block w-full text-xs text-neutral-600 file:mr-3 file:h-11 file:rounded-xl file:border-0 file:bg-brand-50 file:px-4 file:text-xs file:font-semibold file:text-brand-700 dark:text-neutral-300"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={pendiente || !identidadValidada || !facturaCompleta}
              className="inline-flex h-12 w-full items-center justify-center rounded-xl bg-emerald-600 px-6 text-sm font-bold text-white hover:bg-emerald-700 disabled:opacity-50 cursor-pointer"
            >
              {seleccionada.tipo === 'orden_consumo'
                ? 'Registrar uso y confirmar entrega'
                : 'Confirmar entrega'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
