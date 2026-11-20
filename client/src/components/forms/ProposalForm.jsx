import { useState } from "react";
import FormInput from "./FormInput.jsx";
import FormTextarea from "./FormTextarea.jsx";
import { getErrorMessage, getFieldErrors } from "../../services/api.js";
import { validateProposal } from "../../utils/validators.js";

export default function ProposalForm({
  initialValues,
  budgetType,
  submitLabel,
  submittingLabel,
  onSubmit,
  onCancel,
}) {
  const [values, setValues] = useState({
    coverLetter: initialValues?.coverLetter ?? "",
    proposedBudget: initialValues ? String(initialValues.proposedBudget) : "",
    estimatedDuration: initialValues
      ? String(initialValues.estimatedDuration)
      : "",
  });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const isHourly = budgetType === "hourly";

  const handleChange = (event) => {
    const { name, value } = event.target;
    setValues((previous) => ({ ...previous, [name]: value }));
    setErrors((previous) => ({ ...previous, [name]: undefined }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError("");

    const validationErrors = validateProposal(values);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    setSubmitting(true);
    try {
      await onSubmit({
        coverLetter: values.coverLetter.trim(),
        proposedBudget: Number(values.proposedBudget),
        estimatedDuration: Number(values.estimatedDuration),
      });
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

      <FormTextarea
        label="Cover letter"
        name="coverLetter"
        value={values.coverLetter}
        onChange={handleChange}
        error={errors.coverLetter}
        hint="At least 50 characters. Explain your experience and how you would approach this project."
        maxLength={3000}
      />

      <div className="row">
        <div className="col-sm-6">
          <FormInput
            label={isHourly ? "Your hourly rate ($)" : "Your price ($)"}
            name="proposedBudget"
            type="number"
            value={values.proposedBudget}
            onChange={handleChange}
            error={errors.proposedBudget}
            min={1}
            max={1000000}
            step="any"
            inputMode="decimal"
          />
        </div>
        <div className="col-sm-6">
          <FormInput
            label="Estimated delivery (days)"
            name="estimatedDuration"
            type="number"
            value={values.estimatedDuration}
            onChange={handleChange}
            error={errors.estimatedDuration}
            min={1}
            max={730}
            step={1}
            inputMode="numeric"
          />
        </div>
      </div>

      <div className="d-flex flex-wrap gap-2">
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? (
            <>
              <span
                className="spinner-border spinner-border-sm me-2"
                aria-hidden="true"
              />
              {submittingLabel}
            </>
          ) : (
            submitLabel
          )}
        </button>
        {onCancel && (
          <button
            type="button"
            className="btn btn-outline-secondary"
            onClick={onCancel}
            disabled={submitting}
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
