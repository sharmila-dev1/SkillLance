import { useState } from "react";
import { Link } from "react-router-dom";
import AsyncContent from "../../components/common/AsyncContent.jsx";
import Pagination from "../../components/common/Pagination.jsx";
import ReviewCard from "../../components/reviews/ReviewCard.jsx";
import useFetch from "../../hooks/useFetch.js";
import {
  getAwaitingReview,
  getGivenReviews,
} from "../../services/reviewService.js";
import { formatDate } from "../../utils/format.js";

const PAGE_SIZE = 5;

function AwaitingReviews() {
  const [page, setPage] = useState(1);
  const { data, loading, error, refetch } = useFetch(getAwaitingReview, {
    page,
    limit: PAGE_SIZE,
  });
  const contracts = data?.data ?? [];
  const pagination = data?.pagination;

  return (
    <section className="mb-5" aria-labelledby="awaiting-heading">
      <h2 className="h5" id="awaiting-heading">
        Waiting for your review
      </h2>
      <p className="text-muted">Completed projects you haven't reviewed yet.</p>

      <AsyncContent
        loading={loading}
        error={error}
        onRetry={refetch}
        isEmpty={false}
      >
        {contracts.length === 0 ? (
          <p className="fh-card p-4 text-muted mb-0">
            You're all caught up. There are no completed projects waiting for a
            review.
          </p>
        ) : (
          <>
            <div className="d-grid gap-3">
              {contracts.map((contract) => (
                <article
                  className="fh-card p-4 d-flex flex-wrap justify-content-between align-items-center gap-3"
                  key={contract._id}
                >
                  <div>
                    <Link
                      to={`/contracts/${contract._id}`}
                      className="fw-semibold text-decoration-none"
                    >
                      {contract.project?.title ?? "Project unavailable"}
                    </Link>
                    <div className="small text-muted">
                      {contract.freelancer?.name ?? "Unknown freelancer"}
                      {contract.completionDate &&
                        ` · Completed ${formatDate(contract.completionDate)}`}
                    </div>
                  </div>
                  <Link
                    to={`/contracts/${contract._id}`}
                    className="btn btn-primary btn-sm"
                  >
                    Write a review
                  </Link>
                </article>
              ))}
            </div>
            <Pagination
              page={pagination?.page ?? page}
              totalPages={pagination?.totalPages ?? 0}
              onPageChange={setPage}
            />
          </>
        )}
      </AsyncContent>
    </section>
  );
}

function GivenReviews() {
  const [page, setPage] = useState(1);
  const { data, loading, error, refetch } = useFetch(getGivenReviews, {
    page,
    limit: PAGE_SIZE,
  });
  const reviews = data?.data ?? [];
  const pagination = data?.pagination;

  return (
    <section aria-labelledby="given-heading">
      <h2 className="h5" id="given-heading">
        Reviews you've written
      </h2>
      <p className="text-muted">Reviews are public and can't be edited.</p>

      <AsyncContent
        loading={loading}
        error={error}
        onRetry={refetch}
        isEmpty={false}
      >
        {reviews.length === 0 ? (
          <p className="fh-card p-4 text-muted mb-0">
            You haven't written any reviews yet.
          </p>
        ) : (
          <>
            <div className="fh-card p-4 fh-review-list">
              {reviews.map((review) => (
                <ReviewCard
                  key={review._id}
                  review={review}
                  heading={
                    review.freelancer ? (
                      <Link
                        to={`/freelancers/${review.freelancer._id}`}
                        className="text-decoration-none"
                      >
                        {review.freelancer.name}
                      </Link>
                    ) : (
                      "Unknown freelancer"
                    )
                  }
                  subheading={review.project?.title}
                />
              ))}
            </div>
            <Pagination
              page={pagination?.page ?? page}
              totalPages={pagination?.totalPages ?? 0}
              onPageChange={setPage}
            />
          </>
        )}
      </AsyncContent>
    </section>
  );
}

export default function ClientReviewsPage() {
  return (
    <section className="section">
      <div className="container" style={{ maxWidth: 960 }}>
        <h1 className="h2">Reviews and ratings</h1>
        <p className="text-muted mb-4">
          Rate the freelancers you've worked with, and see what you've written.
        </p>
        <AwaitingReviews />
        <GivenReviews />
      </div>
    </section>
  );
}
