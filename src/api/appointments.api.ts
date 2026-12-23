import type { ApiAppointment, CreateAppointment } from "../types/appointment";
import { request } from "./apiClient";

export const fetchAppointments = () => request<ApiAppointment[]>("/appointments");

export async function createAppointment(details: CreateAppointment): Promise<string> {
  const result = await request<unknown>("/appointments", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(details),
  });
  const booking = result && typeof result === "object" && "appointment" in result
    ? result.appointment
    : result;
  if (!booking || typeof booking !== "object" || !("id" in booking) ||
      typeof booking.id !== "string" || !booking.id.trim()) {
    throw new Error("Missing appointment ID");
  }
  return booking.id;
}

export const updateAppointment = (id: string, details: Partial<CreateAppointment>) =>
  request<ApiAppointment>(`/appointments/${encodeURIComponent(id)}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(details),
  });
