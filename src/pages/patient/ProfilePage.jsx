import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { profile } from "../../data/mock.js";
import { useAuth } from "../../context/AuthContext.jsx";
import { FileCard } from "../../components/app/ui.jsx";

export default function ProfilePage() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [current, setCurrent] = useState(profile.file);
  const [file, setFile] = useState(null);
  const [err, setErr] = useState("");

  const pick = (f) => {
    if (!f) return;
    if (!/\.(pdf|jpe?g|png)$/i.test(f.name)) { setFile(null); return setErr("Choose a PDF, JPG or PNG file."); }
    if (f.size > 5 * 1024 * 1024) { setFile(null); return setErr("File is larger than 5 MB."); }
    setErr(""); setFile(f);
  };
  const save = () => {
    const type = file.name.split(".").pop().toUpperCase().replace("JPEG", "JPG");
    setCurrent({ name: file.name, type, meta: `${type} · ${(file.size / 1048576).toFixed(1)} MB · uploaded just now` }); // TODO: upload to the API
    setFile(null);
  };
  const age = user?.age ?? user?.patient?.age;
  const address = user?.address ?? user?.patient?.address;
  const rows = [["Name", user?.name || "—"], ["Phone number", user?.phone || "—"], ["Age", age ?? "—"], ["Address", address || "—"]];

  return (
    <section className="stack">
      <h1 className="title">My profile</h1>
      <div className="split profile">
        <section className="glass side side--480">
          <h2 className="ctitle">Account</h2>
          <div>
            {rows.map(([k, v]) => <div key={k} className="prow"><span className="small">{k}</span><b>{v}</b></div>)}
          </div>
          <button className="bt secondary" style={{ width: 200, height: 48 }} onClick={async () => { await logout(); navigate("/sign-in"); }}>Log out</button>
        </section>
        <section className="glass main">
          <div>
            <h2 className="ctitle">Disease history file</h2>
            <p className="muted">Doctors you have a booked appointment with can view this file.</p>
          </div>
          {current
            ? <FileCard type={current.type} name={current.name} meta={current.meta}><label className="bt sm secondary">Replace file<input type="file" hidden accept=".pdf,.jpg,.jpeg,.png" onChange={(e) => pick(e.target.files[0])} /></label></FileCard>
            : <p className="muted">No file uploaded yet</p>}
          <label className="dropzone" onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); pick(e.dataTransfer.files[0]); }}>
            <input type="file" hidden accept=".pdf,.jpg,.jpeg,.png" onChange={(e) => pick(e.target.files[0])} />
            <b>{file ? file.name : "Drop a new file here or choose one"}</b>
            <span className="small">PDF, JPG or PNG · up to 5 MB · replaces the current file</span>
          </label>
          {err && <span className="err" role="alert">{err}</span>}
          <button className="bt" style={{ width: 200, height: 48, alignSelf: "flex-start" }} disabled={!file} onClick={save}>Save file</button>
        </section>
      </div>
    </section>
  );
}
