import { Link } from "react-router-dom";
import { FiMail } from "react-icons/fi";
import Logo from "../common/Logo.jsx";

export default function Footer() {
  return (
    <footer className="fh-footer">
      <div className="container">
        <div className="row g-4">
          <div className="col-lg-3">
            <Logo light />
            <p className="mt-3 mb-0">
              A marketplace where clients find skilled freelancers and
              freelancers find meaningful work.
            </p>
          </div>

          <div className="col-6 col-lg-2">
            <h3>For Clients</h3>
            <ul>
              <li>
                <Link to="/freelancers">Find Freelancers</Link>
              </li>
              <li>
                <Link to="/register">Post a Project</Link>
              </li>
              <li>
                <Link to="/login">Client Login</Link>
              </li>
            </ul>
          </div>

          <div className="col-6 col-lg-2">
            <h3>For Freelancers</h3>
            <ul>
              <li>
                <Link to="/projects">Browse Projects</Link>
              </li>
              <li>
                <Link to="/register">Create a Profile</Link>
              </li>
              <li>
                <Link to="/login">Freelancer Login</Link>
              </li>
            </ul>
          </div>

          <div className="col-6 col-lg-2">
            <h3>Company</h3>
            <ul>
              <li>
                <Link to="/about">About</Link>
              </li>
              <li>
                <Link to="/contact">Contact</Link>
              </li>
            </ul>
          </div>

          <div className="col-6 col-lg-3">
            <h3>Contact</h3>
            <ul>
              <li className="fh-footer-contact">
                <FiMail className="me-2" aria-hidden="true" />
                <a href="mailto:hello@SkillLance.example">
                  hello@SkillLance.example
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="fh-footer-bottom d-flex flex-column flex-md-row justify-content-between gap-2">
          <span>
            &copy; {new Date().getFullYear()} SkillLance. All rights reserved.
          </span>
          <span>
            Portfolio project. Contact details are placeholders and no real
            payments are processed.
          </span>
        </div>
      </div>
    </footer>
  );
}
