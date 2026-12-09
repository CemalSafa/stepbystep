import { useState } from 'react';
import ProfileAvatar from './ProfileAvatar.jsx';
import ErrorMessage from './ErrorMessage.jsx';
import { ageGroupLabel } from '../profiles/profileOptions.js';

// The right side of the dashboard for the selected profile. Deleting asks first,
// inside the page (no pop-up window), and says what will be removed.
export default function ProfileDetails({ profile, onEdit, onDelete }) {
  const [confirming, setConfirming] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(null);

  async function handleDelete() {
    setPending(true);
    setError(null);
    try {
      await onDelete(profile.id);
    } catch (err) {
      setError(err);
      setPending(false);
    }
  }

  return (
    <div className="profile-details">
      <div className="profile-heading">
        <ProfileAvatar profile={profile} size="lg" />
        <div>
          <h2>{profile.name}</h2>
          <p className="muted">{ageGroupLabel(profile.ageGroup)}</p>
        </div>
      </div>

      {profile.notes && <p className="notes">{profile.notes}</p>}

      <ErrorMessage error={error} />

      {confirming ? (
        <div className="confirm" role="group" aria-label="Confirm delete">
          <p>Delete {profile.name}? Their routines and history will be removed too.</p>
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
        <div className="form-actions">
          <button className="button" type="button" onClick={onEdit}>Edit</button>
          <button className="button" type="button" onClick={() => setConfirming(true)}>Delete</button>
        </div>
      )}

      <p className="muted placeholder-line">Today&apos;s routine for {profile.name} will appear here (step 6).</p>
    </div>
  );
}
