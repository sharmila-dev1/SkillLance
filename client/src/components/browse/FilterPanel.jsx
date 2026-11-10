import { useState } from "react";
import FormInput from "../forms/FormInput.jsx";
import FormSelect from "../forms/FormSelect.jsx";

function validateNumberFields(fields, values) {
  const errors = {};
  fields.forEach((field) => {
    if (field.type !== "number" || values[field.name] === "") return;
    const value = values[field.name];
    if (!/^\d+(\.\d+)?$/.test(value) || Number(value) > field.max) {
      errors[field.name] =
        `Enter a number between 0 and ${field.max.toLocaleString("en-US")}`;
    }
  });
  return errors;
}

export default function FilterPanel({
  fields,
  values,
  validate,
  onApply,
  onClear,
  canClear,
}) {
  const [draft, setDraft] = useState(values);
  const [errors, setErrors] = useState({});

  const handleChange = (event) => {
    const { name, value } = event.target;
    setDraft((previous) => ({ ...previous, [name]: value }));
    setErrors((previous) => ({ ...previous, [name]: undefined }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    const cleaned = Object.fromEntries(
      Object.entries(draft).map(([name, value]) => [name, value.trim()]),
    );
    const fieldErrors = {
      ...validate?.(cleaned),
      ...validateNumberFields(fields, cleaned),
    };

    setErrors(fieldErrors);
    if (Object.keys(fieldErrors).length > 0) return;

    onApply(cleaned);
  };

  return (
    <form
      className="fh-card p-3 p-lg-4"
      onSubmit={handleSubmit}
      aria-label="Filters"
      noValidate
    >
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h2 className="h6 mb-0">Filters</h2>
        {canClear && (
          <button
            type="button"
            className="btn btn-link btn-sm p-0"
            onClick={onClear}
          >
            Clear all
          </button>
        )}
      </div>

      {fields.map((field) =>
        field.type === "select" ? (
          <FormSelect
            key={field.name}
            label={field.label}
            name={field.name}
            value={draft[field.name]}
            onChange={handleChange}
            options={field.options}
            hint={field.hint}
            error={errors[field.name]}
          />
        ) : (
          <FormInput
            key={field.name}
            label={field.label}
            name={field.name}
            type={field.type === "number" ? "number" : "text"}
            value={draft[field.name]}
            onChange={handleChange}
            hint={field.hint}
            error={errors[field.name]}
            {...(field.type === "number"
              ? { min: 0, max: field.max, step: "any", inputMode: "decimal" }
              : { maxLength: field.maxLength })}
          />
        ),
      )}

      <button type="submit" className="btn btn-primary w-100">
        Apply filters
      </button>
    </form>
  );
}
