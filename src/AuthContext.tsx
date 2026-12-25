import { createContext, useContext, useEffect, useRef, useState } from "react";
import { ApiError, request } from "./api/apiClient";
import type { ConfirmedAppointment } from "./types/appointment";

export type Entry = ConfirmedAppointment & { service: string };

export function readAppointments(userId: string): Entry[] {
  const entries = JSON.parse(localStorage.getItem(`beauty-plan:appointments:${userId}`) ?? "[]");
  return Array.isArray(entries) ? entries : [];
}

export function rememberAppointment(userId: string, entry: Entry) {
  try {
    const others = readAppointments(userId).filter(item => entry.appointmentId
      ? item.appointmentId !== entry.appointmentId
      : item.appointmentId || item.service !== entry.service);
    localStorage.setItem(`beauty-plan:appointments:${userId}`, JSON.stringify([...others, entry]));
    return true;
  } catch {
    return false;
  }
}

type User = { id: string; fullName: string; email: string };
type Credentials = { email: string; password: string; fullName?: string };
type Registration = { verificationRequired: boolean; emailAccepted: boolean };
type Auth = {
  user: User | null;
  loading: boolean;
  authenticate: (mode: "login" | "register", data: Credentials) => Promise<Registration | undefined>;
  logout: () => Promise<void>;
  checkSession: () => Promise<User | null>;
};

export const AuthContext = createContext<Auth | null>(null);

export function useAuth() {
  const auth = useContext(AuthContext);
  if (!auth) throw new Error("Missing AuthProvider");
  return auth;
}

function post<T>(action: string, data?: Credentials | { email: string } | { token: string }) {
  return request<T>(`/auth/${action}`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json", "X-CSRF-Protection": "1" },
    body: JSON.stringify(data ?? {}),
  });
}

export const verifyEmail = (token: string) => post<{ verified: boolean }>("verify-email", { token });
export const resendVerification = (email: string) => post<void>("resend-verification", { email });

async function session(signal?: AbortSignal) {
  try {
    return (await request<{ user: User }>("/auth/me", { credentials: "include", signal })).user;
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) return null;
    throw error;
  }
}

export function useAuthState() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const version = useRef(0);

  useEffect(() => {
    const controller = new AbortController();
    session(controller.signal).then(setUser).catch(() => {
      if (!controller.signal.aborted) setUser(null);
    }).finally(() => {
      if (!controller.signal.aborted) setLoading(false);
    });
    return () => controller.abort();
  }, []);

  async function authenticate(mode: "login" | "register", data: Credentials) {
    if (mode === "register") return post<Registration>(mode, data);
    const result = await post<{ user: User }>(mode, data);
    version.current++;
    setUser(result.user);
  }

  async function logout() {
    version.current++;
    await post<void>("logout");
    setUser(null);
  }

  async function checkSession() {
    const current = version.current;
    const active = await session();
    if (current !== version.current) throw new Error("Session changed");
    setUser(active);
    return active;
  }

  return { user, loading, authenticate, logout, checkSession };
}
