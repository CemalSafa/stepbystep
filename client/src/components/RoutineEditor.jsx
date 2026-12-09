import { useState } from 'react';
import ErrorMessage from './ErrorMessage.jsx';
import PictogramCard from './PictogramCard.jsx';
import { DAYS, EVERY_DAY, WEEKDAYS, WEEKEND, addMinutes, toMinutes } from '../routines/time.js';

const MAX_ITEMS = 30; // the same limit as the server (models/Routine.js)

// Browser-only keys for the rows, like the steps of an activity (not sent to the server).
let lastKey = 0;
const newItem = (time, activityId = '') => ({ key: `item-${++lastKey}`, time, activityId });
const byTime = (a, b) => a.time.localeCompare(b.time);

// Name, days of the week and the activities in time order (proposal: "arranging
// activities by time and day"). `activities` is the caregiver's library.
export default function RoutineEditor({ initial, activities, submitLabel, onSubmit, onCancel, children }) {
  const [name, setName] = useState(initial?.name ?? '');
  const [days, setDays] = useState(initial?.days ?? WEEKDAYS);
  const [items, setItems] = useState(() =>
    (initial?.items ?? []).map((i) => newItem(i.time, i.activity?.id ?? '')));
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(null);

  const activityById = new Map(activities.map((a) => [a.id, a]));
  const duration = (item) => activityById.get(item.activityId)?.durationMinutes;

  function toggleDay(day) {
    setDays((current) => (current.includes(day) ? current.filter((d) => d !== day) : [...current, day]));
  }

  const editItem = (key, changes) =>
    setItems((list) => list.map((i) => (i.key === key ? { ...i, ...changes } : i)));

  // Rows are put in time order when a time field is left, not while it is being
  // typed in, so a row does not jump away under the cursor.
  const sortItems = () => setItems((list) => [...list].sort(byTime));

  // A new row starts when the last activity ends (or at 08:00 in an empty routine).
  function addItem() {
    setItems((list) => {
      const sorted = [...list].sort(byTime);
      const last = sorted.at(-1);
      const time = last ? addMinutes(last.time, duration(last) ?? 15) : '08:00';
      return [...sorted, newItem(time)];
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (pending) return;
    setPending(true);
    setError(null);
    try {
      await onSubmit({
        name,
        days,
        items: [...items].sort(byTime).map((i) => ({ time: i.time, activity: i.activityId })),
      });
    } catch (err) {
      setError(err);
      setPending(false);
    }
  }

  return (
    <form className="form card" onSubmit={handleSubmit}>
      <ErrorMessage error={error} />

      <label htmlFor="routine-name">Name</label>
      <input id="routine-name" value={name} onChange={(e) => setName(e.target.value)}
        maxLength={40} required disabled={pending} placeholder="For example: Morning routine" />

      <fieldset className="days-field" disabled={pending}>
        <legend>Days</legend>
        <div className="day-toggles">
          {DAYS.map((d) => (
            <label key={d.value} className="day-toggle">
              <input type="checkbox" checked={days.includes(d.value)} onChange={() => toggleDay(d.value)} />
              <span aria-hidden="true">{d.short}</span>
              <span className="visually-hidden">{d.label}</span>
            </label>
          ))}
        </div>
        <div className="day-shortcuts">
          <button type="button" className="icon-button" onClick={() => setDays(WEEKDAYS)}>Weekdays</button>
          <button type="button" className="icon-button" onClick={() => setDays(WEEKEND)}>Weekend</button>
          <button type="button" className="icon-button" onClick={() => setDays(EVERY_DAY)}>Every day</button>
        </div>
      </fieldset>

      <fieldset className="items-field" disabled={pending}>
        <legend>Activities <span className="muted">({items.length} of {MAX_ITEMS})</span></legend>
        {items.length === 0 && <p className="muted">No activities yet. Add the first one and choose its time.</p>}

        <ol className="routine-items">
          {items.map((item, i) => {
            const n = i + 1;
            const activity = activityById.get(item.activityId);
            const previous = items[i - 1];
            const previousEnd = previous && duration(previous) !== undefined
              ? addMinutes(previous.time, duration(previous)) : null;
            const overlaps = previousEnd !== null && toMinutes(previous.time) <= toMinutes(item.time)
              && toMinutes(item.time) < toMinutes(previous.time) + duration(previous);
            return (
              <li key={item.key} className="routine-item">
                <PictogramCard id={activity?.pictogramId ?? null} alt={activity?.title ?? 'No activity chosen'} size="xs" />

                <label htmlFor={`time-${item.key}`} className="visually-hidden">Time of activity {n}</label>
                <input id={`time-${item.key}`} type="time" required value={item.time}
                  onChange={(e) => editItem(item.key, { time: e.target.value })} onBlur={sortItems} />

                <label htmlFor={`activity-${item.key}`} className="visually-hidden">Activity {n}</label>
                <select id={`activity-${item.key}`} required value={item.activityId}
                  onChange={(e) => editItem(item.key, { activityId: e.target.value })}>
                  <option value="" disabled>Choose an activity</option>
                  {activities.map((a) => <option key={a.id} value={a.id}>{a.title} ({a.durationMinutes} min)</option>)}
                </select>

                <span className="muted item-end">
                  {activity && item.time ? `until ${addMinutes(item.time, activity.durationMinutes)}` : ''}
                </span>

                <button type="button" className="icon-button" aria-label={`Remove activity ${n}`}
                  onClick={() => setItems((list) => list.filter((x) => x.key !== item.key))}>✕</button>

                {overlaps && (
                  <p className="item-note">
                    Starts before {activityById.get(previous.activityId).title} ends ({previousEnd}).
                  </p>
                )}
              </li>
            );
          })}
        </ol>

        <button type="button" className="button" onClick={addItem} disabled={items.length >= MAX_ITEMS}>
          + Add activity
        </button>
      </fieldset>

      <div className="form-actions">
        <button className="button primary" type="submit" disabled={pending}>
          {pending ? 'Saving...' : submitLabel}
        </button>
        <button className="button" type="button" onClick={onCancel} disabled={pending}>Cancel</button>
      </div>
      {children}
    </form>
  );
}
