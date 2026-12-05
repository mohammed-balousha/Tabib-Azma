import { addMin, fmtDay, toMin } from "../utils.js";

// If a field name from the backend differs from what the app expects, fix it HERE only.
export const cleanPhone = (p) => p.replace(/[\s-]/g, "");

export const readSession = (r) => ({
  token: r?.token ?? r?.access_token ?? r?.data?.token ?? r?.data?.access_token ?? null,
  user: r?.user ?? r?.data?.user ?? r?.data ?? null,
});

const isPending = (u) =>
  u.role === "doctor" && (u.status === "pending" || u.is_approved === false || u.approved === false ||
    u.doctor?.status === "pending" || u.doctor?.is_approved === false || u.doctor_profile?.status === "pending");

export const normalizeUser = (raw) => {
  const u = raw?.user ?? raw?.data ?? raw;
  if (!u) return null;
  return { ...u, name: u.name ?? u.full_name ?? "", pending: isPending(u) };
};

export const homeFor = (u) =>
  u.role === "admin" ? "/admin/pending" : u.role === "doctor" ? (u.pending ? "/pending" : "/doctor/schedule") : "/patient/doctors";

// Finds the array inside any response shape: [..], {data:[..]}, {data:{data:[..]}}, {data:{doctors:[..]}}, ...
const LIST_KEYS = ["data", "items", "results", "records", "doctors", "appointments", "notifications", "slots", "messages", "specialties", "list"];
export const listOf = (r, depth = 0) => {
  if (Array.isArray(r)) return r;
  if (!r || typeof r !== "object" || depth > 3) return [];
  for (const k of LIST_KEYS) {
    if (r[k] === undefined) continue;
    const found = listOf(r[k], depth + 1);
    if (Array.isArray(r[k]) || found.length) return found;
  }
  return Object.values(r).find(Array.isArray) ?? [];
};
// Picks a readable label from whatever field the backend uses for the specialty name.
const labelOf = (o) => {
  if (!o || typeof o !== "object") return o == null ? "" : String(o);
  for (const k of ["name", "title", "name_ar", "name_en", "label", "specialty", "specialty_name", "specialization", "text"]) {
    if (typeof o[k] === "string" && o[k].trim()) return o[k];
  }
  const first = Object.entries(o).find(([k, v]) => k !== "id" && typeof v === "string" && v.trim() && !/(_at|_id)$/.test(k));
  return first ? first[1] : "";
};
export const specOption = (s) => ({ value: s.id, label: labelOf(s) || `#${s.id}` });

export const buildRegister = (role, v) => {
  const base = { name: v.name.trim(), phone: cleanPhone(v.phone), password: v.password, password_confirmation: v.password };
  return role === "doctor"
    ? { ...base, specialty_id: Number(v.specialty), license_number: v.license.trim() }
    : { ...base, age: Number(v.age), ...(v.address?.trim() && { address: v.address.trim() }) };
};

// ---------- Stage 2: doctors, slots, appointments, messages, notifications ----------
const pad = (n) => String(n).padStart(2, "0");
const hm = (v) => { const m = String(v ?? "").match(/(\d{1,2}):(\d{2})/); return m ? `${pad(+m[1])}:${m[2]}` : ""; };
const ymd = (v) => (String(v ?? "").match(/\d{4}-\d{2}-\d{2}/) || [""])[0];
const todayStr = () => new Date().toLocaleDateString("en-CA");
const dayLabel = (date) => fmtDay(new Date(`${date}T00:00`));
const drName = (n = "") => (!n ? "" : /^dr\.?\s/i.test(n) ? n : `Dr. ${n}`);
const specOf = (d) => {
  const s = d?.specialty;
  if (s && typeof s === "object") return labelOf(s);
  return s ?? d?.specialty_name ?? "";
};
const statusOf = (s = "") => {
  s = String(s).toLowerCase();
  if (["completed", "done", "finished"].includes(s)) return "completed";
  if (["cancelled", "canceled"].includes(s)) return "cancelled";
  if (["missed", "no_show", "no-show", "expired"].includes(s)) return "missed";
  return "upcoming";
};

export function parseSlot(s = {}) {
  const startRaw = s.start_at ?? s.starts_at ?? s.start_time ?? s.start ?? "";
  const endRaw = s.end_at ?? s.ends_at ?? s.end_time ?? s.end ?? "";
  const date = ymd(s.date ?? s.day ?? startRaw);
  const start = hm(startRaw);
  const dur = Number(s.duration ?? s.duration_minutes ?? 0);
  const end = hm(endRaw) || (start && dur ? addMin(start, dur) : "");
  const booked = !!(s.is_booked ?? s.booked ?? ["booked", "reserved"].includes(s.status));
  return { id: s.id, date, start, end, booked };
}

export const toDoctor = (d) => {
  const ns = d.next_slot ?? d.nextSlot;
  const p = ns ? parseSlot(ns) : null;
  return {
    id: d.user_id ?? d.id,
    name: drName(d.name ?? d.user?.name ?? d.full_name ?? ""),
    specialty: specOf(d),
    fee: d.fee ?? d.consultation_fee ?? d.price ?? 0,
    wallet: d.wallet_number ?? d.mobile_wallet ?? d.wallet ?? "",
    next: p?.start ? `${p.date === todayStr() ? "Today" : dayLabel(p.date)} ${p.start}` : "",
  };
};

