import { Bar } from "react-chartjs-2";
import "../../utils/chartSetup.js";
import { formatCurrency } from "../../utils/format.js";

const monthLabel = (month) =>
  new Date(`${month}-01T00:00:00Z`).toLocaleString("en-US", {
    month: "short",
    year: "2-digit",
    timeZone: "UTC",
  });

const OPTIONS = {
  maintainAspectRatio: false,
  plugins: {
    legend: { display: false },
    tooltip: {
      callbacks: { label: (context) => formatCurrency(context.parsed.y) },
    },
  },
  scales: {
    y: {
      beginAtZero: true,
      ticks: { callback: (value) => formatCurrency(value) },
    },
  },
};

export default function EarningsChart({ monthly }) {
  const total = monthly.reduce((sum, item) => sum + item.total, 0);

  if (total === 0) {
    return (
      <p className="text-muted mb-0">
        No completed fixed-price projects in the last 6 months.
      </p>
    );
  }

  const summary = monthly
    .map((item) => `${monthLabel(item.month)}: ${formatCurrency(item.total)}`)
    .join(", ");
  const data = {
    labels: monthly.map((item) => monthLabel(item.month)),
    datasets: [
      {
        data: monthly.map((item) => item.total),
        backgroundColor: "#2f5bea",
        borderRadius: 6,
      },
    ],
  };

  return (
    <div className="fh-chart">
      <Bar
        data={data}
        options={OPTIONS}
        role="img"
        aria-label={`Recorded earnings per month. ${summary}`}
      />
    </div>
  );
}
