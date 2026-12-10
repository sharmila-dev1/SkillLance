import { Link, useParams } from "react-router-dom";
import { FaStar } from "react-icons/fa";
import { FiArrowLeft, FiExternalLink, FiMapPin } from "react-icons/fi";
import AsyncContent from "../../components/common/AsyncContent.jsx";
import EmptyState from "../../components/common/EmptyState.jsx";
import ReviewsList from "../../components/reviews/ReviewsList.jsx";
import useFetch from "../../hooks/useFetch.js";
import { getFreelancerById } from "../../services/userService.js";
import { EXPERIENCE_LABELS } from "../../utils/constants.js";
import { formatCurrency, formatDate, getInitials } from "../../utils/format.js";
import { getSafeUrl } from "../../utils/url.js";

export default function FreelancerProfilePage() {
  const { id } = useParams();
  const { data, loading, error, refetch } = useFetch(getFreelancerById, id);
  const freelancer = data?.data?.freelancer;

  return (
    <section className="section">
      <div className="container">
        <Link
          to="/freelancers"
          className="d-inline-flex align-items-center gap-2 mb-4 text-decoration-none"
        >
          <FiArrowLeft aria-hidden="true" /> Back to freelancers
        </Link>

        <AsyncContent
          loading={loading}
          error={error}
          onRetry={refetch}
          isEmpty={!freelancer}
          emptyContent={
            <EmptyState
              title="Freelancer not found"
              message="This profile doesn't exist or is no longer available."
              actionTo="/freelancers"
              actionLabel="Browse freelancers"
            />
          }
        >
          {freelancer && (
            <div className="row g-4">
              <div className="col-lg-8">
                <article className="fh-card p-4 p-md-5 mb-4">
                  <div className="d-flex flex-column flex-sm-row align-items-sm-center gap-4 mb-4">
                    {freelancer.profileImage ? (
                      <img
                        src={freelancer.profileImage}
                        alt=""
                        className="fh-avatar fh-avatar-lg"
                      />
                    ) : (
                      <span
                        className="fh-avatar fh-avatar-lg"
                        aria-hidden="true"
                      >
                        {getInitials(freelancer.name)}
                      </span>
                    )}
                    <div>
                      <h1 className="h2 mb-1">{freelancer.name}</h1>
                      {freelancer.location && (
                        <p className="text-muted mb-0 d-flex align-items-center gap-1">
                          <FiMapPin aria-hidden="true" /> {freelancer.location}
                        </p>
                      )}
                    </div>
                  </div>

                  <h2 className="h5">About</h2>
                  <p className="fh-prewrap">
                    {freelancer.bio ||
                      "This freelancer hasn't added a bio yet."}
                  </p>

                  <h2 className="h5 mt-4">Skills</h2>
                  {freelancer.skills?.length > 0 ? (
                    <div className="d-flex flex-wrap gap-2">
                      {freelancer.skills.map((skill) => (
                        <span key={skill} className="fh-chip">
                          {skill}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="text-muted mb-0">No skills listed yet.</p>
                  )}
                </article>

                <section
                  className="fh-card p-4 p-md-5"
                  aria-labelledby="portfolio-heading"
                >
                  <h2 className="h5 mb-4" id="portfolio-heading">
                    Portfolio
                  </h2>
                  {freelancer.portfolio?.length > 0 ? (
                    <div className="d-grid gap-4">
                      {freelancer.portfolio.map((item) => {
                        const link = getSafeUrl(item.projectUrl);
                        return (
                          <div key={item._id}>
                            <h3 className="h6 mb-1">{item.title}</h3>
                            {item.description && (
                              <p className="text-muted mb-1 fh-prewrap">
                                {item.description}
                              </p>
                            )}
                            {link && (
                              <a
                                href={link}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="small d-inline-flex align-items-center gap-1"
                              >
                                View project{" "}
                                <FiExternalLink aria-hidden="true" />
                              </a>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="text-muted mb-0">
                      This freelancer hasn't added portfolio projects yet.
                    </p>
                  )}
                </section>
                <section
                  id="reviews"
                  className="fh-card p-4 p-md-5 mt-4 fh-scroll-target"
                  aria-labelledby="reviews-heading"
                >
                  <h2 className="h5 mb-4" id="reviews-heading">
                    Client reviews
                  </h2>
                  <ReviewsList
                    key={freelancer._id}
                    freelancerId={freelancer._id}
                  />
                </section>
              </div>

              <aside className="col-lg-4">
                <div className="fh-card p-4 mb-4">
                  <dl className="fh-facts mb-0">
                    <div>
                      <dt>Hourly rate</dt>
                      <dd>
                        {freelancer.hourlyRate > 0
                          ? `${formatCurrency(freelancer.hourlyRate)}/hr`
                          : "Not set"}
                      </dd>
                    </div>
                    <div>
                      <dt>Experience</dt>
                      <dd>
                        {EXPERIENCE_LABELS[freelancer.experienceLevel] ??
                          "Not set"}
                      </dd>
                    </div>
                    <div>
                      <dt>Member since</dt>
                      <dd>{formatDate(freelancer.createdAt)}</dd>
                    </div>
                  </dl>
                </div>

                <div className="fh-card p-4">
                  <h2 className="h6 mb-3">Rating</h2>
                  {freelancer.reviewCount > 0 ? (
                    <p className="d-flex align-items-center gap-2 mb-2">
                      <FaStar className="fh-rating" aria-hidden="true" />
                      <strong className="fs-4">
                        {Number(freelancer.averageRating).toFixed(1)}
                      </strong>
                      <span className="text-muted">
                        ({freelancer.reviewCount} reviews)
                      </span>
                    </p>
                  ) : (
                    <p className="text-muted mb-2">No reviews yet.</p>
                  )}
                  <a href="#reviews" className="small">
                    Read client reviews
                  </a>
                </div>
              </aside>
            </div>
          )}
        </AsyncContent>
      </div>
    </section>
  );
}
