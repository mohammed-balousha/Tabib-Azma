import { useState } from "react";
import { api } from "../../api/client.js";
import { useFetch } from "../../api/useFetch.js";
import { buildVerification, listOf, toPendingDoctor } from "../../api/adapters.js";
import { ConfirmDialog } from "../../components/app/ui.jsx";
import Status from "../../components/app/Status.jsx";

export default function PendingDoctorsPage() {
  const list = useFetch("/admin/doctors/pending", [], (r) => listOf(r).map(toPendingDoctor), true);
  const [target, setTarget] = useState(null);
  const [msg, setMsg] = useState("");
  const [busyId, setBusyId] = useState(null);
  const rows = list.data || [];

  const decide = async (d, approve) => {
    setBusyId(d.id); setMsg("");
    try {
      await api(`/admin/doctors/${d.id}/verification`, { method: "PATCH", body: buildVerification(approve) });
      list.setData((l) => l.filter((x) => x.id !== d.id));
    } catch (e) { setMsg(e.message); } finally { setBusyId(null); }
  };

  return (
    <section className="stack admin">
      <h1 className="title">Pending doctor registrations</h1>
      {msg && <p className="err" role="alert">{msg}</p>}
      <div className="glass table">
        <Status loading={list.loading} error={list.error} onRetry={list.reload}>
          <div className="trow trow--head"><span>Name</span><span>Phone</span><span>Specialty</span><span>License no.</span><span /></div>
          {rows.map((d) => (
            <div key={d.id} className="trow">
              <strong>{d.name}</strong><span>{d.phone}</span><span>{d.specialty}</span><span>{d.license}</span>
              <div className="actions">
                <button className="bt sm" disabled={busyId === d.id} onClick={() => decide(d, true)}>Approve</button>
                <button className="bt sm secondary" disabled={busyId === d.id} onClick={() => setTarget(d)}>Reject</button>
              </div>
            </div>
          ))}
          {!rows.length && <p className="muted empty">No pending registrations</p>}
        </Status>
      </div>
      {target && (
        <ConfirmDialog title="Reject this registration?" safe="Keep pending" danger="Reject"
          text={`${target.name}’s registration will be rejected and the doctor will be notified.`}
          onSafe={() => setTarget(null)} onDanger={() => { const d = target; setTarget(null); decide(d, false); }} />
      )}
    </section>
  );
}
