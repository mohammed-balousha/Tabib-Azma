import { useState } from "react";
import { api } from "../../api/client.js";
import { useFetch } from "../../api/useFetch.js";
import { buildBlock, listOf, toUserRow } from "../../api/adapters.js";
import { ConfirmDialog, StatusPill } from "../../components/app/ui.jsx";
import Status from "../../components/app/Status.jsx";

const FILTERS = { all: "All", patients: "Patients", doctors: "Doctors", blocked: "Blocked" };

// The v3 API documents the block endpoint but no endpoint that lists users, so this page tries GET /admin/users.
export default function UsersPage() {
  const list = useFetch("/admin/users", [], (r) => listOf(r).map(toUserRow), true);
  const [filter, setFilter] = useState("all");
  const [q, setQ] = useState("");
  const [target, setTarget] = useState(null);
  const [msg, setMsg] = useState("");
  const users = list.data || [];

  const setBlocked = async (u, blocked) => {
    setMsg("");
    try {
      await api(`/admin/users/${u.id}/block`, { method: "PATCH", body: buildBlock(blocked) });
      list.setData((l) => l.map((x) => (x.id === u.id ? { ...x, blocked } : x)));
    } catch (e) { setMsg(e.message); }
  };
  const shown = users.filter((u) =>
    (filter === "all" || (filter === "blocked" ? u.blocked : u.role.toLowerCase() + "s" === filter)) &&
    (u.name.toLowerCase().includes(q.toLowerCase()) || u.phone.includes(q)));
  const missing = list.error && [404, 405].includes(list.error.status);

  return (
    <section className="stack users">
      <h1 className="title">Users</h1>
      <div className="toolbar">
        {Object.entries(FILTERS).map(([k, label]) => (
          <button key={k} aria-pressed={filter === k} className={`chip${filter === k ? " on" : ""}`} onClick={() => setFilter(k)}>{label}</button>
        ))}
        <input className="inp search" type="search" placeholder="Search by name or phone" aria-label="Search users" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      {msg && <p className="err" role="alert">{msg}</p>}
      <div className="glass table">
        {missing ? (
          <p className="muted empty">The users list is not available from the API yet. Ask the backend team to add <b>GET /admin/users</b>.</p>
        ) : (
          <Status loading={list.loading} error={list.error} onRetry={list.reload}>
            <div className="trow trow--head"><span>Name</span><span>Phone</span><span>Role</span><span>Status</span><span /></div>
            {shown.map((u) => (
              <div key={u.id} className="trow">
                <strong>{u.name}</strong><span>{u.phone}</span><span>{u.role}</span>
                <span><StatusPill status={u.blocked ? "blocked" : "active"} /></span>
                {u.blocked
                  ? <button className="bt sm secondary" onClick={() => setBlocked(u, false)}>Unblock</button>
                  : <button className="bt sm secondary" onClick={() => setTarget(u)}>Block</button>}
              </div>
            ))}
            {!shown.length && <p className="muted empty">No users found</p>}
          </Status>
        )}
      </div>
      {target && (
        <ConfirmDialog title="Block this user?" safe="Keep active" danger="Block user"
          text={`${target.name} will not be able to sign in until you unblock the account.`}
          onSafe={() => setTarget(null)} onDanger={() => { const u = target; setTarget(null); setBlocked(u, true); }} />
      )}
    </section>
  );
}
