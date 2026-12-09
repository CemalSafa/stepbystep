import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { createActivity, deleteActivity, getActivity, updateActivity } from '../api/activities.js';
import ActivityEditor from '../components/ActivityEditor.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';
import ConfirmDelete from '../components/ConfirmDelete.jsx';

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
        <ConfirmDelete
          buttonLabel="Delete activity"
          question={`Delete “${activity.title}”? It will be removed from the activity list.`}
          onConfirm={async () => { await deleteActivity(activity.id); onDone(); }}
        />
      </ActivityEditor>
    </>
  );
}
