import StarRating from "./StarRating.jsx";
import { formatNumber } from "../../utils/format.js";

export default function RatingSummary({ summary }) {
  const counts = [5, 4, 3, 2, 1].map((star) => ({
    star,
    count: summary.breakdown?.[star] ?? 0,
  }));

  const recorded = counts.reduce((sum, item) => sum + item.count, 0);

  return (
    <div className="row g-4 align-items-center mb-4">
      <div className="col-sm-4 text-center">
        <p className="display-5 fw-bold mb-1">
          {Number(summary.averageRating).toFixed(1)}
        </p>
        <StarRating value={summary.averageRating} />
        <p className="small text-muted mt-1 mb-0">
          {formatNumber(summary.reviewCount)}{" "}
          {summary.reviewCount === 1 ? "review" : "reviews"}
        </p>
      </div>

      {recorded > 0 && (
        <div className="col-sm-8">
          {counts.map(({ star, count }) => (
            <div className="d-flex align-items-center gap-2 mb-1" key={star}>
              <span className="small text-nowrap" style={{ width: "3.5rem" }}>
                {star} {star === 1 ? "star" : "stars"}
              </span>
              <div
                className="progress flex-grow-1"
                role="presentation"
                style={{ height: 8 }}
              >
                <div
                  className="progress-bar bg-warning"
                  style={{ width: `${(count / recorded) * 100}%` }}
                />
              </div>
              <span
                className="small text-muted text-end"
                style={{ width: "2rem" }}
              >
                {count}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
