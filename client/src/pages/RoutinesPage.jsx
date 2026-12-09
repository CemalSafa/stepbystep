import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { listRoutines } from '../api/routines.js';
import { useProfiles } from '../profiles/useProfiles.js';
import ProfileSwitcher from '../components/ProfileSwitcher.jsx';
import PictogramCard from '../components/PictogramCard.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';
import { addMinutes, describeDays } from '../routines/time.js';

// The routines of the selected person. Choosing another person in the switcher
// changes the selected profile of the whole app.
export default function RoutinesPage() {
  const { profiles, status, selected } = useProfiles();

  if (status === 'loading') return <p className="muted" role="status">Loading...</p>;
  if (status === 'error' || profiles.length === 0) {
    return (
      <>
        <h1>Routines</h1>
        <div className="card empty-state">
          <h2>Add a person first</h2>
          <p className="muted">A routine is always for one person.</p>
          <Link className="button primary" to="/">Go to the dashboard</Link>
        </div>
      </>
    );
  }

  return (
    <>
      <div className="page-heading">
        <h1>Routines</h1>
        <Link className="button primary" to="/routines/new">+ New routine for {selected.name}</Link>
      </div>
      <ProfileSwitcher />
      {/* key: another person starts a fresh list (and a fresh request) */}
      <RoutineList key={selected.id} profile={selected} />
    </>
  );
}

function RoutineList({ profile }) {
  const [routines, setRoutines] = useState(null);
  const [error, setError] = useState(null);
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    listRoutines(profile.id, controller.signal)
      .then(setRoutines)
      .catch((err) => {
        if (err.name !== 'AbortError') setError(err);
      });
    return () => controller.abort();
  }, [profile.id, reloadTick]);

  if (error) {
    return (
      <div>
        <ErrorMessage error={error} />
        <button className="button" type="button"
          onClick={() => { setError(null); setReloadTick((t) => t + 1); }}>Try again</button>
      </div>
    );
  }
  if (!routines) return <p className="muted" role="status">Loading...</p>;

  if (routines.length === 0) {
    return (
      <div className="card empty-state">
        <h2>{profile.name} has no routines yet</h2>
        <p className="muted">A routine puts activities in order for some days of the week.</p>
        <Link className="button primary" to="/routines/new">Create the first routine</Link>
      </div>
    );
  }

  return (
    <ul className="routine-list">
      {routines.map((r) => {
        const first = r.items[0];
        const last = r.items.at(-1);
        return (
          <li key={r.id}>
            <Link className="routine-card" to={`/routines/${r.id}`}>
              <span className="routine-card-head">
                <span className="routine-card-name">{r.name}</span>
                <span className="muted">{describeDays(r.days)}</span>
              </span>
              <span className="muted">
                {r.items.length} {r.items.length === 1 ? 'activity' : 'activities'}
                {first && last?.activity && ` · ${first.time} to ${addMinutes(last.time, last.activity.durationMinutes)}`}
              </span>
              <span className="pictogram-strip">
                {r.items.slice(0, 8).map((item) => (
                  <PictogramCard key={item.time} id={item.activity?.pictogramId ?? null} alt="" size="xs" />
                ))}
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
