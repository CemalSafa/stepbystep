import { createContext, useContext } from 'react';

// Filled by <SettingsProvider>. Kept apart from the component, like AuthContext,
// because Fast Refresh needs component files to export only components.
export const SettingsContext = createContext(null);

// Returns { settings, set(key, value), reset() }.
export function useSettings() {
  const value = useContext(SettingsContext);
  if (!value) throw new Error('useSettings must be used inside <SettingsProvider>');
  return value;
}
