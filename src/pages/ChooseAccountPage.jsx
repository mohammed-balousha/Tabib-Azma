import { Link } from "react-router-dom";
import AuthLayout, { Badge } from "../components/AuthLayout.jsx";

const roles = [
  { to: "/sign-up/patient", title: "I’m a patient", text: "Find care and manage your health.", cta: "Continue as patient" },
  { to: "/sign-up/doctor", title: "I’m a doctor", text: "Connect with patients and provide care.", cta: "Continue as doctor" },
];

export default function ChooseAccountPage() {
  return (
    <AuthLayout gap={28}>
      <header className="head--stack">
        <h1>Create an account</h1>
        <p className="sub">Choose how you’d like to join.</p>
      </header>
      <div className="roles">
        {roles.map((r) => (
          <Link key={r.to} to={r.to} className="role">
            <Badge size="lg" />
            <span className="role__body">
              <span className="role__title">{r.title}</span>
              <span className="role__text">{r.text}</span>
              <span className="role__cta">{r.cta} →</span>
            </span>
          </Link>
        ))}
      </div>
      <p className="foot">Already have an account? <Link to="/sign-in">Sign in</Link></p>
    </AuthLayout>
  );
}
