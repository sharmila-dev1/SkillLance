import { Routes, Route } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import PublicLayout from "./layouts/PublicLayout.jsx";
import ScrollToTop from "./components/common/ScrollToTop.jsx";
import HomePage from "./pages/public/HomePage.jsx";
import ComingSoon from "./pages/public/ComingSoon.jsx";
import NotFoundPage from "./pages/public/NotFoundPage.jsx";

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Toaster position="top-right" />

      <Routes>
        <Route element={<PublicLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route
            path="/projects"
            element={<ComingSoon title="Browse Projects" phase="Phase 5" />}
          />
          <Route
            path="/projects/:id"
            element={<ComingSoon title="Project Details" phase="Phase 5" />}
          />
          <Route
            path="/freelancers"
            element={
              <ComingSoon title="Freelancer Directory" phase="Phase 5" />
            }
          />
          <Route
            path="/freelancers/:id"
            element={
              <ComingSoon title="Freelancer Profile" phase="Phase 5" />
            }
          />
          <Route
            path="/about"
            element={<ComingSoon title="About SkillLance" phase="Phase 10" />}
          />
          <Route
            path="/contact"
            element={<ComingSoon title="Contact Us" phase="Phase 10" />}
          />
          <Route
            path="/login"
            element={<ComingSoon title="Log In" phase="Phase 3" />}
          />
          <Route
            path="/register"
            element={<ComingSoon title="Create Your Account" phase="Phase 3" />}
          />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </>
  );
}
