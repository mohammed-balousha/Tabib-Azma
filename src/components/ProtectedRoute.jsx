import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { homeFor } from "../api/adapters.js";

export default function ProtectedRoute({ roles, children }) {
  const { user, loading } = useAuth();
  const { pathname } = useLocation();
  if (loading) return <div className="pg center"><p className="muted">Loading…</p></div>;
  if (!user) return <Navigate to="/sign-in" state={{ from: pathname }} replace />;
  if (!roles.includes(user.role) || (user.role === "doctor" && user.pending)) return <Navigate to={homeFor(user)} replace />;
  return children;
}
