'use client';

import { useState } from 'react';

const MENSAJE_CORREO = 'Ya existe una cuenta registrada con este correo electrónico.';
const MENSAJE_TELEFONO = 'Ya existe una cuenta registrada con este número de teléfono.';

interface ErroresRegistro {
  correo?: string;
  telefono?: string;
}

interface RespuestaSignUp {
  data: { user: { identities?: unknown[] } | null };
  error: { code?: string; message: string } | null;
}

export function useValidacionRegistro() {
  const [errores, setErrores] = useState<ErroresRegistro>({});

  // Devuelve true si se puede continuar con el registro
  const validarDisponibilidad = async (email: string, telefono: string) => {
    setErrores({});
    try {
      const respuesta = await fetch('/api/registro/disponibilidad', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, telefono }),
      });
      if (!respuesta.ok) return true;

      const { correoRegistrado, telefonoRegistrado } = await respuesta.json();
      setErrores({
        correo: correoRegistrado ? MENSAJE_CORREO : undefined,
        telefono: telefonoRegistrado ? MENSAJE_TELEFONO : undefined,
      });
      return !correoRegistrado && !telefonoRegistrado;
    } catch {
      return true;
    }
  };

  // Con un correo ya registrado, Supabase no devuelve error: responde un usuario sin identidades
  const detectarCorreoDuplicado = ({ data, error }: RespuestaSignUp) => {
    const duplicado =
      error?.code === 'user_already_exists' ||
      /already registered/i.test(error?.message ?? '') ||
      data.user?.identities?.length === 0;

    if (duplicado) setErrores((previos) => ({ ...previos, correo: MENSAJE_CORREO }));
    return duplicado;
  };

  const limpiarError = (campo: keyof ErroresRegistro) => {
    setErrores((previos) => ({ ...previos, [campo]: undefined }));
  };

  return { errores, validarDisponibilidad, detectarCorreoDuplicado, limpiarError };
}
