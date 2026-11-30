import { NextResponse } from 'next/server';
import { buscarCuentasRegistradas } from '@/src/lib/server/cuentasRegistradas';

const SIN_VERIFICAR = { correoRegistrado: false, telefonoRegistrado: false };

export async function POST(request: Request) {
  try {
    const { email, telefono } = await request.json();
    if (typeof email !== 'string' || !email.trim()) {
      return NextResponse.json({ error: 'Correo requerido.' }, { status: 400 });
    }

    const resultado = await buscarCuentasRegistradas(email, typeof telefono === 'string' ? telefono : '');
    if (!resultado) {
      console.warn('Registro sin verificar: falta SUPABASE_SERVICE_ROLE_KEY.');
      return NextResponse.json(SIN_VERIFICAR);
    }

    return NextResponse.json(resultado);
  } catch (error) {
    // Si la verificación falla no se bloquea el registro: Supabase sigue validando el correo
    console.error('Error al verificar la disponibilidad del registro:', error);
    return NextResponse.json(SIN_VERIFICAR);
  }
}
