"use client";

import { useControlAcceso } from "./useControlAcceso";

interface GuardiaAccesoProps {
  rolesPermitidos: readonly number[];
  rutaSinPermiso?: string;
  children: React.ReactNode;
}

// Las paginas hijas no se montan (ni consultan datos) hasta que el acceso es valido
export function GuardiaAcceso({ rolesPermitidos, rutaSinPermiso = "/", children }: GuardiaAccesoProps) {
  const autorizado = useControlAcceso(rolesPermitidos, rutaSinPermiso);

  if (!autorizado) {
    return (
      <div role="status" className="min-h-screen bg-[#FAF7F2] flex items-center justify-center p-6 text-center">
        <p className="text-sm font-semibold text-stone-600">Verificando acceso...</p>
      </div>
    );
  }

  return <>{children}</>;
}
