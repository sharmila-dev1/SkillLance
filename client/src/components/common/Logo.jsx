export default function Logo({ light = false }) {
  return (
    <span className={`fh-logo ${light ? "fh-logo-light" : ""}`}>
      <span className="fh-logo-mark" aria-hidden="true">
        S
      </span>
      <span className="fh-logo-text">
        Skill<strong>Lance</strong>
      </span>
    </span>
  );
}
