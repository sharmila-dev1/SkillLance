import { Routes, Route } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import PublicLayout from "./layouts/PublicLayout.jsx";
import ScrollToTop from "./components/common/ScrollToTop.jsx";
import ProtectedRoute from "./routes/ProtectedRoute.jsx";
import GuestRoute from "./routes/GuestRoute.jsx";
import HomePage from "./pages/public/HomePage.jsx";
import ProjectsPage from "./pages/public/ProjectsPage.jsx";
import ProjectDetailsPage from "./pages/public/ProjectDetailsPage.jsx";
import FreelancersPage from "./pages/public/FreelancersPage.jsx";
import FreelancerProfilePage from "./pages/public/FreelancerProfilePage.jsx";
import LoginPage from "./pages/public/LoginPage.jsx";
import RegisterPage from "./pages/public/RegisterPage.jsx";
import ComingSoon from "./pages/public/ComingSoon.jsx";
import NotFoundPage from "./pages/public/NotFoundPage.jsx";
import ClientDashboardPage from "./pages/client/ClientDashboardPage.jsx";
import MyProjectsPage from "./pages/client/MyProjectsPage.jsx";
import ReceivedProposalsPage from "./pages/client/ReceivedProposalsPage.jsx";
import FreelancerDashboardPage from "./pages/freelancer/FreelancerDashboardPage.jsx";
import MyProposalsPage from "./pages/freelancer/MyProposalsPage.jsx";

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Toaster position="top-right" />

      <Routes>
        <Route element={<PublicLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/projects" element={<ProjectsPage />} />
          <Route path="/projects/:id" element={<ProjectDetailsPage />} />
          <Route path="/freelancers" element={<FreelancersPage />} />
          <Route path="/freelancers/:id" element={<FreelancerProfilePage />} />
          <Route
            path="/about"
            element={<ComingSoon title="About SkillLance" phase="Phase 10" />}
          />
          <Route
            path="/contact"
            element={<ComingSoon title="Contact Us" phase="Phase 10" />}
          />

          {/* Only for logged-out visitors */}
          <Route element={<GuestRoute />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
          </Route>

          {/* Only for logged-in clients */}
          <Route element={<ProtectedRoute roles={["client"]} />}>
            <Route path="/client/dashboard" element={<ClientDashboardPage />} />
            <Route path="/client/projects" element={<MyProjectsPage />} />
            <Route
              path="/client/projects/:projectId/proposals"
              element={<ReceivedProposalsPage />}
            />
          </Route>

          {/* Only for logged-in freelancers */}
          <Route element={<ProtectedRoute roles={["freelancer"]} />}>
            <Route
              path="/freelancer/dashboard"
              element={<FreelancerDashboardPage />}
            />
            <Route path="/freelancer/proposals" element={<MyProposalsPage />} />
          </Route>

          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </>
  );
}
