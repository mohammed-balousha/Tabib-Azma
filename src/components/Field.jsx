import { useId, useState } from "react";
import "../authExtra.css";

const Eye = ({ off }) => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" />
    <circle cx="12" cy="12" r="3" />
    {off && <path d="M3 3l18 18" />}
  </svg>
);

export default function Field({ field, value = "", error, onChange }) {
  const id = useId();
  const [shown, setShown] = useState(false);
  const isPassword = field.type === "password";
  const mark = field.optional ? " (optional)" : " *";
  const common = {
    id, name: field.name, value, onChange, autoComplete: field.autoComplete,
    "aria-invalid": !!error, "aria-describedby": error ? `${id}-err` : undefined, className: error ? "has-error" : "",
  };

  return (
    <div className="field">
      <div className="field__row">
        <label htmlFor={id}>{field.label}{mark}</label>
        {isPassword && (
          <button type="button" className="toggle" aria-pressed={shown} onClick={() => setShown((s) => !s)}>
            <Eye off={!shown} /> {shown ? "Hide" : "Show"}
          </button>
        )}
      </div>
      {field.type === "select" ? (
        <select {...common}>
          <option value="">Select your specialty</option>
          {(field.options || []).map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      ) : (
        <input {...common} type={isPassword && shown ? "text" : field.type || "text"} inputMode={field.inputMode} />
      )}
      {error && <p id={`${id}-err`} className="field__error" role="alert">{error}</p>}
    </div>
  );
}
