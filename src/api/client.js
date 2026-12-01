import { listOf } from "./adapters.js";

// Single place for every request to the backend.
const BASE = import.meta.env.VITE_API_URL || "https://api-production-86cc7c5d.up.railway.app/api/v1";
const KEY = "token";

export const getToken = () => localStorage.getItem(KEY) || sessionStorage.getItem(KEY);
export const clearToken = () => { localStorage.removeItem(KEY); sessionStorage.removeItem(KEY); };
export const setToken = (t, remember = true) => { clearToken(); (remember ? localStorage : sessionStorage).setItem(KEY, t); };

let onUnauthorized = () => {};
export const setUnauthorizedHandler = (fn) => { onUnauthorized = fn; };

export class ApiError extends Error {
  constructor(message, status = 0, errors = null) { super(message); this.status = status; this.errors = errors; }
}

export async function api(path, { method = "GET", body } = {}) {
  const token = getToken();
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 60000); // a sleeping server can take a while to wake up
  let res;
  try {
    res = await fetch(BASE + path, {
      method, signal: ctrl.signal,
      headers: { Accept: "application/json", ...(body && { "Content-Type": "application/json" }), ...(token && { Authorization: `Bearer ${token}` }) },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch (e) {
    throw new ApiError(e.name === "AbortError" ? "The server is taking too long to respond. Try again in a moment." : "Cannot reach the server. Check your connection and try again.");
  } finally { clearTimeout(timer); }

  let data = null;
  try { data = await res.json(); } catch { /* empty body */ }
  if (import.meta.env.DEV) console.log("[api]", method, path, res.status, data); // visible while developing
  if (!res.ok) {
    if (res.status === 401 && token) onUnauthorized();
    throw new ApiError(data?.message || "Something went wrong. Please try again.", res.status, data?.errors || null);
  }
  return data;
}

// Laravel-style pagination: collects every page of a list endpoint.
export async function apiList(path, maxPages = 20) {
  let out = [];
  for (let page = 1; page <= maxPages; page++) {
    const r = await api(`${path}${path.includes("?") ? "&" : "?"}page=${page}`);
    out = out.concat(listOf(r));
    const meta = r?.data && !Array.isArray(r.data) ? r.data : r;
    if (!(meta?.last_page && page < meta.last_page)) break;
  }
  return out;
}
