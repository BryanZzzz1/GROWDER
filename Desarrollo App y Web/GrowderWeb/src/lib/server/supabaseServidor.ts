import { createClient } from '@supabase/supabase-js';

// Solo para rutas de servidor. Usa la service role si está configurada; si no, la clave anon.
export function crearSupabaseServidor() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } }
  );
}
