export type ScheduledService = { title: string; duration: number };
export type AppointmentTime = { date: string; time: string };
export type TimeBlock = { start: number; end: number };

export const recommendedDaysBefore: Record<string, { min: number; max: number }> = {
  Nails: { min: 1, max: 3 },
  "Brows & Lashes": { min: 1, max: 7 },
  Makeup: { min: 0, max: 0 },
  Hair: { min: 0, max: 0 },
};

export const toMinutes = (time: string) => {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
};

export const formatTime = (minutes: number) =>
  `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;

export const formatDuration = (minutes: number) => {
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  return [hours > 0 ? `${hours} hr` : "", remainingMinutes > 0 ? `${remainingMinutes} min` : ""].filter(Boolean).join(" ");
};

export const parseAppointmentDate = (date: string, time: string) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) return null;
  const value = new Date(`${date}T${time}:00`);
  const [year, month, day] = date.split("-").map(Number);
  if (Number.isNaN(value.getTime()) || value.getFullYear() !== year || value.getMonth() !== month - 1 || value.getDate() !== day || formatTime(value.getHours() * 60 + value.getMinutes()) !== time) return null;
  return value;
};

export const recommendedDateTime = (date: string, minutes: number): AppointmentTime | null => {
  const value = parseAppointmentDate(date, "00:00");
  if (!value) return null;
  value.setMinutes(value.getMinutes() + minutes);
  return { date: `${value.getFullYear()}-${String(value.getMonth() + 1).padStart(2, "0")}-${String(value.getDate()).padStart(2, "0")}`, time: formatTime(value.getHours() * 60 + value.getMinutes()) };
};

export function buildRecommendedTimes(
  schedule: ScheduledService[], date: string, eventTime: string,
  readyBeforeMinutes: number, bufferMinutes: number, fixed: Record<string, AppointmentTime>,
): Record<string, TimeBlock> {
  const eventDay = parseAppointmentDate(date, "12:00");
  if (!eventDay) return {};
  const blocks: TimeBlock[] = [];
  const result: Record<string, TimeBlock> = {};
  for (const appointment of schedule) {
    const details = fixed[appointment.title];
    const start = details && parseAppointmentDate(details.date, details.time);
    if (!start) continue;
    const days = (Date.UTC(start.getFullYear(), start.getMonth(), start.getDate()) - Date.UTC(eventDay.getFullYear(), eventDay.getMonth(), eventDay.getDate())) / 86400000;
    const minutes = days * 1440 + start.getHours() * 60 + start.getMinutes();
    result[appointment.title] = { start: minutes, end: minutes + appointment.duration };
    blocks.push(result[appointment.title]);
  }
  const pending = [...schedule].reverse().filter((item) => !result[item.title]);
  const deadline = toMinutes(eventTime) - readyBeforeMinutes;
  const place = (index: number): boolean => {
    if (index === pending.length) return true;
    const appointment = pending[index];
    const range = recommendedDaysBefore[appointment.title];
    if (!range) return false;
    const earliest = -range.max * 1440;
    const latest = Math.min(deadline, (1 - range.min) * 1440);
    const candidates = [latest, ...blocks.flatMap((block) => [block.start - bufferMinutes, block.end + bufferMinutes + appointment.duration])].sort((a, b) => b - a);
    for (const end of candidates) {
      const start = end - appointment.duration;
      if (start < earliest || end > latest || blocks.some((block) => start < block.end + bufferMinutes && end + bufferMinutes > block.start)) continue;
      const block = { start, end };
      result[appointment.title] = block;
      blocks.push(block);
      if (place(index + 1)) return true;
      blocks.pop();
      delete result[appointment.title];
    }
    return false;
  };
  return place(0) ? result : {};
}
