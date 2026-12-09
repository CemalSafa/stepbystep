import { useHoldToConfirm } from '../focus/useHoldToConfirm.js';

// Focus Mode's only way out: hold for 3 seconds. The bar inside fills while it
// is held, so the caregiver sees it working.
export default function HoldToExitButton({ onExit, seconds = 3 }) {
  const { progress, holding, handlers } = useHoldToConfirm(onExit, seconds * 1000);
  return (
    <button type="button" className="hold-exit" {...handlers}
      aria-label={`Hold to exit: keep pressing for ${seconds} seconds`}>
      <span className="hold-exit-fill" style={{ width: `${progress * 100}%` }} aria-hidden="true" />
      <span className="hold-exit-text">{holding ? 'Keep holding...' : 'Hold to exit'}</span>
    </button>
  );
}
