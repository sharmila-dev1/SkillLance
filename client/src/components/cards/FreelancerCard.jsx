import { Link } from "react-router-dom";
import { FaStar } from "react-icons/fa";
import { FiMapPin } from "react-icons/fi";
import { formatCurrency, getInitials } from "../../utils/format.js";

const MAX_VISIBLE_SKILLS = 3;

export default function FreelancerCard({ freelancer }) {
  const skills = freelancer.skills ?? [];
  const hasReviews = freelancer.reviewCount > 0;

  return (
    <Link
      to={`/freelancers/${freelancer._id}`}
      className="fh-card fh-card-hover fh-card-link p-4"
    >
      <div className="d-flex align-items-center gap-3 mb-3">
        {freelancer.profileImage ? (
          <img
            src={freelancer.profileImage}
            alt=""
            className="fh-avatar"
            loading="lazy"
          />
        ) : (
          <span className="fh-avatar" aria-hidden="true">
            {getInitials(freelancer.name)}
          </span>
        )}
        <div>
          <h3 className="h6 mb-1">{freelancer.name}</h3>
          {freelancer.location && (
            <span className="small text-muted d-inline-flex align-items-center gap-1">
              <FiMapPin aria-hidden="true" />
              {freelancer.location}
            </span>
          )}
        </div>
      </div>

      <p className="text-muted small fh-line-clamp-2">
        {freelancer.bio || "This freelancer hasn't added a bio yet."}
      </p>

      <div className="d-flex flex-wrap gap-2 mb-3">
        {skills.slice(0, MAX_VISIBLE_SKILLS).map((skill) => (
          <span key={skill} className="fh-chip">
            {skill}
          </span>
        ))}
      </div>

      <div className="mt-auto pt-3 border-top d-flex justify-content-between align-items-center">
        {hasReviews ? (
          <span className="d-inline-flex align-items-center gap-1">
            <FaStar className="fh-rating" aria-hidden="true" />
            <strong>{Number(freelancer.averageRating).toFixed(1)}</strong>
            <span className="small text-muted">({freelancer.reviewCount})</span>
          </span>
        ) : (
          <span className="small text-muted">No reviews yet</span>
        )}
        {freelancer.hourlyRate > 0 && (
          <strong>{formatCurrency(freelancer.hourlyRate)}/hr</strong>
        )}
      </div>
    </Link>
  );
}
