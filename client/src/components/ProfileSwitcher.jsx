import ProfileAvatar from './ProfileAvatar.jsx';
import { useProfiles } from '../profiles/useProfiles.js';

// A row of the caregiver's people; the chosen one is the selected profile of the
// whole app (the same one the dashboard shows).
export default function ProfileSwitcher() {
  const { profiles, selected, select } = useProfiles();
  return (
    <div className="profile-switcher" role="group" aria-label="Choose a person">
      {profiles.map((p) => (
        <button key={p.id} type="button" className="profile-chip" aria-pressed={p.id === selected?.id}
          onClick={() => select(p.id)}>
          <ProfileAvatar profile={p} size="sm" />
          {p.name}
        </button>
      ))}
    </div>
  );
}
