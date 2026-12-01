import { Link } from "react-router-dom";
import { api } from "../../api/client.js";
import { useFetch } from "../../api/useFetch.js";
import { buildPaid, isoDay, listOf, toAppointment } from "../../api/adapters.js";
import { StatusPill } from "../../components/app/ui.jsx";
import Status from "../../components/app/Status.jsx";
import AddSlotCard from "../../components/app/AddSlotCard.jsx";
import PaymentCard from "../../components/app/PaymentCard.jsx";
import { fmtDay } from "../../utils.js";

export default function SchedulePage() {
  const list = useFetch("/appointments", [], (r) => listOf(r).map(toAppointment), true);
  const today = isoDay(new Date());
  const rows = (list.data || []).filter((a) => a.date === today).sort((a, b) => b.time.localeCompare(a.time));

  const togglePaid = async (a) => {
    list.setData((l) => l.map((x) => (x.id === a.id ? { ...x, paid: !a.paid } : x)));
    try { await api(`/appointments/${a.id}/payment`, { method: "PATCH", body: buildPaid(!a.paid) }); } catch { list.reload(); }
  };

  return (
    <div className="sched">
      <div className="left">
        <AddSlotCard />
        <PaymentCard />
      </div>
      <section className="glass table">
        <h2 className="ptitle">Appointments · {fmtDay(new Date())}</h2>
        <Status loading={list.loading} error={list.error} onRetry={list.reload}>
          <div className="trow trow--head"><span>Time</span><span>Patient</span><span>Complaint</span><span>Status</span><span>Payment</span></div>
          {rows.map((r) => (
            <div key={r.id} className="trow">
              <strong>{r.time}</strong>
              <Link to={`/doctor/schedule/${r.id}`} className="patient"><span>{r.patient}</span><span className="muted sub">{r.patientInfo}</span></Link>
              <span className="complaint">{r.complaint}</span>
              <span><StatusPill status={r.status} /></span>
              {r.status === "completed"
                ? <span><button type="button" className={`chip${r.paid ? "" : " off"}`} onClick={() => togglePaid(r)}>{r.paid ? "Paid" : "Unpaid"}</button></span>
                : <span>—</span>}
            </div>
          ))}
          {!rows.length && <p className="muted empty">No appointments today</p>}
        </Status>
      </section>
    </div>
  );
}
