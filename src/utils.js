const D = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const M = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export const toMin = (t) => { const [h, m] = t.split(":").map(Number); return h * 60 + m; };
export const addMin = (t, n) => { const x = toMin(t) + n; return `${String(Math.floor(x / 60) % 24).padStart(2, "0")}:${String(x % 60).padStart(2, "0")}`; };
export const fmtDay = (d) => `${D[d.getDay()]} ${d.getDate()} ${M[d.getMonth()]}`;
