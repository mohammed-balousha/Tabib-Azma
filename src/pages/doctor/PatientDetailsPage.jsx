import { useParams } from "react-router-dom";
import { useFetch } from "../../api/useFetch.js";
import { useAppointment } from "../../api/useAppointment.js";
import { toFile } from "../../api/adapters.js";
import { BackLink, FileCard, StatusPill } from "../../components/app/ui.jsx";
import Status from "../../components/app/Status.jsx";

export default function PatientDetailsPage() {
  const { id } = useParams();
  const appt = useAppointment(id);
  const a = appt.data;
  const file = useFetch(a?.patientId ? `/patients/${a.patientId}/disease-history` : null, [a?.patientId], toFile);
  const noFile = !file.loading && (!file.data || file.error?.status === 404);

  return (<>
    <BackLink to="/doctor/appointments">Appointments</BackLink>
    <Status loading={appt.loading} error={appt.error} onRetry={appt.reload}>
      {a && (
        <div className="split">
          <aside className="glass side side--420">
            <h2 className="ctitle">Patient</h2>
            <div className="item" style={{ fontSize: 18 }}>{a.patient}</div>
            {a.patientInfo && <div className="prow"><span className="small">Age · Address</span><b>{a.patientInfo}</b></div>}
            <div className="prow"><span className="small">Appointment</span><b>{a.when}</b><div><StatusPill status={a.status} /></div></div>
            <div className="side-label">Health complaint</div>
            <div className="inner muted" style={{ minHeight: 92 }}>{a.complaint || "No complaint added."}</div>
          </aside>
          <section className="glass main">
            <div>
              <h2 className="ctitle">Disease history file</h2>
              <p className="muted">Visible only to you while this appointment is booked.</p>
            </div>
            {file.loading && <p className="muted">Loading…</p>}
            {!file.loading && file.error && file.error.status !== 404 && <p className="err" role="alert">{file.error.message}</p>}
            {noFile && <p className="muted">The patient did not upload a file.</p>}
            {file.data && (
              <FileCard name={file.data.name} meta={file.data.meta}>
                <a className="bt sm" href={file.data.url} target="_blank" rel="noreferrer">View</a>
                <a className="bt sm secondary" href={file.data.url} download>Download</a>
              </FileCard>
            )}
          </section>
        </div>
      )}
    </Status>
  </>);
}
