import {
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
  completed: "dark",
  cancelled: "secondary",
};

const LABELS = { ...PROPOSAL_STATUS_LABELS, ...PROJECT_STATUS_LABELS };

export default function StatusBadge({ status }) {
  return (
    <span className={`badge text-bg-${VARIANTS[status] ?? "secondary"}`}>
      {LABELS[status] ?? status}
    </span>
  );
}
