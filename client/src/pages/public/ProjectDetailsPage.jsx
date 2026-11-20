import { Link, useLocation, useParams } from "react-router-dom";
import { FiArrowLeft, FiMapPin } from "react-icons/fi";
import AsyncContent from "../../components/common/AsyncContent.jsx";
import EmptyState from "../../components/common/EmptyState.jsx";
import ProposalPanel from "../../components/proposals/ProposalPanel.jsx";
import useAuth from "../../hooks/useAuth.js";
import useFetch from "../../hooks/useFetch.js";
import { getProjectById } from "../../services/projectService.js";
import {
  BUDGET_TYPE_LABELS,
  EXPERIENCE_LABELS,
  PROJECT_STATUS_LABELS,
} from "../../utils/constants.js";
import { formatBudget, formatDate, timeAgo } from "../../utils/format.js";


function ProposalCallout({ project, user, authLoading, location }) {
  if (authLoading) return null;

  if (project.status !== "open") {
    return (
      <p className="text-muted mb-0">
        This project is no longer accepting proposals.
      </p>
    );
  }

  if (!user) {
    return (
      <>
        <p className="text-muted">
          Log in as a freelancer to submit a proposal.
        </p>
        <div className="d-grid gap-2">
          <Link
            to="/login"
            state={{ from: location }}
            className="btn btn-primary"
          >
            Log in
          </Link>
          <Link
            to="/register?role=freelancer"
            className="btn btn-outline-primary"
          >
            Create a freelancer account
          </Link>
        </div>
      </>
    );
  }

  if (user.role !== "freelancer") {
    return (
      <p className="text-muted mb-0">
        Only freelancer accounts can submit proposals.
      </p>
    );
  }

  return (
    <a href="#proposal" className="btn btn-primary w-100">
      Go to proposal section
    </a>
  );
}

export default function ProjectDetailsPage() {
  const { id } = useParams();
  const location = useLocation();
  const { user, loading: authLoading } = useAuth();
  const { data, loading, error, refetch } = useFetch(getProjectById, id);
  const project = data?.data?.project;

  return (
    <section className="section">
      <div className="container">
        <Link
          to="/projects"
          className="d-inline-flex align-items-center gap-2 mb-4 text-decoration-none"
        >
          <FiArrowLeft aria-hidden="true" /> Back to projects
        </Link>

        <AsyncContent
          loading={loading}
          error={error}
          onRetry={refetch}
          isEmpty={!project}
          emptyContent={
            <EmptyState
              title="Project not found"
              message="It may have been removed by its owner."
              actionTo="/projects"
              actionLabel="Browse projects"
            />
          }
        >
          {project && (
            <div className="row g-4">
              <div className="col-lg-8">
                <article className="fh-card p-4 p-md-5">
                  <div className="d-flex flex-wrap gap-2 mb-3">
                    <span className="fh-chip">{project.category}</span>
                    <span className="fh-chip fh-chip-muted">
                      {PROJECT_STATUS_LABELS[project.status] ?? project.status}
                    </span>
                  </div>

                  <h1 className="h2 mb-2">{project.title}</h1>
                  <p className="text-muted">
                    Posted {timeAgo(project.createdAt)}
                  </p>

                  <h2 className="h5 mt-4">Description</h2>
                  <p className="fh-prewrap">{project.description}</p>

                  <h2 className="h5 mt-4">Skills required</h2>
                  <div className="d-flex flex-wrap gap-2">
                    {project.requiredSkills.map((skill) => (
                      <span key={skill} className="fh-chip">
                        {skill}
                      </span>
                    ))}
                  </div>
                </article>

                {!authLoading && user?.role === "freelancer" && (
                  <ProposalPanel project={project} />
                )}
              </div>

              <aside className="col-lg-4">
                <div className="fh-card p-4 mb-4">
                  <p className="fs-3 fw-bold mb-3">{formatBudget(project)}</p>
                  <dl className="fh-facts mb-4">
                    <div>
                      <dt>Budget type</dt>
                      <dd>{BUDGET_TYPE_LABELS[project.budgetType]}</dd>
                    </div>
                    <div>
                      <dt>Experience level</dt>
                      <dd>{EXPERIENCE_LABELS[project.experienceLevel]}</dd>
                    </div>
                    {project.deadline && (
                      <div>
                        <dt>Deadline</dt>
                        <dd>{formatDate(project.deadline)}</dd>
                      </div>
                    )}
                  </dl>
                  <ProposalCallout
                    project={project}
                    user={user}
                    authLoading={authLoading}
                    location={location}
                  />
                </div>

                {project.client && (
                  <div className="fh-card p-4">
                    <h2 className="h6 mb-3">About the client</h2>
                    <p className="fw-semibold mb-1">{project.client.name}</p>
                    {project.client.location && (
                      <p className="small text-muted mb-1 d-flex align-items-center gap-1">
                        <FiMapPin aria-hidden="true" />{" "}
                        {project.client.location}
                      </p>
                    )}
                    <p className="small text-muted mb-0">
                      Member since {formatDate(project.client.createdAt)}
                    </p>
                  </div>
                )}
              </aside>
            </div>
          )}
        </AsyncContent>
      </div>
    </section>
  );
}
