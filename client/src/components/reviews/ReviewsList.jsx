import { useState } from "react";
import AsyncContent from "../common/AsyncContent.jsx";
import Pagination from "../common/Pagination.jsx";
import RatingSummary from "./RatingSummary.jsx";
import ReviewCard from "./ReviewCard.jsx";
import useFetch from "../../hooks/useFetch.js";
import { getFreelancerReviews } from "../../services/reviewService.js";

const PAGE_SIZE = 5;

export default function ReviewsList({ freelancerId }) {
  const [page, setPage] = useState(1);
  const { data, loading, error, refetch } = useFetch(getFreelancerReviews, {
    freelancerId,
    page,
    limit: PAGE_SIZE,
  });

  const reviews = data?.data ?? [];
  const summary = data?.summary;
  const pagination = data?.pagination;

  return (
    <AsyncContent
      loading={loading}
      error={error}
      onRetry={refetch}
      isEmpty={false}
    >
      {summary?.reviewCount > 0 && <RatingSummary summary={summary} />}

      {reviews.length === 0 ? (
        <p className="text-muted mb-0">
          {summary?.reviewCount > 0
            ? "This rating comes from demo sample data, so there are no written reviews to show."
            : "No reviews yet. Reviews appear here after a client completes a project with this freelancer."}
        </p>
      ) : (
        <>
          <div className="fh-review-list">
            {reviews.map((review) => (
              <ReviewCard
                key={review._id}
                review={review}
                heading={review.client?.name ?? "Former client"}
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
  );
}
