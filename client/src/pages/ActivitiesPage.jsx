import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { listActivities } from '../api/activities.js';
import PictogramCard from '../components/PictogramCard.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';

// The caregiver's activity library. Activities are shared by all the people the
// caregiver supports; routines (step 5) put them in order for one person.
export default function ActivitiesPage() {
  const [activities, setActivities] = useState([]);
  const [status, setStatus] = useState('loading'); // 'loading' | 'ready' | 'error'
  const [error, setError] = useState(null);
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    listActivities(controller.signal)
      .then((list) => {
        setActivities(list);
        setStatus('ready');
      })
      .catch((err) => {
        if (err.name === 'AbortError') return;
        setError(err);
        setStatus('error');
      });
    return () => controller.abort();
  }, [reloadTick]);

  function reload() {
    setStatus('loading');
    setError(null);
    setReloadTick((t) => t + 1);
  }

  return (
    <>
      <div className="page-heading">
        <h1>Activities</h1>
        <Link className="button primary" to="/activities/new">+ New activity</Link>
      </div>

      {status === 'loading' && <p className="muted" role="status">Loading...</p>}
      {status === 'error' && (
        <div>
          <ErrorMessage error={error} />
          <button className="button" type="button" onClick={reload}>Try again</button>
        </div>
      )}

      {status === 'ready' && activities.length === 0 && (
        <div className="card empty-state">
          <h2>No activities yet</h2>
          <p className="muted">An activity is one thing to do, with a picture and small steps.</p>
          <Link className="button primary" to="/activities/new">Create the first activity</Link>
        </div>
      )}

      {status === 'ready' && activities.length > 0 && (
        <ul className="activity-grid">
          {activities.map((a) => (
            <li key={a.id}>
              <Link className="activity-card" to={`/activities/${a.id}`}>
                <PictogramCard id={a.pictogramId} alt="" size="md" />
                <span className="activity-card-title">{a.title}</span>
                <span className="muted">
                  {a.durationMinutes} min · {a.steps.length} {a.steps.length === 1 ? 'step' : 'steps'}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
