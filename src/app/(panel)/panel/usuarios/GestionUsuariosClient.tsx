'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';

import {
  asignarRolPanelAction,
  crearUsuarioConAccesoAction,
  quitarRolPanelAction,
  restablecerMfaUsuarioAction,
  setCapacidadRolPanelAction,
} from './actions';

export interface AsignacionRolItem {
  id: string;
  usuario_id: string;
  rol: string;
  comercio_id: string | null;
  sucursal_id: string | null;
  empresa_id: string | null;
  activo: boolean;
  created_at: string;
  perfil: { nombre: string; apellido: string; dni: string | null } | null;
  comercioNombre: string | null;
  empresaNombre: string | null;
}

export interface PerfilItem {
  id: string;
  nombre: string;
  apellido: string;
  dni: string | null;
}

export interface RolDef {
  codigo: string;
  nombre: string;
  descripcion: string | null;
}

export interface CapacidadDef {
  codigo: string;
  descripcion: string;
}

interface GestionUsuariosClientProps {
  asignaciones: AsignacionRolItem[];
  perfiles: PerfilItem[];
  roles: RolDef[];
  capacidades: CapacidadDef[];
  matrizRoles: Array<{ rol: string; capacidad: string }>;
  empresas: Array<{ id: string; nombre: string }>;
  comercios: Array<{ id: string; nombre_fantasia: string }>;
  puedeEditarMatriz: boolean;
  puedeGestionarUsuarios: boolean;
  esSuperAdmin: boolean;
}

