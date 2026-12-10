import { useState } from "react";
import toast from "react-hot-toast";
import FormTextarea from "../forms/FormTextarea.jsx";
import StarRatingInput from "./StarRatingInput.jsx";
import { getErrorMessage, getFieldErrors } from "../../services/api.js";
import { createReview } from "../../services/reviewService.js";

export default function ReviewForm({ contractId, onSubmitted }) {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError("");

    const validationErrors = {};
    if (rating < 1)
      validationErrors.rating = "Please choose a rating from 1 to 5 stars";
    if (comment.trim().length > 1000) {
      validationErrors.comment = "Comment must be at most 1000 characters";
    }
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    setSubmitting(true);
    try {
      await createReview({
        contract: contractId,
        rating,
        comment: comment.trim(),
      });
      toast.success("Review submitted. Thank you!");
      onSubmitted();
    } catch (error) {
      const fieldErrors = getFieldErrors(error);
      setErrors(fieldErrors);
      if (Object.keys(fieldErrors).length === 0) {
        setFormError(getErrorMessage(error));
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      {formError && (
        <div className="alert alert-danger" role="alert">
          {formError}
        </div>
      )}

      <StarRatingInput
        value={rating}
        onChange={(value) => {
          setRating(value);
          setErrors((previous) => ({ ...previous, rating: undefined }));
        }}
        error={errors.rating}
      />

      <FormTextarea
        label="Comment (optional)"
        name="comment"
        value={comment}
        onChange={(event) => {
          setComment(event.target.value);
          setErrors((previous) => ({ ...previous, comment: undefined }));
        }}
        error={errors.comment}
        hint="What went well? Would you hire them again?"
        maxLength={1000}
        rows={4}
      />

      <button type="submit" className="btn btn-primary" disabled={submitting}>
        {submitting ? (
          <>
            <span
              className="spinner-border spinner-border-sm me-2"
              aria-hidden="true"
            />
            Submitting...
          </>
        ) : (
          "Submit review"
        )}
      </button>
    </form>
  );
}
