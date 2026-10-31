import { Link } from "react-router-dom";

export default function SectionHeader({
  title,
  subtitle,
  actionTo,
  actionLabel,
  centered = false,
}) {
  const layout = centered
    ? "text-center align-items-center"
    : "flex-md-row justify-content-between align-items-md-end";

  return (
    <div className={`fh-section-header d-flex flex-column gap-3 ${layout}`}>
      <div>
        <h2 className="fs-2 mb-2">{title}</h2>
        {subtitle && <p className="text-muted mb-0">{subtitle}</p>}
      </div>
      {actionTo && (
        <Link to={actionTo} className="btn btn-outline-primary">
          {actionLabel}
        </Link>
      )}
    </div>
  );
}
