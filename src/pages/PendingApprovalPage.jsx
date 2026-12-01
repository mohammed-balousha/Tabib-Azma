import { Navigate, useNavigate } from "react-router-dom";
import logo from "../assets/logo.png";
import { ClockCircle, StatusPill } from "../components/app/ui.jsx";
import { useAuth } from "../context/AuthContext.jsx";

export default function PendingApprovalPage() {
  const navigate = useNavigate();
  const { user, loading, logout } = useAuth();
  if (loading) return <div className="pg center"><p className="muted">Loading…</p></div>;
  if (!user) return <Navigate to="/sign-in" replace />;
  const first = (user.name || "").replace(/^Dr\.?\s*/i, "").split(" ")[0];

  return (
    <div className="pg center">
      <section className="glass pending">
        <img src={logo} alt="Tabib Azama" height="64" />
        <ClockCircle />
        <h1 className="ptitle">Waiting for approval</h1>
        <StatusPill status="missed">Pending review</StatusPill>
        <p className="muted body">
          Thank you for registering, Dr. {first}. An admin is checking your medical license. You will see a notification here once your account is approved.
        </p>
        <button className="bt secondary" onClick={async () => { await logout(); navigate("/sign-in"); }}>Back to Sign in</button>
      </section>
    </div>
  );
}
