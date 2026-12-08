// The frame shared by the login and register pages.
export default function AuthCard({ title, children }) {
  return (
    <main className="auth-page">
      <p className="brand">StepByStep</p>
      <section className="card auth-card" aria-labelledby="auth-title">
        <h1 id="auth-title">{title}</h1>
        {children}
      </section>
    </main>
  );
}
