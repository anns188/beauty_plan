import { useLocation, useNavigate } from "react-router-dom";
import styled from "styled-components";
import { useAuth, rememberAppointment } from "../AuthContext";
import { Fragment, useEffectEvent, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import AuthModal from "../components/AuthModal";
import Navbar from "../components/Navbar";
import heroPhoto from "../assets/beautyplan-hero.jpg";
import weddingPhoto from "../assets/beautyplan-wedding.jpg";
import promPhoto from "../assets/beautyplan-prom.jpg";
import birthdayPhoto from "../assets/beautyplan-birthday.jpg";
import otherPhoto from "../assets/beautyplan-other.jpg";
import { ToastList, useToasts } from "../components/Toast";
import BeautySummary from "./beautyPlan/BeautySummary";
import { cacheEditor, isCompletedPlan, loadEditor, loadPlanner, saveStoredPlan, storeDraft } from "./beautyPlan/storage";
import type { PlannerResume, ProviderAssignments, SavedPlan } from "./beautyPlan/storage";
import type { AppointmentDraft, ConfirmedAppointment } from "../types/appointment";
import EditAppointmentModal from "./beautyPlan/EditAppointmentModal";
import type { ApiAppointment } from "../types/appointment";
import { ApiError, request } from "../api/apiClient";
import { createAppointment, updateAppointment } from "../api/appointments.api";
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
  HeroImage,
  HeroCopy,
  Page,
  MilestoneCard,
  Milestones,
  OccasionImage,
  Plan,
  PlanHeader,
  PlanTitle,
  ReadyOptions,
  ReadyOption,
  ReadyField,
  SectionLabel,
  SetupTitle,
  ReminderInfo,
  ReminderButton,
  ScheduleFields,
  ScheduleNote,
  Section,
  ServiceButton,
  ServiceGrid,
  Time,
  TimePicker,
  TimeSelect,
  Timeline,
  TimelineItem,
  TimelineLine,
  Title,
} from "./BeautyPlan.styles";
import type { Provider } from "../types/provider";
import { mapProviders } from "../utils/providerMapper";
import { buildRecommendedTimes, formatDuration, formatTime, parseAppointmentDate, recommendedDateTime, recommendedDaysBefore, toMinutes } from "./beautyPlan/scheduling";
import { validateAppointment } from "./beautyPlan/validation";
import {
  fetchProviders,
  fetchProviderAvailability,
} from "../api/providers.api";

const EventFields = styled(ScheduleFields)`
  gap: 16px 20px;
  &, input, select, button {
    font-family: var(--sans);
    font-variant-numeric: lining-nums tabular-nums;
  }
  > label { min-width: 0; gap: 7px; }
  input, select { height: 48px; min-width: 0; padding: 10px 12px; }
  select { flex: 1; padding-inline: 6px; }
  input:focus-visible, select:focus-visible {
    outline: 2px solid var(--brand-primary);
    outline-offset: 2px;
  }
  button { min-height: 40px; padding: 7px 13px; }
  button span { display: block; font-size: 11px; }
  input[type="number"] { height: 40px; padding: 6px 8px; }
`;

const CustomMinutes = styled.div`
  display: grid;
  grid-template-columns: minmax(4.25rem, 5rem) 1fr;
  align-items: center;
  gap: 4px 8px;
  small { grid-column: 1 / -1; }
  input:valid ~ small { display: none; }
`;

const ReadyPreview = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 14px 16px;
  border-radius: 15px;
  background: var(--brand-background);
  color: var(--brand-primary);
  > div { display: flex; align-items: center; gap: 6px; }
  strong {
    font-size: 30px;
    font-weight: 600;
    line-height: 1.15;
  }
  strong span { font-size: 0.7em; }
`;

const salonClock = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "Europe/Skopje", year: "numeric", month: "2-digit", day: "2-digit",
  hour: "2-digit", minute: "2-digit", hourCycle: "h23",
});

const AppointmentDetails = styled(AppointmentDescription)`
  font-family: var(--sans);
  font-variant-numeric: lining-nums tabular-nums;
