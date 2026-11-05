import { Navigate, Outlet, useLocation } from "react-router-dom";
import Spinner from "../components/common/Spinner.jsx";
import useAuth from "../hooks/useAuth.js";
import { getDashboardPath } from "../utils/roles.js";

export default function GuestRoute() {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <Spinner />;

  if (user) {
    const from = location.state?.from;
    const destination = from
      ? `${from.pathname}${from.search || ""}`
      : getDashboardPath(user.role);
    return <Navigate to={destination} replace />;
  }

  return <Outlet />;
}
