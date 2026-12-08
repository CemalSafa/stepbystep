import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/useAuth.js';
import AuthCard from '../components/AuthCard.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';

export default function RegisterPage() {
  const { user, register } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(null);

  if (user && !pending) return <Navigate to="/" replace />;

  async function handleSubmit(e) {
    e.preventDefault();
    if (pending) return;
    setPending(true);
    setError(null);
    try {
      await register(name, email, password); // registers, then logs in
      navigate('/', { replace: true });
    } catch (err) {
      setError(err);
    } finally {
      setPending(false);
    }
  }

  return (
    <AuthCard title="Create an account">
      <p className="hint">For parents, teachers and therapists who plan routines.</p>
      <ErrorMessage error={error} />

      <form className="form" onSubmit={handleSubmit}>
        <label htmlFor="register-name">Your name</label>
        <input id="register-name" autoComplete="name" value={name} maxLength={50}
          onChange={(e) => setName(e.target.value)} disabled={pending} required />

        <label htmlFor="register-email">Email</label>
        <input id="register-email" type="email" autoComplete="email" value={email}
          onChange={(e) => setEmail(e.target.value)} disabled={pending} required />

        <label htmlFor="register-password">Password</label>
        <input id="register-password" type="password" autoComplete="new-password" value={password}
          minLength={8} onChange={(e) => setPassword(e.target.value)} disabled={pending} required
          aria-describedby="register-password-hint" />
        <p id="register-password-hint" className="hint">At least 8 characters.</p>

        <button className="button primary" type="submit" disabled={pending}>
          {pending ? 'Please wait...' : 'Create account'}
        </button>
      </form>

      <p className="switch">Already have an account? <Link to="/login">Log in</Link></p>
    </AuthCard>
  );
}
