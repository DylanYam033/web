import { createClient } from '@supabase/supabase-js';
import type { Perfil } from '../types/solicitud';

// Vite incrusta las VITE_* al compilar: en Vercel deben estar en Settings → Environment Variables
// antes del build. Si faltan, se falla con un mensaje claro en vez de "supabaseUrl is required".
const { VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY, VITE_API_URL } = import.meta.env;
const faltantes = Object.entries({ VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY, VITE_API_URL })
  .filter(([, v]) => !v)
  .map(([k]) => k);
if (faltantes.length) {
  throw new Error(`Faltan variables de entorno en el build: ${faltantes.join(', ')}`);
}

export const supabase = createClient(VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY);

// RLS permite a cada usuario leer su propio perfil.
export async function fetchPerfil(userId: string): Promise<Perfil | null> {
  const { data } = await supabase
    .from('perfiles')
    .select('id, nombre, apartamento, rol')
    .eq('id', userId)
    .maybeSingle();
  return (data as Perfil | null) ?? null;
}
