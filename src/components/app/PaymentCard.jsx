import { useState } from "react";
import { api } from "../../api/client.js";
import { buildPayment } from "../../api/adapters.js";
import { useAuth } from "../../context/AuthContext.jsx";
import { FormField } from "./ui.jsx";

export default function PaymentCard() {
  const { user } = useAuth();
  const d = user?.doctor ?? {};
  const [pay, setPay] = useState({ fee: String(d.fee ?? d.consultation_fee ?? user?.fee ?? ""), wallet: d.wallet_number ?? user?.wallet_number ?? "" });
  const [err, setErr] = useState({});
  const [formErr, setFormErr] = useState("");
  const [ok, setOk] = useState(false);
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => { setPay((s) => ({ ...s, [k]: e.target.value })); setOk(false); };

  const save = async () => {
    const e = {};
    if (pay.fee === "" || !(Number(pay.fee) >= 0)) e.fee = "Enter a fee of 0 or more.";
    if (!/^05\d{8}$/.test(pay.wallet)) e.wallet = "Enter 10 digits starting with 05.";
    setErr(e); setFormErr(""); setOk(false);
    if (Object.keys(e).length) return;
    setBusy(true);
    try {
      await api("/doctor/profile/payment-details", { method: "PATCH", body: buildPayment(pay) });
      setOk(true);
    } catch (er) {
      const first = er.errors && Object.values(er.errors)[0];
      setFormErr(Array.isArray(first) ? first[0] : er.message);
    } finally { setBusy(false); }
  };

  return (
    <section className="glass card">
      <h2 className="stitle">Fee and wallet</h2>
      <FormField label="Fee (NIS)" error={err.fee}><input type="number" min="0" className={`inp${err.fee ? " bad" : ""}`} value={pay.fee} onChange={set("fee")} /></FormField>
      <FormField label="Mobile wallet number" error={err.wallet}><input inputMode="numeric" placeholder="e.g. 0599123456" className={`inp${err.wallet ? " bad" : ""}`} value={pay.wallet} onChange={set("wallet")} /></FormField>
      {formErr && <p className="err" role="alert">{formErr}</p>}
      <button type="button" className="bt secondary full" disabled={busy} onClick={save}>{busy ? "Saving…" : "Save"}</button>
      {ok && <p className="ok" role="status">Saved.</p>}
    </section>
  );
}
