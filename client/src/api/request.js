// The only place in the client that calls fetch. Every API module goes through
// request(), so the base URL, the token, JSON handling and the error format
// are the same everywhere.
// In development the API runs on its own port. In the production build the same
// server sends this app and answers /api, so the address is '' (this origin).
const BASE_URL = (import.meta.env.VITE_API_URL ?? (import.meta.env.DEV ? 'http://localhost:3000' : ''))
  .replace(/\/+$/, '');

// AuthProvider sets these. They live outside React so that every API module
// sends the token without having to pass it around.
let authToken = null;
let unauthorizedHandler = null;

export function setAuthToken(token) {
  authToken = token || null;
}

// Called when a request that carried a token gets a 401 (expired or invalid token).
export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = handler;
}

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
  const sentToken = authToken;

  const headers = {};
  if (hasBody) headers['Content-Type'] = 'application/json';
  if (sentToken) headers.Authorization = `Bearer ${sentToken}`;

  const response = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: hasBody ? JSON.stringify(body) : undefined,
    signal,
  });

  if (response.status === 204) return null;

  const isJson = (response.headers.get('content-type') || '').includes('application/json');
  const data = isJson ? await response.json() : null;

  if (!response.ok) {
    // A 401 without a token is a failed login, not an expired session. Also skip it
    // when the user has logged out or in again while this request was running.
    if (response.status === 401 && sentToken && sentToken === authToken && unauthorizedHandler) {
      unauthorizedHandler();
    }
    const message = typeof data?.error === 'string'
      ? data.error
      : `Request failed with status ${response.status}`;
    throw new ApiError(message, response.status, Array.isArray(data?.details) ? data.details : [], data);
  }
  return data;
}
