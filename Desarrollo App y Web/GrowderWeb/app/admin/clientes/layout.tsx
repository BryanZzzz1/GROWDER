"use client";

import { GuardiaAcceso } from "@/app/components/acceso/GuardiaAcceso";
import { ROLES_SOLO_ADMINISTRADOR } from "@/app/components/acceso/rolesPorSeccion";

export default function ClientesLayout({ children }: { children: React.ReactNode }) {
  return (
    <GuardiaAcceso rolesPermitidos={ROLES_SOLO_ADMINISTRADOR} rutaSinPermiso="/admin">
      {children}
    </GuardiaAcceso>
  );
}
