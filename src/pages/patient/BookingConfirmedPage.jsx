import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { doctors } from "../../data/mock.js";
import { addMin } from "../../utils.js";
import { CheckCircle } from "../../components/app/ui.jsx";

export default function BookingConfirmedPage() {
  const { state } = useLocation();
  const d = state?.doctor || doctors[0];
  const day = state?.day || "Thu 26 Nov";
  const t = state?.time || "14:30";
  const complaint = (state ? state.complaint : "Fever for two days and a dry cough").trim();
  const [copied, setCopied] = useState(false);

  const copy = () => {
    navigator.clipboard?.writeText(d.wallet);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  const rows = [["Doctor", d.name], ["Specialty", d.specialty], ["Date and time", `${day} · ${t}–${state?.end || addMin(t, 20)}`], complaint && ["Health complaint", complaint]].filter(Boolean);

  return (
    <section className="glass booked">
      <div className="booked-head">
        <CheckCircle />
        <h1 className="ptitle">Booking confirmed</h1>
        <p className="muted">You will get a reminder 30 minutes before the appointment.</p>
      </div>
      <div>
        {rows.map(([k, v]) => <div key={k} className="sum"><span>{k}</span><b>{v}</b></div>)}
      </div>
      <div className="paybox">
        {d.wallet ? (<>
          <b>Pay {d.fee} NIS by mobile wallet transfer</b>
          <div className="num">{d.wallet}</div>
          <span className="small">Paid directly to the doctor, outside the system.</span>
          <button type="button" className="bt sm secondary copy" onClick={copy}>{copied ? "Copied" : "Copy"}</button>
        </>) : <span className="muted">The doctor has not added a wallet number yet.</span>}
      </div>
      <div className="two-btns">
        <Link className="bt" to="/patient/appointments">View my appointments</Link>
        <Link className="bt secondary" to="/patient/doctors">Back to doctors</Link>
      </div>
    </section>
  );
}
