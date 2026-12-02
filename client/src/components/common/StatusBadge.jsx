import {
  CONTRACT_STATUS_LABELS,
  PROJECT_STATUS_LABELS,
  PROPOSAL_STATUS_LABELS,
} from "../../utils/constants.js";

const VARIANTS = {
  pending: "warning",
  accepted: "success",
  rejected: "danger",
  withdrawn: "secondary",
  open: "success",
  in_progress: "primary",
  active: "primary",
  delivered: "info",
  completed: "dark",
  cancelled: "secondary",
};

const LABELS = {
  ...PROPOSAL_STATUS_LABELS,
  ...PROJECT_STATUS_LABELS,
  ...CONTRACT_STATUS_LABELS,
};

// Works for proposal, project and contract statuses.
export default function StatusBadge({ status }) {
  return (
    <span className={`badge text-bg-${VARIANTS[status] ?? "secondary"}`}>
      {LABELS[status] ?? status}
    </span>
  );
}
