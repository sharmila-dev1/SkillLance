import useFetch from "../../hooks/useFetch.js";
import { getFeaturedProjects } from "../../services/projectService.js";
import AsyncContent from "../common/AsyncContent.jsx";
import EmptyState from "../common/EmptyState.jsx";
import SectionHeader from "../common/SectionHeader.jsx";
import ProjectCard from "../cards/ProjectCard.jsx";

export default function FeaturedProjects() {
  const { data, loading, error, refetch } = useFetch(getFeaturedProjects);
  const projects = data?.data ?? [];

  return (
    <section className="section">
      <div className="container">
        <SectionHeader
          title="Featured projects"
          subtitle="Fresh opportunities from clients who are ready to hire."
          actionTo="/projects"
          actionLabel="View all projects"
        />
        <AsyncContent
          loading={loading}
          error={error}
          onRetry={refetch}
          isEmpty={projects.length === 0}
          emptyContent={
            <EmptyState
              title="No open projects yet"
              message="Be the first to post a project and start receiving proposals."
              actionTo="/register?role=client"
              actionLabel="Post a project"
            />
          }
        >
          <div className="row g-4">
            {projects.map((project) => (
              <div className="col-md-6 col-lg-4" key={project._id}>
                <ProjectCard project={project} />
              </div>
            ))}
          </div>
        </AsyncContent>
      </div>
    </section>
  );
}
