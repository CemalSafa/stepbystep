import SystemStatus from '../components/SystemStatus.jsx';
import { DEFAULTS } from '../settings/settings.js';
import { useSettings } from '../settings/useSettings.js';

// Settings of this device (proposal 3.2). A change is used at once, there is no
// Save button: the caregiver sees the result while choosing.
const THEMES = [
  { value: 'system', label: 'Same as this device', hint: 'Light or dark, as the device is set' },
  { value: 'light', label: 'Light', hint: 'Dark text on an off-white page' },
  { value: 'dark', label: 'Dark', hint: 'Light text on a dark grey page' },
];
const TEXT_SIZES = [
  { value: 'normal', label: 'Normal' },
  { value: 'large', label: 'Large' },
  { value: 'larger', label: 'Extra large' },
];

export default function SettingsPage() {
  const { settings, set, reset } = useSettings();
  const isDefault = Object.keys(DEFAULTS).every((key) => settings[key] === DEFAULTS[key]);

  return (
    <>
      <h1>Settings</h1>
      <p className="muted">These settings are saved on this device only. A tablet used in Focus Mode can have its own.</p>

      <section className="card settings">
        <fieldset className="setting">
          <legend>Calm mode</legend>
          <label className="switch-row">
            <input type="checkbox" checked={settings.calmMode}
              onChange={(e) => set('calmMode', e.target.checked)} />
            <span>
              <strong>Use calm mode</strong>
              <span className="hint">Softer colours everywhere. In Focus Mode: no stars, and the timer shows
                whole minutes instead of seconds that change all the time.</span>
            </span>
          </label>
        </fieldset>

        <fieldset className="setting">
          <legend>Text size</legend>
          <div className="choice-row">
            {TEXT_SIZES.map((size) => (
              <label key={size.value} className={`choice text-choice text-${size.value}`}>
                <input type="radio" name="textSize" value={size.value} checked={settings.textSize === size.value}
                  onChange={() => set('textSize', size.value)} />
                <span className="choice-sample" aria-hidden="true">Aa</span>
                <span>{size.label}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset className="setting">
          <legend>Theme</legend>
          <div className="choice-row">
            {THEMES.map((theme) => (
              <label key={theme.value} className="choice">
                <input type="radio" name="theme" value={theme.value} checked={settings.theme === theme.value}
                  onChange={() => set('theme', theme.value)} />
                <span>
                  <strong>{theme.label}</strong>
                  <span className="hint">{theme.hint}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className="form-actions">
          <button type="button" className="button" onClick={reset} disabled={isDefault}>Back to the default settings</button>
        </div>
      </section>

      <SystemStatus />
    </>
  );
}
