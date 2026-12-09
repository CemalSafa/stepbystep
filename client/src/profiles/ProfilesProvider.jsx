import { useCallback, useEffect, useMemo, useState } from 'react';
import { createProfile, deleteProfile, listProfiles, updateProfile } from '../api/profiles.js';
import { useAuth } from '../auth/useAuth.js';
import { ProfilesContext } from './useProfiles.js';

// Keeps the caregiver's profiles and which one is selected. Every protected page
// can read them: the dashboard now, the routine editor and Focus Mode later.
// The selected profile is remembered per caregiver in localStorage.
const selectedKey = (userId) => `stepbystep-selected-profile-${userId}`;

function readSelected(userId) {
  try {
    return localStorage.getItem(selectedKey(userId));
  } catch {
    return null;
  }
}

function writeSelected(userId, profileId) {
  try {
    if (profileId) localStorage.setItem(selectedKey(userId), profileId);
    else localStorage.removeItem(selectedKey(userId));
  } catch {
    // blocked storage: the selection just is not remembered
  }
}

const byName = (a, b) => a.name.localeCompare(b.name, 'tr');

export function ProfilesProvider({ children }) {
  const { user } = useAuth();
  const [profiles, setProfiles] = useState([]);
  const [status, setStatus] = useState('loading'); // 'loading' | 'ready' | 'error'
  const [error, setError] = useState(null);
  const [selectedId, setSelectedId] = useState(() => readSelected(user.id));
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    listProfiles(controller.signal)
      .then((list) => {
        setProfiles(list);
        setStatus('ready');
        setError(null);
      })
      .catch((err) => {
        if (err.name === 'AbortError') return;
        setError(err);
        setStatus('error');
      });
    return () => controller.abort();
  }, [reloadTick]);

  const reload = useCallback(() => {
    setStatus('loading');
    setReloadTick((t) => t + 1);
  }, []);

  const select = useCallback((id) => {
    setSelectedId(id);
    writeSelected(user.id, id);
  }, [user.id]);

  // Every change waits for the server's answer and then uses the saved profile
  // the server sent back (no optimistic updates), so the screen never shows
  // something that was not saved.
  const add = useCallback(async (data) => {
    const created = await createProfile(data);
    setProfiles((list) => [...list, created].sort(byName));
    select(created.id);
    return created;
  }, [select]);

  const update = useCallback(async (id, data) => {
    const saved = await updateProfile(id, data);
    setProfiles((list) => list.map((p) => (p.id === id ? saved : p)).sort(byName));
    return saved;
  }, []);

  const remove = useCallback(async (id) => {
    await deleteProfile(id);
    setProfiles((list) => list.filter((p) => p.id !== id));
  }, []);

  // The selected profile, or the first one when nothing (or a deleted one) is selected.
  const selected = profiles.find((p) => p.id === selectedId) ?? profiles[0] ?? null;

  const value = useMemo(
    () => ({ profiles, status, error, selected, select, add, update, remove, reload }),
    [profiles, status, error, selected, select, add, update, remove, reload]
  );

  return <ProfilesContext.Provider value={value}>{children}</ProfilesContext.Provider>;
}
