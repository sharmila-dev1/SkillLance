import { ROLE_OPTIONS } from "../../utils/constants.js";

export default function RoleSelector({ value, onChange, error }) {
  return (
    <fieldset className="mb-3">
      <legend className="form-label fs-6 fw-semibold">I want to...</legend>
      <div className="row g-2">
        {ROLE_OPTIONS.map((option) => (
          <div className="col-sm-6" key={option.value}>
            <label className="fh-role-option">
              <input
                type="radio"
                name="role"
                value={option.value}
                checked={value === option.value}
                onChange={onChange}
                className="visually-hidden"
              />
              <span className="fw-semibold d-block">{option.title}</span>
              <span className="small text-muted">{option.description}</span>
            </label>
          </div>
        ))}
      </div>
      {error && (
        <div className="text-danger small mt-2" role="alert">
          {error}
        </div>
      )}
    </fieldset>
  );
}
