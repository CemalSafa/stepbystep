import { useState } from 'react';
import ErrorMessage from './ErrorMessage.jsx';
import PictogramCard from './PictogramCard.jsx';
import PictogramSearch from './PictogramSearch.jsx';
import StepListEditor from './StepListEditor.jsx';
import { newStep, toActivityBody } from '../activities/steps.js';

const EMPTY = { title: '', durationMinutes: 10, pictogramId: null, steps: [] };

// Left: the activity form. Right: the pictogram search (proposal, Figure 3).
// `pickingFor` says where a chosen picture goes: 'main' or the key of a step.
// The search panel is outside the <form>, because a form cannot contain another form.
export default function ActivityEditor({ initial, submitLabel, onSubmit, onCancel, children }) {
  const [values, setValues] = useState(() => {
    const start = { ...EMPTY, ...initial };
    return { ...start, steps: start.steps.map((s) => newStep(s)) };
  });
  const [pickingFor, setPickingFor] = useState('main');
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(null);

  const set = (field) => (e) => setValues((v) => ({ ...v, [field]: e.target.value }));

  // If the step that was picking a picture is deleted, pictures go to the main picture again.
  const pickingStepIndex = values.steps.findIndex((s) => s.key === pickingFor);
  const target = pickingStepIndex === -1 ? 'main' : pickingFor;

  const selectedPictogram = target === 'main'
    ? values.pictogramId
    : values.steps[pickingStepIndex].pictogramId;

  const heading = target === 'main'
    ? 'The picture you choose becomes the main picture.'
    : `The picture you choose goes to step ${pickingStepIndex + 1}${values.steps[pickingStepIndex].text ? `: ${values.steps[pickingStepIndex].text}` : ''}.`;

  // id null = no picture
  function choosePictogram({ id }) {
    if (target === 'main') {
      setValues((v) => ({ ...v, pictogramId: id }));
    } else {
      setValues((v) => ({
        ...v,
        steps: v.steps.map((s) => (s.key === target ? { ...s, pictogramId: id } : s)),
      }));
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (pending) return;
    setPending(true);
    setError(null);
    try {
      await onSubmit(toActivityBody(values));
    } catch (err) {
      setError(err);
      setPending(false);
    }
  }

  return (
    <div className="editor">
      <section className="card">
        <form className="form" onSubmit={handleSubmit}>
          <ErrorMessage error={error} />

          <label htmlFor="activity-title">Title</label>
          <input id="activity-title" value={values.title} onChange={set('title')}
            maxLength={60} required disabled={pending} placeholder="For example: Brush teeth" />

          <label htmlFor="activity-duration">Duration (minutes)</label>
          <input id="activity-duration" type="number" min={1} max={240} step={1} required
            value={values.durationMinutes} onChange={set('durationMinutes')} disabled={pending}
            className="duration-input" />

          <span className="field-label" id="main-picture-label">Main picture</span>
          <div className={`picture-field${target === 'main' ? ' picking' : ''}`}>
            <PictogramCard id={values.pictogramId} alt={values.title || 'Activity picture'} size="md" />
            <div className="picture-actions">
              <button type="button" className="button" aria-pressed={target === 'main'}
                aria-describedby="main-picture-label" onClick={() => setPickingFor('main')} disabled={pending}>
                {target === 'main' ? 'Choosing in the search panel' : 'Choose main picture'}
              </button>
              {values.pictogramId != null && (
                <button type="button" className="button" disabled={pending}
                  onClick={() => setValues((v) => ({ ...v, pictogramId: null }))}>
                  Remove picture
                </button>
              )}
            </div>
          </div>

          <StepListEditor
            steps={values.steps}
            onChange={(steps) => setValues((v) => ({ ...v, steps }))}
            pickingFor={target}
            onPickPicture={setPickingFor}
            disabled={pending}
          />

          <div className="form-actions">
            <button className="button primary" type="submit" disabled={pending}>
              {pending ? 'Saving...' : submitLabel}
            </button>
            <button className="button" type="button" onClick={onCancel} disabled={pending}>Cancel</button>
          </div>
        </form>
        {children}
      </section>

      <PictogramSearch selectedId={selectedPictogram} onSelect={choosePictogram}
        onClear={() => choosePictogram({ id: null })} heading={heading} />
    </div>
  );
}
