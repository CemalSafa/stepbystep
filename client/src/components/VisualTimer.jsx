import { useCountdown } from '../focus/useCountdown.js';

const R = 54;
const CIRCUMFERENCE = 2 * Math.PI * R;

const clock = (ms) => {
  const seconds = Math.ceil(ms / 1000);
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
};

// A ring that empties as the activity's time runs out (proposal, Figure 2).
// Seeing time pass is easier than reading a number. When the time is up nothing
// flashes or beeps: the ring is empty and the text says so; the person still
// presses "I'm done" themselves.
export default function VisualTimer({ minutes }) {
  const totalMs = minutes * 60 * 1000;
  const { remainingMs, running, finished, pause, resume } = useCountdown(totalMs);
  const left = remainingMs / totalMs; // 1 = full ring, 0 = empty

  return (
    <div className="visual-timer">
      <div role="timer" aria-label={finished ? 'Time is up' : `${clock(remainingMs)} minutes left`}>
        <svg viewBox="0 0 120 120" className="timer-ring" aria-hidden="true">
          <circle cx="60" cy="60" r={R} className="timer-track" />
          <circle cx="60" cy="60" r={R} className="timer-left"
            strokeDasharray={CIRCUMFERENCE} strokeDashoffset={CIRCUMFERENCE * (1 - left)}
            transform="rotate(-90 60 60)" />
        </svg>
        <div className="timer-text" aria-hidden="true">
          {finished ? <strong className="time-up">Time is up</strong> : (
            <>
              <strong>{clock(remainingMs)}</strong>
              <span>minutes left</span>
            </>
          )}
        </div>
      </div>
      {!finished && (
        <button type="button" className="button timer-toggle" onClick={running ? pause : resume}>
          {running ? 'Pause' : 'Resume'}
        </button>
      )}
    </div>
  );
}
