import { Link } from "react-router-dom";
import { FiClock } from "react-icons/fi";
import { formatBudget, timeAgo } from "../../utils/format.js";

const MAX_VISIBLE_SKILLS = 4;

export default function ProjectCard({ project }) {
  const skills = project.requiredSkills ?? [];

  return (
    <Link
      to={`/projects/${project._id}`}
      className="fh-card fh-card-hover fh-card-link p-4"
    >
      <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
        <span className="fh-chip">{project.category}</span>
        <span className="small text-muted d-inline-flex align-items-center gap-1">
          <FiClock aria-hidden="true" />
          {timeAgo(project.createdAt)}
        </span>
      </div>

      <h3 className="h5 mb-2 fh-line-clamp-2">{project.title}</h3>
      <p className="text-muted small fh-line-clamp-3 mb-3">
        {project.description}
      </p>

      <div className="d-flex flex-wrap gap-2 mb-3">
        {skills.slice(0, MAX_VISIBLE_SKILLS).map((skill) => (
          <span key={skill} className="fh-chip fh-chip-muted">
            {skill}
          </span>
        ))}
        {skills.length > MAX_VISIBLE_SKILLS && (
          <span className="fh-chip fh-chip-muted">
            +{skills.length - MAX_VISIBLE_SKILLS}
          </span>
        )}
      </div>

      <div className="mt-auto pt-3 border-top d-flex justify-content-between align-items-center">
        <strong>{formatBudget(project)}</strong>
        <span className="small text-muted text-capitalize">
          {project.experienceLevel}
        </span>
      </div>
    </Link>
  );
}
