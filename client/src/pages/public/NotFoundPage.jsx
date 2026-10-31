import { Link } from "react-router-dom";

export default function NotFoundPage() {
  return (
    <section className="section">
      <div className="container text-center" style={{ maxWidth: 560 }}>
        <p className="display-1 fw-bold text-primary mb-0">404</p>
        <h1 className="h3">Page not found</h1>
        <p className="text-muted">
          The page you are looking for doesn't exist or has been moved.
        </p>
        <Link to="/" className="btn btn-primary">
          Back to home
        </Link>
      </div>
    </section>
  );
}
