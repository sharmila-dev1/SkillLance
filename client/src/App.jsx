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
import ContractDetailsPage from "./pages/ContractDetailsPage.jsx";
import ClientDashboardPage from "./pages/client/ClientDashboardPage.jsx";
import MyProjectsPage from "./pages/client/MyProjectsPage.jsx";
import ReceivedProposalsPage from "./pages/client/ReceivedProposalsPage.jsx";
import HiredFreelancersPage from "./pages/client/HiredFreelancersPage.jsx";
import CompletedProjectsPage from "./pages/client/CompletedProjectsPage.jsx";
import FreelancerDashboardPage from "./pages/freelancer/FreelancerDashboardPage.jsx";
import MyProposalsPage from "./pages/freelancer/MyProposalsPage.jsx";
import ActiveProjectsPage from "./pages/freelancer/ActiveProjectsPage.jsx";
import FreelancerCompletedPage from "./pages/freelancer/FreelancerCompletedPage.jsx";
import ClientReviewsPage from "./pages/client/ClientReviewsPage.jsx";
import FreelancerReviewsPage from "./pages/freelancer/FreelancerReviewsPage.jsx";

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

          {/* Any logged-in user.*/}
          <Route element={<ProtectedRoute />}>
            <Route path="/contracts/:id" element={<ContractDetailsPage />} />
          </Route>

          {/* Only for logged-in clients */}
          <Route element={<ProtectedRoute roles={["client"]} />}>
            <Route path="/client/dashboard" element={<ClientDashboardPage />} />
            <Route path="/client/projects" element={<MyProjectsPage />} />
            <Route
              path="/client/projects/:projectId/proposals"
              element={<ReceivedProposalsPage />}
            />
            <Route
              path="/client/contracts"
              element={<HiredFreelancersPage />}
            />
            <Route
              path="/client/completed"
              element={<CompletedProjectsPage />}
            />
            <Route path="/client/reviews" element={<ClientReviewsPage />} />
          </Route>

          {/* Only for logged-in freelancers */}
          <Route element={<ProtectedRoute roles={["freelancer"]} />}>
            <Route
              path="/freelancer/dashboard"
              element={<FreelancerDashboardPage />}
            />
            <Route path="/freelancer/proposals" element={<MyProposalsPage />} />
            <Route
              path="/freelancer/contracts"
              element={<ActiveProjectsPage />}
            />
            <Route
              path="/freelancer/completed"
              element={<FreelancerCompletedPage />}
            />
            <Route
              path="/freelancer/reviews"
              element={<FreelancerReviewsPage />}
            />
          </Route>

          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </>
  );
}
