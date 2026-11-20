import { Link } from "react-router-dom";
import useAuth from "../../hooks/useAuth.js";

export default function ClientDashboardPage() {
  const { user } = useAuth();

  return (
    <section className="section">
      <div className="container">
        <h1 className="h2">Client dashboard</h1>
        <p className="text-muted">
          Signed in as <strong>{user.name}</strong> ({user.email}). The full
          dashboard arrives in Phase 9.
        </p>
        <Link to="/client/projects" className="btn btn-primary">
          My projects
        </Link>
      </div>
    </section>
  );
}
