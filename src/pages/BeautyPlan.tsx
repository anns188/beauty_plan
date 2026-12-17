import { Fragment, useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import { ToastList, useToasts } from "../components/Toast";
import {
  Appointment,
  AppointmentDescription,
  AppointmentTitle,
  BeautySection,
  BookingButton,
  BreakSeparator,
  Container,
  DateInput,
  DayHeading,
  Description,
  EventButton,
  EventGrid,
  EventIcon,
  EventLabel,
  Eyebrow,
  Field,
  Header,
  Page,
  MilestoneCard,
  Milestones,
  Plan,
  PlanHeader,
  PlanTitle,
  ProviderControls,
  ProviderSelect,
  ReadyOptions,
  ReadyOption,
  ReadyField,
  SectionLabel,
  SetupTitle,
  ReminderInfo,
  ReminderButton,
  SaveButton,
  ScheduleFields,
  ScheduleNote,
  Section,
  ServiceButton,
  ServiceGrid,
  Summary,
  SummaryActions,
  SummaryMetrics,
  SummaryText,
  Time,
  TimePicker,
  TimeSelect,
  Timeline,
  TimelineItem,
  TimelineLine,
  Title,
} from "./BeautyPlan.styles";
import { providers } from "../data/providers";
const events = [
  {
    id: "wedding",
    name: "Wedding",
  },
  {
    id: "prom",
    name: "Prom",
  },
  {
    id: "birthday",
    name: "Birthday",
  },
  {
    id: "other",
    name: "Other",
  },
];

const OutlineIcon = ({ name }: { name: string }) => (
  <svg aria-hidden="true" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round">
    {name === "wedding" ? <><circle cx="12" cy="15" r="6" /><path d="M9 5l3-3 3 3-3 3z" /></> :
      name === "prom" ? <path d="M12 2l1.8 6.2L20 10l-6.2 1.8L12 18l-1.8-6.2L4 10l6.2-1.8zM19 16v4m-2-2h4" /> :
      name === "birthday" ? <><path d="M4 10h16v10H4zM3 20h18M8 10V7m4 3V6m4 4V7M4 14c2 2 3-1 5 0s3 1 5 0 3 1 6 0" /><path d="M8 5h.01M12 4h.01M16 5h.01" /></> :
      name === "other" ? <path d="M12 20S3 15 3 9a5 5 0 0 1 9-3 5 5 0 0 1 9 3c0 6-9 11-9 11z" /> :
      name === "Nails" ? <><path d="M8 20V9a4 4 0 0 1 8 0v11M8 11h8M10 6V4m4 2V4" /><path d="M7 20h10" /></> :
      name === "Brows & Lashes" ? <><path d="M3 14c3-4 6-5 9-5s6 1 9 5M5 16l-1 2m5-3-.5 2.5m6-2.5.5 2.5m4-1.5 1 2M5 7c4-3 10-3 14 0" /></> :
      name === "Makeup" ? <><path d="M9 22h6V10H9zM9 10l2-6h2l2 6M9 15h6" /></> :
      <><circle cx="6" cy="18" r="3" /><circle cx="18" cy="18" r="3" /><path d="M8 16 19 3M16 16 5 3" /></>}
  </svg>
);

const appointments = [
  {
    title: "Nails",
    description: "Manicure & gel nails",
    duration: 60,
  },
  {
    title: "Brows & Lashes",
    description: "Brows & lash lift",
    duration: 45,
  },
  {
    title: "Makeup",
    description: "Soft glam makeup",
    duration: 60,
  },
  {
    title: "Hair",
    description: "Special occasion hairstyle",
    duration: 90,
  },
];

type SavedPlan = {
  selectedEvent: string;
  date: string;
  eventTime?: string;
  bufferMinutes?: number;
  readyBeforeMinutes?: number;
  selectedServices?: string[];
  providerAssignments?: ProviderAssignments;
  confirmedAppointments?: Record<string, { date: string; time: string }>;
  bookedServices?: Record<string, boolean>;
  reminders: Record<string, boolean>;
};

type ProviderAssignment = {
  providerId: string;
  slot: string;
};

type ProviderAssignments = Record<string, ProviderAssignment>;
type AppointmentDraft = { providerId: string; date: string; time: string };

const recommendedDaysBefore: Record<string, { min: number; max: number }> = {
  Nails: { min: 1, max: 3 },
  "Brows & Lashes": { min: 1, max: 7 },
  Makeup: { min: 0, max: 0 },
  Hair: { min: 0, max: 0 },
};

const toMinutes = (time: string) => {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
};

const formatTime = (minutes: number) =>
  `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;

const formatDuration = (minutes: number) => {
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;

  return [
    hours > 0 ? `${hours} hr` : "",
    remainingMinutes > 0 ? `${remainingMinutes} min` : "",
  ]
    .filter(Boolean)
    .join(" ");
};

const buildSchedule = (
  selectedServices: string[],
  providerAssignments: ProviderAssignments,
) => {
  const selected = appointments.filter((appointment) =>
    selectedServices.includes(appointment.title),
  );

  return selected.map((appointment) => {
      const assignment = providerAssignments[appointment.title];
      const selectedProvider = providers.find(
        (provider) => provider.id === assignment?.providerId,
      );
      const provider =
        selectedProvider?.service === appointment.title ? selectedProvider : undefined;
      const duration = provider?.duration ?? appointment.duration;
      return {
        ...appointment,
        provider,
        duration,
      };
    });
};

const buildRecommendedTimes = (
  schedule: ReturnType<typeof buildSchedule>,
  date: string,
  eventTime: string,
  readyBeforeMinutes: number,
  bufferMinutes: number,
  fixed: Record<string, { date: string; time: string }>,
) => {
  const eventDay = parseAppointmentDate(date, "12:00");
  if (!eventDay) return {};
  const blocks: { start: number; end: number }[] = [];
  const result: Record<string, { start: number; end: number }> = {};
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
};

const parseAppointmentDate = (date: string, time: string) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) return null;
  const value = new Date(`${date}T${time}:00`);
  const [year, month, day] = date.split("-").map(Number);
  if (Number.isNaN(value.getTime()) || value.getFullYear() !== year || value.getMonth() !== month - 1 || value.getDate() !== day || formatTime(value.getHours() * 60 + value.getMinutes()) !== time) return null;
  return value;
};

const recommendedDateTime = (date: string, minutes: number) => {
  const value = parseAppointmentDate(date, "00:00");
  if (!value) return null;
  value.setMinutes(value.getMinutes() + minutes);
  const localDate = `${value.getFullYear()}-${String(value.getMonth() + 1).padStart(2, "0")}-${String(value.getDate()).padStart(2, "0")}`;
  return { date: localDate, time: formatTime(value.getHours() * 60 + value.getMinutes()) };
};

const loadSavedPlan = (): SavedPlan | null => {
  try {
    const saved = localStorage.getItem("beauty-plan");
    if (!saved) return null;

    const plan = JSON.parse(saved) as SavedPlan;
    if (
      typeof plan.selectedEvent !== "string" ||
      typeof plan.date !== "string" ||
      typeof plan.reminders !== "object" ||
      plan.reminders === null
    ) {
      return null;
    }

    return plan;
  } catch {
    return null;
  }
};

function BeautyPlan() {
  const { toasts, addToast, dismissToast } = useToasts();
  const [savedPlan, setSavedPlan] = useState(loadSavedPlan);
  const [selectedEvent, setSelectedEvent] = useState(
    savedPlan?.selectedEvent ?? "wedding",
  );
  const [date, setDate] = useState(savedPlan?.date ?? "");
  const [eventTime, setEventTime] = useState(savedPlan?.eventTime ?? "18:00");
  const [bufferMinutes, setBufferMinutes] = useState(savedPlan?.bufferMinutes ?? 15);
  const [customBuffer, setCustomBuffer] = useState(
    () => ![15, 30, 40, 60].includes(savedPlan?.bufferMinutes ?? 15),
  );
  const [readyBeforeMinutes, setReadyBeforeMinutes] = useState(
    savedPlan?.readyBeforeMinutes ?? 60,
  );
  const [customReadyBefore, setCustomReadyBefore] = useState(
    () => ![30, 60, 90, 120].includes(savedPlan?.readyBeforeMinutes ?? 60),
  );
  const [selectedServices, setSelectedServices] = useState(
    savedPlan?.selectedServices ?? appointments.map((appointment) => appointment.title),
  );
  const [providerAssignments, setProviderAssignments] = useState<ProviderAssignments>(
    savedPlan?.providerAssignments ?? {},
  );
  const [reminders, setReminders] = useState<Record<string, boolean>>(
    savedPlan?.reminders ?? {},
  );
  const [bookedServices, setBookedServices] = useState<Record<string, boolean>>(
    savedPlan?.bookedServices ?? {},
  );
  const [confirmedAppointments, setConfirmedAppointments] = useState<
    Record<string, { date: string; time: string }>
  >(() => {
    const confirmed = { ...savedPlan?.confirmedAppointments };
    for (const [service, assignment] of Object.entries(savedPlan?.providerAssignments ?? {})) {
      if (!confirmed[service] && savedPlan?.bookedServices?.[service] && savedPlan.date && assignment.slot) {
        confirmed[service] = { date: savedPlan.date, time: assignment.slot };
      }
    }
    return confirmed;
  });
  const [editingAppointments, setEditingAppointments] = useState<Record<string, boolean>>({});
  const [appointmentDrafts, setAppointmentDrafts] = useState<Record<string, AppointmentDraft>>({});
  const [isSaved, setIsSaved] = useState(Boolean(savedPlan));
  const [eventHour, eventMinute] = eventTime.split(":").map(Number);
  const displayHour = eventHour % 12 || 12;
  const period = eventHour >= 12 ? "PM" : "AM";
  const minuteOptions = [
    ...new Set([
      ...Array.from({ length: 12 }, (_, index) => index * 5),
      eventMinute,
    ]),
  ].sort((a, b) => a - b);
  const scheduledAppointments = buildSchedule(
    selectedServices,
    providerAssignments,
  );
  const readyBy = parseAppointmentDate(date, eventTime)?.getTime();
  const appointmentErrors = (title: string, draft?: AppointmentDraft) => {
    const errors: string[] = [];
    const appointment = scheduledAppointments.find((item) => item.title === title);
    const confirmed = draft ?? confirmedAppointments[title];
    if (!appointment) return ["Enter a valid appointment."];
    if (!confirmed || !parseAppointmentDate(confirmed.date, "12:00")) errors.push("Enter a valid appointment date.");
    if (!confirmed || !/^([01]\d|2[0-3]):[0-5]\d$/.test(confirmed.time)) errors.push("Enter a valid appointment time.");
    if (readyBy === undefined) errors.push("Enter a valid event date and time.");
    if (errors.length || !confirmed || readyBy === undefined) return errors;
    const start = parseAppointmentDate(confirmed.date, confirmed.time);
    if (!start) return ["Enter a valid appointment date and time."];
    const provider = draft && providers.find((item) => item.id === draft.providerId && item.service === title);
    const end = start.getTime() + (provider?.duration ?? (draft ? appointments.find((item) => item.title === title)?.duration : appointment.duration) ?? appointment.duration) * 60000;
    if (start.getTime() <= Date.now()) errors.push("Appointment must be in the future.");
    if (end > readyBy - readyBeforeMinutes * 60000) errors.push("Appointment ends after your ready-by time.");
    for (const other of scheduledAppointments) {
      if (other.title === title || !bookedServices[other.title]) continue;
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
  };
  const scheduleFits = scheduledAppointments.length > 0 && scheduledAppointments.every(
    (appointment) => !bookedServices[appointment.title] || appointmentErrors(appointment.title).length === 0,
  );
  const fixedAppointments = Object.fromEntries(scheduledAppointments.flatMap((appointment) =>
    bookedServices[appointment.title] && confirmedAppointments[appointment.title] && appointmentErrors(appointment.title).length === 0
      ? [[appointment.title, confirmedAppointments[appointment.title]]]
      : [],
  ));
  const recommendedTimes = buildRecommendedTimes(scheduledAppointments, date, eventTime, readyBeforeMinutes, bufferMinutes, fixedAppointments);
  const recommendationsUnavailable = Boolean(date && scheduledAppointments.some((appointment) => !fixedAppointments[appointment.title]) && Object.keys(recommendedTimes).length === 0);
  const timelineAppointments = [...scheduledAppointments].sort((a, b) => {
    const getTime = (title: string) => {
      const actual = bookedServices[title] && appointmentErrors(title).length === 0 && confirmedAppointments[title];
      const recommendation = recommendedTimes[title];
      const value = actual || (recommendation && recommendedDateTime(date, recommendation.start));
      return value ? parseAppointmentDate(value.date, value.time)?.getTime() ?? Number.POSITIVE_INFINITY : Number.POSITIVE_INFINITY;
    };
    return getTime(a.title) - getTime(b.title);
  });

  const displayedStart = (title: string) => {
    const recommendation = recommendedTimes[title];
    const value = (bookedServices[title] && appointmentErrors(title).length === 0 && confirmedAppointments[title]) || (recommendation && recommendedDateTime(date, recommendation.start));
    return value ? parseAppointmentDate(value.date, value.time) : null;
  };
  const rangeWarning = (title: string, appointmentDate: string) => {
    const range = recommendedDaysBefore[title];
    const eventDay = parseAppointmentDate(date, "12:00");
    const actualDay = parseAppointmentDate(appointmentDate, "12:00");
    if (!range || !eventDay || !actualDay) return "";
    const dayDifference = Math.round((Date.UTC(eventDay.getFullYear(), eventDay.getMonth(), eventDay.getDate()) - Date.UTC(actualDay.getFullYear(), actualDay.getMonth(), actualDay.getDate())) / 86400000);
    const recommendation = range.max === 0 ? "on the event day" : `${range.min}–${range.max} days before the event`;
    return dayDifference < range.min || dayDifference > range.max ? `Recommended ${recommendation}.` : "";
  };

  useEffect(() => {
    const timers: number[] = [];
    for (const appointment of scheduledAppointments) {
      const details = confirmedAppointments[appointment.title];
      const start = details && parseAppointmentDate(details.date, details.time);
      if (!reminders[appointment.title] || !bookedServices[appointment.title] || !start || start.getTime() <= Date.now() || appointmentErrors(appointment.title).length) continue;
      const scheduleReminder = () => {
        const delay = start.getTime() - 30 * 60000 - Date.now();
        if (delay > 2147483647) {
          timers.push(window.setTimeout(scheduleReminder, 2147483647));
        } else {
          timers.push(window.setTimeout(() => {
            if ("Notification" in window && Notification.permission === "granted") {
              new Notification(`${appointment.title} appointment reminder`, {
                body: `Your appointment is on ${details.date} at ${details.time}.`,
              });
            }
            setReminders((current) => ({ ...current, [appointment.title]: false }));
            setIsSaved(false);
          }, Math.max(0, delay)));
        }
      };
      scheduleReminder();
    }
    return () => timers.forEach(window.clearTimeout);
  }, [
    date,
    eventTime,
    bufferMinutes,
    readyBeforeMinutes,
    selectedServices,
    providerAssignments,
    confirmedAppointments,
    bookedServices,
    reminders,
  ]);

  const toggleReminder = async (appointmentTitle: string) => {
    if (reminders[appointmentTitle]) {
      setReminders((current) => ({ ...current, [appointmentTitle]: false }));
      setIsSaved(false);
      return;
    }

    const details = confirmedAppointments[appointmentTitle];
    const appointmentDate = details && parseAppointmentDate(details.date, details.time);
    if (!bookedServices[appointmentTitle] || !appointmentDate || appointmentErrors(appointmentTitle).length || appointmentDate.getTime() <= Date.now() || !("Notification" in window)) return;

    const permission = await Notification.requestPermission();
    if (permission === "granted") {
      setReminders((current) => ({ ...current, [appointmentTitle]: true }));
      setIsSaved(false);
      addToast({ type: "success", title: "Reminder enabled!", message: "Your browser reminder has been scheduled." });
    } else {
      addToast({ type: "warning", title: "Notifications are disabled", message: "Please enable browser notifications to receive reminders." });
    }
  };

  const currentPlan = (): SavedPlan => ({
      selectedEvent,
      date,
      eventTime,
      bufferMinutes,
      readyBeforeMinutes,
      selectedServices,
      reminders,
      bookedServices,
      providerAssignments,
      confirmedAppointments,
    });
  const persistPlan = (plan: SavedPlan) => {
    try {
      localStorage.setItem("beauty-plan", JSON.stringify(plan));
      setSavedPlan(plan);
      setIsSaved(true);
      return true;
    } catch {
      setIsSaved(false);
      addToast({ type: "error", title: "Unable to save your plan", message: "Something went wrong. Please try again." });
      return false;
    }
  };
  const savePlan = () => {
    const success = persistPlan(currentPlan());
    if (success) addToast({ type: "success", title: "Beauty plan saved!", message: "Your beauty journey is one step closer. ♡" });
    return success;
  };
  const notifyPlanChanged = () => {
    if (Object.values(bookedServices).some(Boolean)) addToast({ type: "warning", title: "Your beauty plan has changed", message: "Please review appointments that need reconfirmation." });
  };
  const showValidationToast = (errors: string[]) => {
    if (errors.some((error) => error.includes("future") || error.includes("valid"))) addToast({ type: "error", title: "Unable to confirm appointment", message: "Please select a valid future date and time." });
    else if (errors.some((error) => error.includes("Overlaps"))) addToast({ type: "error", title: "Scheduling conflict", message: "This appointment overlaps with another appointment in your beauty plan." });
    else if (errors.some((error) => error.includes("Not enough"))) addToast({ type: "error", title: "Not enough time between appointments", message: "Please allow enough time for travel and preparation." });
    else if (errors.some((error) => error.includes("ready-by"))) addToast({ type: "error", title: "Appointment ends too late", message: "Your appointment must finish before your ready-by time." });
  };

  const updateDraft = (service: string, field: keyof AppointmentDraft, value: string) => {
    setAppointmentDrafts((current) => ({
      ...current,
      [service]: { ...current[service], [field]: value },
    }));
  };

  const reminderDisabledReason = (title: string) => {
    if (!("Notification" in window)) return "This browser does not support notifications.";
    if (Notification.permission === "denied") return "Notifications are blocked in your browser settings.";
    if (!bookedServices[title]) return "Confirm this appointment to enable reminders.";
    if (appointmentErrors(title).length) return "Resolve the appointment scheduling errors to enable reminders.";
    const details = confirmedAppointments[title];
    const start = details && parseAppointmentDate(details.date, details.time);
    if (!start || start.getTime() <= Date.now()) return "Reminders are available for future appointments only.";
    return "";
  };

  const updateEventTime = (hour: number, minute: number, meridiem: string) => {
    const hour24 = (hour % 12) + (meridiem === "PM" ? 12 : 0);
    setEventTime(
      `${String(hour24).padStart(2, "0")}:${String(minute).padStart(2, "0")}`,
    );
    setIsSaved(false);
    notifyPlanChanged();
  };

  const selectedEventName =
    events.find((event) => event.id === selectedEvent)?.name;
  const bookedCount = scheduledAppointments.filter(
    (appointment) => bookedServices[appointment.title] && appointmentErrors(appointment.title).length === 0,
  ).length;
  const unbookedCount = scheduledAppointments.length - bookedCount;
  const isPlanReady = Boolean(date && scheduleFits && unbookedCount === 0);
  const knownPrices = scheduledAppointments.flatMap((appointment) =>
    appointment.provider && Number.isFinite(appointment.provider.price) ? [appointment.provider.price] : [],
  );
  const unknownPrices = scheduledAppointments.length - knownPrices.length;
  const estimatedCost = knownPrices.reduce((total, price) => total + price, 0);
  const totalDuration = scheduledAppointments.reduce((total, appointment) => total + appointment.duration, 0);
  const readyTime = date ? recommendedDateTime(date, toMinutes(eventTime) - readyBeforeMinutes) : null;

  return (
    <Page>
      <Navbar />
      <ToastList toasts={toasts} onRemove={dismissToast} />

      <Container>
        <Header>
          <Eyebrow>Your beauty journey</Eyebrow>

          <Title>Your special day,<br /><em>beautifully planned.</em></Title>

          <Description>
            Tell us about your special day and we'll organize
            your beauty appointments into one simple plan.
          </Description>
        </Header>

        <BeautySection>
          <SectionLabel>01 — THE OCCASION</SectionLabel>
          <SetupTitle>What are we celebrating?</SetupTitle>

          <EventGrid>
            {events.map((event) => (
              <EventButton
                key={event.id}
                type="button"
                $selected={selectedEvent === event.id}
                aria-pressed={selectedEvent === event.id}
                onClick={() => {
                  setSelectedEvent(event.id);
                  setIsSaved(false);
                }}
              >
                <EventIcon><OutlineIcon name={event.id} /></EventIcon>

                {event.name}
                {selectedEvent === event.id && <span aria-hidden="true">✓</span>}
              </EventButton>
            ))}
          </EventGrid>
        </BeautySection>

        <BeautySection>
          <SectionLabel>02 — THE BIG DAY</SectionLabel>
          <SetupTitle>Save the date.</SetupTitle>

          <ScheduleFields>
            <Field>
              Event date
              <DateInput
                type="date"
                value={date}
                onChange={(event) => {
                  setDate(event.target.value);
                  setIsSaved(false);
                  notifyPlanChanged();
                }}
              />
            </Field>
            <Field>
              Event starts at
              <TimePicker>
                <TimeSelect
                  aria-label="Event start hour"
                  value={displayHour}
                  onChange={(event) =>
                    updateEventTime(Number(event.target.value), eventMinute, period)
                  }
                >
                  {Array.from({ length: 12 }, (_, index) => index + 1).map((hour) => (
                    <option key={hour} value={hour}>
                      {hour}
                    </option>
                  ))}
                </TimeSelect>
                <span>:</span>
                <TimeSelect
                  aria-label="Event start minute"
                  value={eventMinute}
                  onChange={(event) =>
                    updateEventTime(displayHour, Number(event.target.value), period)
                  }
                >
                  {minuteOptions.map((minute) => (
                    <option key={minute} value={minute}>
                      {String(minute).padStart(2, "0")}
                    </option>
                  ))}
                </TimeSelect>
                <TimeSelect
                  aria-label="Event start AM or PM"
                  value={period}
                  onChange={(event) =>
                    updateEventTime(displayHour, eventMinute, event.target.value)
                  }
                >
                  <option value="AM">AM</option>
                  <option value="PM">PM</option>
                </TimeSelect>
              </TimePicker>
            </Field>
            <ReadyField>
              <span>How long before the event would you like to be ready?</span>
              <ReadyOptions role="group" aria-label="Ready before event">
                {[{ value: 30, label: "30 minutes" }, { value: 60, label: "1 hour" }, { value: 90, label: "1.5 hours" }, { value: 120, label: "2 hours" }].map((option) => (
                  <ReadyOption key={option.value} type="button" $selected={!customReadyBefore && readyBeforeMinutes === option.value} aria-pressed={!customReadyBefore && readyBeforeMinutes === option.value} onClick={() => {
                    setCustomReadyBefore(false);
                    setReadyBeforeMinutes(option.value);
                    setIsSaved(false);
                    notifyPlanChanged();
                  }}>{option.label}</ReadyOption>
                ))}
                <ReadyOption type="button" $selected={customReadyBefore} aria-pressed={customReadyBefore} onClick={() => setCustomReadyBefore(true)}>Custom</ReadyOption>
              </ReadyOptions>
              {customReadyBefore && <Field>Minutes before the event<DateInput type="number" min="0" step="5" value={readyBeforeMinutes} onChange={(event) => {
                setReadyBeforeMinutes(Math.max(0, Number(event.target.value)));
                setIsSaved(false);
                notifyPlanChanged();
              }} /></Field>}
              <small>{readyTime ? `Ready by ${readyTime.date} · ${readyTime.time}` : "Choose an event date to see your ready-by time."}</small>
            </ReadyField>
          </ScheduleFields>
        </BeautySection>

        <BeautySection>
          <SectionLabel>03 — THE BEAUTY DETAILS</SectionLabel>
          <SetupTitle>Let's create your look.</SetupTitle>
          <ScheduleNote>
            Choose the appointments you want. The recommended schedule ends {readyBeforeMinutes} minutes
            before your event, with {bufferMinutes} minutes between each appointment.
          </ScheduleNote>
          <ServiceGrid>
            {appointments.map((appointment) => {
              const selected = selectedServices.includes(appointment.title);
              return (
                <ServiceButton
                  key={appointment.title}
                  type="button"
                  $selected={selected}
                  aria-pressed={selected}
                  onClick={() => {
                    setSelectedServices((current) =>
                      selected
                        ? current.filter((title) => title !== appointment.title)
                        : [...current, appointment.title],
                    );
                    setIsSaved(false);
                    notifyPlanChanged();
                  }}
                >
                  <EventIcon><OutlineIcon name={appointment.title} /></EventIcon>
                  {selected && <span className="selection-check" aria-hidden="true">✓</span>}
                  <strong>{appointment.title}</strong>
                  <span>
                    {appointment.description} · {appointment.duration} min
                  </span>
                </ServiceButton>
              );
            })}
          </ServiceGrid>
          <ReadyField style={{ marginTop: 20 }}>
            <span>Time between appointments</span>
            <ReadyOptions role="group" aria-label="Time between appointments">
              {[15, 30, 40, 60].map((minutes) => <ReadyOption key={minutes} type="button" $selected={!customBuffer && bufferMinutes === minutes} aria-pressed={!customBuffer && bufferMinutes === minutes} onClick={() => {
                setCustomBuffer(false);
                setBufferMinutes(minutes);
                setIsSaved(false);
                notifyPlanChanged();
              }}>{minutes} minutes</ReadyOption>)}
              <ReadyOption type="button" $selected={customBuffer} aria-pressed={customBuffer} onClick={() => setCustomBuffer(true)}>Custom</ReadyOption>
            </ReadyOptions>
            {customBuffer && <Field>Minutes between appointments<DateInput type="number" min="0" max="120" step="5" value={bufferMinutes} onChange={(event) => {
              setBufferMinutes(Math.min(120, Math.max(0, Number(event.target.value))));
              setIsSaved(false);
              notifyPlanChanged();
            }} /></Field>}
          </ReadyField>
        </BeautySection>

        <Plan>
          <PlanHeader>
            <PlanTitle>Your Beauty Timeline</PlanTitle>

            <EventLabel>
              {selectedEventName}
              {date ? ` · ${date}` : ""}
              {date ? ` · ${eventTime}` : ""}
            </EventLabel>
          </PlanHeader>

          <Section>
            {scheduledAppointments.length === 0 && (
              <ScheduleNote $warning>Choose at least one service to build your schedule.</ScheduleNote>
            )}
            {recommendationsUnavailable && <ScheduleNote $warning role="alert">We couldn't find a conflict-free schedule in the recommended date ranges. Adjust the event time, buffer, services, or confirmed appointments.</ScheduleNote>}
            <ScheduleNote>
                {bookedCount === 0 ? "Recommended schedule" : unbookedCount === 0 ? "Confirmed schedule" : "Partially confirmed schedule"} · {formatDuration(
                  scheduledAppointments.reduce(
                    (total, appointment) => total + appointment.duration,
                    0,
                  ),
                )} of appointments
              </ScheduleNote>
            <Milestones>
              <MilestoneCard>
                <span aria-hidden="true">✧</span>
                <div><small>Beauty Ready</small><strong>{date ? `${recommendedDateTime(date, toMinutes(eventTime) - readyBeforeMinutes)?.time ?? "—"}` : "Choose a date"}</strong>{date && <small>{recommendedDateTime(date, toMinutes(eventTime) - readyBeforeMinutes)?.date}</small>}</div>
              </MilestoneCard>
              <MilestoneCard>
                <span aria-hidden="true">◷</span>
                <div><small>Event Start</small><strong>{date ? eventTime : "Choose a date"}</strong>{date && <small>{date}</small>}</div>
              </MilestoneCard>
            </Milestones>
            <Timeline>
              {timelineAppointments.map((appointment, index) => {
                const title = appointment.title;
                const start = displayedStart(title);
                const end = start ? new Date(start.getTime() + appointment.duration * 60000) : null;
                const next = timelineAppointments[index + 1];
                const nextStart = next && displayedStart(next.title);
                const breakMinutes = end && nextStart && start && start.toDateString() === nextStart.toDateString() ? Math.floor((nextStart.getTime() - end.getTime()) / 60000) : null;
                const draft = appointmentDrafts[title];
                const shownDate = bookedServices[title] ? confirmedAppointments[title]?.date : start ? recommendedDateTime(date, recommendedTimes[title].start)?.date : undefined;
                const warning = shownDate ? rangeWarning(title, shownDate) : "";
                const reminderReason = reminderDisabledReason(title);
                const validConfirmed = Boolean(bookedServices[title] && appointmentErrors(title).length === 0);
                const draftErrors = draft ? appointmentErrors(title, draft) : [];
                const dateInvalid = draftErrors.some((error) => error.includes("appointment date"));
                const timeInvalid = draftErrors.some((error) => error.includes("appointment time") || error.includes("appointment date and time") || error.includes("future") || error.includes("ready-by") || error.includes("Overlaps") || error.includes("Not enough"));
                const previousStart = index > 0 ? displayedStart(timelineAppointments[index - 1].title) : null;
                const showDay = !previousStart || !start || start.toDateString() !== previousStart.toDateString();
                return <Fragment key={title}>
                {showDay && <DayHeading>{start ? start.toLocaleDateString(undefined, { weekday: "long", year: "numeric", month: "long", day: "numeric" }) : "Choose an event date"}</DayHeading>}
                <TimelineItem key={appointment.title}>
                  <Time>
                    {start && end ? <>{formatTime(start.getHours() * 60 + start.getMinutes())}<br />– {formatTime(end.getHours() * 60 + end.getMinutes())}{start.toDateString() !== end.toDateString() ? " (next day)" : ""}</> : "—"}
                  </Time>

                  <TimelineLine />

                  <Appointment>
                    <AppointmentTitle>
                      {appointment.title}
                    </AppointmentTitle>
                    <AppointmentDescription>{validConfirmed ? "✓ Confirmed" : bookedServices[title] ? "Needs reconfirmation" : "Recommended"}</AppointmentDescription>
                    {editingAppointments[title] && <AppointmentDescription><strong>Editing appointment — Unsaved changes</strong></AppointmentDescription>}
                    {editingAppointments[title] && bookedServices[title] && confirmedAppointments[title] && <AppointmentDescription>Previously confirmed: {confirmedAppointments[title].date} at {confirmedAppointments[title].time}</AppointmentDescription>}
                    {bookedServices[title] && !validConfirmed && <ScheduleNote $warning>⚠ Needs reconfirmation. Previously confirmed: {confirmedAppointments[title]?.date} {confirmedAppointments[title]?.time}</ScheduleNote>}

                    <AppointmentDescription>
                      {appointment.description} · {appointment.duration} min
                    </AppointmentDescription>
                    <AppointmentDescription>
                      {appointment.provider ? `${appointment.provider.name} · €${appointment.provider.price}` : "No preferred provider"}
                    </AppointmentDescription>
                    {!warning && !(validConfirmed && recommendedDaysBefore[title].max === 0) && <AppointmentDescription>
                      Recommended: {recommendedDaysBefore[title].max === 0 ? "event day" : `${recommendedDaysBefore[title].min}–${recommendedDaysBefore[title].max} days before the event`}
                    </AppointmentDescription>}
                    {!editingAppointments[title] && warning && <ScheduleNote $warning>⚠ {warning}</ScheduleNote>}

                    {editingAppointments[title] && draft && <ProviderControls>
                      <label>
                        Provider (optional)
                        <ProviderSelect
                          value={draft.providerId}
                          onChange={(event) =>
                            updateDraft(title, "providerId", event.target.value)
                          }
                        >
                          <option value="">No preferred provider</option>
                          {providers
                            .filter((provider) => provider.service === appointment.title)
                            .map((provider) => (
                              <option key={provider.id} value={provider.id}>
                                {provider.name} · €{provider.price}
                              </option>
                            ))}
                        </ProviderSelect>
                      </label>
                      <label>
                        Confirmed appointment date
                        <DateInput
                          type="date"
                          value={draft.date}
                          aria-invalid={dateInvalid}
                          onChange={(event) => {
                            updateDraft(title, "date", event.target.value);
                          }}
                        />
                      </label>
                      <label>
                        Confirmed appointment time
                        <DateInput
                          type="time"
                          value={draft.time}
                          aria-invalid={timeInvalid}
                          onChange={(event) => {
                            updateDraft(title, "time", event.target.value);
                          }}
                        />
                      </label>
                    </ProviderControls>}

                    {(editingAppointments[title] ? appointmentErrors(title, draft) : bookedServices[title] ? appointmentErrors(title) : []).map((error) => (
                      <ScheduleNote key={error} $error role="alert">⛔ {error}</ScheduleNote>
                    ))}
                    {editingAppointments[title] && draft && rangeWarning(title, draft.date) && <ScheduleNote $warning>⚠ {rangeWarning(title, draft.date)}</ScheduleNote>}

                    {!editingAppointments[title] && <ReminderButton
                      type="button"
                      $enabled={Boolean(reminders[appointment.title])}
                      disabled={
                        !reminders[appointment.title] && Boolean(reminderReason)
                      }
                      onClick={() =>
                        void toggleReminder(appointment.title)
                      }
                    >
                      {reminders[appointment.title]
                        ? "🔔 Reminder set"
                        : "🔔 Remind me"}
                    </ReminderButton>}
                    <BookingButton
                      type="button"
                      $booked={Boolean(bookedServices[appointment.title])}
                      aria-pressed={Boolean(bookedServices[appointment.title])}
                      aria-disabled={Boolean(editingAppointments[title] && (!draft || draftErrors.length > 0))}
                      onClick={() => {
                        if (!editingAppointments[title]) {
                          const recommended = recommendedTimes[title] && recommendedDateTime(date, recommendedTimes[title].start);
                          const details = confirmedAppointments[title] ?? recommended ?? { date: "", time: "" };
                          setAppointmentDrafts((current) => ({ ...current, [title]: { ...details, providerId: providerAssignments[title]?.providerId ?? "" } }));
                          setEditingAppointments((current) => ({ ...current, [title]: true }));
                        } else if (draft && appointmentErrors(title, draft).length > 0) {
                          showValidationToast(appointmentErrors(title, draft));
                        } else if (draft) {
                          const old = confirmedAppointments[title];
                          const changed = !bookedServices[title] || old?.date !== draft.date || old?.time !== draft.time || (providerAssignments[title]?.providerId ?? "") !== draft.providerId;
                          const nextConfirmed = { ...confirmedAppointments, [title]: { date: draft.date, time: draft.time } };
                          const nextBooked = { ...bookedServices, [title]: true };
                          const nextAssignments = { ...providerAssignments, [title]: { providerId: draft.providerId, slot: draft.time } };
                          const nextReminders = changed ? { ...reminders, [title]: false } : reminders;
                          if (!persistPlan({ ...currentPlan(), confirmedAppointments: nextConfirmed, bookedServices: nextBooked, providerAssignments: nextAssignments, reminders: nextReminders })) return;
                          setConfirmedAppointments(nextConfirmed);
                          setBookedServices(nextBooked);
                          setProviderAssignments(nextAssignments);
                          setReminders(nextReminders);
                          setEditingAppointments((current) => ({ ...current, [title]: false }));
                          addToast({ type: "success", title: bookedServices[title] ? "Appointment updated!" : "Appointment confirmed!", message: bookedServices[title] ? "Your appointment details have been saved." : "Your appointment has been successfully saved." });
                        }
                      }}
                    >
                      {editingAppointments[appointment.title] ? bookedServices[appointment.title] ? "Save changes" : "Confirm appointment" : bookedServices[appointment.title] ? "✎ Edit" : "I've booked my appointment"}
                    </BookingButton>
                    {editingAppointments[title] && <BookingButton type="button" $booked={false} onClick={() => { setEditingAppointments((current) => ({ ...current, [title]: false })); addToast({ type: "info", title: "Editing cancelled", message: "Your saved appointment remains unchanged." }); }}>Cancel editing</BookingButton>}
                    {!editingAppointments[title] && reminderReason && !reminders[title] && <AppointmentDescription>{reminderReason}</AppointmentDescription>}
                    {!editingAppointments[title] && index === 0 && <ReminderInfo><summary>About reminders</summary><p>Browser reminders are not guaranteed when the browser or application is closed.</p></ReminderInfo>}
                  </Appointment>
                </TimelineItem>
                {breakMinutes !== null && breakMinutes >= 0 && <BreakSeparator><span>{breakMinutes >= 60 ? `${Math.floor(breakMinutes / 60)}h${breakMinutes % 60 ? ` ${breakMinutes % 60}min` : ""} free time` : `${breakMinutes} min · travel & preparation`}</span></BreakSeparator>}
                </Fragment>;
              })}
            </Timeline>
          </Section>
        </Plan>

        <Summary>
          <SummaryText>
            <h3>Your beauty look is coming together ✨</h3>

            <SummaryMetrics aria-label="Beauty Plan Summary">
              <div><span>Estimated cost</span><strong>{knownPrices.length ? `€${estimatedCost}${unknownPrices ? ` + ${unknownPrices} price${unknownPrices === 1 ? "" : "s"} unknown` : ""}` : "Price not available"}</strong></div>
              <div><span>Appointments</span><strong>{scheduledAppointments.length}</strong></div>
              <div><span>Treatment time</span><strong>{formatDuration(totalDuration) || "0 min"}</strong></div>
              <div><span>Ready by</span><strong>{readyTime ? `${readyTime.date} · ${readyTime.time}` : "Choose a date"}</strong></div>
            </SummaryMetrics>

            <p>{isPlanReady ? "All appointments confirmed" : `${bookedCount} of ${scheduledAppointments.length} appointments confirmed`}</p>
            <progress aria-label="Appointment confirmation progress" value={bookedCount} max={scheduledAppointments.length || 1} />
          </SummaryText>

          <SummaryActions>
            <SaveButton
              type="button"
              onClick={savePlan}
            >
              {isSaved ? "Plan saved ✓" : "Save Beauty Plan"}
            </SaveButton>
          </SummaryActions>
        </Summary>
      </Container>
    </Page>
  );
}

export default BeautyPlan;
