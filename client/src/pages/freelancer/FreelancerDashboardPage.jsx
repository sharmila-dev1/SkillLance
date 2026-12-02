import { Link } from "react-router-dom";
import useAuth from "../../hooks/useAuth.js";
import { getWorkLinks } from "../../utils/roles.js";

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
          {getWorkLinks("freelancer").map((link, index) => (
            <Link
              key={link.to}
              to={link.to}
              className={`btn ${index === 0 ? "btn-primary" : "btn-outline-primary"}`}
            >
              {link.label}
            </Link>
          ))}
          <Link to="/projects" className="btn btn-outline-primary">
            Browse projects
          </Link>
        </div>
      </div>
    </section>
  );
}