// Upcoming slots grouped by day: [{ label, slots: [{ id, t, end, taken, day }] }]
export const groupSlots = (list) => {
  const now = Date.now();
  const rows = list.map(parseSlot).filter((s) => s.date && s.start && new Date(`${s.date}T${s.start}`) > now)
    .sort((a, b) => `${a.date}${a.start}`.localeCompare(`${b.date}${b.start}`));
  return [...new Set(rows.map((s) => s.date))].map((date) => ({
    label: dayLabel(date),
    slots: rows.filter((s) => s.date === date).map((s) => ({ id: s.id, t: s.start, end: s.end, taken: s.booked, day: dayLabel(date) })),
  }));
};

export const buildBooking = (doc, slot, complaint) => ({
  doctor_id: doc.id, slot_id: slot.id, complaint: complaint.trim(), notes: complaint.trim(),
});

export const toAppointment = (raw) => {
  const a = raw?.appointment ?? raw?.data ?? raw ?? {};
  const s1 = parseSlot(a.slot ?? {});
  const sl = s1.start ? s1 : parseSlot(a);
  const d = a.doctor ?? {};
  const p = a.patient ?? {};
  const start = sl.date && sl.start ? new Date(`${sl.date}T${sl.start}`) : null;
  const end = sl.date && sl.end ? new Date(`${sl.date}T${sl.end}`) : null;
  const status = statusOf(a.status);
  const now = Date.now();
  return {
    id: a.id, status, date: sl.date, time: sl.start,
    patientId: a.patient_id ?? p.id ?? p.user_id,
    paid: !!(a.is_paid ?? a.paid ?? a.payment_status === "paid"),
    note: a.follow_up?.note ?? a.follow_up?.body ?? a.followUp?.note ?? a.follow_up_note ?? "",
    doctor: drName(d.name ?? d.user?.name ?? a.doctor_name ?? ""),
    specialty: specOf(d),
    patient: p.name ?? p.user?.name ?? a.patient_name ?? "",
    patientInfo: [p.age ?? p.patient?.age, p.address ?? p.patient?.address].filter(Boolean).join(" · "),
    complaint: a.complaint ?? a.notes ?? a.health_complaint ?? "",
    fee: d.fee ?? d.consultation_fee ?? a.fee ?? 0,
    wallet: d.wallet_number ?? d.mobile_wallet ?? d.wallet ?? "",
    when: sl.start ? `${dayLabel(sl.date)} · ${sl.end ? `${sl.start}–${sl.end}` : sl.start}` : "",
    end: sl.end,
    joinable: !!(status === "upcoming" && start && end && now >= start - 5 * 60000 && now <= end),
    over: !!(end && now > end),
  };
};

export const toMessage = (m, myId) => ({
  id: m.id,
  from: (m.sender_id ?? m.user_id ?? m.from_user_id ?? m.sender?.id) === myId ? "me" : "them",
  text: m.body ?? m.message ?? m.content ?? m.text ?? "",
  at: m.created_at ?? "",
});
export const buildMessage = (t) => ({ body: t, message: t, content: t }); // keep only the field the backend uses

const ago = (iso) => {
  const t = new Date(iso).getTime();
  if (!t) return "";
  const m = Math.floor((Date.now() - t) / 60000);
  if (m < 1) return "Just now";
  if (m < 60) return `${m} min ago`;
  if (m < 1440) return `${Math.floor(m / 60)} h ago`;
  if (m < 2880) return "Yesterday";
  return fmtDay(new Date(t));
};
export const toNotification = (n) => ({
  id: n.id,
  unread: !(n.read_at || n.is_read || n.read),
  title: n.title ?? n.data?.title ?? "Notification",
  body: n.body ?? n.message ?? n.data?.message ?? n.data?.body ?? "",
  time: ago(n.created_at),
});

// ---------- Doctor / admin ----------
export const isoDay = (d) => d.toLocaleDateString("en-CA");
export const buildSlot = (f) => ({ date: f.date, start_time: f.time, duration: Number(f.duration), duration_minutes: Number(f.duration) });
export const buildPayment = (p) => ({ fee: Number(p.fee), consultation_fee: Number(p.fee), wallet_number: p.wallet });
export const buildPaid = (paid) => ({ is_paid: paid, payment_status: paid ? "paid" : "unpaid" });
export const buildFollowUp = (t) => ({ note: t, follow_up_note: t });
export const buildVerification = (approve) => ({ status: approve ? "approved" : "rejected", verification_status: approve ? "approved" : "rejected", is_verified: approve });
export const buildBlock = (blocked) => ({ is_blocked: blocked });
export const slotMinutes = (s) => (s.start && s.end ? toMin(s.end) - toMin(s.start) : 0);
export const toPendingDoctor = (d) => ({
  id: d.user_id ?? d.id,
  name: drName(d.name ?? d.user?.name ?? ""),
  phone: d.phone ?? d.user?.phone ?? "",
  specialty: specOf(d),
  license: d.license_number ?? d.license ?? d.license_no ?? "",
});
export const toUserRow = (u) => ({
  id: u.id, name: u.name ?? "", phone: u.phone ?? "",
  role: u.role ? u.role[0].toUpperCase() + u.role.slice(1) : "",
  blocked: !!(u.is_blocked ?? u.blocked),
});
export const toFile = (r) => {
  const x = r?.data ?? r;
  if (!x || (Array.isArray(x) && !x.length)) return null;
  const f = Array.isArray(x) ? x[0] : x;
  const url = f.url ?? f.file_url ?? f.path ?? f.file ?? "";
  return url ? { name: f.file_name ?? f.name ?? "disease-history", url, meta: f.mime_type ?? f.type ?? "File" } : null;
};
