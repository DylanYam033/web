import { Outlet } from 'react-router-dom';
import { useAuth } from '../../auth/AuthProvider';

export function AdminLayout() {
  const { perfil, signOut } = useAuth();

  return (
    <>
      <header className="app-header">
        <a className="brand" href="/admin/solicitudes">
          <img src="/icono.png" alt="" />
          CareMe
        </a>
        <div className="header-user">
          <span className="muted">{perfil?.nombre}</span>
          <button className="btn btn-secondary" onClick={signOut}>
            Cerrar sesión
          </button>
        </div>
      </header>
      <main className="app-main">
        <Outlet />
      </main>
    </>
  );
}
