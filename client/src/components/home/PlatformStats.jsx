import useFetch from "../../hooks/useFetch.js";
import { getPlatformStats } from "../../services/statsService.js";
import { formatNumber } from "../../utils/format.js";

const STAT_ITEMS = [
  { key: "freelancers", label: "Freelancers" },
  { key: "clients", label: "Clients" },
  { key: "openProjects", label: "Open projects" },
  { key: "completedProjects", label: "Completed projects" },
];

export default function PlatformStats() {
  const { data } = useFetch(getPlatformStats);
  const stats = data?.data;

  if (!stats) return null;

  return (
    <section className="fh-stats" aria-label="Platform statistics">
      <div className="container">
        <div className="row g-4 text-center py-4">
          {STAT_ITEMS.map(({ key, label }) => (
            <div className="col-6 col-md-3" key={key}>
              <p className="fh-stat-value mb-1">{formatNumber(stats[key])}</p>
              <p className="text-muted mb-0">{label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
