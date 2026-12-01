// Mock data. Replace with API calls later.
export const doctors = [
  { id: 1, name: "Dr. Sara Ahmad", specialty: "Pediatrics", fee: 20, wallet: "0599123456", next: "Today 14:30",
    days: [
      { label: "Thu 26 Nov", slots: [{ t: "14:30" }, { t: "15:00", taken: true }, { t: "15:30" }] },
      { label: "Fri 27 Nov", slots: [{ t: "09:00" }, { t: "09:30" }] },
    ] },
  { id: 2, name: "Dr. Omar Khalil", specialty: "Orthopedics", fee: 25, wallet: "0569876543", next: "Today 16:00",
    days: [{ label: "Thu 26 Nov", slots: [{ t: "16:00" }, { t: "16:30" }] }] },
  { id: 3, name: "Dr. Lina Saad", specialty: "Obstetrics", fee: 30, wallet: "0597654321", next: "Fri 09:00",
    days: [{ label: "Fri 27 Nov", slots: [{ t: "09:00" }, { t: "10:00" }] }] },
];

export const appointments = [
  { id: 1, doctor: "Dr. Sara Ahmad", when: "Thu 26 Nov · 14:30–14:50", status: "upcoming", fee: 20, wallet: "0599123456", joinable: true },
  { id: 2, doctor: "Dr. Omar Khalil", when: "Mon 23 Nov · 11:00–11:20", status: "completed" },
  { id: 3, doctor: "Dr. Lina Saad", when: "Sun 22 Nov · 09:00–09:20", status: "missed" },
  { id: 4, doctor: "Dr. Sara Ahmad", when: "Sat 21 Nov · 15:00–15:20", status: "cancelled" },
];

export const schedule = [
  { id: 1, time: "14:30", patient: "Ahmad N.", info: "8 · Jabalia shelter", complaint: "Fever and dry cough", status: "upcoming", paid: null },
  { id: 2, time: "11:00", patient: "Huda M.", info: "34 · Rafah", complaint: "Pregnancy follow-up", status: "completed", paid: true },
  { id: 3, time: "10:00", patient: "Yousef K.", info: "52 · Gaza City", complaint: "Blood pressure check", status: "completed", paid: false },
];

export const pendingDoctors = [
  { id: 1, name: "Dr. Mona Hassan", phone: "0599123456", specialty: "Cardiology", license: "GZ-20418" },
  { id: 2, name: "Dr. Khaled Nasser", phone: "0569876543", specialty: "Pediatrics", license: "GZ-11872" },
  { id: 3, name: "Dr. Rana Odeh", phone: "0597654321", specialty: "Orthopedics", license: "GZ-30955" },
];

export const chatAppointment = {
  doctor: "Dr. Sara Ahmad", specialty: "Pediatrics", when: "Thu 26 Nov · 14:30–14:50", ends: "14:50",
  complaint: "Fever for two days and a dry cough.", fee: 20, wallet: "0599123456", ended: false,
};
export const chatMessages = [
  { id: 1, from: "them", text: "Hello, how can I help you today?" },
  { id: 2, from: "me", text: "My son has had a fever since Tuesday." },
  { id: 3, from: "them", text: "Is he drinking enough fluids?" },
];

export const notificationsPatient = [
  { id: 1, unread: true, title: "Your appointment was cancelled", body: "Dr. Omar Khalil cancelled your appointment on Thu 26 Nov at 16:00. The slot is open again.", time: "10 min ago" },
  { id: 2, unread: true, title: "Appointment in 30 minutes", body: "Dr. Sara Ahmad · Today 14:30. You can join the chat from 14:25.", time: "30 min ago" },
  { id: 3, title: "Booking confirmed", body: "Dr. Lina Saad · Fri 27 Nov, 09:00", time: "Yesterday" },
  { id: 4, title: "Booking confirmed", body: "Dr. Omar Khalil · Tue 24 Nov, 11:00", time: "Mon 23 Nov" },
];
export const notificationsDoctor = [
  { id: 1, unread: true, title: "New booking", body: "Ahmad N. booked Thu 26 Nov at 14:30.", time: "5 min ago" },
  { id: 2, unread: true, title: "Appointment cancelled", body: "Huda M. cancelled the appointment on Thu 26 Nov at 11:00.", time: "1 h ago" },
  { id: 3, title: "Account approved", body: "An admin approved your registration. You can now publish time slots.", time: "Yesterday" },
];
export const followUpNote = {
  doctor: "Dr. Omar Khalil", specialty: "Orthopedics", when: "Tue 24 Nov · 11:00–11:20", written: "Tue 24 Nov, 11:20",
  complaint: "Pain in the right knee after a fall.",
  text: "Rest and keep drinking fluids.\nFollow the treatment we discussed during the session.\nBook a follow-up appointment if the symptoms continue for more than three days.",
};
export const profile = {
  name: "Mahmoud A.", phone: "0599123456", age: 34, address: "Rafah, shelter 4",
  file: { name: "disease-history.pdf", type: "PDF", meta: "PDF · 1.2 MB · uploaded 20 Nov" },
};
export const users = [
  { id: 1, name: "Mahmoud A.", phone: "0599123456", role: "Patient", blocked: false },
  { id: 2, name: "Dr. Sara Ahmad", phone: "0568112233", role: "Doctor", blocked: false },
  { id: 3, name: "Dr. Omar Khalil", phone: "0597445566", role: "Doctor", blocked: true },
  { id: 4, name: "Huda M.", phone: "0592778899", role: "Patient", blocked: false },
];
export const doctorAppointments = [
  { id: 1, time: "14:30", patient: "Ahmad N.", info: "8 · Jabalia shelter", complaint: "Fever and dry cough", status: "upcoming" },
  { id: 2, time: "11:00", patient: "Huda M.", info: "34 · Rafah", complaint: "Pregnancy follow-up", status: "completed", paid: true, note: true },
  { id: 3, time: "10:00", patient: "Yousef K.", info: "52 · Gaza City", complaint: "Blood pressure check", status: "completed", paid: false },
  { id: 4, time: "09:00", patient: "Sana R.", info: "27 · Khan Younis", complaint: "Headache", status: "missed" },
];
export const slots = [
  { id: 1, date: "2026-11-26", start: "14:30", min: 20, booked: true },
  { id: 2, date: "2026-11-26", start: "15:00", min: 20 },
  { id: 3, date: "2026-11-27", start: "09:00", min: 20 },
  { id: 4, date: "2026-11-27", start: "09:30", min: 20 },
  { id: 5, date: "2026-11-28", start: "10:00", min: 30 },
];
export const patientDetails = {
  name: "Ahmad N.", age: 8, address: "Jabalia shelter", when: "Thu 26 Nov · 14:30–14:50",
  complaint: "Fever for two days and a dry cough.", file: { name: "disease-history.pdf", meta: "PDF · 1.2 MB" },
  note: "Rest and keep drinking fluids.\nFollow the treatment we discussed during the session.\nBook a follow-up appointment if the symptoms continue for more than three days.",
};
