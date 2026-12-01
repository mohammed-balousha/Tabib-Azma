import { useState } from "react";
import { api } from "../../api/client.js";
import { useFetch } from "../../api/useFetch.js";
import { listOf, toNotification } from "../../api/adapters.js";
import Status from "../../components/app/Status.jsx";

export default function NotificationsPage() {
  const list = useFetch("/notifications", [], (r) => listOf(r).map(toNotification), true);
  const [msg, setMsg] = useState("");
  const items = list.data || [];

  const markRead = async (n) => {
    if (!n.unread) return;
    list.setData((l) => l.map((x) => (x.id === n.id ? { ...x, unread: false } : x)));
    try { await api(`/notifications/${n.id}/read`, { method: "PATCH" }); } catch (e) { setMsg(e.message); list.reload(); }
  };
  const markAll = async () => {
    list.setData((l) => l.map((x) => ({ ...x, unread: false })));
    try { await Promise.all(items.filter((n) => n.unread).map((n) => api(`/notifications/${n.id}/read`, { method: "PATCH" }))); } catch (e) { setMsg(e.message); list.reload(); }
  };

  return (
    <section className="stack">
      <div className="between">
        <h1 className="title">Notifications</h1>
        <button className="bt sm secondary" style={{ width: 200 }} onClick={markAll}>Mark all as read</button>
      </div>
      {msg && <p className="err" role="alert">{msg}</p>}
      <Status loading={list.loading} error={list.error} onRetry={list.reload}>
        {items.length ? (
          <div className="notifs">
            {items.map((n) => (
              <button key={n.id} className={`glass notif${n.unread ? " unread" : ""}`} onClick={() => markRead(n)}>
                <span className={`dot${n.unread ? "" : " read"}`} aria-label={n.unread ? "Unread" : undefined} />
                <span className="grow"><h3>{n.title}</h3><span className="muted ellipsis">{n.body}</span></span>
                <span className="time">{n.time}</span>
              </button>
            ))}
          </div>
        ) : <div className="glass empty"><p className="muted">You have no notifications</p></div>}
      </Status>
    </section>
  );
}
