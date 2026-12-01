import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { api } from "../../api/client.js";
import { useAppointment } from "../../api/useAppointment.js";
import { buildFollowUp, buildPaid } from "../../api/adapters.js";
import { BackLink, StatusPill } from "../../components/app/ui.jsx";
import Status from "../../components/app/Status.jsx";

export default function NoteEditorPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const appt = useAppointment(id);
  const a = appt.data;
  const [text, setText] = useState("");
  const [paid, setPaid] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  useEffect(() => { if (a) { setText(a.note); setPaid(a.paid); } }, [a?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const save = async () => {
    setBusy(true); setErr("");
    try {
      await api(`/appointments/${id}/follow-up`, { method: "PUT", body: buildFollowUp(text.trim()) });
      if (paid !== a.paid) await api(`/appointments/${id}/payment`, { method: "PATCH", body: buildPaid(paid) });
      navigate("/doctor/appointments");
    } catch (e) { setErr(e.message); } finally { setBusy(false); }
  };

  return (<>
    <BackLink to="/doctor/appointments">Appointments</BackLink>
    <Status loading={appt.loading} error={appt.error} onRetry={appt.reload}>
      {a && (
        <div className="split">
          <aside className="glass side side--380">
            <h2 className="ctitle">Appointment</h2>
            <div className="item">{a.patient}</div>
            <div className="muted">{a.patientInfo}<br />{a.when}</div>
            <div><StatusPill status={a.status} /></div>
            <div className="side-label">Health complaint</div>
            <div className="inner muted">{a.complaint || "No complaint added."}</div>
            <div className="side-label">Payment</div>
            <div className="slots">
              <button className={`chip${paid ? " on" : ""}`} aria-pressed={paid} onClick={() => setPaid(true)}>Paid</button>
              <button className={`chip${!paid ? " on" : ""}`} aria-pressed={!paid} onClick={() => setPaid(false)}>Unpaid</button>
            </div>
            <span className="small">Tap to record whether the patient paid the fee.</span>
          </aside>
          <section className="glass main">
            <div>
              <h1 className="ptitle">Follow-up note</h1>
              <p className="muted">Only you and this patient can see the note.</p>
            </div>
            <textarea className="inp note-input" value={text} onChange={(e) => setText(e.target.value)} aria-label="Follow-up note" />
            {err && <p className="err" role="alert">{err}</p>}
            <div className="footer">
              <button className="bt secondary" style={{ width: 140 }} onClick={() => navigate("/doctor/appointments")}>Cancel</button>
              <button className="bt" style={{ width: 160 }} disabled={!text.trim() || busy} onClick={save}>{busy ? "Saving…" : "Save note"}</button>
            </div>
          </section>
        </div>
      )}
    </Status>
  </>);
}
