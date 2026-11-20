import { useId } from "react";

export default function FormTextarea({
  label,
  name,
  value,
  onChange,
  error,
  hint,
  maxLength,
  rows = 6,
  ...textareaProps
}) {
  const id = useId();
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;

  return (
    <div className="mb-3">
      <label htmlFor={id} className="form-label fw-semibold">
        {label}
      </label>
      <textarea
        id={id}
        name={name}
        value={value}
        onChange={onChange}
        rows={rows}
        maxLength={maxLength}
        className={`form-control ${error ? "border-danger" : ""}`}
        aria-invalid={error ? "true" : undefined}
        aria-describedby={error ? errorId : hint ? hintId : undefined}
        {...textareaProps}
      />
      <div className="d-flex justify-content-between gap-3 mt-1">
        <div>
          {error ? (
            <div id={errorId} className="text-danger small" role="alert">
              {error}
            </div>
          ) : hint ? (
            <div id={hintId} className="form-text mt-0">
              {hint}
            </div>
          ) : null}
        </div>
        {maxLength && (
          <span className="small text-muted text-nowrap">
            {value.length}/{maxLength}
          </span>
        )}
      </div>
    </div>
  );
}
