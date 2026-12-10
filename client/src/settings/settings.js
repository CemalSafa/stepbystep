// Device settings (proposal 3.2: calm mode, text size, theme). They belong to the
// device, not to the account: the child's tablet can use large text and calm
// mode while the caregiver's phone does not. So they are kept in this browser's
// localStorage, not on the server (proposal, Figure 5: "localStorage (device settings)").

const STORAGE_KEY = 'stepbystep-settings';

// Every setting with the values it may take. The first value is the default.
export const OPTIONS = {
  theme: ['system', 'light', 'dark'], // system = follow the device's own light/dark choice
  textSize: ['normal', 'large', 'larger'],
  calmMode: [false, true],
};

export const DEFAULTS = Object.fromEntries(Object.entries(OPTIONS).map(([key, values]) => [key, values[0]]));

// Keeps only known settings with allowed values. Whatever else is in storage
// (an old version, a hand-edited value) falls back to the default.
export function cleanSettings(raw) {
  const clean = { ...DEFAULTS };
  if (raw && typeof raw === 'object') {
    for (const [key, values] of Object.entries(OPTIONS)) {
      if (values.includes(raw[key])) clean[key] = raw[key];
    }
  }
  return clean;
}

// The reducer: every change of the settings goes through here.
//   { type: 'set', key: 'textSize', value: 'large' }
//   { type: 'reset' }
// An unknown key or value changes nothing, so a bug cannot store nonsense.
export function settingsReducer(state, action) {
  switch (action.type) {
    case 'set':
      if (!OPTIONS[action.key]?.includes(action.value)) return state;
      return state[action.key] === action.value ? state : { ...state, [action.key]: action.value };
    case 'reset':
      return DEFAULTS;
    default:
      throw new Error(`Unknown settings action: ${action.type}`);
  }
}

export function loadSettings() {
  try {
    return cleanSettings(JSON.parse(localStorage.getItem(STORAGE_KEY)));
  } catch {
    return DEFAULTS; // unreadable or blocked storage
  }
}

export function saveSettings(settings) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Blocked storage: the settings still work until the tab is closed.
  }
}

// The device's own preference, for theme 'system'.
const darkQuery = () => window.matchMedia('(prefers-color-scheme: dark)');
export const systemPrefersDark = () => darkQuery().matches;
export function watchSystemTheme(onChange) {
  const query = darkQuery();
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
}

// Puts the settings on <html>, where index.css reads them:
//   <html data-theme="dark" data-text="large" data-calm="true">
export function applyToDocument(settings, prefersDark) {
  const root = document.documentElement;
  const dark = settings.theme === 'dark' || (settings.theme === 'system' && prefersDark);
  root.dataset.theme = dark ? 'dark' : 'light';
  root.dataset.text = settings.textSize;
  root.dataset.calm = String(settings.calmMode);
}
