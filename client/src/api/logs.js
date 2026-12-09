import { request } from './request.js';

// Daily logs: what a person did on a calendar day ("YYYY-MM-DD") and their mood.
// A completion target is { profile, date, routine, time }.

// The logs from `from` to `to` (both included). Days without a log are missing.
export function getLogs(profileId, from, to, signal) {
  const query = new URLSearchParams({ profile: profileId, from, to });
  return request(`/api/logs?${query}`, { signal });
}

// One day's log; a day without a log yet has nothing done and no mood.
export const emptyLog = (profileId, date) => ({ profile: profileId, date, completed: [], mood: null });

export async function getDayLog(profileId, date, signal) {
  const logs = await getLogs(profileId, date, date, signal);
  return logs[0] ?? emptyLog(profileId, date);
}

// Both answer with the day's log as it is after the change.
export const markDone = (target) => request('/api/logs/completions', { method: 'POST', body: target });
export const undoDone = (target) =>
  request(`/api/logs/completions?${new URLSearchParams(target)}`, { method: 'DELETE' });

// The day's mood: { profile, date, mood }. Answers with the day's log.
export const setMood = (target) => request('/api/logs/mood', { method: 'PUT', body: target });
