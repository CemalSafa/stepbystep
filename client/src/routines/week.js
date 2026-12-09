import { buildDayPlan, itemKey } from './plan.js';
import { addDays, todayISO } from './time.js';

// The weekly overview (proposal, Figure 4: "the saved logs feed the caregiver's
// weekly overview"). Puts a week of daily logs next to the plan of each day.
//
// The plan of a day comes from the routines as they are NOW: if a routine was
// changed in the middle of the week, the earlier days are shown against the new
// plan. The logs themselves are never changed by this. A routine counts only from
// the day it was created, so a new routine does not make last week look undone.

// What one activity on one day is:
//   done     - marked as done
//   missed   - planned on a past day, not marked
//   open     - planned today, not marked yet
//   coming   - planned on a day still to come
//   none     - not planned that day
export const CELL_TEXT = {
  done: 'Done', missed: 'Not done', open: 'Not yet', coming: 'Coming', none: 'Not planned',
};

// The calendar day (in the browser's time zone) on which a routine was created
const createdOn = (routine) => (routine.createdAt ? todayISO(new Date(routine.createdAt)) : '0000-00-00');

export function buildWeek(routines, logs, monday, today) {
  const logByDate = new Map(logs.map((log) => [log.date, log]));
  const rows = new Map(); // itemKey -> one row of the table: an activity at its time

  const days = Array.from({ length: 7 }, (_, i) => {
    const date = addDays(monday, i);
    // "YYYY-MM-DD" strings compare like the dates they name
    const when = date < today ? 'past' : date === today ? 'today' : 'future';
    const log = logByDate.get(date);
    const done = new Set((log?.completed ?? []).map((c) => itemKey(c.routine, c.time)));
    const plan = buildDayPlan(routines.filter((r) => createdOn(r) <= date), date);

    for (const item of plan) {
      if (!rows.has(item.key)) {
        rows.set(item.key, { ...item, cells: Array(7).fill('none') });
      }
      rows.get(item.key).cells[i] = done.has(item.key) ? 'done'
        : when === 'past' ? 'missed' : when === 'today' ? 'open' : 'coming';
    }
    return {
      date,
      when,
      total: plan.length,
      doneCount: plan.filter((item) => done.has(item.key)).length,
      mood: log?.mood ?? null,
    };
  });

  const table = [...rows.values()]
    .sort((a, b) => a.time.localeCompare(b.time) || a.routineName.localeCompare(b.routineName, 'tr'))
    .map((row) => ({
      ...row,
      done: row.cells.filter((c) => c === 'done').length,
      // counted = planned on a day that has come already (today included)
      counted: row.cells.filter((c) => c === 'done' || c === 'missed' || c === 'open').length,
    }));

  const sofar = days.filter((d) => d.when !== 'future');
  const moods = {};
  for (const day of days) if (day.mood) moods[day.mood] = (moods[day.mood] ?? 0) + 1;

  return {
    days,
    rows: table,
    done: sofar.reduce((sum, d) => sum + d.doneCount, 0),
    planned: sofar.reduce((sum, d) => sum + d.total, 0),
    fullDays: sofar.filter((d) => d.total > 0 && d.doneCount === d.total).length,
    moods, // { happy: 2, tired: 1 }
  };
}
