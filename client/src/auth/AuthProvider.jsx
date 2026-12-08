import { useCallback, useEffect, useMemo, useState } from 'react';
import { fetchMe, loginApi, registerApi } from '../api/auth.js';
import { setAuthToken, setUnauthorizedHandler } from '../api/request.js';
import { AuthContext } from './useAuth.js';

const STORAGE_KEY = 'stepbystep-session';

// Only the token and the public user object are stored, never the password.
function loadSession() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved && typeof saved.token === 'string' && saved.user && typeof saved.user.email === 'string') {
      return { token: saved.token, user: saved.user };
    }
  } catch {
    // Unreadable or blocked storage: start logged out.
  }
  return null;
}

function saveSession(session) {
  try {
    if (session) localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
    else localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Blocked storage: the session still works until the tab is closed.
  }
}

// Read once when this module loads, before any component renders, so the very
// first request already carries the saved token.
const initialSession = loadSession();
setAuthToken(initialSession?.token);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(initialSession);
  const [sessionExpired, setSessionExpired] = useState(false);
  // The token the server has confirmed in this tab. A token that came from a fresh
  // login is confirmed already; one read from localStorage is checked once below.
  const [verifiedToken, setVerifiedToken] = useState(null);

  // request.js gets the new token at once, before React re-renders and the
  // components start new requests.
  const applySession = useCallback((next) => {
    setAuthToken(next?.token);
    saveSession(next);
    setSession(next);
    setVerifiedToken(next?.token ?? null);
  }, []);

  const login = useCallback(async (email, password) => {
    const { token, user } = await loginApi(email, password);
    applySession({ token, user });
    setSessionExpired(false);
    return user;
  }, [applySession]);

  const register = useCallback(async (name, email, password) => {
    await registerApi(name, email, password);
    return login(email, password);
  }, [login]);

  // The server keeps no list of tokens, so logging out means forgetting the token here.
  const logout = useCallback(() => {
    applySession(null);
    setSessionExpired(false);
  }, [applySession]);

  // A request that carried the token got a 401: the token expired or is no longer valid.
  useEffect(() => {
    setUnauthorizedHandler(() => {
      applySession(null);
      setSessionExpired(true);
    });
    return () => setUnauthorizedHandler(null);
  }, [applySession]);

  // On start-up, check a saved token once with the server. An expired or invalid
  // token gets a 401, and the handler above ends the session. A valid one refreshes
  // the saved user (for example a name changed on another device).
  const savedToken = session?.token;
  useEffect(() => {
    if (!savedToken || savedToken === verifiedToken) return;
    const controller = new AbortController();
    fetchMe(controller.signal)
      .then((user) => applySession({ token: savedToken, user }))
      .catch(() => {
        // 401 is handled by the unauthorized handler; a network error keeps the
        // saved session, so the app still opens while the server is unreachable.
      });
    return () => controller.abort();
  }, [savedToken, verifiedToken, applySession]);

  const value = useMemo(() => ({
    user: session?.user ?? null,
    sessionExpired,
    login,
    register,
    logout,
  }), [session, sessionExpired, login, register, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
