import { request, ApiError } from './request.js';

// GET /api/health -> { status, database, uptimeSeconds }
// The API answers 503 when it runs but cannot reach MongoDB. That is still a
// useful answer, so its body is returned instead of being treated as a failure.
export async function fetchHealth(signal) {
  try {
    return await request('/api/health', { signal });
  } catch (err) {
    if (err instanceof ApiError && err.status === 503 && err.data) return err.data;
    throw err;
  }
}
