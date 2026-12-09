import { request } from './request.js';

// Daily logs: what a person did on a calendar day ("YYYY-MM-DD").
// A completion target is { profile, date, routine, time }.

// One day's log; a day without a log yet has nothing done.
export async function getDayLog(profileId, date, signal) {
  const query = new URLSearchParams({ profile: profileId, from: date, to: date });
  const logs = await request(`/api/logs?${query}`, { signal });
  return logs[0] ?? { profile: profileId, date, completed: [] };
}

// Both answer with the day's log as it is after the change.
export const markDone = (target) => request('/api/logs/completions', { method: 'POST', body: target });
export const undoDone = (target) =>
  request(`/api/logs/completions?${new URLSearchParams(target)}`, { method: 'DELETE' });
