import { createContext, useContext } from 'react';

// Filled by <ProfilesProvider>. Separate file for the same Fast Refresh reason as useAuth.js.
export const ProfilesContext = createContext(null);

// Returns { profiles, status, error, selected, select, add, update, remove, reload }.
export function useProfiles() {
  const value = useContext(ProfilesContext);
  if (!value) throw new Error('useProfiles must be used inside <ProfilesProvider>');
  return value;
}
