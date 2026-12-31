import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { FiMenu, FiX } from "react-icons/fi";
import Logo from "../common/Logo.jsx";
import UserMenu from "./UserMenu.jsx";
import useAuth from "../../hooks/useAuth.js";

const NAV_LINKS = [
  { to: "/projects", label: "Browse Projects" },
  { to: "/freelancers", label: "Find Freelancers" },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" },
];

export default function Navbar() {
  const { user, loading } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const closeMenu = () => setIsOpen(false);

  return (
    <header className="fh-navbar sticky-top">
      <nav
        className="container d-flex align-items-center justify-content-between fh-navbar-inner"
        aria-label="Main navigation"
      >
        <Link to="/" onClick={closeMenu} aria-label="FreelanceHub home">
          <Logo />
        </Link>

        <button
          type="button"
          className="fh-nav-toggle d-lg-none"
          aria-expanded={isOpen}
          aria-controls="main-menu"
          aria-label={isOpen ? "Close menu" : "Open menu"}
          onClick={() => setIsOpen((open) => !open)}
        >
          {isOpen ? <FiX size={24} /> : <FiMenu size={24} />}
        </button>

        <div id="main-menu" className={`fh-nav-menu ${isOpen ? "open" : ""}`}>
          <ul className="fh-nav-links list-unstyled mb-0">
            {NAV_LINKS.map((link) => (
              <li key={link.to}>
                <NavLink
                  to={link.to}
                  onClick={closeMenu}
                  className={({ isActive }) =>
                    isActive ? "fh-nav-link active" : "fh-nav-link"
                  }
                >
                  {link.label}
                </NavLink>
              </li>
            ))}
          </ul>

          <div className="fh-nav-actions">
            {loading ? null : user ? (
              <UserMenu onNavigate={closeMenu} />
            ) : (
              <>
                <Link
                  to="/login"
                  className="btn btn-outline-primary"
                  onClick={closeMenu}
                >
                  Log in
                </Link>
                <Link
                  to="/register"
                  className="btn btn-primary"
                  onClick={closeMenu}
                >
                  Sign up
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>
    </header>
  );
}
