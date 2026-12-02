import { formatDate } from "../../utils/format.js";

const STATE_TEXT = {
  done: "Done",
  current: "Current step",
  upcoming: "Not yet",
  cancelled: "Cancelled",
};

function buildSteps(contract) {
  const { status } = contract;
  const hired = {
    key: "hired",
    label: "Freelancer hired",
    date: contract.startDate,
    state: "done",
  };

  if (status === "cancelled") {
    return [
      hired,
      {
        key: "cancelled",
        label: "Contract cancelled",
        date: contract.updatedAt,
        state: "cancelled",
      },
    ];
  }

  const delivered = status === "delivered" || status === "completed";
  return [
    hired,
    {
      key: "delivered",
      label: "Work delivered for review",
      state: delivered
        ? status === "delivered"
          ? "current"
          : "done"
        : "upcoming",
    },
    {
      key: "completed",
      label: "Approved and completed",
      date: contract.completionDate,
      state: status === "completed" ? "done" : "upcoming",
    },
  ];
}

export default function ContractTimeline({ contract }) {
  return (
    <ol className="fh-timeline">
      {buildSteps(contract).map((step) => (
        <li key={step.key} data-state={step.state}>
          <span className="fw-semibold d-block">{step.label}</span>
          <span className="small text-muted">
            {step.date ? formatDate(step.date) : STATE_TEXT[step.state]}
          </span>
          <span className="visually-hidden"> ({STATE_TEXT[step.state]})</span>
        </li>
      ))}
    </ol>
  );
}
