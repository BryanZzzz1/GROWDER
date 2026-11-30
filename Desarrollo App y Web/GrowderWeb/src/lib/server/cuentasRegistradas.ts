import { crearSupabaseServidor } from './supabaseServidor';

const TAMANO_PAGINA = 1000;
const LARGO_TELEFONO = 9;

// Compara solo los 9 dígitos del celular: "+56 9 1234 5678" y "912345678" son el mismo
function normalizarTelefono(valor: unknown) {
  const digitos = String(valor ?? '').replace(/\D/g, '');
  return digitos.length >= LARGO_TELEFONO ? digitos.slice(-LARGO_TELEFONO) : '';
}

// Devuelve null si el servidor no tiene permisos para verificar
export async function buscarCuentasRegistradas(email: string, telefono: string) {
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) return null;

  const supabase = crearSupabaseServidor();
  const correo = email.trim().toLowerCase();
  const numero = normalizarTelefono(telefono);
  let correoRegistrado = false;
  let telefonoRegistrado = false;
  // Cuenta del mismo correo que nunca se confirmó: no bloquea un nuevo intento
  let idSinConfirmar: string | null = null;

  for (let pagina = 1; ; pagina++) {
    const { data, error } = await supabase.auth.admin.listUsers({ page: pagina, perPage: TAMANO_PAGINA });
    if (error) throw error;

    for (const cuenta of data.users) {
      const mismoCorreo = cuenta.email?.toLowerCase() === correo;
      if (mismoCorreo && !cuenta.email_confirmed_at) {
        idSinConfirmar = cuenta.id;
        continue;
      }
      if (mismoCorreo) correoRegistrado = true;
      if (numero && normalizarTelefono(cuenta.user_metadata?.telefono) === numero) telefonoRegistrado = true;
    }

    if (data.users.length < TAMANO_PAGINA) break;
  }

  // El teléfono también puede estar solo en la tabla usuario
  for (let desde = 0; numero && !telefonoRegistrado; desde += TAMANO_PAGINA) {
    const { data, error } = await supabase
      .from('usuario')
      .select('id, telefono')
      .not('telefono', 'is', null)
      .order('id')
      .range(desde, desde + TAMANO_PAGINA - 1);
    if (error) throw error;

    telefonoRegistrado = data.some(
      (fila) => fila.id !== idSinConfirmar && normalizarTelefono(fila.telefono) === numero
    );

    if (data.length < TAMANO_PAGINA) break;
  }

  return { correoRegistrado, telefonoRegistrado };
}
