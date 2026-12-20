import { Outlet, useLocation } from "react-router-dom";
import ErrorBoundary from "../components/common/ErrorBoundary.jsx";
import Navbar from "../components/layout/Navbar.jsx";
import Footer from "../components/layout/Footer.jsx";

export default function PublicLayout() {
  const { pathname } = useLocation();

  const skipToContent = (event) => {
    event.preventDefault();
    document.getElementById("main-content")?.focus();
  };

  return (
    <div className="d-flex flex-column min-vh-100">
      <a href="#main-content" className="fh-skip-link" onClick={skipToContent}>
        Skip to main content
      </a>
      <Navbar />
      <main id="main-content" tabIndex={-1} className="flex-grow-1">
        <ErrorBoundary key={pathname}>
          <Outlet />
        </ErrorBoundary>
      </main>
      <Footer />
    </div>
  );
}
