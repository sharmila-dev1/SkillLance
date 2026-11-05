import { useId, useState } from "react";
import { FiEye, FiEyeOff } from "react-icons/fi";

export default function FormInput({
  label,
  name,
  type = "text",
  value,
  onChange,
  error,
  hint,
  ...inputProps
}) {
  const id = useId();
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === "password";

  const input = (
    <input
      id={id}
      name={name}
      type={isPassword && showPassword ? "text" : type}
      value={value}
      onChange={onChange}
      className={`form-control ${isPassword ? "pe-5" : ""} ${
        error ? "border-danger" : ""
      }`}
      aria-invalid={error ? "true" : undefined}
      aria-describedby={error ? errorId : hint ? hintId : undefined}
      {...inputProps}
    />
  );

  return (
    <div className="mb-3">
      <label htmlFor={id} className="form-label fw-semibold">
        {label}
      </label>

      {isPassword ? (
        <div className="fh-password-field">
          {input}
          <button
            type="button"
            className="fh-password-toggle"
            onClick={() => setShowPassword((show) => !show)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            aria-pressed={showPassword}
          >
            {showPassword ? (
              <FiEyeOff aria-hidden="true" />
            ) : (
              <FiEye aria-hidden="true" />
            )}
          </button>
        </div>
      ) : (
        input
      )}

      {hint && !error && (
        <div id={hintId} className="form-text">
          {hint}
        </div>
      )}
      {error && (
        <div id={errorId} className="text-danger small mt-1" role="alert">
          {error}
        </div>
      )}
    </div>
  );
}
