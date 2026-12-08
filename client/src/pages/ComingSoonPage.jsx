// A placeholder for a page that a later step builds.
export default function ComingSoonPage({ title, step }) {
  return (
    <>
      <h1>{title}</h1>
      <p className="muted">This page is built in step {step}.</p>
    </>
  );
}
