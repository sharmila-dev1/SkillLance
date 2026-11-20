export default function StatusFilter({ label, options, value, onChange }) {
  const items = [{ value: "", label: "All" }, ...options];

  return (
    <div
      className="d-flex flex-wrap gap-2 mb-4"
      role="group"
      aria-label={label}
    >
      {items.map((item) => (
        <button
          key={item.value || "all"}
          type="button"
          className={`btn btn-sm ${
            value === item.value ? "btn-primary" : "btn-outline-primary"
          }`}
          aria-pressed={value === item.value}
          onClick={() => onChange(item.value)}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}
