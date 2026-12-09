import { request } from './request.js';

// The caregiver's routines. Each routine belongs to one profile; the list can be
// filtered by profile. Items come back with their activity filled in
// ({ id, title, pictogramId, durationMinutes }).
export const listRoutines = (profileId, signal) =>
  request(`/api/routines?profile=${encodeURIComponent(profileId)}`, { signal });
export const getRoutine = (id, signal) => request(`/api/routines/${id}`, { signal });
export const createRoutine = (data) => request('/api/routines', { method: 'POST', body: data });
export const updateRoutine = (id, data) => request(`/api/routines/${id}`, { method: 'PATCH', body: data });
export const deleteRoutine = (id) => request(`/api/routines/${id}`, { method: 'DELETE' });
