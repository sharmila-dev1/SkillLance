import { useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import AsyncContent from "../common/AsyncContent.jsx";
import ConfirmModal from "../common/ConfirmModal.jsx";
import StatusBadge from "../common/StatusBadge.jsx";
import ProposalForm from "../forms/ProposalForm.jsx";
import useFetch from "../../hooks/useFetch.js";
import { getErrorMessage } from "../../services/api.js";
import {
  createProposal,
  getMyProposals,
  updateProposal,
  withdrawProposal,
} from "../../services/proposalService.js";
import {
  formatDuration,
  formatProposalBudget,
  timeAgo,
} from "../../utils/format.js";

const STATUS_NOTES = {
  pending: "The client hasn't responded yet.",
  accepted: "The client accepted your proposal.",
  rejected: "The client declined this proposal.",
};

export default function ProposalPanel({ project }) {
  const { data, loading, error, refetch } = useFetch(getMyProposals, {
    project: project._id,
    limit: 1,
  });
  const [editing, setEditing] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [withdrawing, setWithdrawing] = useState(false);

  const latest = data?.data?.[0];
  const current = latest && latest.status !== "withdrawn" ? latest : null;
  const hadWithdrawn = latest?.status === "withdrawn";
  const isOpen = project.status === "open";

  if (!loading && !error && !current && !isOpen) return null;

  const handleCreate = async (payload) => {
    await createProposal({ ...payload, project: project._id });
    toast.success("Proposal submitted");
    refetch();
  };

  const handleUpdate = async (payload) => {
    await updateProposal(current._id, payload);
    toast.success("Proposal updated");
    setEditing(false);
    refetch();
  };

  const handleWithdraw = async () => {
    setWithdrawing(true);
    try {
      await withdrawProposal(current._id);
      toast.success("Proposal withdrawn");
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setWithdrawing(false);
      setConfirmOpen(false);
      refetch(); // re-sync with the server either way
    }
  };

  const canEdit = current?.status === "pending" && isOpen;

  return (
    <section
      id="proposal"
      className="fh-card p-4 p-md-5 mt-4 fh-scroll-target"
      aria-labelledby="proposal-heading"
    >
      <AsyncContent
        loading={loading}
        error={error}
        onRetry={refetch}
        isEmpty={false}
      >
        {current ? (
          <>
            <div className="d-flex justify-content-between align-items-start gap-2 mb-3">
              <h2 className="h5 mb-0" id="proposal-heading">
                Your proposal
              </h2>
              <StatusBadge status={current.status} />
            </div>

            {editing ? (
              <ProposalForm
                initialValues={current}
                budgetType={project.budgetType}
                submitLabel="Save changes"
                submittingLabel="Saving..."
                onSubmit={handleUpdate}
                onCancel={() => setEditing(false)}
              />
            ) : (
              <>
                <dl className="fh-facts fh-facts-inline mb-3">
                  <div>
                    <dt>
                      {project.budgetType === "hourly"
                        ? "Hourly rate"
                        : "Price"}
                    </dt>
                    <dd>
                      {formatProposalBudget(
                        current.proposedBudget,
                        project.budgetType,
                      )}
                    </dd>
                  </div>
                  <div>
                    <dt>Delivery</dt>
                    <dd>{formatDuration(current.estimatedDuration)}</dd>
                  </div>
                  <div>
                    <dt>Submitted</dt>
                    <dd>{timeAgo(current.createdAt)}</dd>
                  </div>
                </dl>
                <p className="fh-prewrap">{current.coverLetter}</p>
                <p className="small text-muted">
                  {STATUS_NOTES[current.status]}
                </p>

                {current.status === "accepted" && (
                  <Link
                    to="/freelancer/contracts"
                    className="btn btn-primary mb-2"
                  >
                    View your active projects
                  </Link>
                )}

                {canEdit && (
                  <div className="d-flex flex-wrap gap-2">
                    <button
                      type="button"
                      className="btn btn-outline-primary"
                      onClick={() => setEditing(true)}
                    >
                      Edit proposal
                    </button>
                    <button
                      type="button"
                      className="btn btn-outline-danger"
                      onClick={() => setConfirmOpen(true)}
                    >
                      Withdraw
                    </button>
                  </div>
                )}
              </>
            )}
          </>
        ) : (
          <>
            <h2 className="h5" id="proposal-heading">
              Submit a proposal
            </h2>
            <p className="text-muted">
              {hadWithdrawn
                ? "You withdrew your earlier proposal. You can send a new one while the project is open."
                : "Tell the client why you're the right person for this project."}
            </p>
            <ProposalForm
              budgetType={project.budgetType}
              submitLabel="Submit proposal"
              submittingLabel="Submitting..."
              onSubmit={handleCreate}
            />
          </>
        )}
      </AsyncContent>

      <ConfirmModal
        open={confirmOpen}
        title="Withdraw this proposal?"
        message="The client will no longer see it as active. You can submit a new proposal later while the project is open."
        confirmLabel="Withdraw"
        danger
        busy={withdrawing}
        onConfirm={handleWithdraw}
        onCancel={() => setConfirmOpen(false)}
      />
    </section>
  );
}
