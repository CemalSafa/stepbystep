import PictogramCard from './PictogramCard.jsx';

// NOW: what to do at the moment, with a large picture. NEXT: what comes after it,
// small. Knowing what comes next makes a change of activity less of a surprise.
export default function NowNextBoard({ now, next }) {
  return (
    <div className="now-next">
      <section className="now-card" aria-labelledby="now-label">
        <h2 id="now-label" className="board-label">Now</h2>
        <PictogramCard id={now.activity.pictogramId} alt={now.activity.title} size="xl" />
        <p className="now-title">{now.activity.title}</p>
      </section>

      <section className="next-card" aria-labelledby="next-label">
        <h2 id="next-label" className="board-label">Next</h2>
        {next ? (
          <div className="next-body">
            <PictogramCard id={next.activity.pictogramId} alt={next.activity.title} size="xs" />
            <span>{next.activity.title}</span>
          </div>
        ) : (
          <p className="next-body muted">This is the last one for today.</p>
        )}
      </section>
    </div>
  );
}