`;

type Availability = { status: "loading" | "error" } | { status: "ready"; slots: string[] };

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
const occasionImages: Record<string, { src: string; alt: string }> = {
  wedding: { src: weddingPhoto, alt: "Wedding rings with burgundy ribbon and champagne fabric" },
  prom: { src: promPhoto, alt: "Burgundy heels arranged on a sculptural pedestal" },
  birthday: { src: birthdayPhoto, alt: "Ivory birthday cake with a burgundy candle" },
  other: { src: otherPhoto, alt: "Curved mirror, burgundy lipstick and a handwritten note" },
};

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

const buildSchedule = (
  selectedServices: string[],
  providerAssignments: ProviderAssignments,
  providers: Provider[],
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

const DraftDialog = styled.dialog`
  box-sizing: border-box;
  width: min(480px, 94vw);
  max-height: 90dvh;
  margin: auto;
  padding: 28px;
  border: 0;
  border-radius: 24px;
  background: var(--brand-card);
  color: var(--brand-primary);
  text-align: left;
  font: 14px/1.45 var(--sans);
  &::backdrop { background: rgb(45 19 24 / 40%); }
  h2 { font: 600 32px/1.1 var(--heading); margin: 0 0 8px; }
  footer { display: flex; gap: 10px; margin-top: 22px; }
  button {
    flex: 1; min-height: 44px; padding: 8px; font: inherit; cursor: pointer;
    color: inherit; background: transparent; border: 1px solid currentColor; border-radius: 24px;
  }
  button:first-child { background: var(--brand-primary); color: var(--brand-background); }
  button:focus-visible { outline: 2px solid var(--brand-primary); outline-offset: 2px; }
  @media (max-width: 600px) {
    margin: auto 0 0; max-width: none; width: 100%; border-radius: 22px 22px 0 0;
    padding: 22px 18px calc(18px + env(safe-area-inset-bottom));
    h2 { font-size: 28px; }
  }
