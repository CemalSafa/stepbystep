import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { listActivities } from '../api/activities.js';
import { getDayLog, markDone, setMood } from '../api/logs.js';
import { listRoutines } from '../api/routines.js';
import { useProfiles } from '../profiles/useProfiles.js';
import { buildDayPlan, withStatus } from '../routines/plan.js';
import { useToday } from '../routines/useToday.js';
import { useSettings } from '../settings/useSettings.js';
import ErrorMessage from '../components/ErrorMessage.jsx';
import HoldToExitButton from '../components/HoldToExitButton.jsx';
import MoodPicker from '../components/MoodPicker.jsx';
import NowNextBoard from '../components/NowNextBoard.jsx';
import StepViewer from '../components/StepViewer.jsx';
import VisualTimer from '../components/VisualTimer.jsx';

// Focus Mode is the screen of the autistic person (proposal, Figure 2). It has no
// menu: only the activity now, the next one, a timer, "I'm done" and the steps.
// It shows the selected person's plan for today, the same plan as the dashboard.
export default function FocusPage() {
  const { status, selected } = useProfiles();
  const today = useToday();
  const navigate = useNavigate();
  const exit = useCallback(() => navigate('/'), [navigate]);

  if (status === 'loading') return <FocusFrame onExit={exit}><p className="focus-message">Loading...</p></FocusFrame>;
  if (!selected) {
    return (
      <FocusFrame onExit={exit}>
        <div className="focus-message">
          <p>Choose a person on the dashboard first.</p>
          <Link className="button primary big" to="/">Go to the dashboard</Link>
        </div>
      </FocusFrame>
    );
  }
  // key: another person or a new day starts again from scratch
  return <FocusDay key={`${selected.id}-${today}`} profile={selected} date={today} onExit={exit} />;
}

// The parts every Focus Mode screen has: the top bar with "Hold to exit", and
// the picture credit that ARASAAC's licence asks for.
function FocusFrame({ onExit, title, bar, children }) {
  return (
    <div className="focus">
      <header className="focus-bar">
        <span className="focus-title">{title}</span>
        {bar}
        <HoldToExitButton onExit={onExit} />
      </header>
      <main className="focus-main">{children}</main>
      <footer className="focus-credit">Pictograms: Sergio Palao, ARASAAC (CC BY-NC-SA)</footer>
    </div>
  );
}

// Calm mode leaves the stars out: fewer things on the screen, and no reward to
// chase. The dots still show how far the day has come.
function Stars({ count, big = false }) {
  const { calmMode } = useSettings().settings;
  if (calmMode) return null;
  return (
    <span className={big ? 'stars stars-big' : 'stars'} role="img" aria-label={`${count} ${count === 1 ? 'star' : 'stars'}`}>
      {'★'.repeat(count)}
    </span>
  );
}

function ProgressDots({ items, doneCount }) {
  return (
    <div className="focus-progress">
      <ol className="progress-dots" aria-label={`${doneCount} of ${items.length} done`}>
        {items.map((item) => <li key={item.key} className={item.status} />)}
      </ol>
      <Stars count={doneCount} />
    </div>
  );
}

// The end of the day: "How do you feel?" (proposal, Figure 4: "All done + mood
// check-in"). The answer is saved in the day's log; the caregiver sees it in the
// weekly overview. Another tap changes it.
function MoodCheckIn({ profile, date, mood, onSaved }) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  async function choose(value) {
    setSaving(true);
    setError(null);
    try {
      onSaved(await setMood({ profile: profile.id, date, mood: value }));
    } catch (err) {
      setError(err);
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="mood-check-in">
      <h2 id="mood-question">{mood ? 'Thank you!' : 'How do you feel?'}</h2>
      <MoodPicker value={mood} onChange={choose} disabled={saving} labelId="mood-question" />
      <ErrorMessage error={error} />
    </section>
  );
}

