import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import AuthLayout from "../components/AuthLayout.jsx";
import Field from "../components/Field.jsx";
import { signInFields } from "../config/fields.js";
import { useForm } from "../useForm.js";
import { useAuth } from "../context/AuthContext.jsx";
import { cleanPhone, homeFor } from "../api/adapters.js";

export default function SignInPage() {
  const navigate = useNavigate();
  const { state } = useLocation();
  const { user, loading: booting, login } = useAuth();
  const { values, errors, formError, loading, onChange, handleSubmit } = useForm(signInFields);
  const [remember, setRemember] = useState(true);

  if (!booting && user) return <Navigate to={homeFor(user)} replace />;

  const submit = handleSubmit(async (v) => {
    const u = await login(cleanPhone(v.phone), v.password, remember);
    navigate(state?.from || homeFor(u), { replace: true });
  });

  return (
    <AuthLayout gap={32}>
      <h1>Sign in</h1>
      <form className="form" onSubmit={submit} noValidate>
        {state?.notice && <p className="notice" role="status">{state.notice}</p>}
        {signInFields.map((fl) => (
          <Field key={fl.name} field={fl} value={values[fl.name]} error={errors[fl.name]} onChange={onChange} />
        ))}
        {formError && <p className="form-error" role="alert">{formError}</p>}
        <button className="btn" disabled={loading}>{loading ? "Signing in…" : "Sign in"}</button>
        <div className="row">
          <label className="check">
            <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
            Remember me
          </label>
          <Link className="link" to="/forgot-password">Need help?</Link>
        </div>
      </form>
      <p className="foot">Don’t have an account? <Link to="/sign-up">Sign up</Link></p>
    </AuthLayout>
  );
}
