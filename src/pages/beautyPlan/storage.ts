import type { AppointmentDraft, ConfirmedAppointment } from "../../types/appointment";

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
const draftKey = "beauty-plan:draft";
const completedKey = "beauty-plan:completed";
const editorKey = "beauty-plan:editor";
const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);
const isBooleanRecord = (value: unknown) =>
  isRecord(value) && Object.values(value).every((item) => typeof item === "boolean");

function readPlan(key: string): SavedPlan | null {
  try {
    const saved = localStorage.getItem(key);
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

export function loadSavedPlan() {
  return readPlan(storageKey);
}

export function isCompletedPlan(plan: SavedPlan) {
  const services = plan.selectedServices ?? Object.keys(plan.bookedServices ?? {});
  return Boolean(plan.date && services.length && services.every(title =>
    plan.bookedServices?.[title] && (plan.confirmedAppointments?.[title] || plan.providerAssignments?.[title]?.slot)
  ));
}

export function loadPlanner() {
  try {
    // Only fall back to the original saved plan before the first explicit reset.
    if (localStorage.getItem(draftKey) === null) {
      const plan = loadSavedPlan();
      return { plan, isSaved: Boolean(plan) };
    }
    return { plan: readPlan(draftKey), isSaved: false };
  } catch {
    return { plan: null, isSaved: false };
  }
}

export function storeDraft(plan: SavedPlan | null) {
  try {
    // A null draft intentionally masks the saved plan, which remains available for review.
    localStorage.setItem(draftKey, JSON.stringify(plan));
    return true;
  } catch {
    return false;
  }
}

export type PlannerResume = {
  plan: SavedPlan;
  drafts: Record<string, AppointmentDraft>;
  original?: AppointmentDraft;
  isSaved: boolean;
};

// Open editor inputs belong to this tab and history entry, never to the saved plan.
export function cacheEditor(key?: string, editor?: PlannerResume) {
  try {
    if (editor) sessionStorage.setItem(editorKey, JSON.stringify({ key, editor }));
    else sessionStorage.removeItem(editorKey);
  } catch {
    // Storage can be disabled independently of the planner.
  }
}

export function loadEditor(key: string): PlannerResume | null {
  try {
    const cached = JSON.parse(sessionStorage.getItem(editorKey) ?? "null");
    return cached?.key === key ? cached.editor : null;
  } catch {
    return null;
  }
}

export function saveStoredPlan(plan: SavedPlan, replaceDraft = false): boolean {
  try {
    const previous = loadSavedPlan();
    const next = JSON.stringify(plan);
    if (previous && isCompletedPlan(previous) && JSON.stringify(previous) !== next) {
      const completed: SavedPlan[] = JSON.parse(localStorage.getItem(completedKey) ?? "[]");
      completed.push(previous);
      localStorage.setItem(completedKey, JSON.stringify(completed));
    }
    localStorage.setItem(storageKey, next);
    if (replaceDraft) localStorage.removeItem(draftKey);
    return true;
  } catch {
    return false;
  }
}
