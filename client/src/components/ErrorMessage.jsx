// Shows an ApiError: the server's message and, for validation errors, each problem.
// Server text is rendered as text (React escapes it), never as HTML.
export default function ErrorMessage({ error }) {
  if (!error) return null;
  return (
    <div className="alert" role="alert">
      <p>{error.message}</p>
      {error.details?.length > 0 && (
        <ul>
          {error.details.map((d, i) => <li key={`${i}-${d}`}>{d}</li>)}
        </ul>
      )}
    </div>
  );
}
