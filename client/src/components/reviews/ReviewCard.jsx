import StarRating from "./StarRating.jsx";
import { formatDate } from "../../utils/format.js";

export default function ReviewCard({ review, heading, subheading }) {
  return (
    <article className="fh-review">
      <div className="d-flex flex-wrap justify-content-between align-items-start gap-2">
        <div>
          {heading && <div className="fw-semibold">{heading}</div>}
          {subheading && <div className="small text-muted">{subheading}</div>}
        </div>
        <span className="small text-muted">{formatDate(review.createdAt)}</span>
      </div>

      <div className="my-2">
        <StarRating value={review.rating} />
      </div>

      {review.comment ? (
        <p className="fh-prewrap mb-0">{review.comment}</p>
      ) : (
        <p className="text-muted mb-0">No written comment.</p>
      )}
    </article>
  );
}
