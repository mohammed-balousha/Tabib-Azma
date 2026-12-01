import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthLayout, { Badge } from "../components/AuthLayout.jsx";
import Field from "../components/Field.jsx";
import { signUpConfig } from "../config/fields.js";
import { useForm } from "../useForm.js";
import { useAuth } from "../context/AuthContext.jsx";
import { api } from "../api/client.js";
import { buildRegister, homeFor, listOf, specOption } from "../api/adapters.js";

export default function SignUpPage({ role }) {
  const navigate = useNavigate();
  const { register } = useAuth();
  const { subtitle, fields: base } = signUpConfig[role];
  const [specs, setSpecs] = useState([]);

  useEffect(() => {
    if (role === "doctor") api("/specialties").then((r) => setSpecs(listOf(r).map(specOption))).catch(() => {});
  }, [role]);

  const fields = base.map((f) => (f.name === "specialty" ? { ...f, type: "select", options: specs } : f));
  const { values, errors, formError, loading, onChange, handleSubmit } = useForm(fields);

  const submit = handleSubmit(async (v) => {
    const u = await register(role, buildRegister(role, v));
    if (!u) return navigate("/sign-in", { state: { notice: "Account created. You can sign in now." } });
    navigate(role === "doctor" ? "/pending" : homeFor(u), { replace: true });
  });

  return (
    <AuthLayout>
      <header className="head">
        <div className="head--stack">
          <h1>Sign up</h1>
          <p className="sub">{subtitle}</p>
        </div>
        <Badge />
      </header>
      <form className="form" onSubmit={submit} noValidate>
        {fields.map((fl) => (
          <Field key={fl.name} field={fl} value={values[fl.name]} error={errors[fl.name]} onChange={onChange} />
        ))}
        {formError && <p className="form-error" role="alert">{formError}</p>}
        <button className="btn" disabled={loading}>{loading ? "Creating account…" : "Sign up"}</button>
      </form>
      <p className="foot">Already have an account? <Link to="/sign-in">Sign in</Link></p>
    </AuthLayout>
  );
}
