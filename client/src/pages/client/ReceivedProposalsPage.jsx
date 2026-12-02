import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { FiArrowLeft } from "react-icons/fi";
import AsyncContent from "../../components/common/AsyncContent.jsx";
import ConfirmModal from "../../components/common/ConfirmModal.jsx";
import EmptyState from "../../components/common/EmptyState.jsx";
import Pagination from "../../components/common/Pagination.jsx";
import StatusBadge from "../../components/common/StatusBadge.jsx";
import StatusFilter from "../../components/common/StatusFilter.jsx";
import ProposalCard from "../../components/proposals/ProposalCard.jsx";
import useFetch from "../../hooks/useFetch.js";
import useListParams from "../../hooks/useListParams.js";
import { getErrorMessage } from "../../services/api.js";
import { getProjectById } from "../../services/projectService.js";
import {
  getProjectProposals,
  updateProposalStatus,
} from "../../services/proposalService.js";
import {
  PROPOSAL_STATUS_LABELS,
  PROPOSAL_STATUS_OPTIONS,
} from "../../utils/constants.js";
import { formatBudget, formatProposalBudget } from "../../utils/format.js";

const PAGE_SIZE = 10;

export default function ReceivedProposalsPage() {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const { status, page, setStatus, setPage } = useListParams(
    PROPOSAL_STATUS_OPTIONS,
  );

  const { data: projectData, refetch: refetchProject } = useFetch(
    getProjectById,
    projectId,
  );
  const project = projectData?.data?.project;

  const { data, loading, error, refetch } = useFetch(getProjectProposals, {
    projectId,
    page,
    limit: PAGE_SIZE,
    ...(status && { status }),
  });
  const proposals = data?.data ?? [];
  const pagination = data?.pagination;

  const [action, setAction] = useState(null);
  const [busy, setBusy] = useState(false);

  const canRespond = project?.status === "open";

  const handleConfirm = async () => {
    setBusy(true);
    try {
      const response = await updateProposalStatus(
        action.proposal._id,
        action.status,
      );

      if (action.status === "accepted") {
        toast.success("Freelancer hired. Your contract is ready.");
        navigate(`/contracts/${response.data.contract._id}`);
        return;
      }
      toast.success("Proposal declined");
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
    setBusy(false);
    setAction(null);
    refetch();
    refetchProject();
  };

  const isAccept = action?.status === "accepted";
  const freelancerName = action?.proposal.freelancer?.name ?? "this freelancer";

  const emptyContent = status ? (
    <EmptyState
      title={`No ${PROPOSAL_STATUS_LABELS[status].toLowerCase()} proposals`}
      message="Try a different status."
      actionLabel="Show all proposals"
      onAction={() => setStatus("")}
    />
  ) : (
    <EmptyState
      title="No proposals yet"
      message="Freelancers can see your project in the listings. Proposals will appear here as they arrive."
    />
  );

  return (
    <section className="section">
      <div className="container" style={{ maxWidth: 960 }}>
        <Link
          to="/client/projects"
          className="d-inline-flex align-items-center gap-2 mb-4 text-decoration-none"
        >
          <FiArrowLeft aria-hidden="true" /> Back to my projects
        </Link>

        <h1 className="h2">Received proposals</h1>
        {project && (
          <p className="text-muted d-flex flex-wrap align-items-center gap-2 mb-4">
            <Link to={`/projects/${project._id}`}>{project.title}</Link>
            <StatusBadge status={project.status} />
            <span>{formatBudget(project)}</span>
          </p>
        )}

        {canRespond && (
          <div className="alert alert-info" role="note">
            Accepting a proposal hires that freelancer, declines every other
            pending proposal and closes the project to new proposals.
          </div>
        )}
        {project && !canRespond && (
          <div className="alert alert-secondary" role="note">
            This project is {project.status.replace("_", " ")}, so proposals can
            no longer be accepted or declined.{" "}
            <Link to="/client/contracts">View hired freelancers</Link>
          </div>
        )}

        <StatusFilter
          label="Filter proposals by status"
          options={PROPOSAL_STATUS_OPTIONS}
          value={status}
          onChange={setStatus}
        />

        <AsyncContent
          loading={loading}
          error={error}
          onRetry={refetch}
          isEmpty={proposals.length === 0}
          emptyContent={emptyContent}
        >
          <div className="d-grid gap-3">
            {proposals.map((proposal) => (
              <ProposalCard
                key={proposal._id}
                proposal={proposal}
                perspective="client"
                budgetType={project?.budgetType}
                onAccept={
                  canRespond
                    ? (item) =>
                        setAction({ proposal: item, status: "accepted" })
                    : undefined
                }
                onReject={
                  canRespond
                    ? (item) =>
                        setAction({ proposal: item, status: "rejected" })
                    : undefined
                }
              />
            ))}
          </div>
          <Pagination
            page={pagination?.page ?? page}
            totalPages={pagination?.totalPages ?? 0}
            onPageChange={setPage}
          />
        </AsyncContent>

        <ConfirmModal
          open={Boolean(action)}
          title={
            isAccept ? `Hire ${freelancerName}?` : "Decline this proposal?"
          }
          message={
            isAccept
              ? `You'll hire ${freelancerName} for ${formatProposalBudget(
                  action?.proposal.proposedBudget,
                  project?.budgetType,
                )}. This creates a contract, declines every other pending proposal and closes the project to new proposals. This can't be undone.`
              : "The freelancer will see this proposal as declined and can't apply to this project again."
          }
          confirmLabel={isAccept ? "Accept and hire" : "Decline"}
          cancelLabel="Go back"
          danger={!isAccept}
          busy={busy}
          onConfirm={handleConfirm}
          onCancel={() => setAction(null)}
        />
      </div>
    </section>
  );
}
