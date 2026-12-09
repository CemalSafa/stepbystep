import { request } from './request.js';

// The caregiver's profiles. The token is added by request(); the server only ever
// returns or changes the logged-in caregiver's own profiles.
export const listProfiles = (signal) => request('/api/profiles', { signal });
export const createProfile = (data) => request('/api/profiles', { method: 'POST', body: data });
export const updateProfile = (id, data) => request(`/api/profiles/${id}`, { method: 'PATCH', body: data });
export const deleteProfile = (id) => request(`/api/profiles/${id}`, { method: 'DELETE' });
