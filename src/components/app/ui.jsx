import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import "../../part2.css";

export const STATUS = {
  upcoming: "Upcoming", completed: "Completed", missed: "Missed", cancelled: "Cancelled", active: "Active", blocked: "Blocked",
};

export const StatusPill = ({ status, children }) => (
  <span className={`pill pill--${status}`}>{children || STATUS[status]}</span>
);

export function FormField({ label, error, children }) {
  return (
    <label className="fld">
      {label}
      {children}
      {error && <span className="err" role="alert">{error}</span>}
    </label>
  );
}

export function PasswordField({ label, error, ...input }) {
  const [shown, setShown] = useState(false);
  return (
    <FormField
      error={error}
      label={<span className="between">{label}<button type="button" className="eye" onClick={() => setShown((s) => !s)}>{shown ? "Hide" : "Show"}</button></span>}
    >
      <input {...input} type={shown ? "text" : "password"} className={`inp${error ? " bad" : ""}`} />
    </FormField>
  );
}

export const BackLink = ({ to, children }) => <Link className="back" to={to}>‹ {children}</Link>;

export function ConfirmDialog({ title, text, safe, danger, onSafe, onDanger }) {
  const safeBtn = useRef(null);
  const close = useRef(onSafe);
  close.current = onSafe;
  useEffect(() => {
    safeBtn.current?.focus();
    const esc = (e) => e.key === "Escape" && close.current();
    document.addEventListener("keydown", esc);
    return () => document.removeEventListener("keydown", esc);
  }, []);
  return createPortal(
    <div className="overlay" onMouseDown={(e) => e.target === e.currentTarget && onSafe()}>
      <div className="dialog" role="dialog" aria-modal="true" aria-labelledby="dlg-title">
        <h2 id="dlg-title">{title}</h2>
        <p>{text}</p>
        <div className="dlg-actions">
          <button ref={safeBtn} className="bt secondary" onClick={onSafe}>{safe}</button>
          <button className="bt danger" onClick={onDanger}>{danger}</button>
        </div>
      </div>
    </div>,
    document.body
  );
}

export const FileCard = ({ type = "PDF", name, meta, children }) => (
  <div className="file-card">
    <div className="file-icon">{type}</div>
    <div className="meta"><b>{name}</b><span className="small">{meta}</span></div>
    {children && <div className="btns">{children}</div>}
  </div>
);

export const CheckCircle = () => (
  <div className="icon-circle ok" aria-hidden="true">
    <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#17643a" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M4 12.5l5 5L20 6.5" /></svg>
  </div>
);
export const ClockCircle = () => (
  <div className="icon-circle pending" aria-hidden="true">
    <svg width="38" height="38" viewBox="0 0 24 24" fill="none" stroke="#8a5a00" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3.2 2.2" /></svg>
  </div>
);
export const CalendarArt = () => (
  <svg width="104" height="96" viewBox="0 0 104 96" aria-hidden="true">
    <rect x="1" y="1" width="102" height="94" rx="16" fill="#fff" stroke="#b9d0ea" strokeWidth="2" />
    <path d="M1 32h102" stroke="#b9d0ea" strokeWidth="2" />
    {[28, 52, 76].map((x) => <circle key={x} cx={x} cy="62" r="5" fill="#9fc8f2" />)}
  </svg>
);
