import { Link } from "react-router-dom";
import ReviewsList from "../../components/reviews/ReviewsList.jsx";
import useAuth from "../../hooks/useAuth.js";

export default function FreelancerReviewsPage() {
  const { user } = useAuth();

  return (
    <section className="section">
      <div className="container" style={{ maxWidth: 960 }}>
        <h1 className="h2">Reviews and ratings</h1>
        <p className="text-muted mb-4">
          What clients say about your work. Your rating is the average of these
          reviews.
        </p>

        <div className="fh-card p-4 p-md-5">
          <ReviewsList key={user._id} freelancerId={user._id} />
        </div>

        <p className="mt-3 mb-0">
          <Link to={`/freelancers/${user._id}`}>View your public profile</Link>
        </p>
      </div>
    </section>
  );
}
