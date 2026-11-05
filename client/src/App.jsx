import { Routes, Route } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import PublicLayout from "./layouts/PublicLayout.jsx";
import ScrollToTop from "./components/common/ScrollToTop.jsx";
import ProtectedRoute from "./routes/ProtectedRoute.jsx";
import GuestRoute from "./routes/GuestRoute.jsx";
import HomePage from "./pages/public/HomePage.jsx";
import LoginPage from "./pages/public/LoginPage.jsx";
import RegisterPage from "./pages/public/RegisterPage.jsx";
import ComingSoon from "./pages/public/ComingSoon.jsx";
import NotFoundPage from "./pages/public/NotFoundPage.jsx"
import ClientDashboardPage from "./pages/client/ClientDashboardPage.jsx";
import FreelancerDashboardPage from './pages/freelancer/FreelancerDashboardPage.jsx'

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
            element={<ComingSoon title="Freelancer Profile" phase="Phase 5" />}
          />
          <Route
            path="/about"
            element={<ComingSoon title="About FreelanceHub" phase="Phase 10" />}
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
          </Route>

          {/* Only for logged-in freelancers */}
          <Route element={<ProtectedRoute roles={["freelancer"]} />}>
            <Route
              path="/freelancer/dashboard"
              element={<FreelancerDashboardPage />}
            />
          </Route>

          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </>
  );
}
