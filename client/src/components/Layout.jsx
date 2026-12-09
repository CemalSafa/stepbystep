import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../auth/useAuth.js';

// The frame of every caregiver page: the navigation bar stays in the same place
// on every page (proposal, Figure 1), the page itself is drawn in <Outlet />.
const LINKS = [
  { to: '/', label: 'Dashboard', end: true },
  { to: '/activities', label: 'Activities' },
  { to: '/routines', label: 'Routines' },
  { to: '/focus', label: 'Focus Mode' },
  { to: '/overview', label: 'Weekly Overview' },
  { to: '/settings', label: 'Settings' },
];

export default function Layout() {
  const { user, logout } = useAuth();

  return (
    <div className="layout">
      <header className="topbar">
        <span className="brand">StepByStep</span>
        <nav aria-label="Main">
          <ul className="nav-list">
            {LINKS.map((link) => (
              <li key={link.to}>
                <NavLink to={link.to} end={link.end} className="nav-link">{link.label}</NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <div className="user-box">
          <span aria-label="Logged in as">{user.name}</span>
          <button className="button" type="button" onClick={logout}>Log out</button>
        </div>
      </header>
      <main className="page">
        <Outlet />
      </main>
      {/* ARASAAC's licence asks every app that shows its pictograms to credit them. */}
      <footer className="site-footer">
        Pictograms: Sergio Palao. Origin: <a href="https://arasaac.org" target="_blank" rel="noreferrer">ARASAAC</a>.
        License: CC (BY-NC-SA). Owner: Government of Aragón (Spain).
      </footer>
    </div>
  );
}
