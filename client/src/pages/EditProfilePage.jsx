import { Link } from "react-router-dom";
import ProfileForm from "../components/forms/ProfileForm.jsx";
import useAuth from "../hooks/useAuth.js";

export default function EditProfilePage() {
  const { user } = useAuth();
  const isFreelancer = user.role === "freelancer";

  return (
    <section className="section">
      <div className="container" style={{ maxWidth: 820 }}>
        <h1 className="h2">Edit profile</h1>
        <p className="text-muted mb-4">
          {isFreelancer
            ? "This is what clients see on your public profile."
            : "This is what freelancers see on your projects."}
        </p>

        <div className="fh-card p-4 p-md-5">
          <ProfileForm />
        </div>

        {isFreelancer && (
          <p className="mt-3 mb-0">
            <Link to={`/freelancers/${user._id}`}>
              View your public profile
            </Link>
            {" · "}
            <Link to="/freelancer/portfolio">Edit your portfolio</Link>
          </p>
        )}
      </div>
    </section>
  );
}
