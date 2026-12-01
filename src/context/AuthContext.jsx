import { createContext, useContext, useEffect, useState } from "react";
import { api, clearToken, getToken, setToken, setUnauthorizedHandler } from "../api/client.js";
import { normalizeUser, readSession } from "../api/adapters.js";

const Ctx = createContext(null);
export const useAuth = () => useContext(Ctx);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(!!getToken());

  useEffect(() => {
    setUnauthorizedHandler(() => { clearToken(); setUser(null); });
    if (!getToken()) return;
    api("/me").then((r) => setUser(normalizeUser(r))).catch(() => clearToken()).finally(() => setLoading(false));
  }, []);

  const start = (r, remember = true) => {
    const { token, user: raw } = readSession(r);
    if (!token) return null;
    setToken(token, remember);
    const u = normalizeUser(raw);
    setUser(u);
    return u;
  };
  const login = async (phone, password, remember) => {
    const u = start(await api("/auth/login", { method: "POST", body: { phone, password } }), remember);
    if (!u) throw new Error("Unexpected response from the server.");
    return u;
  };
  const register = (role, payload) => api(`/auth/register/${role}`, { method: "POST", body: payload }).then((r) => start(r));
  const logout = async () => {
    try { await api("/auth/logout", { method: "POST" }); } catch { /* clear locally anyway */ }
    clearToken(); setUser(null);
  };

  return <Ctx.Provider value={{ user, loading, login, register, logout }}>{children}</Ctx.Provider>;
}
