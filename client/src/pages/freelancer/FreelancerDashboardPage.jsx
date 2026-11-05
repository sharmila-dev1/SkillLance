import useAuth from "../../hooks/useAuth.js";

export default function FreelancerDashboardPage() {
  const { user } = useAuth();

  return (
    <section className="section">
      <div className="container">
        <h1 className="h2">Freelancer dashboard</h1>
        <p className="text-muted">
          Signed in as <strong>{user.name}</strong> ({user.email}). Browsing
          projects and sending proposals arrive in the next phases.
        </p>
      </div>
    </section>
  );
}
