import { redirect } from 'next/navigation';

import { EmpresaNav } from '@/components/nav/EmpresaNav';
import { requireUsuario, tieneCapacidad } from '@/lib/auth/guardas';
import { ROLES_POR_ZONA, RUTAS_ZONA } from '@/lib/config';

export default async function EmpresaLayout({ children }: { children: React.ReactNode }) {
  const usuario = await requireUsuario();
  const esRolEmpresa = usuario.roles.some((r) => ROLES_POR_ZONA.empresa.includes(r.rol));
  const esSoporteLiquidaciones = tieneCapacidad(usuario, 'liquidaciones.ver');

  if (!esRolEmpresa && !esSoporteLiquidaciones) {
    redirect(RUTAS_ZONA.publico);
  }

  return (
    <div className="min-h-screen bg-neutral-50 text-neutral-900 dark:bg-brand-950 dark:text-neutral-100">
      <EmpresaNav usuario={usuario} />
      <main>{children}</main>
    </div>
  );
}
