import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "./AuthContext";

/** Frontend guard only. The backend re-checks the session on every request. */
export function ProtectedRoute() {
  const { status } = useAuth();
  const loc = useLocation();
  if (status === "loading") return <div role="status" className="p-8">Checking your session...</div>;
  if (status === "anonymous") return <Navigate to="/login" replace state={{ from: loc.pathname }} />;
  return <Outlet />;
}
