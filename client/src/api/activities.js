import { request } from './request.js';

// The caregiver's activities (their own API, with the token added by request()).
export const listActivities = (signal) => request('/api/activities', { signal });
export const getActivity = (id, signal) => request(`/api/activities/${id}`, { signal });
export const createActivity = (data) => request('/api/activities', { method: 'POST', body: data });
export const updateActivity = (id, data) => request(`/api/activities/${id}`, { method: 'PATCH', body: data });
export const deleteActivity = (id) => request(`/api/activities/${id}`, { method: 'DELETE' });
