import { useEffect, useRef, useState } from 'react';
import PictogramCard from './PictogramCard.jsx';

// One step of the activity at a time, with its picture (proposal: "Step-by-step
// view"). Big Back / Next buttons; nothing moves on by itself.
export default function StepViewer({ title, steps, onClose }) {
  const [index, setIndex] = useState(0);
  const step = steps[index];
  const last = index === steps.length - 1;
  const headingRef = useRef(null);

  // Opening the steps moves the keyboard / screen reader focus to them.
  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  return (
    <section className="step-viewer" aria-labelledby="steps-title">
      <h2 id="steps-title" ref={headingRef} tabIndex={-1}>{title}: step {index + 1} of {steps.length}</h2>

      <ol className="step-dots" aria-hidden="true">
        {steps.map((s, i) => <li key={i} className={i === index ? 'current' : i < index ? 'past' : ''} />)}
      </ol>

      <div className="step-body">
        <PictogramCard id={step.pictogramId ?? null} alt={step.text} size="xl" />
        <p className="step-text">{step.text}</p>
      </div>

      <div className="step-actions">
        <button type="button" className="button big" onClick={() => setIndex(index - 1)} disabled={index === 0}>
          ← Back
        </button>
        {last ? (
          <button type="button" className="button primary big" onClick={onClose}>Back to the activity</button>
        ) : (
          <button type="button" className="button primary big" onClick={() => setIndex(index + 1)}>Next →</button>
        )}
      </div>
      {!last && <button type="button" className="button close-steps" onClick={onClose}>Close the steps</button>}
    </section>
  );
}
