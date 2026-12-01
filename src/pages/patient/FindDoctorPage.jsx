import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../../api/client.js";
import { useFetch } from "../../api/useFetch.js";
import { buildBooking, groupSlots, listOf, toDoctor } from "../../api/adapters.js";
import Status from "../../components/app/Status.jsx";

export default function FindDoctorPage() {
  const navigate = useNavigate();
  const docs = useFetch("/doctors", [], (r) => listOf(r).map(toDoctor), true);
  const [spec, setSpec] = useState("");
  const [selId, setSelId] = useState(null);
  const [slot, setSlot] = useState(null); // { id, day, t, end }
  const [complaint, setComplaint] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  const all = docs.data || [];
  const specialties = [...new Set(all.map((d) => d.specialty).filter(Boolean))];
  const list = all.filter((d) => !spec || d.specialty === spec);
  const doc = list.find((d) => d.id === selId) || list[0];
  const slots = useFetch(doc ? `/doctors/${doc.id}/slots` : null, [doc?.id], (r) => groupSlots(listOf(r)), true);

  const pick = (id) => { setSelId(id); setSlot(null); setErr(""); };
  const confirm = async () => {
    setBusy(true); setErr("");
    try {
      await api("/appointments", { method: "POST", body: buildBooking(doc, slot, complaint) });
      navigate("/patient/doctors/booked", { state: { doctor: doc, day: slot.day, time: slot.t, end: slot.end, complaint } });
    } catch (e) {
      setErr(e.message); setSlot(null); slots.reload();
    } finally { setBusy(false); }
  };

  return (
    <div className="find">
      <section className="list">
        <h1 className="title">Find a doctor</h1>
        <select className="inp" value={spec} onChange={(e) => setSpec(e.target.value)} aria-label="Specialty">
          <option value="">All specialties</option>
          {specialties.map((s) => <option key={s}>{s}</option>)}
        </select>
        <Status loading={docs.loading} error={docs.error} onRetry={docs.reload}>
          {!list.length && <p className="muted">No doctors found.</p>}
          {list.map((d) => (
            <button key={d.id} type="button" onClick={() => pick(d.id)} aria-pressed={doc?.id === d.id}
              className={`glass rowc${doc?.id === d.id ? " selected" : ""}`}>
              <span className="grow">
                <span className="item">{d.name}</span>
                <span className="muted">{d.specialty} · {d.fee} NIS</span>
              </span>
              {d.next && <span className="chip">Next: {d.next}</span>}
            </button>
          ))}
        </Status>
      </section>

      {doc && (
        <section className="glass panel">
          <div>
            <h2 className="ptitle">{doc.name}</h2>
            <p className="muted">{doc.specialty} · Fee {doc.fee} NIS</p>
          </div>
          <Status loading={slots.loading} error={slots.error} onRetry={slots.reload}>
            {!(slots.data || []).length && <p className="muted">No available time slots right now.</p>}
            {(slots.data || []).map((day) => (
              <div key={day.label} className="day">
                <div>{day.label}</div>
                <div className="slots">
                  {day.slots.map((s) => {
                    const on = slot?.id === s.id;
                    return (
                      <button key={s.id ?? s.t} type="button" disabled={s.taken} aria-pressed={on}
                        className={`chip${on ? " on" : ""}${s.taken ? " off" : ""}`} onClick={() => setSlot(s)}>{s.t}</button>
                    );
                  })}
                </div>
              </div>
            ))}
          </Status>
          <label className="fld">
            Health complaint (optional)
            <textarea className="inp" maxLength={300} value={complaint} placeholder="Briefly describe the problem (optional)"
              onChange={(e) => setComplaint(e.target.value)} />
            <span className="muted counter">{complaint.length}/300</span>
          </label>
          <p className="muted">Fee: {doc.fee} NIS, paid directly to the doctor by mobile wallet.</p>
          {err && <p className="err" role="alert">{err}</p>}
          <button type="button" className="bt full" disabled={!slot || busy} onClick={confirm}>{busy ? "Booking…" : "Confirm booking"}</button>
        </section>
      )}
    </div>
  );
}
