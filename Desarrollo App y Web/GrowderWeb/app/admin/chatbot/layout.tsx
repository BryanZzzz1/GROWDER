"use client";

import { GuardiaAcceso } from "@/app/components/acceso/GuardiaAcceso";
import { ROLES_CONFIGURACION_BOT } from "@/app/components/acceso/rolesPorSeccion";

export default function ChatbotLayout({ children }: { children: React.ReactNode }) {
  return (
    <GuardiaAcceso rolesPermitidos={ROLES_CONFIGURACION_BOT} rutaSinPermiso="/admin">
      {children}
    </GuardiaAcceso>
  );
}
