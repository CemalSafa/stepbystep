import { useState } from 'react';
import { useAuth } from '../auth/useAuth.js';
import { useProfiles } from '../profiles/useProfiles.js';
import ProfileCard from '../components/ProfileCard.jsx';
import ProfileDetails from '../components/ProfileDetails.jsx';
import ProfileForm from '../components/ProfileForm.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';

// Left: the people the caregiver supports. Right: the selected person, or the
// form to add or edit one (proposal, Figure 1). Step 6 adds today's routine.
export default function DashboardPage() {
  const { user } = useAuth();
  const { profiles, status, error, selected, select, add, update, remove, reload } = useProfiles();
  const [mode, setMode] = useState('view'); // 'view' | 'add' | 'edit'

  function selectProfile(id) {
    select(id);
    setMode('view');
  }

  let panel;
  if (mode === 'add') {
    panel = (
      <>
        <h2>Add a person</h2>
        <ProfileForm
          key="new"
          submitLabel="Add person"
          onSubmit={async (data) => { await add(data); setMode('view'); }}
          onCancel={() => setMode('view')}
        />
      </>
    );
  } else if (mode === 'edit' && selected) {
    panel = (
      <>
        <h2>Edit {selected.name}</h2>
        <ProfileForm
          key={selected.id}
          initial={selected}
          submitLabel="Save changes"
          onSubmit={async (data) => { await update(selected.id, data); setMode('view'); }}
          onCancel={() => setMode('view')}
        />
      </>
    );
  } else if (selected) {
    panel = (
      <ProfileDetails
        key={selected.id}
        profile={selected}
        onEdit={() => setMode('edit')}
        onDelete={remove}
      />
    );
  } else {
    panel = (
      <div className="empty-state">
        <h2>Who do you support?</h2>
        <p className="muted">Add the first person to start building their routines.</p>
        <button className="button primary" type="button" onClick={() => setMode('add')}>Add a person</button>
      </div>
    );
  }

  return (
    <>
      <h1>Hello, {user.name}</h1>

      <div className="dashboard">
        <section className="card people" aria-labelledby="people-title">
          <h2 id="people-title">People</h2>

          {status === 'loading' && <p className="muted" role="status">Loading...</p>}
          {status === 'error' && (
            <>
              <ErrorMessage error={error} />
              <button className="button" type="button" onClick={reload}>Try again</button>
            </>
          )}
          {status === 'ready' && profiles.length === 0 && <p className="muted">No one yet.</p>}

          <ul className="profile-list">
            {profiles.map((p) => (
              <li key={p.id}>
                <ProfileCard profile={p} selected={mode !== 'add' && selected?.id === p.id} onSelect={selectProfile} />
              </li>
            ))}
          </ul>

          {status === 'ready' && (
            <button className="button add-button" type="button" onClick={() => setMode('add')}
              disabled={mode === 'add'}>
              + Add a person
            </button>
          )}
        </section>

        <section className="card panel" aria-live="polite">
          {status === 'ready' ? panel : null}
        </section>
      </div>
    </>
  );
}
