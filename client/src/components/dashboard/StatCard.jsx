import { Link } from "react-router-dom";
import { formatNumber } from "../../utils/format.js";

export default function StatCard({ label, value, hint, to }) {
  const body = (
    <>
      <p className="small text-muted mb-1">{label}</p>
      <p className="fs-2 fw-bold mb-0 lh-1">
        {typeof value === "number" ? formatNumber(value) : value}
      </p>
      {hint && <p className="small text-muted mt-2 mb-0">{hint}</p>}
    </>
  );

  return to ? (
    <Link to={to} className="fh-card fh-card-hover fh-card-link p-3 p-md-4">
      {body}
    </Link>
  ) : (
    <div className="fh-card p-3 p-md-4 h-100">{body}</div>
  );
}
