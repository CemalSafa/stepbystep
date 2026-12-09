import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { createActivity, deleteActivity, getActivity, updateActivity } from '../api/activities.js';
import ActivityEditor from '../components/ActivityEditor.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';

// /activities/new   -> an empty editor; saving creates the activity
// /activities/:id   -> the saved activity in the editor; save, or delete it
export default function ActivityEditorPage() {
  const { id } = useParams();
  const isNew = id === undefined;
  const navigate = useNavigate();
  const backToList = () => navigate('/activities');

  if (isNew) {
    return (
      <>
        <h1>New activity</h1>
        <ActivityEditor
          submitLabel="Create activity"
          onSubmit={async (body) => { await createActivity(body); backToList(); }}
          onCancel={backToList}
        />
      </>
    );
  }
  // key: opening another activity starts a fresh page state
  return <EditActivity key={id} id={id} onDone={backToList} />;
}

function EditActivity({ id, onDone }) {
  const [activity, setActivity] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    getActivity(id, controller.signal)
      .then(setActivity)
      .catch((err) => {
        if (err.name !== 'AbortError') setError(err);
      });
    return () => controller.abort();
  }, [id]);

  if (error) {
    return (
      <>
        <h1>Activity</h1>
        <ErrorMessage error={error} />
        <p><Link to="/activities">Back to activities</Link></p>
      </>
    );
  }
  if (!activity) return <p className="muted" role="status">Loading...</p>;

  return (
    <>
      <h1>Edit {activity.title}</h1>
      <ActivityEditor
        initial={activity}
        submitLabel="Save changes"
        onSubmit={async (body) => { await updateActivity(id, body); onDone(); }}
        onCancel={onDone}
      >
        <DeleteActivity activity={activity} onDeleted={onDone} />
      </ActivityEditor>
    </>
  );
}

// Asks inside the page (no pop-up window) before deleting.
function DeleteActivity({ activity, onDeleted }) {
  const [confirming, setConfirming] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(null);

  async function handleDelete() {
    setPending(true);
    setError(null);
    try {
      await deleteActivity(activity.id);
      onDeleted();
    } catch (err) {
      setError(err);
      setPending(false);
    }
  }

  return (
    <div className="delete-zone">
      <ErrorMessage error={error} />
      {confirming ? (
        <div className="confirm" role="group" aria-label="Confirm delete">
          <p>Delete &ldquo;{activity.title}&rdquo;? It will be removed from the activity list.</p>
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
        <button className="button" type="button" onClick={() => setConfirming(true)}>Delete activity</button>
      )}
    </div>
  );
}
