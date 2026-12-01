import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../../api/client.js";
import { useFetch } from "../../api/useFetch.js";
import { buildPaid, isoDay, listOf, toAppointment } from "../../api/adapters.js";
import { ConfirmDialog, StatusPill } from "../../components/app/ui.jsx";
import Status from "../../components/app/Status.jsx";
import { fmtDay } from "../../utils.js";

export default function AppointmentsPage() {
  const navigate = useNavigate();
  const list = useFetch("/appointments", [], (r) => listOf(r).map(toAppointment), true);
  const [date, setDate] = useState(new Date());
  const [target, setTarget] = useState(null);
  const [msg, setMsg] = useState("");
  const [joining, setJoining] = useState(null);
  const isToday = date.toDateString() === new Date().toDateString();
  const rows = (list.data || []).filter((a) => a.date === isoDay(date)).sort((a, b) => b.time.localeCompare(a.time));
  const shift = (n) => setDate((d) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; });
  const patch = (id, p) => list.setData((l) => l.map((x) => (x.id === id ? { ...x, ...p } : x)));

  const togglePaid = async (a) => {
    patch(a.id, { paid: !a.paid }); setMsg("");
    try { await api(`/appointments/${a.id}/payment`, { method: "PATCH", body: buildPaid(!a.paid) }); } catch (e) { setMsg(e.message); list.reload(); }
  };
  const cancel = async () => {
    const id = target.id; setTarget(null); setMsg("");
    try { await api(`/appointments/${id}/cancel`, { method: "POST" }); patch(id, { status: "cancelled", joinable: false }); } catch (e) { setMsg(e.message); }
  };
  const join = async (a) => {
    setJoining(a.id); setMsg("");
    try { await api(`/appointments/${a.id}/join`, { method: "POST" }); navigate(`/doctor/appointments/${a.id}/chat`); }
    catch (e) { setMsg(e.message); } finally { setJoining(null); }
  };

  return (
    <section className="stack">
      <h1 className="title">Appointments</h1>
      <div className="datebar">
        <button className="bt sm secondary" aria-label="Previous day" onClick={() => shift(-1)}>‹</button>
        <div className="date" aria-live="polite">{fmtDay(date)} {date.getFullYear()}</div>
        <button className="bt sm secondary" aria-label="Next day" onClick={() => shift(1)}>›</button>
        <button className={`chip${isToday ? " on" : ""}`} onClick={() => setDate(new Date())}>Today</button>
      </div>
      {msg && <p className="err" role="alert">{msg}</p>}
      <div className="glass table appts">
        <Status loading={list.loading} error={list.error} onRetry={list.reload}>
          <div className="trow trow--head"><span>Time</span><span>Patient</span><span>Complaint</span><span>Status</span><span>Payment</span><span /></div>
          {rows.map((r) => (
            <div key={r.id} className="trow">
              <strong>{r.time}</strong>
              <Link to={`/doctor/appointments/${r.id}/patient`} className="patient"><span>{r.patient}</span><span className="muted sub">{r.patientInfo}</span></Link>
              <span className="ellipsis">{r.complaint}</span>
              <span><StatusPill status={r.status} /></span>
              {r.status === "completed"
                ? <span><button className={`chip${r.paid ? "" : " off"}`} onClick={() => togglePaid(r)}>{r.paid ? "Paid" : "Unpaid"}</button></span>
                : <span>—</span>}
              <div className="acts">
                {r.status === "upcoming" && (<>
                  {!r.over && <button className="bt sm secondary" onClick={() => setTarget(r)}>Cancel</button>}
                  <button className="bt sm" disabled={!r.joinable || joining === r.id} onClick={() => join(r)}>{joining === r.id ? "Joining…" : "Join chat"}</button>
                </>)}
                {r.status === "completed" && <Link className="bt sm secondary" to={`/doctor/appointments/${r.id}/note`}>{r.note ? "Edit note" : "Add note"}</Link>}
              </div>
            </div>
          ))}
          {!rows.length && <p className="muted empty">No appointments on this date</p>}
        </Status>
      </div>
      {target && (
        <ConfirmDialog title="Cancel this appointment?" safe="Keep it" danger="Cancel appointment"
          text={`The appointment with ${target.patient} on ${fmtDay(date)} at ${target.time} will be cancelled and ${target.patient} will be notified.`}
          onSafe={() => setTarget(null)} onDanger={cancel} />
      )}
    </section>
  );
}
