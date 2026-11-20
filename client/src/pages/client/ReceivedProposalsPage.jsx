import { Link, useParams } from "react-router-dom";
import { FiArrowLeft } from "react-icons/fi";
import AsyncContent from "../../components/common/AsyncContent.jsx";
import EmptyState from "../../components/common/EmptyState.jsx";
import Pagination from "../../components/common/Pagination.jsx";
import StatusBadge from "../../components/common/StatusBadge.jsx";
import StatusFilter from "../../components/common/StatusFilter.jsx";
import ProposalCard from "../../components/proposals/ProposalCard.jsx";
import useFetch from "../../hooks/useFetch.js";
import useListParams from "../../hooks/useListParams.js";
import { getProjectById } from "../../services/projectService.js";
import { getProjectProposals } from "../../services/proposalService.js";
import {
  PROPOSAL_STATUS_LABELS,
  PROPOSAL_STATUS_OPTIONS,
} from "../../utils/constants.js";
import { formatBudget } from "../../utils/format.js";

const PAGE_SIZE = 10;

export default function ReceivedProposalsPage() {
  const { projectId } = useParams();
  const { status, page, setStatus, setPage } = useListParams(
    PROPOSAL_STATUS_OPTIONS,
  );

  const { data: projectData } = useFetch(getProjectById, projectId);
  const project = projectData?.data?.project;

  const { data, loading, error, refetch } = useFetch(getProjectProposals, {
    projectId,
    page,
    limit: PAGE_SIZE,
    ...(status && { status }),
  });
  const proposals = data?.data ?? [];
  const pagination = data?.pagination;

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

        <div className="alert alert-info" role="note">
          Accepting or declining proposals is built in Phase 7. For now you can
          review them.
        </div>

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
              />
            ))}
          </div>
          <Pagination
            page={pagination?.page ?? page}
            totalPages={pagination?.totalPages ?? 0}
            onPageChange={setPage}
          />
        </AsyncContent>
      </div>
    </section>
  );
}
