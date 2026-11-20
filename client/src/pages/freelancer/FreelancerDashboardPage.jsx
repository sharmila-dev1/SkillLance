import { Link } from "react-router-dom";
import useAuth from "../../hooks/useAuth.js";

export default function FreelancerDashboardPage() {
  const { user } = useAuth();

  return (
    <section className="section">
      <div className="container">
        <h1 className="h2">Freelancer dashboard</h1>
        <p className="text-muted">
          Signed in as <strong>{user.name}</strong> ({user.email}). The full
          dashboard arrives in Phase 9.
        </p>
        <div className="d-flex flex-wrap gap-2">
          <Link to="/freelancer/proposals" className="btn btn-primary">
            My proposals
          </Link>
          <Link to="/projects" className="btn btn-outline-primary">
            Browse projects
          </Link>
        </div>
      </div>
    </section>
  );
}
