import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { listActivities } from '../api/activities.js';
import { createRoutine, deleteRoutine, getRoutine, updateRoutine } from '../api/routines.js';
import { useProfiles } from '../profiles/useProfiles.js';
import RoutineEditor from '../components/RoutineEditor.jsx';
import ConfirmDelete from '../components/ConfirmDelete.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';

// /routines/new -> a new routine for the selected person
// /routines/:id -> edit or delete a saved routine
export default function RoutineEditorPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { profiles, status, selected, select } = useProfiles();
  const [activities, setActivities] = useState(null);
  const [routine, setRoutine] = useState(null);
  const [error, setError] = useState(null);

  // The editor needs the activity library (to choose from) and, when editing,
  // the routine. Both requests run at the same time.
  useEffect(() => {
    const controller = new AbortController();
    Promise.all([
      listActivities(controller.signal),
      id ? getRoutine(id, controller.signal) : null,
    ])
      .then(([list, saved]) => {
        setActivities(list);
        setRoutine(saved);
      })
      .catch((err) => {
        if (err.name !== 'AbortError') setError(err);
      });
    return () => controller.abort();
  }, [id]);

  // Back to the list, showing the person this routine belongs to.
  function done(profileId) {
    if (profileId) select(profileId);
    navigate('/routines');
  }

  if (error) {
    return (
      <>
        <h1>Routine</h1>
        <ErrorMessage error={error} />
        <p><Link to="/routines">Back to routines</Link></p>
      </>
    );
  }
  if (status !== 'ready' || !activities || (id && !routine)) {
    return <p className="muted" role="status">Loading...</p>;
  }

  if (activities.length === 0) {
    return (
      <>
        <h1>Routine</h1>
        <div className="card empty-state">
          <h2>Create activities first</h2>
          <p className="muted">A routine is made of activities from your activity library.</p>
          <Link className="button primary" to="/activities/new">Create an activity</Link>
        </div>
      </>
    );
  }

  if (!id) {
    if (!selected) {
      return (
        <>
          <h1>New routine</h1>
          <p>Add a person on the <Link to="/">dashboard</Link> first.</p>
        </>
      );
    }
    return (
      <>
        <h1>New routine for {selected.name}</h1>
        <RoutineEditor
          activities={activities}
          submitLabel="Create routine"
          onSubmit={async (body) => { await createRoutine({ ...body, profile: selected.id }); done(selected.id); }}
          onCancel={() => done()}
        />
      </>
    );
  }

  const owner = profiles.find((p) => p.id === routine.profile);
  return (
    <>
      <h1>Edit {routine.name}{owner ? ` for ${owner.name}` : ''}</h1>
      <RoutineEditor
        key={routine.id}
        initial={routine}
        activities={activities}
        submitLabel="Save changes"
        onSubmit={async (body) => { await updateRoutine(routine.id, body); done(routine.profile); }}
        onCancel={() => done(routine.profile)}
      >
        <ConfirmDelete
          buttonLabel="Delete routine"
          question={`Delete “${routine.name}”? The activities stay in the library.`}
          onConfirm={async () => { await deleteRoutine(routine.id); done(routine.profile); }}
        />
      </RoutineEditor>
    </>
  );
}
