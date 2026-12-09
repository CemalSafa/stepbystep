import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getLogs } from '../api/logs.js';
import { listRoutines } from '../api/routines.js';
import { useProfiles } from '../profiles/useProfiles.js';
import { MOODS, moodOf } from '../moods/moods.js';
import { CELL_TEXT, buildWeek } from '../routines/week.js';
import { DAYS, addDays, formatDay, formatShortDay, startOfWeek } from '../routines/time.js';
import { useToday } from '../routines/useToday.js';
import ErrorMessage from '../components/ErrorMessage.jsx';
import PictogramCard from '../components/PictogramCard.jsx';
import ProfileSwitcher from '../components/ProfileSwitcher.jsx';

// Weekly Overview (proposal 3.3 and Figure 4): how the selected person's week
// went: what was done each day, which activities are often left undone, and how
// they felt. It can lead the caregiver to change a routine.
export default function OverviewPage() {
  const { profiles, status, selected } = useProfiles();
  const today = useToday();
  const thisMonday = startOfWeek(today);
  // null = "the current week", so the page moves on by itself when a new week starts
  const [chosenMonday, setChosenMonday] = useState(null);
  const monday = chosenMonday ?? thisMonday;

  if (status === 'loading') return <p className="muted" role="status">Loading...</p>;
  if (status === 'error' || profiles.length === 0) {
    return (
      <>
        <h1>Weekly Overview</h1>
        <div className="card empty-state">
          <h2>Add a person first</h2>
          <Link className="button primary" to="/">Go to the dashboard</Link>
        </div>
      </>
    );
  }

  const go = (date) => setChosenMonday(date === thisMonday ? null : date);
  const sunday = addDays(monday, 6);

  return (
    <>
      <h1>Weekly Overview</h1>
      <ProfileSwitcher />
      <nav className="week-nav" aria-label="Choose the week">
        <button type="button" className="button" onClick={() => go(addDays(monday, -7))}>← Previous week</button>
        <h2 id="week-title">{formatShortDay(monday)} – {formatShortDay(sunday)} {sunday.slice(0, 4)}</h2>
        <button type="button" className="button" onClick={() => go(addDays(monday, 7))}
          disabled={monday >= thisMonday}>Next week →</button>
        {monday !== thisMonday && (
          <button type="button" className="button link-button" onClick={() => go(thisMonday)}>This week</button>
        )}
      </nav>
      {/* key: another person or another week starts a fresh request */}
      <WeekView key={`${selected.id}-${monday}`} profile={selected} monday={monday} today={today} />
    </>
  );
}

function WeekView({ profile, monday, today }) {
  const [data, setData] = useState(null); // { routines, logs }
  const [error, setError] = useState(null);
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    Promise.all([
      listRoutines(profile.id, controller.signal),
      getLogs(profile.id, monday, addDays(monday, 6), controller.signal), // one request for the whole week
    ])
      .then(([routines, logs]) => setData({ routines, logs }))
      .catch((err) => {
        if (err.name !== 'AbortError') setError(err);
      });
    return () => controller.abort();
  }, [profile.id, monday, reloadTick]);

  if (error) {
    return (
      <div>
        <ErrorMessage error={error} />
        <button className="button" type="button"
          onClick={() => { setError(null); setReloadTick((t) => t + 1); }}>Try again</button>
      </div>
    );
  }
  if (!data) return <p className="muted" role="status">Loading...</p>;

  if (data.routines.length === 0 && data.logs.length === 0) {
    return (
      <div className="card empty-state">
        <p>{profile.name} has no routines yet, so there is nothing to show.</p>
        <Link className="button primary" to="/routines/new">Create a routine</Link>
      </div>
    );
  }

  const week = buildWeek(data.routines, data.logs, monday, today);
  if (week.days.every((d) => d.total === 0 && !d.mood)) {
    return <div className="card empty-state"><p>Nothing was planned for {profile.name} this week.</p></div>;
  }

  return (
    <>
      <WeekSummary week={week} name={profile.name} />
      <WeekDays days={week.days} />
      <ActivityTable rows={week.rows} days={week.days} />
      <p className="hint">
        Each day is compared with the routines as they are now; a routine counts from the day it
        was created. The face is the mood {profile.name} chose in Focus Mode at the end of the day.
      </p>
    </>
  );
}

