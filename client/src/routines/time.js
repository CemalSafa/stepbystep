// Days and times of routines. The server stores days as 'mon'...'sun' and times
// as 24-hour "HH:MM" strings (models/Routine.js).

export const DAYS = [
  { value: 'mon', short: 'Mon', label: 'Monday' },
  { value: 'tue', short: 'Tue', label: 'Tuesday' },
  { value: 'wed', short: 'Wed', label: 'Wednesday' },
  { value: 'thu', short: 'Thu', label: 'Thursday' },
  { value: 'fri', short: 'Fri', label: 'Friday' },
  { value: 'sat', short: 'Sat', label: 'Saturday' },
  { value: 'sun', short: 'Sun', label: 'Sunday' },
];
export const WEEKDAYS = ['mon', 'tue', 'wed', 'thu', 'fri'];
export const WEEKEND = ['sat', 'sun'];
export const EVERY_DAY = DAYS.map((d) => d.value);

const pad = (n) => String(n).padStart(2, '0');

const sameDays = (a, b) => a.length === b.length && a.every((d) => b.includes(d));

// ['mon','tue','wed','thu','fri'] -> "Weekdays"; ['sat','sun'] -> "Weekend"; others listed
export function describeDays(days) {
  if (sameDays(days, EVERY_DAY)) return 'Every day';
  if (sameDays(days, WEEKDAYS)) return 'Weekdays';
  if (sameDays(days, WEEKEND)) return 'Weekend';
  return DAYS.filter((d) => days.includes(d.value)).map((d) => d.short).join(', ');
}

// "07:50" + 25 -> "08:15". Wraps after midnight, like a clock.
export function addMinutes(time, minutes) {
  const [h, m] = time.split(':').map(Number);
  const total = (((h * 60 + m + minutes) % 1440) + 1440) % 1440;
  return `${pad(Math.floor(total / 60))}:${pad(total % 60)}`;
}

export const toMinutes = (time) => {
  const [h, m] = time.split(':').map(Number);
  return h * 60 + m;
};

// Calendar days are "YYYY-MM-DD" strings, like the server's daily logs.

// The browser's own calendar day. Not new Date().toISOString(): that is the UTC
// day, which in Türkiye (UTC+3) is still yesterday between 00:00 and 03:00.
export function todayISO(now = new Date()) {
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

// "2026-12-10" -> 'thu' (read as a plain calendar day, so no time zone can move it)
export function weekdayOf(date) {
  const sundayFirst = new Date(`${date}T00:00:00Z`).getUTCDay();
  return EVERY_DAY[(sundayFirst + 6) % 7];
}

// "2026-12-10" + 3 -> "2026-12-13"; also across months and years
export function addDays(date, days) {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10); // safe here: the date is UTC midnight
}

// The Monday of the week the date is in: "2026-12-10" (Thu) -> "2026-12-07"
export const startOfWeek = (date) => addDays(date, -EVERY_DAY.indexOf(weekdayOf(date)));

// "2026-12-10" -> "10 Dec"
export function formatShortDay(date) {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });
}

// "2026-12-10" -> "Thursday 10 December"
export function formatDay(date) {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString('en-GB', {
    weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC',
  });
}
