import { useState } from "react";
import toast from "react-hot-toast";
import AsyncContent from "../../components/common/AsyncContent.jsx";
import ConfirmModal from "../../components/common/ConfirmModal.jsx";
import EmptyState from "../../components/common/EmptyState.jsx";
import Pagination from "../../components/common/Pagination.jsx";
import StatusFilter from "../../components/common/StatusFilter.jsx";
import ProposalCard from "../../components/proposals/ProposalCard.jsx";
import useFetch from "../../hooks/useFetch.js";
import useListParams from "../../hooks/useListParams.js";
import { getErrorMessage } from "../../services/api.js";
import {
  getMyProposals,
  withdrawProposal,
} from "../../services/proposalService.js";
import {
  PROPOSAL_STATUS_LABELS,
  PROPOSAL_STATUS_OPTIONS,
} from "../../utils/constants.js";

const PAGE_SIZE = 10;

export default function MyProposalsPage() {
  const { status, page, setStatus, setPage } = useListParams(
    PROPOSAL_STATUS_OPTIONS,
  );
  const { data, loading, error, refetch } = useFetch(getMyProposals, {
    page,
    limit: PAGE_SIZE,
    ...(status && { status }),
  });
  const [toWithdraw, setToWithdraw] = useState(null);
  const [withdrawing, setWithdrawing] = useState(false);

  const proposals = data?.data ?? [];
  const pagination = data?.pagination;
  const total = pagination?.total ?? 0;

  const handleWithdraw = async () => {
    setWithdrawing(true);
    try {
      await withdrawProposal(toWithdraw._id);
      toast.success("Proposal withdrawn");
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setWithdrawing(false);
      setToWithdraw(null);
      refetch();
    }
  };

  let emptyContent;
  if (proposals.length === 0 && total > 0) {
    emptyContent = (
      <EmptyState
        title="No results on this page"
        message="This page doesn't exist for the current filter."
        actionLabel="Go to the first page"
        onAction={() => setPage(1)}
      />
    );
  } else if (status) {
    emptyContent = (
      <EmptyState
        title={`No ${PROPOSAL_STATUS_LABELS[status].toLowerCase()} proposals`}
        message="Try a different status."
        actionLabel="Show all proposals"
        onAction={() => setStatus("")}
      />
    );
  } else {
    emptyContent = (
      <EmptyState
        title="You haven't sent any proposals yet"
        message="Browse open projects and send your first proposal."
        actionTo="/projects"
        actionLabel="Browse projects"
      />
    );
  }

  return (
    <section className="section">
      <div className="container" style={{ maxWidth: 960 }}>
        <h1 className="h2">My proposals</h1>
        <p className="text-muted mb-4">
          Track the proposals you've sent and what happened to them.
        </p>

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
                perspective="freelancer"
                onWithdraw={setToWithdraw}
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
          open={Boolean(toWithdraw)}
          title="Withdraw this proposal?"
          message={`Your proposal for "${
            toWithdraw?.project?.title ?? "this project"
          }" will be withdrawn. You can submit a new one later while the project is open.`}
          confirmLabel="Withdraw"
          danger
          busy={withdrawing}
          onConfirm={handleWithdraw}
          onCancel={() => setToWithdraw(null)}
        />
      </div>
    </section>
  );
}
