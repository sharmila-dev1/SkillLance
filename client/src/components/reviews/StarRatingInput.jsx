import { FaStar } from "react-icons/fa";

const RATING_LABELS = ["Poor", "Fair", "Good", "Very good", "Excellent"];

export default function StarRatingInput({ value, onChange, error }) {
  return (
    <fieldset className="mb-3">
      <legend className="form-label fw-semibold fs-6">Your rating</legend>

      <div className="d-flex flex-wrap align-items-center gap-1">
        {RATING_LABELS.map((label, index) => {
          const star = index + 1;
          return (
            <label key={star} className="fh-star-option">
              <input
                type="radio"
                name="rating"
                value={star}
                checked={value === star}
                onChange={() => onChange(star)}
                className="visually-hidden"
              />
              <FaStar
                size={30}
                className={star <= value ? "fh-rating" : "fh-star-empty"}
                aria-hidden="true"
              />
              <span className="visually-hidden">
                {star} {star === 1 ? "star" : "stars"}: {label}
              </span>
            </label>
          );
        })}
        {value > 0 && (
          <span className="ms-2 text-muted">{RATING_LABELS[value - 1]}</span>
        )}
      </div>

      {error && (
        <div className="text-danger small mt-2" role="alert">
          {error}
        </div>
      )}
    </fieldset>
  );
}
