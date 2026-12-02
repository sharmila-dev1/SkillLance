import ContractListPage from "../../components/contracts/ContractListPage.jsx";
import { CONTRACT_STATUS_OPTIONS } from "../../utils/constants.js";

export default function HiredFreelancersPage() {
  return (
    <ContractListPage
      title="Hired freelancers"
      subtitle="Every contract you have started, with its current status."
      perspective="client"
      statusOptions={CONTRACT_STATUS_OPTIONS}
      emptyTitle="You haven't hired anyone yet"
      emptyMessage="When you accept a proposal, the contract appears here."
      emptyAction={{
        actionTo: "/client/projects",
        actionLabel: "Review proposals",
      }}
    />
  );
}
