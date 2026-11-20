import { Link } from "react-router-dom";
import AsyncContent from "../../components/common/AsyncContent.jsx";
import EmptyState from "../../components/common/EmptyState.jsx";
import Pagination from "../../components/common/Pagination.jsx";
import StatusBadge from "../../components/common/StatusBadge.jsx";
import StatusFilter from "../../components/common/StatusFilter.jsx";
import useFetch from "../../hooks/useFetch.js";
import useListParams from "../../hooks/useListParams.js";
import { getMyProjects } from "../../services/projectService.js";
import { PROJECT_STATUS_OPTIONS } from "../../utils/constants.js";
import { formatBudget, timeAgo } from "../../utils/format.js";

const PAGE_SIZE = 10;

export default function MyProjectsPage() {
  const { status, page, setStatus, setPage } = useListParams(
    PROJECT_STATUS_OPTIONS,
  );
  const { data, loading, error, refetch } = useFetch(getMyProjects, {
    page,
    limit: PAGE_SIZE,
    ...(status && { status }),
  });

  const projects = data?.data ?? [];
  const pagination = data?.pagination;

  const emptyContent = status ? (
    <EmptyState
      title="No projects with this status"
      message="Try a different status."
      actionLabel="Show all projects"
      onAction={() => setStatus("")}
    />
  ) : (
    <EmptyState
      title="You haven't posted any projects yet"
      message="The Post a Project form is built in Phase 9. Until then, create projects with Postman."
    />
  );

  return (
    <section className="section">
      <div className="container" style={{ maxWidth: 960 }}>
        <h1 className="h2">My projects</h1>
        <p className="text-muted mb-4">
          The projects you've posted. Open one to review its proposals.
        </p>

        <StatusFilter
          label="Filter projects by status"
          options={PROJECT_STATUS_OPTIONS}
          value={status}
          onChange={setStatus}
        />

        <AsyncContent
          loading={loading}
          error={error}
          onRetry={refetch}
          isEmpty={projects.length === 0}
          emptyContent={emptyContent}
        >
          <div className="d-grid gap-3">
            {projects.map((project) => (
              <article className="fh-card p-4" key={project._id}>
                <div className="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-2">
                  <div>
                    <Link
                      to={`/projects/${project._id}`}
                      className="h5 d-block mb-1 text-decoration-none"
                    >
                      {project.title}
                    </Link>
                    <span className="small text-muted">
                      {project.category} &middot; Posted{" "}
                      {timeAgo(project.createdAt)}
                    </span>
                  </div>
                  <StatusBadge status={project.status} />
                </div>
                <p className="fw-semibold mb-3">{formatBudget(project)}</p>
                <Link
                  to={`/client/projects/${project._id}/proposals`}
                  className="btn btn-primary btn-sm"
                >
                  View proposals
                </Link>
              </article>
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
