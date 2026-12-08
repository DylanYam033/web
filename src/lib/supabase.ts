import { createClient } from '@supabase/supabase-js';
import type { Perfil } from '../types/solicitud';

export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY,
);

// RLS permite a cada usuario leer su propio perfil.
export async function fetchPerfil(userId: string): Promise<Perfil | null> {
  const { data } = await supabase
    .from('perfiles')
    .select('id, nombre, apartamento, rol')
    .eq('id', userId)
    .maybeSingle();
  return (data as Perfil | null) ?? null;
}
