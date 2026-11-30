"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { supabase } from "@/src/lib/supabase";

export const ROL_ADMINISTRADOR = 1;
export const ROL_EDITOR = 2;

// Valida sesion, cuenta activa y rol antes de mostrar una pantalla interna.
// Es un control de la interfaz: no reemplaza los permisos de la base de datos.
export function useControlAcceso(rolesPermitidos: readonly number[], rutaSinPermiso: string) {
  const router = useRouter();
  const pathname = usePathname();
  const [autorizado, setAutorizado] = useState(false);

  useEffect(() => {
    let vigente = true;
    const irAlLogin = () => router.replace(`/login?redirect=${encodeURIComponent(pathname)}`);

    const rechazar = (redirigir: () => void) => {
      setAutorizado(false);
      redirigir();
    };

    async function verificar() {
      try {
        // getUser valida el token contra Supabase; getSession solo lee lo guardado en el navegador
        const { data: { user } } = await supabase.auth.getUser();
        if (!vigente) return;
        if (!user) return rechazar(irAlLogin);

        const { data: perfil, error } = await supabase
          .from("usuario")
          .select("rol_id, activo")
          .eq("id", user.id)
          .single();
        if (!vigente) return;

        if (error || !perfil?.activo || !rolesPermitidos.includes(perfil.rol_id)) {
          return rechazar(() => router.replace(rutaSinPermiso));
        }

        setAutorizado(true);
      } catch {
        // Ante cualquier falla no se muestra la pantalla
        if (vigente) rechazar(() => router.replace("/"));
      }
    }

    // Se vuelve a validar en cada cambio de ruta
    verificar();

    const { data: listener } = supabase.auth.onAuthStateChange((evento) => {
      if (evento === "SIGNED_OUT") rechazar(irAlLogin);
    });

    return () => {
      vigente = false;
      listener.subscription.unsubscribe();
    };
  }, [pathname, router, rolesPermitidos, rutaSinPermiso]);

  return autorizado;
}
