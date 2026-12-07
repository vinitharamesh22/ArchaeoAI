import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { api } from "./api";

export type User = { id: number; email: string; name: string; picture: string };
type Status = "loading" | "authenticated" | "anonymous";
type Ctx = { user: User | null; status: Status; sessionExpired: boolean; logout: () => Promise<void> };

const AuthCtx = createContext<Ctx>(null!);
export const useAuth = () => useContext(AuthCtx);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [status, setStatus] = useState<Status>("loading");
  const [sessionExpired, setExpired] = useState(false);

  useEffect(() => {
    api<User>("/auth/me").then(u => { setUser(u); setStatus("authenticated"); }).catch(() => setStatus("anonymous"));
    // Any API call that returns 401 later (idle timeout, revoked session) drops the user to login.
    const onUnauthorized = (e: Event) => {
      const code = (e as CustomEvent).detail;
      if (code === "session_expired") setExpired(true);
      setUser(null); setStatus("anonymous");
    };
    window.addEventListener("auth:unauthorized", onUnauthorized);
    return () => window.removeEventListener("auth:unauthorized", onUnauthorized);
  }, []);

  const logout = useCallback(async () => {
    await api("/auth/logout", { method: "POST" }).catch(() => {});
    setUser(null); setStatus("anonymous"); setExpired(false);
  }, []);

  return <AuthCtx.Provider value={{ user, status, sessionExpired, logout }}>{children}</AuthCtx.Provider>;
}
