import { useEffect, useState } from 'react';
import { fetchHealth } from './api/health.js';

// Step 1: a start page that shows whether the client can reach the API
// and whether the API can reach MongoDB. Later steps replace it with the
// login page, the dashboard and the other screens.
export default function App() {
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

  return (
    <main className="start">
      <h1>StepByStep</h1>
      <p className="tagline">A visual routine planner for autistic individuals</p>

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
            state={!health ? (error ? 'down' : 'pending') : health.database === 'connected' ? 'up' : 'down'}
            text={!health ? (error ? 'Unknown' : 'Checking...') : health.database === 'connected' ? 'Connected' : 'Disconnected'}
          />
        </ul>
      </section>
    </main>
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
