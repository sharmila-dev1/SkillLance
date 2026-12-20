import { Link } from "react-router-dom";
import SectionHeader from "../../components/common/SectionHeader.jsx";

const STACK = [
  "React",
  "Vite",
  "React Router",
  "Bootstrap 5",
  "Chart.js",
  "Node.js",
  "Express",
  "MongoDB Atlas",
  "Mongoose",
  "JWT in HTTP-only cookies",
  "Jest and Supertest",
];

export default function AboutPage() {
  return (
    <>
      <section className="fh-page-header">
        <div className="container" style={{ maxWidth: 820 }}>
          <h1 className="h2">About SkillLance</h1>
          <p className="lead text-muted mb-0">
            A marketplace that connects clients who need work done with
            freelancers who can do it.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container" style={{ maxWidth: 820 }}>
          <SectionHeader title="What it does" />
          <div className="row g-4">
            <div className="col-md-6">
              <div className="fh-card p-4 h-100">
                <h3 className="h5">For clients</h3>
                <p className="text-muted mb-0">
                  Post a project, compare proposals side by side, hire one
                  freelancer, follow the work through delivery and approval,
                  then leave a review.
                </p>
              </div>
            </div>
            <div className="col-md-6">
              <div className="fh-card p-4 h-100">
                <h3 className="h5">For freelancers</h3>
                <p className="text-muted mb-0">
                  Build a profile and portfolio, search open projects, send
                  proposals, deliver your work and build a reputation through
                  client reviews.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section section-alt">
        <div className="container" style={{ maxWidth: 820 }}>
          <SectionHeader
            title="About this project"
            subtitle="SkillLance is a portfolio project, built to show a complete full-stack workflow."
          />
          <div className="fh-card p-4 p-md-5">
            <ul className="mb-4">
              <li className="mb-2">
                <strong>No real payments.</strong> Budgets and earnings are
                recorded for tracking only. No money moves.
              </li>
              <li className="mb-2">
                <strong>Sample data is labelled.</strong> Demo profiles and
                projects are marked as samples, and the homepage testimonials
                are not from real customers.
              </li>
              <li className="mb-2">
                <strong>No email is sent.</strong> The contact form doesn't
                deliver messages.
              </li>
              <li>
                <strong>Security basics are built in.</strong> Passwords are
                hashed, sessions use HTTP-only cookies, every action is checked
                on the server, and the critical business rules are covered by
                automated tests.
              </li>
            </ul>

            <h3 className="h6">Built with</h3>
            <div className="d-flex flex-wrap gap-2">
              {STACK.map((item) => (
                <span key={item} className="fh-chip">
                  {item}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container text-center" style={{ maxWidth: 560 }}>
          <h2 className="h3">Ready to try it?</h2>
          <p className="text-muted">Create a free account in under a minute.</p>
          <div className="d-flex flex-wrap justify-content-center gap-2">
            <Link to="/register?role=client" className="btn btn-primary">
              Post a project
            </Link>
            <Link
              to="/register?role=freelancer"
              className="btn btn-outline-primary"
            >
              Find work
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
