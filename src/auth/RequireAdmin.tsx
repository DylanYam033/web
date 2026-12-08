import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from './AuthProvider';

export function RequireAdmin() {
  const { session, perfil, loading } = useAuth();

  if (loading) return <p className="page-status">Cargando…</p>;
  if (!session) return <Navigate to="/login" replace />;
  if (perfil?.rol !== 'administrador') return <Navigate to="/login?error=forbidden" replace />;

  return <Outlet />;
}
