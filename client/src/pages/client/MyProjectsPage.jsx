import { useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import AsyncContent from "../../components/common/AsyncContent.jsx";
import ConfirmModal from "../../components/common/ConfirmModal.jsx";
import EmptyState from "../../components/common/EmptyState.jsx";
import Pagination from "../../components/common/Pagination.jsx";
import StatusBadge from "../../components/common/StatusBadge.jsx";
import StatusFilter from "../../components/common/StatusFilter.jsx";
import useFetch from "../../hooks/useFetch.js";
import useListParams from "../../hooks/useListParams.js";
import { getErrorMessage } from "../../services/api.js";
import { deleteProject, getMyProjects } from "../../services/projectService.js";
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
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const projects = data?.data ?? [];
  const pagination = data?.pagination;
  const total = pagination?.total ?? 0;

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteProject(toDelete._id);
      toast.success("Project deleted");
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setDeleting(false);
      setToDelete(null);
      refetch();
    }
  };

  let emptyContent;
  if (projects.length === 0 && total > 0) {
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
        title="No projects with this status"
        message="Try a different status."
        actionLabel="Show all projects"
        onAction={() => setStatus("")}
      />
    );
  } else {
    emptyContent = (
      <EmptyState
        title="You haven't posted any projects yet"
        message="Post your first project and start receiving proposals."
        actionTo="/client/projects/new"
        actionLabel="Post a project"
      />
    );
  }

  return (
    <section className="section">
      <div className="container" style={{ maxWidth: 960 }}>
        <div className="d-flex flex-wrap justify-content-between align-items-start gap-3 mb-4">
          <div>
            <h1 className="h2">My projects</h1>
            <p className="text-muted mb-0">
              The projects you've posted. Open one to review its proposals.
            </p>
          </div>
          <Link to="/client/projects/new" className="btn btn-primary">
            Post a project
          </Link>
        </div>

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
                <div className="d-flex flex-wrap gap-2">
                  <Link
                    to={`/client/projects/${project._id}/proposals`}
                    className="btn btn-primary btn-sm"
                  >
                    View proposals
                  </Link>
                  {project.status === "open" && (
                    <>
                      <Link
                        to={`/client/projects/${project._id}/edit`}
                        className="btn btn-outline-primary btn-sm"
                      >
                        Edit
                      </Link>
                      <button
                        type="button"
                        className="btn btn-outline-danger btn-sm"
                        onClick={() => setToDelete(project)}
                      >
                        Delete
                      </button>
                    </>
                  )}
                </div>
              </article>
            ))}
          </div>
          <Pagination
            page={pagination?.page ?? page}
            totalPages={pagination?.totalPages ?? 0}
            onPageChange={setPage}
          />
        </AsyncContent>

        <ConfirmModal
          open={Boolean(toDelete)}
          title="Delete this project?"
          message={`"${
            toDelete?.title ?? "This project"
          }" and every proposal sent to it will be permanently deleted. This can't be undone.`}
          confirmLabel="Delete project"
          cancelLabel="Go back"
          danger
          busy={deleting}
          onConfirm={handleDelete}
          onCancel={() => setToDelete(null)}
        />
      </div>
    </section>
  );
}
