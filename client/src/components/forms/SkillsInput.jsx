import { useId, useState } from "react";
import { FiX } from "react-icons/fi";

const MAX_SKILL_LENGTH = 40;

export default function SkillsInput({
  label,
  value,
  onChange,
  error,
  hint,
  max = 15,
}) {
  const id = useId();
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;
  const [draft, setDraft] = useState("");
  const atLimit = value.length >= max;

  const commit = (text) => {
    const entries = text
      .split(",")
      .map((entry) => entry.trim().slice(0, MAX_SKILL_LENGTH))
      .filter(Boolean);
    if (entries.length === 0) return;

    const next = [...value];
    entries.forEach((entry) => {
      const duplicate = next.some(
        (skill) => skill.toLowerCase() === entry.toLowerCase(),
      );
      if (!duplicate && next.length < max) next.push(entry);
    });
    onChange(next);
    setDraft("");
  };

  const handleKeyDown = (event) => {
    if (event.key === "Enter" || event.key === ",") {
      event.preventDefault();
      commit(draft);
    } else if (event.key === "Backspace" && draft === "" && value.length > 0) {
      onChange(value.slice(0, -1));
    }
  };

  return (
    <div className="mb-3">
      <label htmlFor={id} className="form-label fw-semibold">
        {label}
      </label>

      {value.length > 0 && (
        <ul className="d-flex flex-wrap gap-2 list-unstyled mb-2">
          {value.map((skill) => (
            <li key={skill}>
              <span className="fh-chip fh-skill-chip">
                {skill}
                <button
                  type="button"
                  aria-label={`Remove ${skill}`}
                  onClick={() =>
                    onChange(value.filter((item) => item !== skill))
                  }
                >
                  <FiX aria-hidden="true" />
                </button>
              </span>
            </li>
          ))}
        </ul>
      )}

      <div className="d-flex gap-2">
        <input
          id={id}
          type="text"
          className={`form-control ${error ? "border-danger" : ""}`}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={() => commit(draft)}
          disabled={atLimit}
          maxLength={300}
          aria-invalid={error ? "true" : undefined}
          aria-describedby={error ? errorId : hintId}
        />
        <button
          type="button"
          className="btn btn-outline-primary"
          onClick={() => commit(draft)}
          disabled={atLimit}
        >
          Add
        </button>
      </div>

      {error ? (
        <div id={errorId} className="text-danger small mt-1" role="alert">
          {error}
        </div>
      ) : (
        <div id={hintId} className="form-text">
          {hint ?? "Press Enter or comma to add."} {value.length}/{max} skills.
        </div>
      )}
    </div>
  );
}
