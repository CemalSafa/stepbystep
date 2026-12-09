import { useState } from 'react';
import ErrorMessage from './ErrorMessage.jsx';

// "Delete" button that asks inside the page (no pop-up window) and says what
// will happen. onConfirm is the request; its error (for example 409) is shown here.
export default function ConfirmDelete({ buttonLabel, question, onConfirm }) {
  const [confirming, setConfirming] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(null);

  async function handleDelete() {
    setPending(true);
    setError(null);
    try {
      await onConfirm();
    } catch (err) {
      setError(err);
      setPending(false);
      setConfirming(false);
    }
  }

  return (
    <div className="delete-zone">
      <ErrorMessage error={error} />
      {confirming ? (
        <div className="confirm" role="group" aria-label="Confirm delete">
          <p>{question}</p>
          <div className="form-actions">
            <button className="button danger" type="button" onClick={handleDelete} disabled={pending}>
              {pending ? 'Deleting...' : 'Yes, delete'}
            </button>
            <button className="button" type="button" onClick={() => setConfirming(false)} disabled={pending}>
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <button className="button" type="button" onClick={() => setConfirming(true)}>{buttonLabel}</button>
      )}
    </div>
  );
}
