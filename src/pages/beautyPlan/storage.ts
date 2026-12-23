import type { ConfirmedAppointment } from "../../types/appointment";

export type ProviderAssignment = { providerId: string; slot: string };
export type ProviderAssignments = Record<string, ProviderAssignment>;
export type SavedPlan = {
  selectedEvent: string;
  date: string;
  eventTime?: string;
  bufferMinutes?: number;
  readyBeforeMinutes?: number;
  selectedServices?: string[];
  providerAssignments?: ProviderAssignments;
  confirmedAppointments?: Record<string, ConfirmedAppointment>;
  bookedServices?: Record<string, boolean>;
  reminders: Record<string, boolean>;
};

const storageKey = "beauty-plan";
const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);
const isBooleanRecord = (value: unknown) =>
  isRecord(value) && Object.values(value).every((item) => typeof item === "boolean");

export function loadSavedPlan(): SavedPlan | null {
  try {
    const saved = localStorage.getItem(storageKey);
    if (!saved) return null;
    const plan: unknown = JSON.parse(saved);
    if (!isRecord(plan) || typeof plan.selectedEvent !== "string" || typeof plan.date !== "string" || !isBooleanRecord(plan.reminders)) return null;
    if (plan.eventTime !== undefined && typeof plan.eventTime !== "string") return null;
    if (plan.bufferMinutes !== undefined && (typeof plan.bufferMinutes !== "number" || !Number.isFinite(plan.bufferMinutes))) return null;
    if (plan.readyBeforeMinutes !== undefined && (typeof plan.readyBeforeMinutes !== "number" || !Number.isFinite(plan.readyBeforeMinutes))) return null;
    if (plan.selectedServices !== undefined && (!Array.isArray(plan.selectedServices) || !plan.selectedServices.every((item) => typeof item === "string"))) return null;
    if (plan.bookedServices !== undefined && !isBooleanRecord(plan.bookedServices)) return null;
    if (plan.providerAssignments !== undefined && (!isRecord(plan.providerAssignments) || !Object.values(plan.providerAssignments).every((item) => isRecord(item) && typeof item.providerId === "string" && typeof item.slot === "string"))) return null;
    if (plan.confirmedAppointments !== undefined && (!isRecord(plan.confirmedAppointments) ||
      !Object.values(plan.confirmedAppointments).every((item) => isRecord(item) &&
        typeof item.date === "string" && typeof item.time === "string" &&
        (item.appointmentId === undefined || typeof item.appointmentId === "string")))) return null;
    return plan as SavedPlan;
  } catch {
    return null;
  }
}

export function saveStoredPlan(plan: SavedPlan): boolean {
  try {
    localStorage.setItem(storageKey, JSON.stringify(plan));
    return true;
  } catch {
    return false;
  }
}
