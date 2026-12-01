import { Link } from "react-router-dom";
import logo from "../assets/logo.png";

// The v3 API has no password-reset endpoints, so this page only explains how to get help.
export default function ForgotPasswordPage() {
  return (
    <div className="pg center">
      <section className="glass pending">
        <img src={logo} alt="Tabib Azama" height="64" />
        <h1 className="ptitle">Need help signing in?</h1>
        <p className="muted body">
          Password reset is not available online yet. Please contact the clinic support team and they will help you get back into your account.
        </p>
        <Link className="bt secondary" to="/sign-in">Back to Sign in</Link>
      </section>
    </div>
  );
}
