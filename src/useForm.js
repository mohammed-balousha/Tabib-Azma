import { useState } from "react";

export function useForm(fields) {
  const [values, setValues] = useState({});
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [loading, setLoading] = useState(false);

  const onChange = (e) => {
    const { name, value } = e.target;
    setValues((v) => ({ ...v, [name]: value }));
    setErrors((er) => ({ ...er, [name]: "" }));
  };

  const handleSubmit = (onValid) => async (e) => {
    e.preventDefault();
    setFormError("");
    const next = {};
    fields.forEach((fl) => {
      const v = values[fl.name] || "";
      if (fl.optional && !v.trim()) return;
      const msg = fl.validate ? fl.validate(v) : "";
      if (msg) next[fl.name] = msg;
    });
    setErrors(next);
    if (Object.keys(next).length) return;
    setLoading(true);
    try {
      await onValid(values);
    } catch (er) {
      const server = {};
      Object.entries(er.errors || {}).forEach(([k, v]) => { if (fields.some((f) => f.name === k)) server[k] = Array.isArray(v) ? v[0] : v; });
      setErrors(server);
      setFormError(Object.keys(server).length ? "" : er.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return { values, errors, formError, loading, onChange, handleSubmit };
}
