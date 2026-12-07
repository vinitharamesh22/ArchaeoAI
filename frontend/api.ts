const API = import.meta.env.VITE_API_URL ?? "http://localhost:8000";

export class ApiError extends Error {
  constructor(public status: number, public code: string) { super(code); }
}

/** All requests send the session cookie and the CSRF header. A 401 notifies the auth layer. */
export async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(`${API}${path}`, {
    ...init,
    credentials: "include",
    headers: { "Content-Type": "application/json", "X-Requested-With": "archaeoai", ...(init.headers ?? {}) },
  });
  if (res.status === 401) {
    const body = await res.json().catch(() => ({}));
    const code = body?.detail?.code ?? "not_authenticated";
    window.dispatchEvent(new CustomEvent("auth:unauthorized", { detail: code }));
    throw new ApiError(401, code);
  }
  if (!res.ok) throw new ApiError(res.status, "request_failed");
  return res.status === 204 ? (undefined as T) : res.json();
}

export const googleLoginUrl = `${API}/auth/google/login`;
