import { FaStar } from "react-icons/fa";

export default function StarRating({ value }) {
  const filled = Math.round(Number(value) || 0);

  return (
    <span
      className="fh-stars"
      role="img"
      aria-label={`${Number(value) || 0} out of 5 stars`}
    >
      {[1, 2, 3, 4, 5].map((star) => (
        <FaStar
          key={star}
          className={star <= filled ? "fh-rating" : "fh-star-empty"}
          aria-hidden="true"
        />
      ))}
    </span>
  );
}