export function GestionUsuariosClient({
  asignaciones,
  perfiles,
  roles,
  capacidades,
  matrizRoles,
  empresas,
  comercios,
  puedeEditarMatriz,
  puedeGestionarUsuarios,
  esSuperAdmin,
}: GestionUsuariosClientProps) {
  const router = useRouter();
  const [tab, setTab] = useState<'asignaciones' | 'nuevo' | 'matriz'>(
    puedeGestionarUsuarios ? 'asignaciones' : 'matriz',
  );
  const [filtroRol, setFiltroRol] = useState('');
  const [busqueda, setBusqueda] = useState('');
  const [isPending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<{ tipo: 'ok' | 'error'; texto: string } | null>(null);
  const [claveNueva, setClaveNueva] = useState<{
    claveTemporal: string;
    whatsappUrl?: string;
  } | null>(null);

  // Assign existing user form state
  const [rolSel, setRolSel] = useState('');
  const [rolCrear, setRolCrear] = useState('secretaria');
  const [usuarioResetMfa, setUsuarioResetMfa] = useState<{
    usuarioId: string;
    nombre: string;
  } | null>(null);

  const mapaCapacidad = new Set(matrizRoles.map((r) => `${r.rol}::${r.capacidad}`));

  const filtradas = asignaciones.filter((a) => {
    if (filtroRol && a.rol !== filtroRol) return false;
    if (busqueda.trim()) {
      const q = busqueda.trim().toLowerCase();
      const nombreCompleto = `${a.perfil?.nombre ?? ''} ${a.perfil?.apellido ?? ''}`.toLowerCase();
      const dni = a.perfil?.dni ?? '';
      return (
        nombreCompleto.includes(q) ||
        dni.includes(q) ||
        a.rol.toLowerCase().includes(q) ||
        (a.empresaNombre?.toLowerCase().includes(q) ?? false) ||
        (a.comercioNombre?.toLowerCase().includes(q) ?? false)
      );
    }
    return true;
  });

  function handleAsignarRol(formData: FormData) {
    setFeedback(null);
    startTransition(async () => {
      const res = await asignarRolPanelAction(formData);
      setFeedback({ tipo: res.ok ? 'ok' : 'error', texto: res.mensaje });
      if (res.ok) router.refresh();
    });
  }

  function handleQuitarRol(id: string) {
    setFeedback(null);
    startTransition(async () => {
      const res = await quitarRolPanelAction(id);
      setFeedback({ tipo: res.ok ? 'ok' : 'error', texto: res.mensaje });
      if (res.ok) router.refresh();
    });
  }

  function handleCrearUsuario(formData: FormData) {
    setFeedback(null);
    setClaveNueva(null);
    startTransition(async () => {
      const res = await crearUsuarioConAccesoAction(formData);
      setFeedback({ tipo: res.ok ? 'ok' : 'error', texto: res.mensaje });
      if (res.ok && res.claveTemporal) {
        setClaveNueva({
          claveTemporal: res.claveTemporal,
          ...(res.whatsappUrl ? { whatsappUrl: res.whatsappUrl } : {}),
        });
        router.refresh();
      }
    });
  }

  function handleToggleCapacidad(rol: string, capacidad: string, actual: boolean) {
    setFeedback(null);
    startTransition(async () => {
      const res = await setCapacidadRolPanelAction(rol, capacidad, !actual);
      setFeedback({ tipo: res.ok ? 'ok' : 'error', texto: res.mensaje });
      if (res.ok) router.refresh();
    });
  }

  function handleConfirmarResetMfa() {
    if (!usuarioResetMfa) return;
    setFeedback(null);
    const targetId = usuarioResetMfa.usuarioId;
    startTransition(async () => {
      const res = await restablecerMfaUsuarioAction(targetId);
      setFeedback({ tipo: res.ok ? 'ok' : 'error', texto: res.mensaje });
      setUsuarioResetMfa(null);
      if (res.ok) router.refresh();
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2 border-b border-neutral-200 pb-3 dark:border-white/10">
        {puedeGestionarUsuarios && (
          <>
            <button
              type="button"
              onClick={() => setTab('asignaciones')}
              className={`rounded-xl px-4 py-2 text-xs font-bold transition-colors ${
                tab === 'asignaciones'
                  ? 'bg-brand-800 text-white dark:bg-brand-600'
                  : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200 dark:bg-white/10 dark:text-neutral-200'
              }`}
            >
              Roles Asignados ({asignaciones.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('nuevo')}
              className={`rounded-xl px-4 py-2 text-xs font-bold transition-colors ${
                tab === 'nuevo'
                  ? 'bg-brand-800 text-white dark:bg-brand-600'
                  : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200 dark:bg-white/10 dark:text-neutral-200'
              }`}
            >
              Alta de Usuario / Empresa
            </button>
          </>
        )}
        <button
          type="button"
          onClick={() => setTab('matriz')}
          className={`rounded-xl px-4 py-2 text-xs font-bold transition-colors ${
            tab === 'matriz'
              ? 'bg-brand-800 text-white dark:bg-brand-600'
              : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200 dark:bg-white/10 dark:text-neutral-200'
          }`}
        >
          Matriz de Capacidades ({roles.length} roles)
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

      {claveNueva && (
        <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950 dark:border-amber-700/50 dark:bg-amber-950/30 dark:text-amber-100">
          <p className="font-bold">Clave temporal generada (copiala ahora):</p>
          <p className="mt-1 font-mono text-base font-black">{claveNueva.claveTemporal}</p>
          {claveNueva.whatsappUrl && (
            <a
              href={claveNueva.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-flex rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-800"
            >
              Enviar acceso por WhatsApp ↗
            </a>
          )}
        </div>
      )}

      {tab === 'asignaciones' && puedeGestionarUsuarios && (
        <div className="space-y-6">
          <form
            action={handleAsignarRol}
            className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-xs dark:border-white/12 dark:bg-brand-900"
          >
            <h2 className="text-sm font-bold text-neutral-900 dark:text-white">
              Asignar rol a usuario existente
            </h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <select
                name="usuarioId"
                required
                className="h-10 rounded-xl border border-neutral-300 bg-white px-3 text-sm dark:border-white/15 dark:bg-brand-950"
              >
                <option value="">Seleccioná persona...</option>
                {perfiles.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.apellido}, {p.nombre} {p.dni ? `(${p.dni})` : ''}
                  </option>
                ))}
              </select>

              <select
                name="rol"
                required
                value={rolSel}
                onChange={(e) => setRolSel(e.target.value)}
                className="h-10 rounded-xl border border-neutral-300 bg-white px-3 text-sm dark:border-white/15 dark:bg-brand-950"
              >
                <option value="">Seleccioná rol...</option>
                {roles.map((r) => (
                  <option key={r.codigo} value={r.codigo}>
                    {r.nombre} ({r.codigo})
                  </option>
                ))}
              </select>

              {rolSel === 'empresa' ? (
                <select
                  name="empresaId"
                  required
                  className="h-10 rounded-xl border border-neutral-300 bg-white px-3 text-sm dark:border-white/15 dark:bg-brand-950"
                >
                  <option value="">Seleccioná empresa...</option>
                  {empresas.map((emp) => (
                    <option key={emp.id} value={emp.id}>
                      {emp.nombre}
                    </option>
                  ))}
                </select>
              ) : (
                <select
                  name="comercioId"
                  className="h-10 rounded-xl border border-neutral-300 bg-white px-3 text-sm dark:border-white/15 dark:bg-brand-950"
                >
                  <option value="">Sin comercio asociado</option>
                  {comercios.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nombre_fantasia}
                    </option>
                  ))}
                </select>
              )}

              <button
                type="submit"
                disabled={isPending}
                className="h-10 rounded-xl bg-brand-800 px-4 text-xs font-bold text-white hover:bg-brand-900 disabled:opacity-50 dark:bg-brand-600"
              >
                {isPending ? 'Guardando...' : 'Asignar rol'}
              </button>
            </div>
          </form>

          <div className="flex flex-wrap gap-3">
            <input
              type="search"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Buscar por nombre, DNI, empresa o comercio..."
              className="h-10 w-full max-w-sm rounded-xl border border-neutral-300 bg-white px-3 text-sm dark:border-white/15 dark:bg-brand-900"
            />
            <select
              value={filtroRol}
              onChange={(e) => setFiltroRol(e.target.value)}
              className="h-10 rounded-xl border border-neutral-300 bg-white px-3 text-sm dark:border-white/15 dark:bg-brand-900"
            >
              <option value="">Todos los roles</option>
              {roles.map((r) => (
                <option key={r.codigo} value={r.codigo}>
                  {r.nombre}
                </option>
              ))}
            </select>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-neutral-200 bg-white shadow-xs dark:border-white/12 dark:bg-brand-900">
            <table className="min-w-full divide-y divide-neutral-200 text-sm dark:divide-white/10">
              <thead className="bg-neutral-50 text-left text-xs font-bold uppercase text-neutral-500 dark:bg-brand-950/60 dark:text-neutral-400">
                <tr>
                  <th className="px-4 py-3">Usuario</th>
                  <th className="px-4 py-3">DNI</th>
                  <th className="px-4 py-3">Rol</th>
                  <th className="px-4 py-3">Ámbito</th>
                  <th className="px-4 py-3 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100 dark:divide-white/10">
                {filtradas.map((a) => (
                  <tr key={a.id}>
                    <td className="px-4 py-3 font-semibold text-neutral-900 dark:text-white">
                      {a.perfil ? `${a.perfil.apellido}, ${a.perfil.nombre}` : a.usuario_id}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs">{a.perfil?.dni ?? '—'}</td>
                    <td className="px-4 py-3">
                      <span className="rounded-full bg-brand-100 px-2.5 py-0.5 text-xs font-bold text-brand-800 dark:bg-brand-800 dark:text-brand-100">
                        {a.rol}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-neutral-600 dark:text-neutral-300">
                      {a.empresaNombre ?? a.comercioNombre ?? 'Mutual (global)'}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex flex-wrap items-center justify-end gap-2">
                        {esSuperAdmin && (
                          <button
                            type="button"
                            disabled={isPending}
                            onClick={() =>
                              setUsuarioResetMfa({
                                usuarioId: a.usuario_id,
                                nombre: a.perfil
                                  ? `${a.perfil.apellido}, ${a.perfil.nombre}`
                                  : a.usuario_id,
                              })
                            }
                            className="rounded-lg border border-amber-300 px-2.5 py-1 text-xs font-semibold text-amber-800 hover:bg-amber-50 disabled:opacity-50 dark:border-amber-700/50 dark:text-amber-300 dark:hover:bg-amber-950/30 cursor-pointer"
                          >
                            Restablecer segundo factor
                          </button>
                        )}
                        <button
                          type="button"
                          disabled={isPending}
                          onClick={() => handleQuitarRol(a.id)}
                          className="rounded-lg border border-red-200 px-2.5 py-1 text-xs font-bold text-red-700 hover:bg-red-50 disabled:opacity-50 dark:border-red-800/40 dark:text-red-300 cursor-pointer"
                        >
                          Quitar
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'nuevo' && puedeGestionarUsuarios && (
        <form
          action={handleCrearUsuario}
          className="max-w-2xl rounded-2xl border border-neutral-200 bg-white p-6 shadow-xs space-y-4 dark:border-white/12 dark:bg-brand-900"
        >
          <div>
            <h2 className="text-base font-bold text-neutral-900 dark:text-white">
              Alta de cuenta de acceso por DNI
            </h2>
            <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
              Crea el acceso interno con clave temporal y cambio obligatorio al primer ingreso
              (incluye usuarios de Empresa y personal de la Mutual).
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-bold text-neutral-700 dark:text-neutral-200">
                DNI (sin puntos)
              </label>
              <input
                name="dni"
                required
                pattern="\d{6,9}"
                className="mt-1 h-10 w-full rounded-xl border border-neutral-300 px-3 text-sm dark:border-white/15 dark:bg-brand-950"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-neutral-700 dark:text-neutral-200">
                Teléfono WhatsApp (opcional)
              </label>
              <input
                name="telefono"
                placeholder="2914000000"
                className="mt-1 h-10 w-full rounded-xl border border-neutral-300 px-3 text-sm dark:border-white/15 dark:bg-brand-950"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-neutral-700 dark:text-neutral-200">
                Nombre
              </label>
              <input
                name="nombre"
                required
                className="mt-1 h-10 w-full rounded-xl border border-neutral-300 px-3 text-sm dark:border-white/15 dark:bg-brand-950"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-neutral-700 dark:text-neutral-200">
                Apellido
              </label>
              <input
                name="apellido"
                required
                className="mt-1 h-10 w-full rounded-xl border border-neutral-300 px-3 text-sm dark:border-white/15 dark:bg-brand-950"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-bold text-neutral-700 dark:text-neutral-200">
                Rol
              </label>
              <select
                name="rol"
                value={rolCrear}
                onChange={(e) => setRolCrear(e.target.value)}
                className="mt-1 h-10 w-full rounded-xl border border-neutral-300 px-3 text-sm dark:border-white/15 dark:bg-brand-950"
              >
                {roles
                  .filter((r) => r.codigo !== 'afiliado')
                  .map((r) => (
                    <option key={r.codigo} value={r.codigo}>
                      {r.nombre} ({r.codigo})
                    </option>
                  ))}
              </select>
            </div>

            {rolCrear === 'empresa' && (
              <div>
                <label className="block text-xs font-bold text-neutral-700 dark:text-neutral-200">
                  Empresa asignada
                </label>
                <select
                  name="empresaId"
                  required
                  className="mt-1 h-10 w-full rounded-xl border border-neutral-300 px-3 text-sm dark:border-white/15 dark:bg-brand-950"
                >
                  <option value="">Seleccioná empresa...</option>
                  {empresas.map((emp) => (
                    <option key={emp.id} value={emp.id}>
                      {emp.nombre}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {(rolCrear === 'admin_comercio' || rolCrear === 'vendedor') && (
              <div>
                <label className="block text-xs font-bold text-neutral-700 dark:text-neutral-200">
                  Comercio asignado
                </label>
                <select
                  name="comercioId"
                  required
                  className="mt-1 h-10 w-full rounded-xl border border-neutral-300 px-3 text-sm dark:border-white/15 dark:bg-brand-950"
                >
                  <option value="">Seleccioná comercio...</option>
                  {comercios.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nombre_fantasia}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={isPending}
            className="h-11 rounded-xl bg-brand-800 px-5 text-sm font-bold text-white hover:bg-brand-900 disabled:opacity-50 dark:bg-brand-600"
          >
            {isPending ? 'Creando usuario...' : 'Crear usuario y generar clave temporal'}
          </button>
        </form>
      )}

      {tab === 'matriz' && (
        <div className="overflow-x-auto rounded-2xl border border-neutral-200 bg-white shadow-xs dark:border-white/12 dark:bg-brand-900">
          <table className="min-w-full divide-y divide-neutral-200 text-xs dark:divide-white/10">
            <thead className="bg-neutral-50 text-left font-bold uppercase text-neutral-500 dark:bg-brand-950/60 dark:text-neutral-400">
              <tr>
                <th className="sticky left-0 bg-neutral-50 px-4 py-3 dark:bg-brand-950">
                  Capacidad
                </th>
                {roles.map((r) => (
                  <th key={r.codigo} className="px-3 py-3 text-center whitespace-nowrap">
                    {r.nombre}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 dark:divide-white/10">
              {capacidades.map((cap) => (
                <tr key={cap.codigo}>
                  <td className="sticky left-0 bg-white px-4 py-2.5 dark:bg-brand-900">
                    <span className="block font-mono font-bold text-neutral-900 dark:text-white">
                      {cap.codigo}
                    </span>
                    <span className="block text-[11px] text-neutral-500">{cap.descripcion}</span>
                  </td>
                  {roles.map((r) => {
                    const tiene = mapaCapacidad.has(`${r.codigo}::${cap.codigo}`);
                    const protegido = r.codigo === 'super_admin' || !puedeEditarMatriz;
                    return (
                      <td key={r.codigo} className="px-3 py-2 text-center">
                        <input
                          type="checkbox"
                          checked={tiene}
                          disabled={protegido || isPending}
                          aria-label={`${r.codigo} ${cap.codigo}`}
                          onChange={() => handleToggleCapacidad(r.codigo, cap.codigo, tiene)}
                          className="h-4 w-4 rounded border-neutral-300 text-brand-700 disabled:opacity-50"
                        />
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {usuarioResetMfa && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-reset-mfa-titulo"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
        >
          <div className="w-full max-w-md space-y-4 rounded-2xl border border-neutral-200 bg-white p-6 shadow-xl dark:border-white/12 dark:bg-brand-900">
            <h3
              id="modal-reset-mfa-titulo"
              className="text-base font-bold text-neutral-900 dark:text-white"
            >
              ¿Restablecer segundo factor?
            </h3>
            <p className="text-sm leading-relaxed text-neutral-600 dark:text-neutral-300">
              Se eliminarán los dispositivos autenticadores y códigos de recuperación de{' '}
              <strong className="font-semibold text-neutral-900 dark:text-white">
                {usuarioResetMfa.nombre}
              </strong>
              . Esta acción queda registrada en la auditoría y en su próximo ingreso deberá volver a
              configurar el segundo factor.
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                disabled={isPending}
                onClick={() => setUsuarioResetMfa(null)}
                className="h-10 rounded-xl border border-neutral-300 px-4 text-xs font-semibold text-neutral-700 hover:bg-neutral-100 dark:border-white/15 dark:text-neutral-200 dark:hover:bg-white/10 cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={isPending}
                onClick={handleConfirmarResetMfa}
                className="h-10 rounded-xl bg-amber-600 px-4 text-xs font-bold text-white hover:bg-amber-700 disabled:opacity-50 cursor-pointer"
              >
                {isPending ? 'Restableciendo…' : 'Confirmar restablecimiento'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
