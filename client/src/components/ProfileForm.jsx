import { useState } from 'react';
import ErrorMessage from './ErrorMessage.jsx';
import { AGE_GROUPS, COLORS } from '../profiles/profileOptions.js';

const EMPTY = { name: '', ageGroup: 'child', color: 'teal', notes: '' };

// Used for both adding and editing. The parent gives it a new `key` when it
// switches between profiles, so the fields start from the right values.
export default function ProfileForm({ initial, submitLabel, onSubmit, onCancel }) {
  const [values, setValues] = useState(() => ({ ...EMPTY, ...initial }));
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(null);

  const set = (field) => (e) => setValues((v) => ({ ...v, [field]: e.target.value }));

  async function handleSubmit(e) {
    e.preventDefault();
    if (pending) return;
    setPending(true);
    setError(null);
    try {
      await onSubmit({
        name: values.name,
        ageGroup: values.ageGroup,
        color: values.color,
        notes: values.notes,
      });
    } catch (err) {
      setError(err);
      setPending(false);
    }
  }

  return (
    <form className="form" onSubmit={handleSubmit}>
      <ErrorMessage error={error} />

      <label htmlFor="profile-name">Name</label>
      <input id="profile-name" value={values.name} onChange={set('name')}
        maxLength={40} required disabled={pending} />

      <label htmlFor="profile-age">Age group</label>
      <select id="profile-age" value={values.ageGroup} onChange={set('ageGroup')} disabled={pending}>
        {AGE_GROUPS.map((g) => <option key={g.value} value={g.value}>{g.label}</option>)}
      </select>

      <fieldset className="color-field" disabled={pending}>
        <legend>Colour</legend>
        {COLORS.map((c) => (
          <label key={c} className={`swatch color-${c}`}>
            <input type="radio" name="profile-color" value={c}
              checked={values.color === c} onChange={set('color')} />
            <span className="visually-hidden">{c}</span>
          </label>
        ))}
      </fieldset>

      <label htmlFor="profile-notes">Notes for caregivers</label>
      <textarea id="profile-notes" rows={3} value={values.notes} onChange={set('notes')}
        maxLength={500} disabled={pending}
        placeholder="For example: likes trains, loud noises are hard" />

      <div className="form-actions">
        <button className="button primary" type="submit" disabled={pending}>
          {pending ? 'Saving...' : submitLabel}
        </button>
        <button className="button" type="button" onClick={onCancel} disabled={pending}>Cancel</button>
      </div>
    </form>
  );
}
