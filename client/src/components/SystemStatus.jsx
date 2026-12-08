import { useEffect, useState } from 'react';
import { fetchHealth } from '../api/health.js';

// Step 1's status card: can the client reach the API, and the API MongoDB?
export default function SystemStatus() {
  const [health, setHealth] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    fetchHealth(controller.signal)
      .then(setHealth)
      .catch((err) => {
        if (err.name !== 'AbortError') setError(err.message);
      });
    // StrictMode runs effects twice in development: the first request is cancelled
    return () => controller.abort();
  }, []);

  const dbUp = health?.database === 'connected';

  return (
    <section className="card" aria-labelledby="status-title">
      <h2 id="status-title">System status</h2>
      <ul className="status-list">
        <StatusRow
          label="API"
          state={error ? 'down' : health ? 'up' : 'pending'}
          text={error ? `Not reachable: ${error}` : health ? 'Running' : 'Checking...'}
        />
        <StatusRow
          label="Database"
          state={!health ? (error ? 'down' : 'pending') : dbUp ? 'up' : 'down'}
          text={!health ? (error ? 'Unknown' : 'Checking...') : dbUp ? 'Connected' : 'Disconnected'}
        />
      </ul>
    </section>
  );
}

function StatusRow({ label, state, text }) {
  return (
    <li className="status-row">
      <span className={`dot dot-${state}`} aria-hidden="true" />
      <span className="status-label">{label}</span>
      <span>{text}</span>
    </li>
  );
}
