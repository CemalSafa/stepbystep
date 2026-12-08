// The only place in the client that calls fetch. Every API module (health now;
// auth, profiles, activities, ... later) goes through request(), so the base URL,
// JSON handling and error format are the same everywhere.
const BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:3000').replace(/\/+$/, '');

export class ApiError extends Error {
  constructor(message, status, details = [], data = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
    this.data = data; // the parsed response body, if there was one
  }
}

export async function request(path, { method = 'GET', body, signal } = {}) {
  const hasBody = body !== undefined && body !== null;

  const response = await fetch(`${BASE_URL}${path}`, {
    method,
    headers: hasBody ? { 'Content-Type': 'application/json' } : {},
    body: hasBody ? JSON.stringify(body) : undefined,
    signal,
  });

  if (response.status === 204) return null;

  const isJson = (response.headers.get('content-type') || '').includes('application/json');
  const data = isJson ? await response.json() : null;

  if (!response.ok) {
    const message = typeof data?.error === 'string'
      ? data.error
      : `Request failed with status ${response.status}`;
    throw new ApiError(message, response.status, Array.isArray(data?.details) ? data.details : [], data);
  }
  return data;
}
