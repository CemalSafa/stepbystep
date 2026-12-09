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
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
}

export const toMinutes = (time) => {
  const [h, m] = time.split(':').map(Number);
  return h * 60 + m;
};