`;

function NewPlan() {
  const navigate = useNavigate();
  const dialog = useRef<HTMLDialogElement>(null);
  const [{ plan }] = useState(loadPlanner);
  const unfinished = plan && !isCompletedPlan(plan);
  const [failed, setFailed] = useState(false);
  const openPlanner = () => navigate("/beauty-plan", { replace: true, state: null });
  const startFresh = () => {
    if (!storeDraft(null)) return setFailed(true);
    cacheEditor();
    openPlanner();
  };
  const start = useEffectEvent(startFresh);
  useEffect(() => {
    if (unfinished) return;
    const frame = requestAnimationFrame(() => start());
    return () => cancelAnimationFrame(frame);
  }, [unfinished]);
  useLayoutEffect(() => {
    const node = dialog.current;
    if (!node) return;
    node.showModal();
    return () => node.close();
  }, [unfinished, failed]);

  if (!unfinished && !failed) return null;
  return <Page>
    <Navbar />
    <DraftDialog ref={dialog} aria-labelledby="draft-heading" aria-describedby="draft-description"
      onCancel={event => { event.preventDefault(); openPlanner(); }}>
      <h2 id="draft-heading">{unfinished ? "Continue your beauty plan?" : "Start a new plan"}</h2>
      <p id="draft-description">Starting fresh replaces your draft. Saved appointments and completed plans will stay safe.</p>
      {failed && <p role="alert">Could not reset your draft. Check your browser storage and try again.</p>}
      <footer>
        <button type="button" onClick={openPlanner}>Continue plan</button>
        <button type="button" onClick={startFresh}>Start fresh</button>
      </footer>
    </DraftDialog>
  </Page>;
}

function BeautyPlan() {
  const location = useLocation();
  // A creation request unmounts the old planner even when the URL hasn't changed.
  return location.state?.newPlan ? <NewPlan /> : <Planner key={location.state?.plannerKey ?? location.key} />;
}

function Planner() {
  const { user, loading, checkSession } = useAuth();
  const [pendingSave, setPendingSave] = useState<string | null>(null);
  const navigate = useNavigate();
  const location = useLocation();
  const resume = useMemo<PlannerResume | null>(() =>
    location.state?.plan ? location.state : loadEditor(location.key), [location]);
  const [providers, setProviders] = useState<Provider[]>([]);
  const [providersLoading, setProvidersLoading] = useState(true);
  const [providersError, setProvidersError] = useState("");
  const [availability, setAvailability] = useState<Record<string, Availability | undefined>>({});
  const [submitting, setSubmitting] = useState<string | null>(null);
  const [original, setOriginal] = useState<AppointmentDraft>();
  const [editorError, setEditorError] = useState("");
  const requests = useRef<Record<string, AbortController>>({});

  useEffect(() => {
    const active = requests.current;
    return () => Object.values(active).forEach((controller) => controller.abort());
  }, []);
  useEffect(() => {
    fetchProviders()
      .then((data) => {
        setProviders(mapProviders(data));
      })
      .catch((error) => {
        console.error("Failed to load providers:", error);
        setProvidersError("Unable to load beauty providers.");
      })
      .finally(() => {
        setProvidersLoading(false);
      });
  }, []);
  const { toasts, addToast, dismissToast } = useToasts();
  const [initial] = useState(loadPlanner);
  // Editing the last saved plan from My Appointments must not replace a newer draft.
  const [editingSaved] = useState(() => Boolean(resume?.isSaved && !initial.isSaved));
  const savedPlan = resume?.plan ?? initial.plan;
  const [selectedEvent, setSelectedEvent] = useState(
    savedPlan?.selectedEvent ?? "",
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
    savedPlan?.selectedServices ?? (savedPlan ? appointments.map((appointment) => appointment.title) : []),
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
    Record<string, ConfirmedAppointment>
  >(() => {
    const confirmed = { ...savedPlan?.confirmedAppointments };
    for (const [service, assignment] of Object.entries(savedPlan?.providerAssignments ?? {})) {
      if (!confirmed[service] && savedPlan?.bookedServices?.[service] && savedPlan.date && assignment.slot) {
        confirmed[service] = { date: savedPlan.date, time: assignment.slot };
      }
    }
    return confirmed;
  });
  const [appointmentDrafts, setAppointmentDrafts] = useState<Record<string, AppointmentDraft>>(resume?.drafts ?? {});
  const [isSaved, setIsSaved] = useState(resume?.isSaved ?? initial.isSaved);
  const [eventHour, eventMinute] = eventTime.split(":").map(Number);
  const displayHour = eventHour % 12 || 12;
  const period = eventHour >= 12 ? "PM" : "AM";
  const minuteOptions = [
    ...new Set([
      ...Array.from({ length: 12 }, (_, index) => index * 5),
      eventMinute,
    ]),
  ].sort((a, b) => a - b);
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const timer = window.setTimeout(() => setNow(Date.now()), 60000 - Date.now() % 60000);
    return () => window.clearTimeout(timer);
  }, [now]);
  const scheduledAppointments = useMemo(
    () => buildSchedule(selectedServices, providerAssignments, providers),
    [selectedServices, providerAssignments, providers],
  );
  const readyBy = parseAppointmentDate(date, eventTime)?.getTime();
  const appointmentErrors = useCallback((title: string, draft?: AppointmentDraft, at = now) => {
    const appointment = scheduledAppointments.find((item) => item.title === title);
    const provider = draft && providers.find((item) => item.id === draft.providerId && item.service === title);
    const duration = provider?.duration ?? (draft ? appointments.find((item) => item.title === title)?.duration : appointment?.duration);
    return validateAppointment({
      appointment: appointment && { ...appointment, duration: duration ?? appointment.duration },
      details: draft ?? confirmedAppointments[title], readyBy, readyBeforeMinutes, bufferMinutes,
      schedule: scheduledAppointments, bookedServices, confirmedAppointments, now: at,
    });
  }, [now, scheduledAppointments, providers, confirmedAppointments, readyBy, readyBeforeMinutes, bufferMinutes, bookedServices]);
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
    appointmentErrors,
    scheduledAppointments,
    confirmedAppointments,
    bookedServices,
    reminders,
  ]);

  const toggleReminder = async (appointmentTitle: string, clickedAt: number) => {
    if (reminders[appointmentTitle]) {
      setReminders((current) => ({ ...current, [appointmentTitle]: false }));
      setIsSaved(false);
      return;
    }

    const details = confirmedAppointments[appointmentTitle];
    const appointmentDate = details && parseAppointmentDate(details.date, details.time);
    if (!bookedServices[appointmentTitle] || !appointmentDate || appointmentErrors(appointmentTitle).length || appointmentDate.getTime() <= clickedAt || !("Notification" in window)) return;

    const permission = await Notification.requestPermission();
    if (permission === "granted") {
      setReminders((current) => ({ ...current, [appointmentTitle]: true }));
      setIsSaved(false);
      addToast({ type: "success", title: "Reminder enabled!", message: "Your browser reminder has been scheduled." });
    } else {
      addToast({ type: "warning", title: "Notifications are disabled", message: "Please enable browser notifications to receive reminders." });
    }
  };

  const currentPlan = useMemo<SavedPlan>(() => ({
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
    }), [selectedEvent, date, eventTime, bufferMinutes, readyBeforeMinutes, selectedServices,
      reminders, bookedServices, providerAssignments, confirmedAppointments]);
  useEffect(() => {
    if (isSaved || editingSaved) return;
    const changed = currentPlan.selectedEvent || currentPlan.date || currentPlan.eventTime !== "18:00" ||
      currentPlan.bufferMinutes !== 15 || currentPlan.readyBeforeMinutes !== 60 ||
      currentPlan.selectedServices?.length || Object.keys(currentPlan.confirmedAppointments ?? {}).length;
    storeDraft(changed ? currentPlan : null);
  }, [currentPlan, isSaved, editingSaved]);

  useEffect(() => {
    cacheEditor();
    if (!Object.keys(appointmentDrafts).length) return;
    const rememberEditor = () => cacheEditor(location.key, {
      plan: currentPlan, drafts: appointmentDrafts, original, isSaved,
    });
    window.addEventListener("pagehide", rememberEditor);
    return () => window.removeEventListener("pagehide", rememberEditor);
  }, [location.key, currentPlan, appointmentDrafts, original, isSaved]);

  const persistPlan = (plan: SavedPlan) => {
    if (saveStoredPlan(plan, !editingSaved)) {
      setIsSaved(true);
      return true;
    }
    setIsSaved(false);
    addToast({ type: "error", title: "Unable to save your plan", message: "Something went wrong. Please try again." });
    return false;
  };
  const savePlan = () => {
    const success = persistPlan(currentPlan);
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
  const loadAvailability = async (title: string, draft: AppointmentDraft, initial = original) => {
    requests.current[title]?.abort();
    const provider = providers.find((item) => item.id === draft.providerId && item.service === title);
    if (draft.mode !== "book" || !provider || !draft.date) {
      setAvailability((current) => ({ ...current, [title]: undefined }));
      return;
    }

    const controller = new AbortController();
    requests.current[title] = controller;
    setAvailability((current) => ({ ...current, [title]: { status: "loading" } }));
    try {
      const result = await fetchProviderAvailability(
        provider.providerId, draft.date, provider.serviceName, controller.signal,
      );
      if (controller.signal.aborted) return;
      let slots = result.availableSlots;
      if (!Array.isArray(slots) || result.providerId !== provider.providerId ||
          result.date !== draft.date || result.service !== provider.serviceName || result.durationMinutes !== provider.duration) {
        throw new Error("Unexpected availability response");
      }
      const id = confirmedAppointments[title]?.appointmentId;
      if (id && initial?.date === draft.date &&
          providers.find((item) => item.id === initial.providerId)?.providerId === provider.providerId) {
        // Availability includes our own booking. Recover only working starts it alone blocks.
        const params = new URLSearchParams({ providerId: provider.providerId, date: draft.date });
        const [bookings, salons] = await Promise.all([
          request<ApiAppointment[]>(`/appointments?${params}`, { signal: controller.signal }),
          fetchProviders(),
        ]);
        if (controller.signal.aborted) return;
        const day = new Date(draft.date + "T00:00:00Z").toLocaleDateString("en-US", { weekday: "long", timeZone: "UTC" });
        const hours = salons.find((item) => item.id === provider.providerId)?.availableTimeSlots ?? [];
        const starts = hours.filter((slot) => slot.dayOfWeek.toLowerCase() === day.toLowerCase()).map((slot) => slot.startTime);
        slots = [...new Set(starts)].filter((startTime) => {
          const end = toMinutes(startTime) + result.durationMinutes;
          if (end > 1440 || result.durationMinutes <= 0) return false;
          const conflicts = bookings.filter((item) => item.status === "confirmed" &&
            toMinutes(item.startTime) < end && toMinutes(item.endTime) > toMinutes(startTime));
          return conflicts.length ? conflicts.every((item) => item.id === id) : result.availableSlots.includes(startTime);
        }).sort();
      }
      setAvailability((current) => ({ ...current, [title]: { status: "ready", slots } }));
    } catch {
      if (!controller.signal.aborted) {
        setAvailability((current) => ({ ...current, [title]: { status: "error" } }));
      }
    }
  };

  const openEditor = async (title: string, draft: AppointmentDraft, resumed = false) => {
    setEditorError("");
    setOriginal(undefined);
    setAppointmentDrafts((current) => ({ ...current, [title]: draft }));
    const id = confirmedAppointments[title]?.appointmentId;
    let initial = resumed ? resume?.original ?? draft : draft;
    if (id) {
      requests.current[title]?.abort();
      const controller = new AbortController();
      requests.current[title] = controller;
      try {
        const current = await request<ApiAppointment>(`/appointments/${encodeURIComponent(id)}`, { signal: controller.signal });
        if (controller.signal.aborted) return;
        const provider = providers.find((item) => item.providerId === current.providerId &&
          item.serviceName === current.service && item.service === title);
        if (!provider || current.status !== "confirmed" || current.id !== id) {
          setEditorError("This booking or service is no longer available to edit.");
          return;
        }
        initial = { mode: "book", providerId: provider.id, date: current.appointmentDate,
          time: current.startTime, customerName: current.customerName };
      } catch {
        if (!controller.signal.aborted) setEditorError("Could not load your appointment. Please try again.");
        return;
      }
    }
    setOriginal(initial);
    const active = resumed ? draft : initial;
    setAppointmentDrafts((current) => ({ ...current, [title]: active }));
    void loadAvailability(title, active, initial);
  };

  const refreshDrafts = useEffectEvent(() => {
    for (const [title, draft] of Object.entries(appointmentDrafts)) {
      void openEditor(title, draft, true);
    }
  });
  useEffect(() => {
    if (!resume || providersLoading) return;
    const frame = requestAnimationFrame(() => {
      refreshDrafts();
      // Consume the resume payload without remounting the editor we just restored.
      navigate(location.pathname + location.search + location.hash, {
        replace: true, state: { plannerKey: location.state?.plannerKey ?? location.key },
      });
    });
    return () => cancelAnimationFrame(frame);
  }, [resume, providersLoading, navigate, location]);

  const editAppointment = (title: string) => {
    const recommended = recommendedTimes[title] && recommendedDateTime(date, recommendedTimes[title].start);
    const details = confirmedAppointments[title] ?? recommended;
    const existing = Boolean(bookedServices[title]);
    const draft: AppointmentDraft = {
      mode: existing && !confirmedAppointments[title]?.appointmentId ? "existing" : "book",
      customerName: "",
      providerId: existing ? providerAssignments[title]?.providerId ?? ""
        : providers.find((provider) => provider.service === title)?.id ?? "",
      date: details?.date ?? "",
      time: existing ? details?.time ?? "" : "",
    };
    void openEditor(title, draft);
  };

  const updateDraft = (title: string, change: Partial<AppointmentDraft>) => {
    setEditorError("");
    const draft = { ...appointmentDrafts[title], ...change };
    if (change.mode || "providerId" in change || "date" in change) {
      if (change.mode) {
        draft.providerId = change.mode === "existing" ? providerAssignments[title]?.providerId ?? ""
          : providers.find((provider) => provider.service === title)?.id ?? "";
      }
      if (draft.mode === "book" || change.mode) draft.time = "";
      void loadAvailability(title, draft);
    }
    setAppointmentDrafts((current) => ({ ...current, [title]: draft }));
  };

  const closeEditor = (title: string) => {
    requests.current[title]?.abort();
    setAppointmentDrafts((current) => {
      const next = { ...current };
      delete next[title];
      return next;
    });
  };

  const confirmAppointment = async (title: string, draft: AppointmentDraft, clickedAt: number) => {
    const existingId = confirmedAppointments[title]?.appointmentId;
    if (submitting || (existingId && draft.mode !== "book") || (bookedServices[title] && !existingId && draft.mode !== "existing")) return;
    setEditorError("");
    const errors = appointmentErrors(title, draft, clickedAt);
    if (errors.length) {
      setEditorError(errors[0]);
      showValidationToast(errors);
      return;
    }

    const login = () => setPendingSave(title);
    if (loading) return;
    if (!user) return login();
    setSubmitting(title);
    try {
      const active = await checkSession();
      if (!active) {
        if (!pendingSave) return login();
        setEditorError("Unable to verify your session. Please try again.");
        return;
      }
      if (active.id !== user.id) {
        setEditorError("Your account changed. Please sign in again.");
        addToast({ type: "warning", title: "Account changed", message: "Review your account before confirming." });
        return;
      }
    } catch {
      setEditorError("Unable to verify your session. Please try again.");
      addToast({ type: "error", title: "Unable to verify your session", message: "Please try again." });
      return;
    } finally {
      setSubmitting(null);
    }

    let appointmentId: string | undefined;
    if (draft.mode === "book") {
      const provider = providers.find((item) => item.id === draft.providerId && item.service === title);
      const available = availability[title];
      const customerName = draft.customerName.trim();
      if (!provider || !customerName || available?.status !== "ready" || !available.slots.includes(draft.time)) return;

      setSubmitting(title);
      try {
        const details = {
          providerId: provider.providerId,
          service: provider.serviceName,
          appointmentDate: draft.date,
          startTime: draft.time,
        };
        if (existingId) {
          const updated = await updateAppointment(existingId, { ...details, customerName });
          if (updated.id !== existingId) throw new Error("Unexpected appointment");
          appointmentId = existingId;
          draft = { ...draft, date: updated.appointmentDate, time: updated.startTime };
        } else {
          appointmentId = await createAppointment({ ...details, customerName });
        }
      } catch (error) {
        const conflict = error instanceof ApiError && error.status === 409;
        setEditorError(conflict ? "This time is no longer available. Choose another slot."
          : existingId ? "We couldn't update your appointment. Check the details and try again."
          : "Unable to confirm booking. Check with the provider before trying again.");
        void loadAvailability(title, draft);
        return;
      } finally {
        setSubmitting(null);
      }
    }

    const old = confirmedAppointments[title];
    const changed = !bookedServices[title] || old?.date !== draft.date || old?.time !== draft.time ||
      (providerAssignments[title]?.providerId ?? "") !== draft.providerId;
    const nextConfirmed = { ...confirmedAppointments, [title]: { date: draft.date, time: draft.time, appointmentId } };
    const nextBooked = { ...bookedServices, [title]: true };
    const nextAssignments = { ...providerAssignments, [title]: { providerId: draft.providerId, slot: draft.time } };
    const nextReminders = changed ? { ...reminders, [title]: false } : reminders;
    const saved = persistPlan({
      ...currentPlan, confirmedAppointments: nextConfirmed, bookedServices: nextBooked,
      providerAssignments: nextAssignments, reminders: nextReminders,
    });
    if (!saved && !appointmentId) {
      setEditorError("Could not save the appointment in this browser. Please try again.");
      return;
    }
    if (!rememberAppointment(user.id, { service: title, ...nextConfirmed[title] })) {
      addToast({ type: "warning", title: "Appointment confirmed", message: "We couldn't update My Appointments in this browser." });
    }
    setConfirmedAppointments(nextConfirmed);
    setBookedServices(nextBooked);
    setProviderAssignments(nextAssignments);
    setReminders(nextReminders);
    if (!saved) {
      addToast({ type: "warning", title: existingId ? "Appointment updated" : "Appointment booked", message: "Save your plan before leaving. Do not book again." });
    } else {
      addToast({
        type: "success",
        title: bookedServices[title] ? "Your appointment has been updated." : appointmentId ? "Appointment booked!" : "Appointment confirmed!",
        message: "Your appointment details have been saved.",
      });
    }
    return true;
  };
  const resumeSave = async (title: string) => {
    try {
      if (bookedServices[title] && await confirmAppointment(title, appointmentDrafts[title], Date.now())) {
        closeEditor(title);
      }
    } finally {
      setPendingSave(null);
    }
  };
  const reminderDisabledReason = (title: string) => {
    if (!("Notification" in window)) return "This browser does not support notifications.";
    if (Notification.permission === "denied") return "Notifications are blocked in your browser settings.";
    if (!bookedServices[title]) return "Confirm this appointment to enable reminders.";
    if (appointmentErrors(title).length) return "Resolve the appointment scheduling errors to enable reminders.";
    const details = confirmedAppointments[title];
    const start = details && parseAppointmentDate(details.date, details.time);
    if (!start || start.getTime() <= now) return "Reminders are available for future appointments only.";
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
  const totalDuration = scheduledAppointments.reduce((total, appointment) => total + appointment.duration, 0);
  const readyMinutes = toMinutes(eventTime) - readyBeforeMinutes;
  const readyTime = date ? recommendedDateTime(date, readyMinutes) : null;
  const [readyHour, readyMinute] = (readyTime?.time ?? formatTime((readyMinutes % 1440 + 1440) % 1440)).split(":");
  const daysBefore = Math.ceil(-readyMinutes / 1440);

  return (
    <Page>
      <Navbar />
      {pendingSave && !submitting && <AuthModal
        loginMessage={bookedServices[pendingSave] ? "Log in to save your changes." : undefined}
        onClose={() => setPendingSave(null)}
        onAuthenticated={() => void resumeSave(pendingSave)}
      />}
      <ToastList toasts={toasts} onRemove={dismissToast} />

      <Container inert={Boolean(submitting)}>
        <Header>
          <HeroCopy>
          <Eyebrow>Your beauty journey</Eyebrow>

          <Title>Your special day,<br /><em>beautifully planned.</em></Title>

          <Description>
            Tell us about your special day and we'll organize
            your beauty appointments into one simple plan.
          </Description>
          </HeroCopy>
          <HeroImage><img src={heroPhoto} alt="Burgundy lipstick balanced against sculptural ivory ceramic" fetchPriority="high" /></HeroImage>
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
          <OccasionImage><img key={selectedEvent} src={(occasionImages[selectedEvent] ?? occasionImages.other).src} alt={(occasionImages[selectedEvent] ?? occasionImages.other).alt} loading="lazy" /></OccasionImage>
        </BeautySection>

        <BeautySection>
          <SectionLabel>02 — THE BIG DAY</SectionLabel>
          <SetupTitle>Save the date.</SetupTitle>

          <EventFields>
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
            <Field as="div" role="group" aria-label="Event starts at">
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
              <ReadyOptions role="group" aria-label="When would you like to be ready?">
                {[{ value: 30, label: "30 minutes" }, { value: 60, label: "1 hour" }, { value: 90, label: "1.5 hours" }, { value: 120, label: "2 hours" }].map((option) => (
                  <ReadyOption key={option.value} type="button" $selected={!customReadyBefore && readyBeforeMinutes === option.value} aria-pressed={!customReadyBefore && readyBeforeMinutes === option.value} onClick={() => {
                    setCustomReadyBefore(false);
                    setReadyBeforeMinutes(option.value);
                    setIsSaved(false);
                    notifyPlanChanged();
                  }}>
                    {option.label} before
                    {option.value === 60 && <span>Recommended</span>}
                  </ReadyOption>
                ))}
                <ReadyOption type="button" $selected={customReadyBefore} aria-pressed={customReadyBefore} onClick={() => setCustomReadyBefore(true)}>Custom time</ReadyOption>
              </ReadyOptions>
              {customReadyBefore && (
                <CustomMinutes>
                  <DateInput
                    id="ready-minutes"
                    type="number" required min="1" max="1440" step="1"
                    defaultValue={readyBeforeMinutes}
                    aria-describedby="ready-error"
                    onChange={({ currentTarget }) => {
                      if (!currentTarget.validity.valid) return;
                      setReadyBeforeMinutes(currentTarget.valueAsNumber);
                      setIsSaved(false);
                      notifyPlanChanged();
                    }}
                    onBlur={({ currentTarget }) => {
                      if (!currentTarget.validity.valid) currentTarget.value = String(readyBeforeMinutes);
                    }}
                  />
                  <label htmlFor="ready-minutes">minutes before the event</label>
                  <small id="ready-error" role="alert">Enter 1–1,440 whole minutes. The last valid time still applies.</small>
                </CustomMinutes>
              )}
              <ReadyPreview role="status" aria-atomic="true">
                <div>
                  <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
                    <circle cx="12" cy="12" r="10" />
                    <path d="M12 6v6l4 2" />
                  </svg>
                  Ready by
                </div>
                <strong>
                  {Number(readyHour) % 12 || 12}:{readyMinute} <span>{Number(readyHour) < 12 ? "AM" : "PM"}</span>
                  {daysBefore > 0 && <small> · {daysBefore === 1 ? "Previous day" : `${daysBefore} days earlier`}</small>}
                </strong>
                <small>We'll plan your beauty appointments around this time.</small>
              </ReadyPreview>
            </ReadyField>
          </EventFields>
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
              {date ? `${selectedEventName ? " · " : ""}${date}` : ""}
              {date ? ` · ${eventTime}` : ""}
            </EventLabel>
          </PlanHeader>

          <Section>
            {providersLoading && (
  <ScheduleNote>Loading beauty providers...</ScheduleNote>
)}

{providersError && (
  <ScheduleNote $error role="alert">
    {providersError}
  </ScheduleNote>
)}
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
                const editing = Boolean(bookedServices[title]);
                const booking = draft?.mode === "book";
                const options = draft ? providers.filter((provider) => provider.service === title) : [];
                const available = availability[title];
                const slots = booking && available?.status === "ready"
                  ? available.slots.filter((time) => `${draft.date} ${time}` > salonClock.format(now) && !appointmentErrors(title, { ...draft, time }).length)
                  : [];
                const shownDate = bookedServices[title] ? confirmedAppointments[title]?.date : start ? recommendedDateTime(date, recommendedTimes[title].start)?.date : undefined;
                const warning = shownDate ? rangeWarning(title, shownDate) : "";
                const reminderReason = reminderDisabledReason(title);
                const validConfirmed = Boolean(bookedServices[title] && appointmentErrors(title).length === 0);
                const draftErrors = draft ? appointmentErrors(title, draft) : [];
                const previousStart = index > 0 ? displayedStart(timelineAppointments[index - 1].title) : null;
                const showDay = !previousStart || !start || start.toDateString() !== previousStart.toDateString();
                return <Fragment key={title}>
                {showDay && <DayHeading>{start ? start.toLocaleDateString(undefined, { weekday: "long", year: "numeric", month: "long", day: "numeric" }) : "Choose an event date"}</DayHeading>}
                <TimelineItem key={appointment.title} $index={index}>
                  <Time>
                    {start && end ? <>{formatTime(start.getHours() * 60 + start.getMinutes())}<br />– {formatTime(end.getHours() * 60 + end.getMinutes())}{start.toDateString() !== end.toDateString() ? " (next day)" : ""}</> : "—"}
                  </Time>

                  <TimelineLine />

                  <Appointment>
                    <AppointmentTitle>
                      {appointment.title}
                    </AppointmentTitle>
                    <AppointmentDescription>{validConfirmed ? <><span className="confirmation-check" aria-hidden="true">✓</span> Confirmed</> : bookedServices[title] ? "Needs reconfirmation" : recommendationsUnavailable ? "No suitable time found" : "Recommended"}</AppointmentDescription>
                    {bookedServices[title] && !validConfirmed && <ScheduleNote $warning>⚠ Needs reconfirmation. Previously confirmed: {confirmedAppointments[title]?.date} {confirmedAppointments[title]?.time}</ScheduleNote>}

                    {editing ? (
                      <AppointmentDetails>
                        {appointment.provider ? `${appointment.provider.name} · ${appointment.provider.serviceName}` : "No preferred provider"}
                        <br />
                        {confirmedAppointments[title]?.date} · {confirmedAppointments[title]?.time} · {appointment.duration} min · {appointment.provider ? `€${appointment.provider.price}` : "Price unavailable"}
                      </AppointmentDetails>
                    ) : <>
                      <AppointmentDescription>{appointment.description} · {appointment.duration} min</AppointmentDescription>
                      <AppointmentDescription>
                        {appointment.provider ? `${appointment.provider.name} · €${appointment.provider.price}` : "No preferred provider"}
                      </AppointmentDescription>
                    </>}
                    {!warning && !(validConfirmed && recommendedDaysBefore[title].max === 0) && <AppointmentDescription>
                      Recommended: {recommendedDaysBefore[title].max === 0 ? "event day" : `${recommendedDaysBefore[title].min}–${recommendedDaysBefore[title].max} days before the event`}
                    </AppointmentDescription>}
                    {warning && <ScheduleNote $warning>⚠ {warning}</ScheduleNote>}
                    {editing && appointmentErrors(title).map((error) => (
                      <ScheduleNote key={error} $error role="alert">{error}</ScheduleNote>
                    ))}
                    {draft && !pendingSave && <EditAppointmentModal
                      title={title} editing={editing} draft={draft} original={original}
                      providers={options} providersError={providersError}
                      status={available?.status} slots={slots}
                      errors={draftErrors} warning={rangeWarning(title, draft.date)}
                      error={editorError} busy={Boolean(submitting)} loading={loading || providersLoading}
                      onChange={(change) => updateDraft(title, change)}
                      onRetry={() => original ? void loadAvailability(title, draft) : void openEditor(title, draft)}
                      onClose={() => closeEditor(title)}
                      onSave={() => confirmAppointment(title, draft, Date.now())}
                    />}
                    <ReminderButton
                      type="button"
                      $enabled={Boolean(reminders[appointment.title])}
                      disabled={
                        !reminders[appointment.title] && Boolean(reminderReason)
                      }
                      onClick={() =>
                        void toggleReminder(appointment.title, Date.now())
                      }
                    >
                      {reminders[appointment.title]
                        ? "🔔 Reminder set"
                        : "🔔 Remind me"}
                    </ReminderButton>
                    <BookingButton type="button" $booked={false} disabled={providersLoading}
                      aria-haspopup="dialog" onClick={() => editAppointment(title)}>
                      {editing ? <>
                        <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" style={{ verticalAlign: "middle" }}>
                          <path d="M4 16 16 4a2.83 2.83 0 0 1 4 4L8 20l-5 1zM14 6l4 4" />
                        </svg> Edit appointment
                      </> : "Add appointment"}
                    </BookingButton>
                    {reminderReason && !reminders[title] && <AppointmentDescription>{reminderReason}</AppointmentDescription>}
                    {index === 0 && <ReminderInfo><summary>About reminders</summary><p>Browser reminders are not guaranteed when the browser or application is closed.</p></ReminderInfo>}
                  </Appointment>
                </TimelineItem>
                {breakMinutes !== null && breakMinutes >= 0 && <BreakSeparator><span>{breakMinutes >= 60 ? `${Math.floor(breakMinutes / 60)}h${breakMinutes % 60 ? ` ${breakMinutes % 60}min` : ""} free time` : `${breakMinutes} min · travel & preparation`}</span></BreakSeparator>}
                </Fragment>;
              })}
            </Timeline>
          </Section>
        </Plan>

        <BeautySummary knownPrices={knownPrices} appointmentCount={scheduledAppointments.length} bookedCount={bookedCount} totalDuration={totalDuration} readyTime={readyTime} isPlanReady={isPlanReady} isSaved={isSaved} onSave={savePlan} />
      </Container>
    </Page>
  );
}

export default BeautyPlan;
