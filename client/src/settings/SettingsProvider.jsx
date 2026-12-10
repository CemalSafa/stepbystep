import { useCallback, useEffect, useMemo, useReducer, useSyncExternalStore } from 'react';
import {
  applyToDocument, loadSettings, saveSettings, settingsReducer, systemPrefersDark, watchSystemTheme,
} from './settings.js';
import { SettingsContext } from './useSettings.js';

// Read and applied once when this module loads, before React draws anything, so
// a dark-theme device never flashes a white page on start-up.
const initialSettings = loadSettings();
applyToDocument(initialSettings, systemPrefersDark());

export function SettingsProvider({ children }) {
  const [settings, dispatch] = useReducer(settingsReducer, initialSettings);
  // Re-renders when the device switches between light and dark (for theme 'system').
  const prefersDark = useSyncExternalStore(watchSystemTheme, systemPrefersDark);

  // After every change: save it, and put it on <html> for the CSS.
  useEffect(() => {
    saveSettings(settings);
    applyToDocument(settings, prefersDark);
  }, [settings, prefersDark]);

  const set = useCallback((key, value) => dispatch({ type: 'set', key, value }), []);
  const reset = useCallback(() => dispatch({ type: 'reset' }), []);
  const value = useMemo(() => ({ settings, set, reset }), [settings, set, reset]);

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}
