import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { Session } from '@supabase/supabase-js';
import { fetchPerfil, supabase } from '../lib/supabase';
import type { Perfil } from '../types/solicitud';

interface AuthState {
  session: Session | null;
  perfil: Perfil | null;
  loading: boolean;
  signInAdmin(email: string, password: string): Promise<string | null>;
  signOut(): Promise<void>;
}

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [sessionReady, setSessionReady] = useState(false);
  const [perfilState, setPerfilState] = useState<{ userId: string; perfil: Perfil | null } | null>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setSessionReady(true);
    });
    // No hacer llamadas a Supabase dentro del callback (recomendación de supabase-js)
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, s) => setSession(s));
    return () => subscription.unsubscribe();
  }, []);

  const userId = session?.user.id;

  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    fetchPerfil(userId).then((perfil) => {
      if (!cancelled) setPerfilState({ userId, perfil });
    });
    return () => {
      cancelled = true;
    };
  }, [userId]);

  const perfilLoaded = !userId || perfilState?.userId === userId;
  const perfil = userId && perfilState?.userId === userId ? perfilState.perfil : null;

  async function signInAdmin(email: string, password: string): Promise<string | null> {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      return error.status === 400 ? 'Correo o contraseña incorrectos' : 'No se pudo iniciar sesión. Intenta de nuevo.';
    }
    const p = await fetchPerfil(data.user.id);
    if (p?.rol !== 'administrador') {
      await supabase.auth.signOut();
      return 'Tu usuario no tiene permisos de administrador';
    }
    setPerfilState({ userId: data.user.id, perfil: p });
    return null;
  }

  async function signOut() {
    await supabase.auth.signOut();
  }

  return (
    <AuthContext.Provider
      value={{ session, perfil, loading: !sessionReady || !perfilLoaded, signInAdmin, signOut }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe usarse dentro de <AuthProvider>');
  return ctx;
}
