import { useState, type FormEvent } from 'react';
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../auth/AuthProvider';

export function LoginPage() {
  const { session, perfil, loading, signInAdmin } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(
    params.get('error') === 'forbidden' ? 'Tu usuario no tiene permisos de administrador' : null,
  );

  if (!loading && session && perfil?.rol === 'administrador') {
    return <Navigate to="/admin/solicitudes" replace />;
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!email.trim() || !password) {
      setError('Ingresa tu correo y contraseña');
      return;
    }
    setSubmitting(true);
    setError(null);
    const err = await signInAdmin(email.trim(), password);
    setSubmitting(false);
    if (err) setError(err);
    else navigate('/admin/solicitudes', { replace: true });
  }

  return (
    <div className="login-page">
      <form className="card login-card" onSubmit={onSubmit} noValidate>
        <img className="login-logo" src="/icono.png" alt="CareMe" />
        <h1>Panel administrativo</h1>
        <p className="muted">Ingresa con tu cuenta de administrador</p>

        <label className="field">
          <span>Correo electrónico</span>
          <input
            className="input"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={submitting}
            autoFocus
          />
        </label>

        <label className="field">
          <span>Contraseña</span>
          <input
            className="input"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={submitting}
          />
        </label>

        {error && (
          <p className="alert-error" role="alert">
            {error}
          </p>
        )}

        <button className="btn btn-primary btn-block" type="submit" disabled={submitting}>
          {submitting ? 'Ingresando…' : 'Ingresar'}
        </button>
      </form>
    </div>
  );
}
