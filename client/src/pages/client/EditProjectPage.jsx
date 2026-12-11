import { Link, useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { FiArrowLeft } from "react-icons/fi";
import AsyncContent from "../../components/common/AsyncContent.jsx";
import EmptyState from "../../components/common/EmptyState.jsx";
import ProjectForm from "../../components/forms/ProjectForm.jsx";
import useAuth from "../../hooks/useAuth.js";
import useFetch from "../../hooks/useFetch.js";
import {
  getProjectById,
  updateProject,
} from "../../services/projectService.js";

export default function EditProjectPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data, loading, error, refetch } = useFetch(getProjectById, id);
  const project = data?.data?.project;

  const isOwner = project?.client?._id === user._id;
  const isOpen = project?.status === "open";

  const handleSubmit = async (payload) => {
    await updateProject(id, payload);
    toast.success("Project updated");
    navigate("/client/projects");
  };

  let blocked = null;
  if (project && !isOwner) {
    blocked = {
      title: "You can't edit this project",
      message: "You can only edit projects you posted.",
    };
  } else if (project && !isOpen) {
    blocked = {
      title: "This project can't be edited",
      message:
        "Only open projects can be edited. Once someone is hired, the project is locked.",
    };
  }

  return (
    <section className="section">
      <div className="container" style={{ maxWidth: 820 }}>
        <Link
          to="/client/projects"
          className="d-inline-flex align-items-center gap-2 mb-4 text-decoration-none"
        >
          <FiArrowLeft aria-hidden="true" /> Back to my projects
        </Link>

        <h1 className="h2 mb-4">Edit project</h1>

        <AsyncContent
          loading={loading}
          error={error}
          onRetry={refetch}
          isEmpty={!project}
          emptyContent={
            <EmptyState
              title="Project not found"
              message="It may have been deleted."
              actionTo="/client/projects"
              actionLabel="My projects"
            />
          }
        >
          {blocked ? (
            <EmptyState
              {...blocked}
              actionTo="/client/projects"
              actionLabel="Back to my projects"
            />
          ) : (
            <div className="fh-card p-4 p-md-5">
              <ProjectForm
                initialValues={project}
                submitLabel="Save changes"
                submittingLabel="Saving..."
                onSubmit={handleSubmit}
                onCancel={() => navigate("/client/projects")}
              />
            </div>
          )}
        </AsyncContent>
      </div>
    </section>
  );
}
