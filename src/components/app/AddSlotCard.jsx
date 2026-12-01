import { useState } from "react";
import { api } from "../../api/client.js";
import { buildSlot } from "../../api/adapters.js";
import { FormField } from "./ui.jsx";

export default function AddSlotCard({ onAdded }) {
  const [f, setF] = useState({ date: "", time: "", duration: "" });
  const [err, setErr] = useState({});
  const [formErr, setFormErr] = useState("");
  const [ok, setOk] = useState(false);
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => { setF((s) => ({ ...s, [k]: e.target.value })); setOk(false); };
  const cls = (k) => `inp${err[k] ? " bad" : ""}`;

  const add = async () => {
    const now = new Date();
    const today = now.toLocaleDateString("en-CA");
    const d = Number(f.duration);
    const e = {};
    if (!f.date || f.date < today) e.date = "Choose today or a later date.";
    if (!f.time) e.time = "Enter a start time.";
    else if (f.date === today && f.time <= now.toTimeString().slice(0, 5)) e.time = "Start time must be later than now.";
    if (!(d >= 10 && d <= 120)) e.duration = "Enter 10 to 120 minutes.";
    setErr(e); setFormErr(""); setOk(false);
    if (Object.keys(e).length) return;
    setBusy(true);
    try {
      await api("/doctor/slots", { method: "POST", body: buildSlot(f) });
      setF({ date: "", time: "", duration: "" }); setOk(true); onAdded?.();
    } catch (er) {
      const first = er.errors && Object.values(er.errors)[0];
      setFormErr(Array.isArray(first) ? first[0] : er.message);
    } finally { setBusy(false); }
  };

  return (
    <section className="glass card">
      <h2 className="stitle">Add availability slot</h2>
      <FormField label="Date" error={err.date}><input type="date" className={cls("date")} value={f.date} onChange={set("date")} /></FormField>
      <div className="two">
        <FormField label="Start time" error={err.time}><input type="time" className={cls("time")} value={f.time} onChange={set("time")} /></FormField>
        <FormField label="Duration" error={err.duration}><input type="number" min="10" max="120" placeholder="Minutes" className={cls("duration")} value={f.duration} onChange={set("duration")} /></FormField>
      </div>
      {formErr && <p className="err" role="alert">{formErr}</p>}
      <button type="button" className="bt full" disabled={busy} onClick={add}>{busy ? "Adding…" : "Add slot"}</button>
      {ok && <p className="ok" role="status">Slot added.</p>}
    </section>
  );
}
