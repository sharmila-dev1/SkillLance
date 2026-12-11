import { Doughnut } from "react-chartjs-2";
import "../../utils/chartSetup.js";

const STATUS_COLORS = {
  open: "#10b981",
  in_progress: "#2f5bea",
  completed: "#0f172a",
  cancelled: "#94a3b8",
  pending: "#f59e0b",
  accepted: "#10b981",
  rejected: "#ef4444",
  withdrawn: "#94a3b8",
  active: "#2f5bea",
  delivered: "#06b6d4",
};

const OPTIONS = {
  maintainAspectRatio: false,
  cutout: "62%",
  plugins: { legend: { position: "bottom" } },
};

export default function StatusDoughnut({ title, counts, labels }) {
  const keys = Object.keys(labels);
  const values = keys.map((key) => counts?.[key] ?? 0);
  const total = values.reduce((sum, value) => sum + value, 0);

  if (total === 0) {
    return <p className="text-muted mb-0">No data yet.</p>;
  }

  const summary = keys
    .map((key, i) => `${labels[key]}: ${values[i]}`)
    .join(", ");
  const data = {
    labels: keys.map((key) => labels[key]),
    datasets: [
      {
        data: values,
        backgroundColor: keys.map((key) => STATUS_COLORS[key] ?? "#94a3b8"),
        borderWidth: 0,
      },
    ],
  };

  return (
    <div className="fh-chart">
      <Doughnut
        data={data}
        options={OPTIONS}
        role="img"
        aria-label={`${title}. ${summary}`}
      />
    </div>
  );
}
