import { Link } from "react-router-dom";
import { FaStar } from "react-icons/fa";
import ExpandableText from "../common/ExpandableText.jsx";
import StatusBadge from "../common/StatusBadge.jsx";
import {
  formatCurrency,
  formatDuration,
  formatProposalBudget,
  getInitials,
  timeAgo,
} from "../../utils/format.js";

const MAX_VISIBLE_SKILLS = 5;

function Facts({ proposal, budgetType }) {
  return (
    <dl className="fh-facts fh-facts-inline my-3">
      <div>
        <dt>{budgetType === "hourly" ? "Hourly rate" : "Price"}</dt>
        <dd>{formatProposalBudget(proposal.proposedBudget, budgetType)}</dd>
      </div>
      <div>
        <dt>Delivery</dt>
        <dd>{formatDuration(proposal.estimatedDuration)}</dd>
      </div>
      <div>
        <dt>Submitted</dt>
        <dd>{timeAgo(proposal.createdAt)}</dd>
      </div>
    </dl>
  );
}

function FreelancerProposal({ proposal, onWithdraw }) {
  const project = proposal.project;
  const canWithdraw =
    proposal.status === "pending" && project?.status === "open";

  return (
    <article className="fh-card p-4">
      <div className="d-flex flex-wrap justify-content-between align-items-start gap-2">
        <div>
          {project ? (
            <Link
              to={`/projects/${project._id}`}
              className="h5 d-block mb-1 text-decoration-none"
            >
              {project.title}
            </Link>
          ) : (
            <span className="h5 d-block mb-1">Project unavailable</span>
          )}
          <span className="small text-muted">
            {project?.client?.name && `Client: ${project.client.name}`}
          </span>
        </div>
        <StatusBadge status={proposal.status} />
      </div>

      <Facts proposal={proposal} budgetType={project?.budgetType} />
      <ExpandableText text={proposal.coverLetter} />

      <div className="d-flex flex-wrap gap-2 mt-3">
        {project && (
          <Link
            to={`/projects/${project._id}`}
            className="btn btn-outline-primary btn-sm"
          >
            {proposal.status === "pending" ? "View or edit" : "View project"}
          </Link>
        )}
        {canWithdraw && onWithdraw && (
          <button
            type="button"
            className="btn btn-outline-danger btn-sm"
            onClick={() => onWithdraw(proposal)}
          >
            Withdraw
          </button>
        )}
      </div>
    </article>
  );
}

function ClientProposal({ proposal, budgetType, onAccept, onReject }) {
  const freelancer = proposal.freelancer;
  const skills = freelancer?.skills ?? [];
  const canRespond = proposal.status === "pending" && onAccept && onReject;

  return (
    <article className="fh-card p-4">
      <div className="d-flex flex-wrap justify-content-between align-items-start gap-3">
        <div className="d-flex align-items-center gap-3">
          {freelancer?.profileImage ? (
            <img src={freelancer.profileImage} alt="" className="fh-avatar" />
          ) : (
            <span className="fh-avatar" aria-hidden="true">
              {getInitials(freelancer?.name)}
            </span>
          )}
          <div>
            {freelancer ? (
              <Link
                to={`/freelancers/${freelancer._id}`}
                className="fw-semibold text-decoration-none"
              >
                {freelancer.name}
              </Link>
            ) : (
              <span className="fw-semibold">Unknown freelancer</span>
            )}
            <div className="small text-muted d-flex flex-wrap align-items-center gap-2">
              {freelancer?.reviewCount > 0 ? (
                <span className="d-inline-flex align-items-center gap-1">
                  <FaStar className="fh-rating" aria-hidden="true" />
                  {Number(freelancer.averageRating).toFixed(1)} (
                  {freelancer.reviewCount})
                </span>
              ) : (
                <span>No reviews yet</span>
              )}
              {freelancer?.hourlyRate > 0 && (
                <span>{formatCurrency(freelancer.hourlyRate)}/hr</span>
              )}
            </div>
          </div>
        </div>
        <StatusBadge status={proposal.status} />
      </div>

      <Facts proposal={proposal} budgetType={budgetType} />
      <ExpandableText text={proposal.coverLetter} />

      {skills.length > 0 && (
        <div className="d-flex flex-wrap gap-2 mt-3">
          {skills.slice(0, MAX_VISIBLE_SKILLS).map((skill) => (
            <span key={skill} className="fh-chip fh-chip-muted">
              {skill}
            </span>
          ))}
        </div>
      )}

      {canRespond && (
        <div className="d-flex flex-wrap gap-2 mt-3 pt-3 border-top">
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => onAccept(proposal)}
          >
            Accept and hire
          </button>
          <button
            type="button"
            className="btn btn-outline-danger btn-sm"
            onClick={() => onReject(proposal)}
          >
            Decline
          </button>
        </div>
      )}
    </article>
  );
}

export default function ProposalCard({
  proposal,
  perspective,
  budgetType,
  onWithdraw,
  onAccept,
  onReject,
}) {
  return perspective === "freelancer" ? (
    <FreelancerProposal proposal={proposal} onWithdraw={onWithdraw} />
  ) : (
    <ClientProposal
      proposal={proposal}
      budgetType={budgetType}
      onAccept={onAccept}
      onReject={onReject}
    />
  );
}