function FocusDay({ profile, date, onExit }) {
  const [data, setData] = useState(null); // { routines, activitiesById }
  const [log, setLog] = useState(null);
  const [error, setError] = useState(null);
  const [reloadTick, setReloadTick] = useState(0);
  const [showSteps, setShowSteps] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState(null);

  // The routines (the plan), the activity library (for the steps) and today's
  // log, all three at the same time.
  useEffect(() => {
    const controller = new AbortController();
    Promise.all([
      listRoutines(profile.id, controller.signal),
      listActivities(controller.signal),
      getDayLog(profile.id, date, controller.signal),
    ])
      .then(([routines, activities, dayLog]) => {
        setData({ routines, activitiesById: new Map(activities.map((a) => [a.id, a])) });
        setLog(dayLog);
      })
      .catch((err) => {
        if (err.name !== 'AbortError') setError(err);
      });
    return () => controller.abort();
  }, [profile.id, date, reloadTick]);

  if (error) {
    return (
      <FocusFrame onExit={onExit} title={profile.name}>
        <div className="focus-message">
          <ErrorMessage error={error} />
          <button className="button big" type="button"
            onClick={() => { setError(null); setReloadTick((t) => t + 1); }}>Try again</button>
        </div>
      </FocusFrame>
    );
  }
  if (!data) return <FocusFrame onExit={onExit} title={profile.name}><p className="focus-message">Loading...</p></FocusFrame>;

  const { items, doneCount, total } = withStatus(buildDayPlan(data.routines, date), log);
  const now = items.find((i) => i.status === 'now');
  const next = items.find((i) => i.status === 'later'); // the first one after "now"
  const bar = total > 0 ? <ProgressDots items={items} doneCount={doneCount} /> : null;

  if (total === 0) {
    return (
      <FocusFrame onExit={onExit} title={profile.name}>
        <div className="focus-message">
          <p className="focus-big">Nothing is planned for today.</p>
        </div>
      </FocusFrame>
    );
  }

  if (!now) {
    return (
      <FocusFrame onExit={onExit} title={profile.name} bar={bar}>
        <div className="focus-message all-done-screen">
          <p className="focus-big">All done for today!</p>
          <Stars count={doneCount} big />
          <p>Well done, {profile.name}.</p>
          <MoodCheckIn profile={profile} date={date} mood={log.mood} onSaved={setLog} />
        </div>
      </FocusFrame>
    );
  }

  const steps = data.activitiesById.get(now.activity.id)?.steps ?? [];

  // "I'm done": saved first, then the board moves on (no optimistic update).
  // The button is off while saving; a second tap would change nothing anyway,
  // because the server adds the same item only once.
  async function handleDone() {
    setSaving(true);
    setSaveError(null);
    try {
      setLog(await markDone({ profile: profile.id, date, routine: now.routineId, time: now.time }));
      setShowSteps(false);
    } catch (err) {
      setSaveError(err);
    } finally {
      setSaving(false);
    }
  }

  return (
    <FocusFrame onExit={onExit} title={`${profile.name} · ${now.routineName}`} bar={bar}>
      <div className="focus-board">
        {/* The steps take the place of NOW / NEXT only: the timer beside them
            keeps running, so looking at the steps does not reset the time. */}
        {showSteps ? (
          <StepViewer key={now.key} title={now.activity.title} steps={steps} onClose={() => setShowSteps(false)} />
        ) : (
          <NowNextBoard now={now} next={next} />
        )}
        <div className="focus-side">
          {/* key: a new activity gets a fresh, full timer */}
          <VisualTimer key={now.key} minutes={now.activity.durationMinutes} />
          <ErrorMessage error={saveError} />
          <div className="focus-actions">
            {steps.length > 0 && !showSteps && (
              <button type="button" className="button big" onClick={() => setShowSteps(true)}>
                See steps
              </button>
            )}
            <button type="button" className="button primary big done-button" onClick={handleDone} disabled={saving}>
              {saving ? 'Saving...' : 'I’m done ✓'}
            </button>
          </div>
        </div>
      </div>
    </FocusFrame>
  );
}
