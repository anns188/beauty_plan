import { useLocation, useNavigate } from "react-router-dom";
import { useAuth, rememberAppointment } from "../AuthContext";
import { Fragment, useEffectEvent, useCallback, useEffect, useMemo, useRef, useState } from "react";
import Navbar from "../components/Navbar";
import heroPhoto from "../assets/beautyplan-hero.jpg";
import weddingPhoto from "../assets/beautyplan-wedding.jpg";
import promPhoto from "../assets/beautyplan-prom.jpg";
import birthdayPhoto from "../assets/beautyplan-birthday.jpg";
import otherPhoto from "../assets/beautyplan-other.jpg";
import { ToastList, useToasts } from "../components/Toast";
import BeautySummary from "./beautyPlan/BeautySummary";
import { loadSavedPlan, saveStoredPlan } from "./beautyPlan/storage";
import type { ProviderAssignments, SavedPlan } from "./beautyPlan/storage";
import type { AppointmentDraft, ConfirmedAppointment } from "../types/appointment";
import { ApiError } from "../api/apiClient";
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
  ProviderControls,
  ProviderSelect,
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

function BeautyPlan() {
  const { user, loading, checkSession } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const resume = location.state as {
    plan: SavedPlan; drafts: Record<string, AppointmentDraft>; isSaved: boolean;
  } | null;
  const [providers, setProviders] = useState<Provider[]>([]);
  const [providersLoading, setProvidersLoading] = useState(true);
  const [providersError, setProvidersError] = useState("");
  const [availability, setAvailability] = useState<Record<string, Availability | undefined>>({});
  const [submitting, setSubmitting] = useState<string | null>(null);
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
  const [savedPlan, setSavedPlan] = useState(() => resume?.plan ?? loadSavedPlan());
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
  const [isSaved, setIsSaved] = useState(resume?.isSaved ?? Boolean(savedPlan));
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
    if (saveStoredPlan(plan)) {
      setSavedPlan(plan);
      setIsSaved(true);
      return true;
    }
    setIsSaved(false);
    addToast({ type: "error", title: "Unable to save your plan", message: "Something went wrong. Please try again." });
    return false;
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
  const loadAvailability = async (title: string, draft: AppointmentDraft) => {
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
      const slots = result.availableSlots;
      if (!Array.isArray(slots) || result.providerId !== provider.providerId ||
          result.date !== draft.date || result.service !== provider.serviceName) {
        throw new Error("Unexpected availability response");
      }
      const saved = confirmedAppointments[title];
      if (saved?.appointmentId && saved.date === draft.date &&
          providerAssignments[title]?.providerId === draft.providerId && !slots.includes(saved.time)) {
        slots.push(saved.time);
        slots.sort();
      }
      setAvailability((current) => ({ ...current, [title]: { status: "ready", slots } }));
    } catch {
      if (!controller.signal.aborted) {
        setAvailability((current) => ({ ...current, [title]: { status: "error" } }));
      }
    }
  };

  const refreshDrafts = useEffectEvent(() => {
    for (const [title, draft] of Object.entries(appointmentDrafts)) {
      void loadAvailability(title, draft);
    }
  });
  useEffect(() => {
    if (!resume || providersLoading) return;
    const frame = requestAnimationFrame(() => {
      refreshDrafts();
      navigate(location.pathname + location.search + location.hash, { replace: true, state: null });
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
    setAppointmentDrafts((current) => ({ ...current, [title]: draft }));
    void loadAvailability(title, draft);
  };

  const updateDraft = (title: string, change: Partial<AppointmentDraft>) => {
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

  const returnState = { plan: currentPlan(), drafts: appointmentDrafts, isSaved };
  const confirmAppointment = async (title: string, draft: AppointmentDraft, clickedAt: number) => {
    const existingId = confirmedAppointments[title]?.appointmentId;
    if (submitting || (existingId && draft.mode !== "book")) return;
    const errors = appointmentErrors(title, draft, clickedAt);
    if (errors.length) {
      showValidationToast(errors);
      return;
    }

    const login = () => navigate("/login", {
      state: { from: location.pathname + location.search + location.hash, resume: returnState },
    });
    if (loading) return;
    if (!user) return login();
    setSubmitting(title);
    try {
      const active = await checkSession();
      if (!active) return login();
      if (active.id !== user.id) {
        addToast({ type: "warning", title: "Account changed", message: "Review your account before confirming." });
        return;
      }
    } catch {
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
      if (!provider || (!existingId && !customerName) || available?.status !== "ready" || !available.slots.includes(draft.time)) return;

      setSubmitting(title);
      try {
        const details = {
          providerId: provider.providerId,
          service: provider.serviceName,
          appointmentDate: draft.date,
          startTime: draft.time,
        };
        appointmentId = existingId
          ? (await updateAppointment(existingId, customerName ? { ...details, customerName } : details)).id
          : await createAppointment({ ...details, customerName });
      } catch (error) {
        const conflict = error instanceof ApiError && error.status === 409;
        addToast({
          type: "error",
          title: conflict ? "Time no longer available" : "Unable to confirm booking",
          message: conflict ? "Choose another available time." : "Check with the provider before trying again.",
        });
        updateDraft(title, { time: "" });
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
      ...currentPlan(), confirmedAppointments: nextConfirmed, bookedServices: nextBooked,
      providerAssignments: nextAssignments, reminders: nextReminders,
    });
    if (!saved && !appointmentId) return;
    if (!rememberAppointment(user.id, { service: title, ...nextConfirmed[title] })) {
      addToast({ type: "warning", title: "Appointment confirmed", message: "We couldn't update My Appointments in this browser." });
    }
    setConfirmedAppointments(nextConfirmed);
    setBookedServices(nextBooked);
    setProviderAssignments(nextAssignments);
    setReminders(nextReminders);
    closeEditor(title);
    if (appointmentId) void loadAvailability(title, draft);
    if (!saved) {
      addToast({ type: "warning", title: existingId ? "Appointment updated" : "Appointment booked", message: "Save your plan before leaving. Do not book again." });
    } else {
      addToast({
        type: "success",
        title: existingId ? "Appointment updated!" : appointmentId ? "Appointment booked!" : bookedServices[title] ? "Appointment updated!" : "Appointment confirmed!",
        message: "Your appointment details have been saved.",
      });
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
  const readyTime = date ? recommendedDateTime(date, toMinutes(eventTime) - readyBeforeMinutes) : null;

  return (
    <Page>
      <Navbar resume={returnState} />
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
                const editingBooking = Boolean(confirmedAppointments[title]?.appointmentId);
                const booking = draft?.mode === "book";
                const options = draft ? providers.filter((provider) => provider.service === title) : [];
                const available = availability[title];
                const slots = booking && available?.status === "ready"
                  ? available.slots.filter((time) => (parseAppointmentDate(draft.date, time)?.getTime() ?? 0) > now)
                  : [];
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
                    {draft && <AppointmentDescription><strong>Editing appointment — Unsaved changes</strong></AppointmentDescription>}
                    {draft && bookedServices[title] && confirmedAppointments[title] && <AppointmentDescription>Previously confirmed: {confirmedAppointments[title].date} at {confirmedAppointments[title].time}</AppointmentDescription>}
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
                    {!draft && warning && <ScheduleNote $warning>⚠ {warning}</ScheduleNote>}

                    {draft && <ProviderControls>
                      <label>
                        Appointment type
                        <ProviderSelect disabled={editingBooking} value={draft.mode} onChange={(event) =>
                          updateDraft(title, { mode: event.target.value === "book" ? "book" : "existing" })
                        }>
                          <option value="book">Book through BeautyPlan</option>
                          <option value="existing">I already have an appointment</option>
                        </ProviderSelect>
                      </label>
                      <label>
                        {booking ? "Provider and service" : "Provider (optional)"}
                        <ProviderSelect required={booking} value={draft.providerId}
                          onChange={(event) => updateDraft(title, { providerId: event.target.value })}>
                          <option value="">{booking ? "Choose a provider and service" : "No preferred provider"}</option>
                          {options.map((provider) => (
                            <option key={provider.id} value={provider.id}>
                              {provider.name} · {provider.serviceName} · €{provider.price}
                            </option>
                          ))}
                        </ProviderSelect>
                      </label>
                      {booking && !providersLoading && !providersError && !options.length &&
                        <ScheduleNote role="status">No providers offer this service yet.</ScheduleNote>}
                      {booking && <label>
                        Customer name {editingBooking && "(leave blank to keep current name)"}
                        <DateInput type="text" autoComplete="name" required={!editingBooking} value={draft.customerName}
                          onChange={(event) => updateDraft(title, { customerName: event.target.value })} />
                      </label>}
                      <label>
                        Appointment date
                        <DateInput type="date" required value={draft.date} aria-invalid={dateInvalid}
                          onChange={(event) => updateDraft(title, { date: event.target.value })} />
                      </label>
                      {!booking ? <label>
                        Appointment time
                        <DateInput type="time" required value={draft.time} aria-invalid={timeInvalid}
                          onChange={(event) => updateDraft(title, { time: event.target.value })} />
                      </label> : draft.providerId && draft.date && (
                        available?.status === "loading" ? <ScheduleNote role="status">Loading available times...</ScheduleNote>
                        : available?.status === "error" ? <ScheduleNote $warning role="alert">
                          Unable to load available times.
                          <BookingButton type="button" $booked={false} onClick={() => void loadAvailability(title, draft)}>Retry</BookingButton>
                        </ScheduleNote>
                        : slots.length ? <label>
                          Available times
                          <ProviderSelect required value={slots.includes(draft.time) ? draft.time : ""} aria-invalid={timeInvalid}
                            onChange={(event) => updateDraft(title, { time: event.target.value })}>
                            <option value="">Choose a time</option>
                            {slots.map((slot) => <option key={slot} value={slot}>{slot}</option>)}
                          </ProviderSelect>
                        </label> : <ScheduleNote role="status">No available appointments for this date.</ScheduleNote>
                      )}
                    </ProviderControls>}

                    {(draft ? draftErrors.filter((error) => draft.time || error !== "Enter a valid appointment time.") : bookedServices[title] ? appointmentErrors(title) : []).map((error) => (
                      <ScheduleNote key={error} $error role="alert">⛔ {error}</ScheduleNote>
                    ))}
                    {draft && rangeWarning(title, draft.date) && <ScheduleNote $warning>⚠ {rangeWarning(title, draft.date)}</ScheduleNote>}

                    {!draft && <ReminderButton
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
                    </ReminderButton>}
                    {draft ? <>
                      <BookingButton type="button" $booked={false}
                        disabled={loading || Boolean(submitting) || (booking && ((!editingBooking && !draft.customerName.trim()) || !slots.includes(draft.time) || draftErrors.length > 0))}
                        aria-disabled={loading || draftErrors.length > 0 || Boolean(submitting)}
                        onClick={() => void confirmAppointment(title, draft, Date.now())}>
                        {submitting === title ? (editingBooking ? "Saving..." : "Booking...") : editingBooking ? "Save changes" : booking ? "Book appointment" : "Confirm existing appointment"}
                      </BookingButton>
                      <BookingButton type="button" $booked={false} disabled={Boolean(submitting)} onClick={() => {
                        closeEditor(title);
                        addToast({ type: "info", title: "Editing cancelled", message: "Your saved appointment remains unchanged." });
                      }}>Cancel editing</BookingButton>
                    </> : (
                      <BookingButton type="button" $booked={Boolean(bookedServices[title])}
                        onClick={() => editAppointment(title)}>
                        {bookedServices[title] ? "✎ Edit" : "Add appointment"}
                      </BookingButton>
                    )}
                    {!draft && reminderReason && !reminders[title] && <AppointmentDescription>{reminderReason}</AppointmentDescription>}
                    {!draft && index === 0 && <ReminderInfo><summary>About reminders</summary><p>Browser reminders are not guaranteed when the browser or application is closed.</p></ReminderInfo>}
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
