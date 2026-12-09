import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getDayLog, markDone, undoDone } from '../api/logs.js';
import { buildDayPlan, withStatus } from '../routines/plan.js';
import { formatDay } from '../routines/time.js';
import { useToday } from '../routines/useToday.js';
import { moodOf } from '../moods/moods.js';
import PictogramCard from './PictogramCard.jsx';
import ErrorMessage from './ErrorMessage.jsx';

// Today's plan of the selected person on the dashboard (proposal, Figure 1): every
// activity with its time and status, a progress bar and the stars earned.
// `routines` = this person's routines (null while they load).
export default function TodayPlan({ profile, routines }) {
  const today = useToday();
  // key: a new day starts with a fresh log (and a fresh request)
  return <DayPlan key={today} profile={profile} routines={routines} date={today} />;
}

// The mood chosen at the end of the day in Focus Mode, if there is one yet.
function TodayMood({ mood, name }) {
  if (!mood) return null;
  return (
    // a div, not a p: the picture is a <figure>, which a paragraph cannot hold
    <div className="today-mood">
      <PictogramCard id={mood.pictogramId} alt="" size="xs" />
      <span>{name} feels <strong>{mood.label.toLowerCase()}</strong> today.</span>
    </div>
  );
}

function DayPlan({ profile, routines, date }) {
  const [log, setLog] = useState(null);
  const [error, setError] = useState(null);
  const [reloadTick, setReloadTick] = useState(0);
  const [pendingKey, setPendingKey] = useState(null);
  const [actionError, setActionError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    getDayLog(profile.id, date, controller.signal)
      .then(setLog)
      .catch((err) => {
        if (err.name !== 'AbortError') setError(err);
      });
    return () => controller.abort();
  }, [profile.id, date, reloadTick]);

  // The caregiver can tick an activity off here too (for example when it was done
  // away from the app). Like every change, it waits for the server's answer.
  async function toggle(item) {
    setPendingKey(item.key);
    setActionError(null);
    const target = { profile: profile.id, date, routine: item.routineId, time: item.time };
    try {
      setLog(await (item.status === 'done' ? undoDone(target) : markDone(target)));
    } catch (err) {
      setActionError(err);
    } finally {
      setPendingKey(null);
    }
  }

  const heading = <h3 id="today-title">Today · {formatDay(date)}</h3>;
  let body;

  if (error) {
    body = (
      <>
        <ErrorMessage error={error} />
        <button className="button" type="button"
          onClick={() => { setError(null); setReloadTick((t) => t + 1); }}>Try again</button>
      </>
    );
  } else if (routines === null || log === null) {
    body = <p className="muted" role="status">Loading...</p>;
  } else if (routines.length === 0) {
    body = (
      <div className="today-empty">
        <p>{profile.name} has no routines yet.</p>
        <Link className="button primary" to="/routines/new">Create a routine</Link>
      </div>
    );
  } else {
    const { items, doneCount, total } = withStatus(buildDayPlan(routines, date), log);
    body = total === 0 ? (
      <div className="today-empty">
        <p>Nothing is planned for {profile.name} today.</p>
        <Link className="button" to="/routines">See the routines</Link>
      </div>
    ) : (
      <>
        <ol className="today-list">
          {items.map((item) => (
            <li key={item.key} className={`today-item status-${item.status}`}
              aria-current={item.status === 'now' ? 'step' : undefined}>
              <span className="today-time">{item.time}</span>
              <PictogramCard id={item.activity.pictogramId} alt="" size="xs" />
              <span className="today-text">
                <span className="today-title">{item.activity.title}</span>
                <span className="muted">{item.routineName} · {item.activity.durationMinutes} min</span>
              </span>
              <span className="today-status">
                {item.status === 'done' && '✓ Done'}
                {item.status === 'now' && <span className="now-badge">NOW</span>}
                {item.status === 'later' && 'Later'}
              </span>
              <button type="button" className="icon-button" disabled={pendingKey !== null}
                aria-label={item.status === 'done' ? `Undo: ${item.activity.title} is not done`
                  : `Mark ${item.activity.title} as done`}
                onClick={() => toggle(item)}>
                {pendingKey === item.key ? '...' : item.status === 'done' ? 'Undo' : 'Mark done'}
              </button>
            </li>
          ))}
        </ol>

        <ErrorMessage error={actionError} />

        <div className="today-progress">
          <label htmlFor="today-progress-bar">{doneCount} of {total} done</label>
          <progress id="today-progress-bar" max={total} value={doneCount} />
          <span className="stars" role="img" aria-label={`${doneCount} ${doneCount === 1 ? 'star' : 'stars'}`}>
            {'★'.repeat(doneCount)}
          </span>
        </div>
        {doneCount === total && <p className="all-done">All done for today. Well done, {profile.name}!</p>}
        <TodayMood mood={moodOf(log.mood)} name={profile.name} />
      </>
    );
  }

  return (
    <section className="today" aria-labelledby="today-title">
      {heading}
      {body}
      <div className="form-actions today-actions">
        <Link className="button primary" to="/focus">Open Focus Mode</Link>
        <Link className="button" to="/routines">Edit routines</Link>
        <Link className="button" to="/overview">Weekly overview</Link>
      </div>
    </section>
  );
}
