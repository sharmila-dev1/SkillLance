import { Navigate, Outlet, useLocation } from "react-router-dom";
import Spinner from "../components/common/Spinner.jsx";
import useAuth from "../hooks/useAuth.js";
import { getDashboardPath } from "../utils/roles.js";

export default function ProtectedRoute({ roles }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <Spinner />;

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (roles && !roles.includes(user.role)) {
    return <Navigate to={getDashboardPath(user.role)} replace />;
  }

  return <Outlet />;
}
