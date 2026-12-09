import ProfileAvatar from './ProfileAvatar.jsx';
import { ageGroupLabel } from '../profiles/profileOptions.js';

// One person in the list on the left of the dashboard. It is a button, so it
// works with the keyboard; aria-pressed tells screen readers which one is selected.
// routineCount is left out while the routines are still loading.
export default function ProfileCard({ profile, selected, onSelect, routineCount }) {
  return (
    <button
      type="button"
      className={`profile-card${selected ? ' selected' : ''}`}
      aria-pressed={selected}
      onClick={() => onSelect(profile.id)}
    >
      <ProfileAvatar profile={profile} />
      <span className="profile-card-text">
        <span className="profile-card-name">{profile.name}</span>
        <span className="muted">
          {ageGroupLabel(profile.ageGroup)}
          {routineCount !== undefined && ` · ${routineCount} ${routineCount === 1 ? 'routine' : 'routines'}`}
        </span>
      </span>
    </button>
  );
}
