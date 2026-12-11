import { useState } from "react";
import FormInput from "./FormInput.jsx";
import FormSelect from "./FormSelect.jsx";
import FormTextarea from "./FormTextarea.jsx";
import SkillsInput from "./SkillsInput.jsx";
import { getErrorMessage, getFieldErrors } from "../../services/api.js";
import {
  BUDGET_TYPE_OPTIONS,
  CATEGORIES,
  EXPERIENCE_OPTIONS,
} from "../../utils/constants.js";
import { validateProject } from "../../utils/validators.js";

const CATEGORY_OPTIONS = CATEGORIES.map((category) => ({
  value: category,
  label: category,
}));

const getEarliestDeadline = () =>
  new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

export default function ProjectForm({
  initialValues,
  submitLabel,
  submittingLabel,
  onSubmit,
  onCancel,
}) {
  const isEdit = Boolean(initialValues);
  const initialDeadline = initialValues?.deadline?.slice(0, 10) ?? "";
  const earliestDeadline = getEarliestDeadline();

  const [values, setValues] = useState({
    title: initialValues?.title ?? "",
    description: initialValues?.description ?? "",
    category: initialValues?.category ?? "",
    requiredSkills: initialValues?.requiredSkills ?? [],
    budgetType: initialValues?.budgetType ?? "fixed",
    budgetMin: initialValues ? String(initialValues.budgetMin) : "",
    budgetMax: initialValues ? String(initialValues.budgetMax) : "",
    experienceLevel: initialValues?.experienceLevel ?? "",
    deadline: initialDeadline,
  });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const isHourly = values.budgetType === "hourly";

  const deadlineUnchanged = isEdit && values.deadline === initialDeadline;

  const setField = (name, value) => {
    setValues((previous) => ({ ...previous, [name]: value }));
    setErrors((previous) => ({ ...previous, [name]: undefined }));
  };
  const handleChange = (event) =>
    setField(event.target.name, event.target.value);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError("");

    const validationErrors = validateProject(
      values,
      deadlineUnchanged ? null : earliestDeadline,
    );
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    const payload = {
      title: values.title.trim(),
      description: values.description.trim(),
      category: values.category,
      requiredSkills: values.requiredSkills,
      budgetType: values.budgetType,
      budgetMin: Number(values.budgetMin),
      budgetMax: Number(values.budgetMax),
      experienceLevel: values.experienceLevel,
    };

    if (!deadlineUnchanged) payload.deadline = values.deadline;

    setSubmitting(true);
    try {
      await onSubmit(payload);
    } catch (error) {
      const fieldErrors = getFieldErrors(error);
      setErrors(fieldErrors);

      const hasVisibleField = Object.keys(fieldErrors).some(
        (key) => key in values,
      );
      if (!hasVisibleField) setFormError(getErrorMessage(error));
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

      <FormInput
        label="Project title"
        name="title"
        value={values.title}
        onChange={handleChange}
        error={errors.title}
        maxLength={100}
      />

      <FormTextarea
        label="Description"
        name="description"
        value={values.description}
        onChange={handleChange}
        error={errors.description}
        hint="At least 30 characters. Describe the goal, deliverables and anything the freelancer must know."
        maxLength={5000}
        rows={8}
      />

      <div className="row">
        <div className="col-md-6">
          <FormSelect
            label="Category"
            name="category"
            value={values.category}
            onChange={handleChange}
            options={CATEGORY_OPTIONS}
            error={errors.category}
            placeholder="Select a category"
          />
        </div>
        <div className="col-md-6">
          <FormSelect
            label="Experience level"
            name="experienceLevel"
            value={values.experienceLevel}
            onChange={handleChange}
            options={EXPERIENCE_OPTIONS}
            error={errors.experienceLevel}
            placeholder="Select a level"
          />
        </div>
      </div>

      <SkillsInput
        label="Required skills"
        value={values.requiredSkills}
        onChange={(skills) => setField("requiredSkills", skills)}
        error={errors.requiredSkills}
      />

      <div className="row">
        <div className="col-md-4">
          <FormSelect
            label="Budget type"
            name="budgetType"
            value={values.budgetType}
            onChange={handleChange}
            options={BUDGET_TYPE_OPTIONS}
            error={errors.budgetType}
            placeholder="Select a type"
          />
        </div>
        <div className="col-6 col-md-4">
          <FormInput
            label={isHourly ? "Minimum rate ($/hr)" : "Minimum budget ($)"}
            name="budgetMin"
            type="number"
            value={values.budgetMin}
            onChange={handleChange}
            error={errors.budgetMin}
            min={1}
            max={1000000}
            step="any"
            inputMode="decimal"
          />
        </div>
        <div className="col-6 col-md-4">
          <FormInput
            label={isHourly ? "Maximum rate ($/hr)" : "Maximum budget ($)"}
            name="budgetMax"
            type="number"
            value={values.budgetMax}
            onChange={handleChange}
            error={errors.budgetMax}
            min={1}
            max={1000000}
            step="any"
            inputMode="decimal"
          />
        </div>
      </div>

      <div className="row">
        <div className="col-md-4">
          <FormInput
            label="Deadline (optional)"
            name="deadline"
            type="date"
            value={values.deadline}
            onChange={handleChange}
            error={errors.deadline}
            min={earliestDeadline}
          />
        </div>
      </div>

      <div className="d-flex flex-wrap gap-2 mt-2">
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
        <button
          type="button"
          className="btn btn-outline-secondary"
          onClick={onCancel}
          disabled={submitting}
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
