import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/useAuth.js';
import AuthCard from '../components/AuthCard.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';

export default function LoginPage() {
  const { user, login, sessionExpired } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  // ProtectedRoute puts the page the user wanted in the state; go back there afterwards.
  const from = location.state?.from?.pathname || '/';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(null);

  if (user && !pending) return <Navigate to={from} replace />;

  async function handleSubmit(e) {
    e.preventDefault();
    if (pending) return;
    setPending(true);
    setError(null);
    try {
      await login(email, password);
      navigate(from, { replace: true });
    } catch (err) {
      setError(err);
    } finally {
      setPending(false);
    }
  }

  return (
    <AuthCard title="Log in">
      {sessionExpired && !error && (
        <p className="notice" role="status">Your session has expired. Please log in again.</p>
      )}
      <ErrorMessage error={error} />

      <form className="form" onSubmit={handleSubmit}>
        <label htmlFor="login-email">Email</label>
        <input id="login-email" type="email" autoComplete="email" value={email}
          onChange={(e) => setEmail(e.target.value)} disabled={pending} required />

        <label htmlFor="login-password">Password</label>
        <input id="login-password" type="password" autoComplete="current-password" value={password}
          onChange={(e) => setPassword(e.target.value)} disabled={pending} required />

        <button className="button primary" type="submit" disabled={pending}>
          {pending ? 'Please wait...' : 'Log in'}
        </button>
      </form>

      <p className="switch">No account yet? <Link to="/register" state={location.state}>Create one</Link></p>
    </AuthCard>
  );
}