function WeekSummary({ week, name }) {
  const moodsChosen = MOODS.filter((m) => week.moods[m.value]);
  return (
    <section className="week-summary" aria-label="The week in numbers">
      <div className="summary-box">
        <span className="summary-number">{week.done} <small>of {week.planned}</small></span>
        <span className="muted">activities done so far</span>
        <progress max={Math.max(week.planned, 1)} value={week.done} aria-label={`${week.done} of ${week.planned} done`} />
      </div>
      <div className="summary-box">
        <span className="summary-number">{week.fullDays}</span>
        <span className="muted">{week.fullDays === 1 ? 'day' : 'days'} with everything done</span>
      </div>
      <div className="summary-box">
        {moodsChosen.length === 0 ? (
          <span className="muted">No mood chosen this week</span>
        ) : (
          <ul className="mood-counts" aria-label={`Moods of ${name} this week`}>
            {moodsChosen.map((m) => (
              <li key={m.value}>
                <PictogramCard id={m.pictogramId} alt="" size="xs" />
                <span>{m.label} × {week.moods[m.value]}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

function WeekDays({ days }) {
  return (
    <ol className="week-days" aria-label="Day by day">
      {days.map((day, i) => {
        const mood = moodOf(day.mood);
        return (
          <li key={day.date} className={`week-day when-${day.when}`} aria-current={day.when === 'today' ? 'date' : undefined}>
            <span className="week-day-name">{DAYS[i].short} <span className="muted">{formatShortDay(day.date)}</span></span>
            <span className="visually-hidden">{formatDay(day.date)}{day.when === 'today' ? ', today' : ''}:</span>
            {day.when === 'today' && <span className="today-tag" aria-hidden="true">Today</span>}
            {day.total === 0 ? (
              <span className="muted">Nothing planned</span>
            ) : day.when === 'future' ? (
              <span className="muted">{day.total} planned</span>
            ) : (
              <>
                <span>{day.doneCount} of {day.total} done</span>
                <progress max={day.total} value={day.doneCount} aria-hidden="true" />
              </>
            )}
            {mood ? (
              <span className="week-day-mood">
                <PictogramCard id={mood.pictogramId} alt="" size="xs" />
                {mood.label}
              </span>
            ) : (
              day.when !== 'future' && day.total > 0 && <span className="muted week-day-mood">No mood</span>
            )}
          </li>
        );
      })}
    </ol>
  );
}

const CELL_MARK = { done: '●', missed: '○', open: '◌', coming: '·', none: '–' };

// Which activities are done most days and which are often left undone: the
// part that helps the caregiver decide whether a routine needs changing.
function ActivityTable({ rows, days }) {
  if (rows.length === 0) return <p className="muted">Nothing was planned this week.</p>;
  return (
    <section aria-labelledby="activity-table-title">
      <h2 id="activity-table-title" className="section-title">Each activity, day by day</h2>
      <div className="table-scroll">
        <table className="week-table">
          <thead>
            <tr>
              <th scope="col">Activity</th>
              {days.map((day, i) => (
                <th key={day.date} scope="col" className={day.when === 'today' ? 'is-today' : undefined}>
                  <abbr title={DAYS[i].label}>{DAYS[i].short}</abbr>
                </th>
              ))}
              <th scope="col">Done</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.key}>
                <th scope="row">
                  <span className="week-activity">
                    <span className="today-time">{row.time}</span>
                    <PictogramCard id={row.activity.pictogramId} alt="" size="xs" />
                    <span>
                      {row.activity.title}
                      <span className="muted week-routine">{row.routineName}</span>
                    </span>
                  </span>
                </th>
                {row.cells.map((cell, i) => (
                  <td key={days[i].date} className={`cell-${cell}`}>
                    <span aria-hidden="true">{CELL_MARK[cell]}</span>
                    <span className="visually-hidden">{CELL_TEXT[cell]}</span>
                  </td>
                ))}
                <td className="week-count">{row.counted === 0 ? '–' : `${row.done} of ${row.counted}`}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="week-legend" aria-hidden="true">
        <span className="cell-done">●</span> done · <span className="cell-missed">○</span> not done ·{' '}
        <span className="cell-open">◌</span> not yet (today) · <span className="cell-coming">·</span> coming ·{' '}
        <span className="cell-none">–</span> not planned
      </p>
    </section>
  );
}
