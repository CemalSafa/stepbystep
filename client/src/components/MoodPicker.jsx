import { MOODS } from '../moods/moods.js';
import PictogramCard from './PictogramCard.jsx';

// "How do you feel?" (proposal 3.6). Six large faces with their names; one tap
// chooses. The chosen face is marked with a frame and a tick, not only with colour.
export default function MoodPicker({ value, onChange, disabled = false, labelId }) {
  return (
    <div className="mood-picker" role="group" aria-labelledby={labelId}>
      {MOODS.map((mood) => {
        const chosen = mood.value === value;
        return (
          <button key={mood.value} type="button" className={`mood-option${chosen ? ' chosen' : ''}`}
            aria-pressed={chosen} disabled={disabled} onClick={() => onChange(mood.value)}>
            <PictogramCard id={mood.pictogramId} alt="" size="sm" />
            <span>{chosen ? `✓ ${mood.label}` : mood.label}</span>
          </button>
        );
      })}
    </div>
  );
}
