import ContractListPage from "../../components/contracts/ContractListPage.jsx";
import { CONTRACT_STATUS_OPTIONS } from "../../utils/constants.js";

const ACTIVE_STATUSES = CONTRACT_STATUS_OPTIONS.filter((option) =>
  ["active", "delivered"].includes(option.value),
);

export default function ActiveProjectsPage() {
  return (
    <ContractListPage
      title="Active projects"
      subtitle="Work you have been hired for. Open a contract to deliver your work."
      perspective="freelancer"
      statusOptions={ACTIVE_STATUSES}
      defaultStatus="active"
      emptyTitle="No active projects"
      emptyMessage="When a client accepts one of your proposals, the project appears here."
      emptyAction={{ actionTo: "/projects", actionLabel: "Browse projects" }}
    />
  );
}
