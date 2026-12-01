import { Link } from "react-router-dom";
import { followUpNote as n } from "../../data/mock.js";
import { BackLink, StatusPill } from "../../components/app/ui.jsx";

export default function FollowUpNotePage() {
  return (<>
    <BackLink to="/patient/appointments">My appointments</BackLink>
    <div className="split">
      <aside className="glass side side--340">
        <h2 className="ctitle">Appointment</h2>
        <div className="item">{n.doctor}</div>
        <div className="muted">{n.specialty}<br />{n.when}</div>
        <div><StatusPill status="completed" /></div>
        <div className="side-label">Your complaint</div>
        <div className="inner muted">{n.complaint}</div>
      </aside>
      <section className="glass main">
        <div>
          <h1 className="ptitle">Follow-up note</h1>
          <p className="muted">Written by {n.doctor} · {n.written}</p>
        </div>
        <div className="note-body">{n.text.split("\n").map((p, i) => <p key={i}>{p}</p>)}</div>
        <p className="muted">Only you and {n.doctor} can see this note.</p>
        <Link className="bt secondary mt-auto" to="/patient/appointments" style={{ alignSelf: "flex-start", width: 240 }}>Back to appointments</Link>
      </section>
    </div>
  </>);
}
