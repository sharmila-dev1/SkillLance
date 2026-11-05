import useAuth from "../../hooks/useAuth.js";

export default function ClientDashboardPage() {
  const { user } = useAuth();

  return (
    <section className="section">
      <div className="container">
        <h1 className="h2">Client dashboard</h1>
        <p className="text-muted">
          Signed in as <strong>{user.name}</strong> ({user.email}). Posting
          projects and reviewing proposals arrive in the next phases.
        </p>
      </div>
    </section>
  );
}