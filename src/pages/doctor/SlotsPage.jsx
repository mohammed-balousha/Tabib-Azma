import { useState } from "react";
import { api } from "../../api/client.js";
import { useFetch } from "../../api/useFetch.js";
import { listOf, parseSlot, slotMinutes } from "../../api/adapters.js";
import { useAuth } from "../../context/AuthContext.jsx";
import { ConfirmDialog, StatusPill } from "../../components/app/ui.jsx";
import Status from "../../components/app/Status.jsx";
import AddSlotCard from "../../components/app/AddSlotCard.jsx";
import { fmtDay } from "../../utils.js";

export default function SlotsPage() {
  const { user } = useAuth();
  const doctorId = user?.doctor?.id ?? user?.doctor_id ?? user?.id;
  const list = useFetch(`/doctors/${doctorId}/slots`, [doctorId], (r) => listOf(r).map(parseSlot).filter((s) => s.date && s.start), true);
  const [del, setDel] = useState(null);
  const [msg, setMsg] = useState("");
  const slots = list.data || [];
  const groups = [...new Set(slots.map((s) => s.date))].sort()
    .map((date) => ({ date, rows: slots.filter((s) => s.date === date).sort((a, b) => a.start.localeCompare(b.start)) }));

  const remove = async () => {
    const id = del.id; setDel(null); setMsg("");
    try { await api(`/doctor/slots/${id}`, { method: "DELETE" }); list.setData((l) => l.filter((s) => s.id !== id)); }
    catch (e) { setMsg(e.message); }
  };

  return (
    <div className="sched">
      <div className="left">
        <AddSlotCard onAdded={list.reload} />
        <section className="glass card">
          <h2 className="stitle">Slot rules</h2>
          <ul className="rule-list">
            <li>Slots cannot overlap another slot of yours.</li>
            <li>Duration is 10 to 120 minutes.</li>
            <li>A slot with a booking cannot be deleted. Cancel the appointment instead.</li>
          </ul>
        </section>
      </div>
      <section className="glass table slots-page">
        <h2 className="ptitle">My slots</h2>
        <p className="muted">Patients see these slots when they open your profile.</p>
        {msg && <p className="err" role="alert">{msg}</p>}
        <Status loading={list.loading} error={list.error} onRetry={list.reload}>
          {!groups.length && <p className="muted empty">You have no slots yet</p>}
          {groups.map((g) => (
            <div key={g.date} className="slot-group">
              <h3>{fmtDay(new Date(`${g.date}T00:00`))}</h3>
              <div className="rows">
                {g.rows.map((s) => (
                  <div key={s.id} className="slot-row">
                    <b>{s.start}{s.end ? `–${s.end}` : ""}</b>
                    <span className="muted">{slotMinutes(s) ? `${slotMinutes(s)} min` : ""}</span>
                    <span><StatusPill status={s.booked ? "upcoming" : "completed"}>{s.booked ? "Reserved" : "Available"}</StatusPill></span>
                    {s.booked ? <span className="muted">Booked</span> : <button className="bt sm secondary" onClick={() => setDel(s)}>Delete</button>}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </Status>
      </section>
      {del && (
        <ConfirmDialog title="Delete this slot?" safe="Keep it" danger="Delete slot"
          text={`The slot on ${fmtDay(new Date(`${del.date}T00:00`))} at ${del.start} will be removed and patients will no longer see it.`}
          onSafe={() => setDel(null)} onDanger={remove} />
      )}
    </div>
  );
}
