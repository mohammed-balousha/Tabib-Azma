import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../../api/client.js";
import { useFetch } from "../../api/useFetch.js";
import { listOf, toAppointment } from "../../api/adapters.js";
import { CalendarArt, ConfirmDialog, StatusPill } from "../../components/app/ui.jsx";
import Status from "../../components/app/Status.jsx";

const FILTERS = { all: "All", upcoming: "Upcoming", completed: "Completed", missed: "Missed", cancelled: "Cancelled" };
const META = {
  upcoming: (a) => `Pay ${a.fee} NIS${a.wallet ? ` · wallet ${a.wallet}` : ""}`,
  completed: () => "Follow-up note available",
  missed: () => "Session not joined",
  cancelled: () => "Cancelled before start",
};

export default function MyAppointmentsPage() {
  const list = useFetch("/appointments", [], (r) => listOf(r).map(toAppointment), true);
  const [filter, setFilter] = useState("all");
  const [target, setTarget] = useState(null);
  const [msg, setMsg] = useState("");
  const navigate = useNavigate();
  const [joining, setJoining] = useState(null);
  const items = list.data || [];
  const shown = items.filter((a) => filter === "all" || a.status === filter);

  const cancel = async () => {
    const id = target.id;
    setTarget(null); setMsg("");
    try {
      await api(`/appointments/${id}/cancel`, { method: "POST" });
      list.setData((l) => l.map((a) => (a.id === id ? { ...a, status: "cancelled", joinable: false } : a)));
    } catch (e) { setMsg(e.message); }
  };
  const join = async (a) => {
    setJoining(a.id); setMsg("");
    try {
      await api(`/appointments/${a.id}/join`, { method: "POST" });
      navigate(`/patient/appointments/${a.id}`);
    } catch (e) { setMsg(e.message); } finally { setJoining(null); }
  };
  const [day, range] = (target?.when || " · ").split(" · ");

  return (
    <section className="stack">
      <h1 className="title">My appointments</h1>
      <div className="slots">
        {Object.entries(FILTERS).map(([k, label]) => (
          <button key={k} type="button" aria-pressed={filter === k} className={`chip${filter === k ? " on" : ""}`} onClick={() => setFilter(k)}>{label}</button>
        ))}
      </div>
      {msg && <p className="err" role="alert">{msg}</p>}

      <Status loading={list.loading} error={list.error} onRetry={list.reload}>
        {shown.length ? (
          <div className="appt-list">
            {shown.map((a) => (
              <article key={a.id} className="glass rowc appt-row">
                <div>
                  <div className="item">{a.doctor}</div>
                  <div className="muted">{a.when}</div>
                </div>
                <div className="muted">{META[a.status](a)}</div>
                <StatusPill status={a.status} />
                <div className="appt-actions">
                  {a.status === "upcoming" && (<>
                    {a.joinable
                      ? <button className="bt sm" disabled={joining === a.id} onClick={() => join(a)}>{joining === a.id ? "Joining…" : "Join chat"}</button>
                      : <button className="bt sm" disabled title="Opens 5 minutes before the start time">Join chat</button>}
                    {!a.over && <button className="bt sm secondary" onClick={() => setTarget(a)}>Cancel</button>}
                  </>)}
                  {a.status === "completed" && <Link className="bt sm secondary" to={`/patient/appointments/${a.id}/note`}>View note</Link>}
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="glass empty">
            <CalendarArt />
            <h2>{filter === "all" ? "No appointments yet" : filter === "upcoming" ? "No upcoming appointments" : `No ${filter} appointments`}</h2>
            {filter === "all" && (<>
              <p className="muted">Find a doctor and book your first time slot.</p>
              <Link className="bt" to="/patient/doctors">Find a doctor</Link>
            </>)}
          </div>
        )}
      </Status>

      {target && (
        <ConfirmDialog title="Cancel this appointment?" safe="Keep it" danger="Cancel appointment"
          text={`Your appointment with ${target.doctor} on ${day} at ${(range || "").split("–")[0]} will be cancelled and the slot will open for other patients.`}
          onSafe={() => setTarget(null)} onDanger={cancel} />
      )}
    </section>
  );
}
