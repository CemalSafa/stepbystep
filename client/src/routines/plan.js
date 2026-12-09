import { weekdayOf } from './time.js';

// The plan of one day = the items of every routine planned for that weekday, in
// time order. Used by the dashboard now and by Focus Mode in step 7.

// A routine item has no id; its time is unique inside the routine, so routine +
// time names it (the server's daily log uses the same pair).
export const itemKey = (routineId, time) => `${routineId}@${time}`;

export function buildDayPlan(routines, date) {
  const day = weekdayOf(date);
  return routines
    .filter((r) => r.days.includes(day))
    .flatMap((r) => r.items
      .filter((item) => item.activity) // an activity deleted in the meantime is skipped
      .map((item) => ({
        key: itemKey(r.id, item.time),
        routineId: r.id,
        routineName: r.name,
        time: item.time,
        activity: item.activity,
      })))
    .sort((a, b) => a.time.localeCompare(b.time) || a.routineName.localeCompare(b.routineName, 'tr'));
}

// Puts the day's log on the plan. Each item is 'done', 'now' (the first one not
// done yet: what to do next) or 'later'. The order of the plan decides "now",
// not the clock: a late start does not make the day look like a list of misses.
export function withStatus(plan, log) {
  const done = new Set((log?.completed ?? []).map((c) => itemKey(c.routine, c.time)));
  let nowGiven = false;
  const items = plan.map((item) => {
    if (done.has(item.key)) return { ...item, status: 'done' };
    if (!nowGiven) {
      nowGiven = true;
      return { ...item, status: 'now' };
    }
    return { ...item, status: 'later' };
  });
  const doneCount = items.filter((i) => i.status === 'done').length;
  return { items, doneCount, total: items.length };
}
