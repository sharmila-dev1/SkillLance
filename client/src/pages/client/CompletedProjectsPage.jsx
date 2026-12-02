import ContractListPage from "../../components/contracts/ContractListPage.jsx";
import { CONTRACT_STATUS_OPTIONS } from "../../utils/constants.js";

const COMPLETED_ONLY = CONTRACT_STATUS_OPTIONS.filter(
  (option) => option.value === "completed",
);

export default function CompletedProjectsPage() {
  return (
    <ContractListPage
      title="Completed projects"
      subtitle="Projects whose work you have approved."
      perspective="client"
      statusOptions={COMPLETED_ONLY}
      defaultStatus="completed"
      emptyTitle="No completed projects yet"
      emptyMessage="Approve delivered work on a contract and it will appear here."
      emptyAction={{
        actionTo: "/client/contracts",
        actionLabel: "View hired freelancers",
      }}
    />
  );
}
