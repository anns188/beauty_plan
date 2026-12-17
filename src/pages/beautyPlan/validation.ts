import { parseAppointmentDate } from "./scheduling.ts";
import type { AppointmentTime, ScheduledService } from "./scheduling.ts";

type ValidationInput = {
  appointment?: ScheduledService;
  details?: AppointmentTime;
  readyBy?: number;
  readyBeforeMinutes: number;
  bufferMinutes: number;
  schedule: ScheduledService[];
  bookedServices: Record<string, boolean>;
  confirmedAppointments: Record<string, AppointmentTime>;
  now: number;
};

export function validateAppointment({ appointment, details, readyBy, readyBeforeMinutes, bufferMinutes, schedule, bookedServices, confirmedAppointments, now }: ValidationInput): string[] {
  const errors: string[] = [];
  if (!appointment) return ["Enter a valid appointment."];
  if (!details || !parseAppointmentDate(details.date, "12:00")) errors.push("Enter a valid appointment date.");
  if (!details || !/^([01]\d|2[0-3]):[0-5]\d$/.test(details.time)) errors.push("Enter a valid appointment time.");
  if (readyBy === undefined) errors.push("Enter a valid event date and time.");
  if (errors.length || !details || readyBy === undefined) return errors;
  const start = parseAppointmentDate(details.date, details.time);
  if (!start) return ["Enter a valid appointment date and time."];
  const end = start.getTime() + appointment.duration * 60000;
  if (start.getTime() <= now) errors.push("Appointment must be in the future.");
  if (end > readyBy - readyBeforeMinutes * 60000) errors.push("Appointment ends after your ready-by time.");
  for (const other of schedule) {
    if (other.title === appointment.title || !bookedServices[other.title]) continue;
    const otherDetails = confirmedAppointments[other.title];
    const otherStart = otherDetails && parseAppointmentDate(otherDetails.date, otherDetails.time);
    if (!otherStart) continue;
    const otherEnd = otherStart.getTime() + other.duration * 60000;
    if (start.getTime() < otherEnd && otherStart.getTime() < end) {
      errors.push(`Overlaps with ${other.title} on ${otherDetails.date} at ${otherDetails.time}.`);
    } else if (start.toDateString() === otherStart.toDateString() && Math.max(start.getTime(), otherStart.getTime()) - Math.min(end, otherEnd) < bufferMinutes * 60000) {
      errors.push(`Not enough time between this appointment and ${other.title}.`);
    }
  }
  return errors;
}
