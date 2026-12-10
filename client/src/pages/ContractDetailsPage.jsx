import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { FiArrowLeft, FiMapPin } from "react-icons/fi";
import AsyncContent from "../components/common/AsyncContent.jsx";
import ConfirmModal from "../components/common/ConfirmModal.jsx";
import EmptyState from "../components/common/EmptyState.jsx";
import ExpandableText from "../components/common/ExpandableText.jsx";
import ReviewCard from "../components/reviews/ReviewCard.jsx";
import ReviewForm from "../components/reviews/ReviewForm.jsx";
import StatusBadge from "../components/common/StatusBadge.jsx";
import ContractTimeline from "../components/contracts/ContractTimeline.jsx";
import useAuth from "../hooks/useAuth.js";
import useFetch from "../hooks/useFetch.js";
import { getErrorMessage } from "../services/api.js";
import {
  getContractById,
  updateContractStatus,
} from "../services/contractService.js";
import {
  formatDate,
  formatDuration,
  formatProposalBudget,
} from "../utils/format.js";

const ACTIONS = {
  deliver: {
    status: "delivered",
    title: "Mark work as delivered?",
    message:
      "The client will be asked to review your work. They can approve it or request a revision.",
    confirmLabel: "Mark as delivered",
    success: "Work marked as delivered",
  },
  approve: {
    status: "completed",
    title: "Approve and complete?",
    message:
      "This completes the contract and the project. This can't be undone.",
    confirmLabel: "Approve and complete",
    success: "Contract completed",
  },
  revise: {
    status: "active",
    title: "Request a revision?",
    message:
      "The contract goes back to active so the freelancer can update the work and deliver again.",
    confirmLabel: "Request revision",
    success: "Revision requested",
  },
  cancel: {
    status: "cancelled",
    title: "Cancel this contract?",
    message:
      "The contract and the project will be marked as cancelled. This can't be undone.",
    confirmLabel: "Cancel contract",
    danger: true,
    success: "Contract cancelled",
  },
};

function getAvailableActions(party, status) {
  if (party === "freelancer" && status === "active") {
    return [
      { key: "deliver", label: "Mark as delivered", style: "btn-primary" },
      { key: "cancel", label: "Cancel contract", style: "btn-outline-danger" },
    ];
  }
  if (party === "client" && status === "active") {
    return [
      { key: "cancel", label: "Cancel contract", style: "btn-outline-danger" },
    ];
  }
  if (party === "client" && status === "delivered") {
    return [
      { key: "approve", label: "Approve and complete", style: "btn-primary" },
      {
        key: "revise",
        label: "Request revision",
        style: "btn-outline-primary",
      },
    ];
  }
  return [];
}

function getStatusMessage(party, status) {
  if (status === "active" && party === "client") {
    return "Waiting for the freelancer to deliver the work.";
  }
  if (status === "delivered" && party === "freelancer") {
    return "Waiting for the client to review your work.";
  }
  if (status === "completed") return "This contract is complete.";
  if (status === "cancelled") return "This contract was cancelled.";
  return "";
}

