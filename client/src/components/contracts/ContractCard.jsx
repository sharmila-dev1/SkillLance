import { Link } from "react-router-dom";
import StatusBadge from "../common/StatusBadge.jsx";
import { formatDate, formatProposalBudget } from "../../utils/format.js";

export default function ContractCard({ contract, perspective }) {
  const project = contract.project;
  const other =
    perspective === "client" ? contract.freelancer : contract.client;
  const otherLabel = perspective === "client" ? "Freelancer" : "Client";

  return (
    <article className="fh-card p-4">
      <div className="d-flex flex-wrap justify-content-between align-items-start gap-2">
        <div>
          <Link
            to={`/contracts/${contract._id}`}
            className="h5 d-block mb-1 text-decoration-none"
          >
            {project?.title ?? "Project unavailable"}
          </Link>
          <span className="small text-muted">
            {otherLabel}: {other?.name ?? "Unknown"}
          </span>
        </div>
        <StatusBadge status={contract.status} />
      </div>

      <dl className="fh-facts fh-facts-inline my-3">
        <div>
          <dt>Agreed budget</dt>
          <dd>
            {formatProposalBudget(contract.agreedBudget, project?.budgetType)}
          </dd>
        </div>
        <div>
          <dt>Started</dt>
          <dd>{formatDate(contract.startDate)}</dd>
        </div>
        {contract.completionDate && (
          <div>
            <dt>Completed</dt>
            <dd>{formatDate(contract.completionDate)}</dd>
          </div>
        )}
      </dl>

      <Link
        to={`/contracts/${contract._id}`}
        className="btn btn-outline-primary btn-sm"
      >
        View contract
      </Link>
    </article>
  );
}
