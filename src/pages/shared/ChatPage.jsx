import { useCallback, useEffect, useRef, useState } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { api, apiList } from "../../api/client.js";
import { useFetch } from "../../api/useFetch.js";
import { buildMessage, listOf, toAppointment, toMessage } from "../../api/adapters.js";
import { useAuth } from "../../context/AuthContext.jsx";
import { StatusPill } from "../../components/app/ui.jsx";
import Status from "../../components/app/Status.jsx";

// Preview states: ?state=ended or ?state=offline. Offline also follows the real browser connection.
export default function ChatPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const [params] = useSearchParams();
  // v3 has no "get one appointment" endpoint, so we find it in the list.
  const appt = useFetch("/appointments", [id], (r) => {
    const found = listOf(r).find((x) => String(x.id) === String(id));
    if (!found) throw new Error("Appointment not found.");
    return toAppointment(found);
  }, true);
  const a = appt.data;
  const [online, setOnline] = useState(navigator.onLine);
  const [msgs, setMsgs] = useState([]);
  const [text, setText] = useState("");
  const [sendErr, setSendErr] = useState("");
  const box = useRef(null);
  const msgsRef = useRef(msgs);
  msgsRef.current = msgs;

  const ended = params.get("state") === "ended" || (a && (a.status !== "upcoming" || a.over));
  const offline = !online || params.get("state") === "offline";
  const lastOut = [...msgs].reverse().find((m) => m.from === "me")?.id;
  const isDoctor = user?.role === "doctor";

  const load = useCallback(async () => {
    try {
      const rows = await apiList(`/appointments/${id}/messages`);
      const fresh = rows.map((m) => toMessage(m, user?.id)).sort((a, b) => String(a.at).localeCompare(String(b.at)) || a.id - b.id);
      setMsgs([...fresh, ...msgsRef.current.filter((m) => m.pending)]);
    } catch { /* keep what we have; the offline banner covers connection loss */ }
  }, [id, user?.id]);

  const post = (t) => api(`/appointments/${id}/messages`, { method: "POST", body: buildMessage(t) });
  const flush = useCallback(async () => {
    for (const m of msgsRef.current.filter((x) => x.pending)) {
      try { await post(m.text); setMsgs((l) => l.filter((x) => x.id !== m.id)); } catch { return; }
    }
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [load]);

  useEffect(() => { if (a) load(); }, [a?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { // no websocket in the API docs, so poll while the session is open
    if (!a || ended || offline) return;
    const t = setInterval(load, 4000);
    return () => clearInterval(t);
  }, [a, ended, offline, load]);
  useEffect(() => {
    const on = () => { setOnline(true); flush(); };
    const off = () => setOnline(false);
    window.addEventListener("online", on); window.addEventListener("offline", off);
    return () => { window.removeEventListener("online", on); window.removeEventListener("offline", off); };
  }, [flush]);
  useEffect(() => { if (box.current) box.current.scrollTop = box.current.scrollHeight; }, [msgs]);

  const send = async (e) => {
    e.preventDefault();
    const t = text.trim();
    if (!t) return;
    setText(""); setSendErr("");
    const tmp = { id: `tmp-${Date.now()}`, from: "me", text: t, pending: true };
    setMsgs((l) => [...l, tmp]);
    try {
      await post(t);
      setMsgs((l) => l.filter((x) => x.id !== tmp.id));
      load();
    } catch (er) {
      if (er.status !== 0) { setMsgs((l) => l.filter((x) => x.id !== tmp.id)); setSendErr(er.message); setText(t); }
      // status 0 = no connection: the message stays queued and is sent when we are back online
    }
  };

  return (
    <Status loading={appt.loading} error={appt.error} onRetry={appt.reload}>
      {a && (
        <div className="chat">
          <aside className="glass side">
            <h2 className="ctitle">Appointment</h2>
            <div className="item">{isDoctor ? a.patient : a.doctor}</div>
            <div className="muted">{isDoctor ? a.patientInfo : a.specialty}<br />{a.when}</div>
            <div>
              {ended ? <StatusPill status="cancelled">Session ended{a.end ? ` · ${a.end}` : ""}</StatusPill>
                : offline ? <StatusPill status="missed">Reconnecting…</StatusPill>
                : <StatusPill status="upcoming">Session open{a.end ? ` · ends ${a.end}` : ""}</StatusPill>}
            </div>
            <div className="side-label">Health complaint</div>
            <div className="inner muted">{a.complaint || "No complaint added."}</div>
            <p className="muted">Fee: {a.fee} NIS{a.wallet ? ` · wallet ${a.wallet}` : ""}</p>
          </aside>

          <section className="glass main">
            <header className="between">
              <h2 className="item">Consultation chat</h2>
              <button type="button" className="bt sm secondary" disabled={ended || offline}>Audio call</button>
            </header>
            {offline && !ended && <div className="banner" role="status">Connection lost. Reconnecting… Messages will be sent when you are back online.</div>}
            <div className="msgs" ref={box} aria-live="polite">
              {msgs.map((m) => m.from === "me" ? (
                <div key={m.id} className="out-wrap">
                  <div className="bub bub--out">{m.text}</div>
                  {(m.pending || (params.get("state") === "offline" && m.id === lastOut)) && <small>Sending…</small>}
                </div>
              ) : <div key={m.id} className="bub bub--in">{m.text}</div>)}
            </div>
            {sendErr && <p className="err" role="alert">{sendErr}</p>}
            {ended ? (
              <div className="ended-bar">This session has ended. Messages can no longer be sent.</div>
            ) : (
              <form className="compose" onSubmit={send}>
                <input className="inp" value={text} onChange={(e) => setText(e.target.value)} placeholder="Type a message" aria-label="Message" />
                <button className="bt send">Send</button>
              </form>
            )}
          </section>
        </div>
      )}
    </Status>
  );
}
