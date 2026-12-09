import PictogramCard from './PictogramCard.jsx';
import { MAX_STEPS, newStep } from '../activities/steps.js';

// The steps of an activity, in order (proposal, Figure 3). Each step has a text
// and an optional picture; steps can be moved up or down and deleted.
// Clicking a step's picture makes the search panel choose (or remove) that picture.
// `steps` items look like { key, text, pictogramId }; `key` only exists in the
// browser so React can follow a step while it moves. It is not sent to the server.
export default function StepListEditor({ steps, onChange, pickingFor, onPickPicture, disabled }) {
  function edit(key, changes) {
    onChange(steps.map((s) => (s.key === key ? { ...s, ...changes } : s)));
  }

  function move(index, by) {
    const next = [...steps];
    const [step] = next.splice(index, 1);
    next.splice(index + by, 0, step);
    onChange(next);
  }

  function remove(key) {
    onChange(steps.filter((s) => s.key !== key));
  }

  return (
    <fieldset className="steps-field" disabled={disabled}>
      <legend>Steps <span className="muted">({steps.length} of {MAX_STEPS})</span></legend>

      {steps.length === 0 && <p className="muted">No steps yet. Small steps make a task easier to follow.</p>}

      <ol className="step-list">
        {steps.map((step, i) => {
          const n = i + 1;
          const picking = pickingFor === step.key;
          return (
            <li key={step.key} className={`step-row${picking ? ' picking' : ''}`}>
              <button type="button" className="step-picture" aria-pressed={picking}
                aria-label={`Choose a picture for step ${n}`} onClick={() => onPickPicture(step.key)}>
                <PictogramCard id={step.pictogramId} alt={step.text || `Step ${n}`} size="xs" />
              </button>

              <label htmlFor={`step-${step.key}`} className="visually-hidden">Step {n} text</label>
              <input id={`step-${step.key}`} value={step.text} required maxLength={80}
                placeholder={`Step ${n}`} onChange={(e) => edit(step.key, { text: e.target.value })} />

              <div className="step-actions">
                <button type="button" className="icon-button" aria-label={`Move step ${n} up`}
                  disabled={i === 0} onClick={() => move(i, -1)}>↑</button>
                <button type="button" className="icon-button" aria-label={`Move step ${n} down`}
                  disabled={i === steps.length - 1} onClick={() => move(i, 1)}>↓</button>
                <button type="button" className="icon-button" aria-label={`Delete step ${n}`}
                  onClick={() => remove(step.key)}>✕</button>
              </div>
            </li>
          );
        })}
      </ol>

      <button type="button" className="button" disabled={steps.length >= MAX_STEPS}
        onClick={() => onChange([...steps, newStep()])}>
        + Add step
      </button>
    </fieldset>
  );
}
