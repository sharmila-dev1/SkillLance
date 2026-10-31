import { Link } from "react-router-dom";
import { FiTool } from "react-icons/fi";

export default function ComingSoon({ title, phase }) {
  return (
    <section className="section">
      <div className="container text-center" style={{ maxWidth: 560 }}>
        <FiTool size={40} className="text-primary mb-3" aria-hidden="true" />
        <h1 className="h2">{title}</h1>
        <p className="text-muted">
          This page will be built in {phase} of the project.
        </p>
        <Link to="/" className="btn btn-primary">
          Back to home
        </Link>
      </div>
    </section>
  );
}
