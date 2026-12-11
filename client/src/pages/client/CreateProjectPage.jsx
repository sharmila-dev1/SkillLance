import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { FiArrowLeft } from "react-icons/fi";
import ProjectForm from "../../components/forms/ProjectForm.jsx";
import { createProject } from "../../services/projectService.js";

export default function CreateProjectPage() {
  const navigate = useNavigate();

  const handleSubmit = async (payload) => {
    await createProject(payload);
    toast.success("Project posted");
    navigate("/client/projects");
  };

  return (
    <section className="section">
      <div className="container" style={{ maxWidth: 820 }}>
        <Link
          to="/client/projects"
          className="d-inline-flex align-items-center gap-2 mb-4 text-decoration-none"
        >
          <FiArrowLeft aria-hidden="true" /> Back to my projects
        </Link>

        <h1 className="h2">Post a project</h1>
        <p className="text-muted mb-4">
          Describe what you need. Freelancers will send you proposals.
        </p>

        <div className="fh-card p-4 p-md-5">
          <ProjectForm
            submitLabel="Post project"
            submittingLabel="Posting..."
            onSubmit={handleSubmit}
            onCancel={() => navigate("/client/projects")}
          />
        </div>
      </div>
    </section>
  );
}
