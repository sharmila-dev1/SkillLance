import ContractListPage from "../../components/contracts/ContractListPage.jsx";
import { CONTRACT_STATUS_OPTIONS } from "../../utils/constants.js";

const COMPLETED_ONLY = CONTRACT_STATUS_OPTIONS.filter(
  (option) => option.value === "completed",
);

export default function FreelancerCompletedPage() {
  return (
    <ContractListPage
      title="Completed projects"
      subtitle="Projects where the client approved your work."
      perspective="freelancer"
      statusOptions={COMPLETED_ONLY}
      defaultStatus="completed"
      emptyTitle="No completed projects yet"
      emptyMessage="Deliver your work and wait for the client's approval."
      emptyAction={{
        actionTo: "/freelancer/contracts",
        actionLabel: "View active projects",
      }}
    />
  );
}
