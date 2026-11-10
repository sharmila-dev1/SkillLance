import { Link } from "react-router-dom";

export default function EmptyState({
  title,
  message,
  actionTo,
  actionLabel,
  onAction,
}) {
  return (
    <div className="fh-card text-center py-5 px-3">
      <h3 className="h5">{title}</h3>
      <p className="text-muted mb-3">{message}</p>
      {actionTo && (
        <Link to={actionTo} className="btn btn-primary">
          {actionLabel}
        </Link>
      )}
      {onAction && (
        <button type="button" className="btn btn-primary" onClick={onAction}>
          {actionLabel}
        </button>
      )}
    </div>
  );
}