export default function ContractDetailsPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const { data, loading, error, refetch } = useFetch(getContractById, id);
  const [pendingKey, setPendingKey] = useState(null);
  const [busy, setBusy] = useState(false);

  const contract = data?.data?.contract;
  const project = contract?.project;
  const proposal = contract?.acceptedProposal;
  const review = data?.data?.review;

  const party =
    contract?.client?._id === user._id
      ? "client"
      : contract?.freelancer?._id === user._id
        ? "freelancer"
        : null;
  const listPath =
    user.role === "client" ? "/client/contracts" : "/freelancer/contracts";
  const counterparty =
    party === "client" ? contract?.freelancer : contract?.client;

  const actions = contract ? getAvailableActions(party, contract.status) : [];
  const pending = pendingKey ? ACTIONS[pendingKey] : null;

  const handleConfirm = async () => {
    setBusy(true);
    try {
      await updateContractStatus(contract._id, pending.status);
      toast.success(pending.success);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setBusy(false);
      setPendingKey(null);
      refetch();
    }
  };

  return (
    <section className="section">
      <div className="container">
        <Link
          to={listPath}
          className="d-inline-flex align-items-center gap-2 mb-4 text-decoration-none"
        >
          <FiArrowLeft aria-hidden="true" /> Back to contracts
        </Link>

        <AsyncContent
          loading={loading}
          error={error}
          onRetry={refetch}
          isEmpty={!contract}
          emptyContent={
            <EmptyState
              title="Contract not found"
              message="It doesn't exist or you are not part of it."
              actionTo={listPath}
              actionLabel="Back to contracts"
            />
          }
        >
          {contract && (
            <div className="row g-4">
              <div className="col-lg-8">
                <article className="fh-card p-4 p-md-5 mb-4">
                  <div className="d-flex flex-wrap gap-2 mb-3">
                    <StatusBadge status={contract.status} />
                    {project?.category && (
                      <span className="fh-chip">{project.category}</span>
                    )}
                  </div>
                  <h1 className="h2 mb-3">
                    {project?.title ?? "Project unavailable"}
                  </h1>

                  {project?.description && (
                    <>
                      <h2 className="h5">Project description</h2>
                      <p className="fh-prewrap">{project.description}</p>
                    </>
                  )}

                  {project?.requiredSkills?.length > 0 && (
                    <div className="d-flex flex-wrap gap-2">
                      {project.requiredSkills.map((skill) => (
                        <span key={skill} className="fh-chip">
                          {skill}
                        </span>
                      ))}
                    </div>
                  )}

                  {project && (
                    <p className="mt-4 mb-0">
                      <Link to={`/projects/${project._id}`}>
                        View the public project page
                      </Link>
                    </p>
                  )}
                </article>

                <section
                  className="fh-card p-4 p-md-5 mb-4"
                  aria-labelledby="progress-heading"
                >
                  <h2 className="h5 mb-4" id="progress-heading">
                    Progress
                  </h2>
                  <ContractTimeline contract={contract} />
                </section>

                {proposal && (
                  <section
                    className="fh-card p-4 p-md-5"
                    aria-labelledby="proposal-heading"
                  >
                    <h2 className="h5" id="proposal-heading">
                      Accepted proposal
                    </h2>
                    <ExpandableText text={proposal.coverLetter} />
                  </section>
                )}

                {contract.status === "completed" && (
                  <section
                    id="review"
                    className="fh-card p-4 p-md-5 mt-4"
                    aria-labelledby="review-heading"
                  >
                    <h2 className="h5" id="review-heading">
                      {review ? "Client review" : "Review"}
                    </h2>

                    {review ? (
                      <ReviewCard review={review} />
                    ) : party === "client" ? (
                      <>
                        <p className="text-muted">
                          How was your experience working with{" "} {contract.freelancer?.name ?? "this freelancer"}? Your review is public and can't be edited later.
                        </p>
                        <ReviewForm
                          contractId={contract._id}
                          onSubmitted={refetch}
                        />
                      </>
                    ) : (
                      <p className="text-muted mb-0">
                        The client hasn't left a review yet.
                      </p>
                    )}
                  </section>
                )}
              </div>

              <aside className="col-lg-4">
                <div className="fh-card p-4 mb-4">
                  <p className="fs-3 fw-bold mb-1">
                    {formatProposalBudget(
                      contract.agreedBudget,
                      project?.budgetType,
                    )}
                  </p>
                  <p className="small text-muted">
                    Agreed budget. For tracking only: no payment is processed on
                    SkillLance.
                  </p>
                  <dl className="fh-facts mb-0">
                    {proposal && (
                      <div>
                        <dt>Estimated delivery</dt>
                        <dd>{formatDuration(proposal.estimatedDuration)}</dd>
                      </div>
                    )}
                    <div>
                      <dt>Started</dt>
                      <dd>{formatDate(contract.startDate)}</dd>
                    </div>
                    {contract.completionDate && (
                      <div>
                        <dt>Completed</dt>
                        <dd>{formatDate(contract.completionDate)}</dd>
                      </div>
                    )}
                  </dl>
                </div>

                <div className="fh-card p-4 mb-4">
                  <h2 className="h6 mb-3">Actions</h2>
                  {actions.length > 0 ? (
                    <div className="d-grid gap-2">
                      {actions.map((item) => (
                        <button
                          key={item.key}
                          type="button"
                          className={`btn ${item.style}`}
                          onClick={() => setPendingKey(item.key)}
                        >
                          {item.label}
                        </button>
                      ))}
                    </div>
                  ) : (
                    <p className="text-muted mb-0">
                      {getStatusMessage(party, contract.status)}
                    </p>
                  )}

                  {actions.length > 0 && contract.status === "delivered" && (
                    <p className="small text-muted mt-3 mb-0">
                      Approving completes the project. Requesting a revision
                      sends it back to the freelancer.
                    </p>
                  )}
                </div>

                {counterparty && (
                  <div className="fh-card p-4">
                    <h2 className="h6 mb-3">
                      {party === "client" ? "Freelancer" : "Client"}
                    </h2>
                    {party === "client" ? (
                      <Link
                        to={`/freelancers/${counterparty._id}`}
                        className="fw-semibold text-decoration-none"
                      >
                        {counterparty.name}
                      </Link>
                    ) : (
                      <p className="fw-semibold mb-0">{counterparty.name}</p>
                    )}
                    {counterparty.location && (
                      <p className="small text-muted mt-1 mb-0 d-flex align-items-center gap-1">
                        <FiMapPin aria-hidden="true" /> {counterparty.location}
                      </p>
                    )}
                  </div>
                )}
              </aside>
            </div>
          )}
        </AsyncContent>

        <ConfirmModal
          open={Boolean(pending)}
          title={pending?.title ?? ""}
          message={pending?.message ?? ""}
          confirmLabel={pending?.confirmLabel}
          cancelLabel="Go back"
          danger={Boolean(pending?.danger)}
          busy={busy}
          onConfirm={handleConfirm}
          onCancel={() => setPendingKey(null)}
        />
      </div>
    </section>
  );
}
