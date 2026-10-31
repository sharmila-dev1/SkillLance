import { Link, useNavigate } from "react-router-dom";
import SearchBar from "../common/SearchBar.jsx";

const POPULAR_SEARCHES = ["React", "Logo Design", "WordPress", "SEO"];

export default function HeroSection() {
  const navigate = useNavigate();

  const handleSearch = (query) => {
    navigate(
      query ? `/projects?search=${encodeURIComponent(query)}` : "/projects",
    );
  };

  return (
    <section className="fh-hero">
      <div className="container text-center">
        <h1 className="fh-hero-title mx-auto">
          Hire skilled freelancers.
          <br className="d-none d-md-block" /> Find work you love.
        </h1>
        <p className="lead text-muted mx-auto my-4" style={{ maxWidth: 640 }}>
          SkillLance connects clients who need great work done with
          freelancers ready to deliver it. Post a project, compare proposals and
          track progress in one place.
        </p>

        <div className="d-flex flex-column flex-sm-row justify-content-center gap-3 mb-4">
          <Link to="/register?role=client" className="btn btn-primary btn-lg">
            Post a project
          </Link>
          <Link
            to="/register?role=freelancer"
            className="btn btn-outline-primary btn-lg"
          >
            Find work
          </Link>
        </div>

        <div className="mx-auto" style={{ maxWidth: 680 }}>
          <SearchBar
            onSearch={handleSearch}
            placeholder="Search projects, e.g. React developer"
          />
        </div>

        <p className="small text-muted mt-3 mb-0">
          Popular:{" "}
          {POPULAR_SEARCHES.map((term, index) => (
            <span key={term}>
              <Link to={`/projects?search=${encodeURIComponent(term)}`}>
                {term}
              </Link>
              {index < POPULAR_SEARCHES.length - 1 && ", "}
            </span>
          ))}
        </p>
      </div>
    </section>
  );
}
