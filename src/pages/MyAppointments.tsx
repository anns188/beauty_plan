import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import styled from "styled-components";
import { useAuth, readAppointments, type Entry } from "../AuthContext";
import { request } from "../api/apiClient";
import { fetchProviders } from "../api/providers.api";
import Navbar from "../components/Navbar";
import type { ApiAppointment, AppointmentDraft } from "../types/appointment";
import type { ApiProvider } from "../types/provider";
import { formatDuration, parseAppointmentDate, toMinutes } from "./beautyPlan/scheduling";
import { loadSavedPlan } from "./beautyPlan/storage";

const Agenda = styled.main`
  width: min(940px, 100% - 40px);
  margin: clamp(28px, 5vw, 56px) auto 80px;
  text-align: left;
  color: var(--brand-primary);
  font: 15px/1.5 var(--sans);
  font-variant-numeric: lining-nums tabular-nums;
  nav { font-size: 13px; color: var(--brand-secondary); }
  nav span { margin: 0 10px; color: var(--brand-border); }
  header { margin: 28px 0 36px; }
  h1 { font: 500 clamp(40px, 6.5vw, 68px)/1 var(--heading); margin: 0 0 12px; }
  header p { color: var(--brand-secondary); font-size: 16px; }
  :focus-visible { outline: 2px solid var(--brand-primary); outline-offset: 4px; }
  > small { display: block; margin-top: 24px; color: var(--brand-secondary); }
`;

const Tabs = styled.div`
  display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap;
  border-bottom: var(--border-subtle); margin-bottom: 24px;
  [role="tablist"] { display: flex; gap: clamp(14px, 4vw, 38px); }
  a {
    display: inline-flex; align-items: center; min-height: 44px; gap: 5px;
    color: var(--brand-secondary); font-size: 14px; text-decoration: none;
  }
  a:hover { color: var(--brand-primary); }
  button {
    background: none; border: 0; padding: 12px 0; cursor: pointer;
    color: var(--brand-secondary); font: 500 clamp(13px, 3.6vw, 15px)/1.4 var(--sans);
    border-bottom: 2px solid transparent; margin-bottom: -1px;
  }
  button[aria-selected="true"], button:hover { color: var(--brand-primary); }
  button[aria-selected="true"] { border-color: currentColor; }
`;

const Card = styled.article`
  display: grid; grid-template-columns: 92px minmax(0, 1fr) auto;
  align-items: center; gap: 16px 28px;
  padding: 24px 28px; margin-top: 16px;
  background: color-mix(in srgb, var(--brand-card) 62%, white);
  border: 1px solid rgb(83 27 36 / 10%); border-radius: 24px;
  box-shadow: 0 5px 24px rgb(83 27 36 / 4%); overflow-wrap: anywhere;
  @media (hover: hover) {
    &:hover { box-shadow: 0 7px 30px rgb(83 27 36 / 7%); }
  }
  @media (prefers-reduced-motion: no-preference) { transition: box-shadow 240ms ease; }
  h2 { font: 600 32px/1.1 var(--heading); margin: 4px 0; }
  p { font-size: 14px; color: var(--brand-secondary); }
  small { font: 600 11px/1.4 var(--sans); text-transform: uppercase; letter-spacing: 1.6px; }
  footer { display: grid; justify-items: end; gap: 6px; }
  footer span {
    padding: 4px 12px; border-radius: 20px; font-size: 13px;
    background: var(--brand-background); text-transform: capitalize;
  }
  footer span[data-confirmed="true"] {
    display: inline-flex; align-items: center; gap: 6px; padding: 0 6px;
    font-size: 12px; color: var(--status-success); background: transparent;
    &::before { content: ""; width: 5px; height: 5px; border-radius: 50%; background: currentColor; }
  }
  @media (max-width: 680px) {
    grid-template-columns: 70px minmax(0, 1fr); gap: 16px;
    padding: 18px 16px; border-radius: var(--radius-card);
    h2 { font-size: 27px; }
    footer { grid-column: 1 / -1; display: flex; align-items: center; flex-wrap: wrap; }
  }
`;

const Actions = styled.div`
  display: flex; margin-left: auto;
  a {
    display: grid; place-items: center; position: relative;
    width: 44px; height: 44px; border-radius: 50%;
    color: var(--brand-secondary); text-decoration: none;
    &:hover, &:focus-visible { color: var(--brand-primary); background: var(--brand-background); }
    &:focus-visible { outline: 2px solid var(--brand-primary); outline-offset: 1px; }
    &:hover::after, &:focus-visible::after {
      content: attr(aria-label); position: absolute; bottom: 100%; right: 0;
      padding: 5px 10px; border-radius: 8px; white-space: nowrap;
      font-size: 12px; color: var(--brand-card); background: var(--brand-primary);
      pointer-events: none;
    }
  }
  svg { width: 18px; height: 18px; fill: none; stroke: currentColor; stroke-width: 1.6; stroke-linecap: round; stroke-linejoin: round; }
`;

const Calendar = styled.time`
  display: grid; text-align: center; border: var(--border-subtle);
  border-radius: 15px; overflow: hidden; padding-bottom: 8px;
  font-size: 12px; background: var(--brand-card);
  span {
    color: var(--brand-card); background: var(--brand-primary);
    padding: 5px 0; text-transform: uppercase; letter-spacing: 2px;
  }
  strong { font: 600 38px/1.15 var(--heading); padding-top: 4px; }
`;

const Details = styled.div`
  display: flex; align-items: center; flex-wrap: wrap; gap: 4px 12px;
  margin-top: 12px; font-size: 14px;
  time { display: inline-flex; align-items: center; gap: 6px; font-weight: 500; }
  span::before { content: "·"; margin-right: 12px; }
`;

const Empty = styled.section`
  text-align: center; padding: clamp(36px, 7vw, 76px) 0;
  h2 { font: 500 36px/1.1 var(--heading); margin: 18px 0 10px; }
  p { margin: 0 auto 24px; max-width: 370px; color: var(--brand-secondary); }
`;

const tabs = ["Upcoming", "Past", "All"] as const;

function formatPrice(price: number, currency: string) {
  if (!/^[a-z]{3}$/i.test(currency)) return currency ? price + " " + currency : String(price);
  return price.toLocaleString("en-US", { style: "currency", currency, minimumFractionDigits: 0 });
}

export default function MyAppointments() {
  const { user } = useAuth();
  return user ? <AccountAgenda key={user.id} userId={user.id} /> : null;
}

function AccountAgenda({ userId }: { userId: string }) {
  const [entries] = useState(() => {
    try {
      return readAppointments(userId);
    } catch {
      return undefined;
    }
  });
  const [plan] = useState(loadSavedPlan);
  const [providers, setProviders] = useState<ApiProvider[]>([]);
  const [bookings, setBookings] = useState<Record<string, ApiAppointment>>({});
  const [tab, setTab] = useState<typeof tabs[number]>("Upcoming");
  const [now, setNow] = useState(Date.now);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 60000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!entries?.length) return;
    const controller = new AbortController();
    const { signal } = controller;
    // Only enrich this account's saved entries. The local list also works offline.
    void fetchProviders().then(data => {
      if (!signal.aborted) setProviders(data);
    }).catch(() => {});
    for (const { appointmentId: id } of entries) {
      if (!id) continue;
      void request<ApiAppointment>(`/appointments/${encodeURIComponent(id)}`, { signal }).then(booking => {
        if (!signal.aborted && booking.id === id) {
          setBookings(current => ({ ...current, [id]: booking }));
        }
      }).catch(() => {});
    }
    return () => controller.abort();
  }, [entries]);

  function details(entry: Entry) {
    const category = entry.service;
    const booking = entry.appointmentId ? bookings[entry.appointmentId] : undefined;
    const date = booking?.appointmentDate ?? entry.date;
    const time = booking?.startTime ?? entry.time;
    const start = parseAppointmentDate(date, time);
    const saved = plan?.confirmedAppointments?.[category];
    const inPlan = plan?.bookedServices?.[category] && saved && saved.appointmentId === entry.appointmentId
      && saved.date === entry.date && saved.time === entry.time
      && (!plan.selectedServices || plan.selectedServices.includes(category));
    const assignment = inPlan ? plan.providerAssignments?.[category]?.providerId : undefined;
    const salon = booking ? providers.find(item => item.id === booking.providerId)
      : providers.find(item => item.services.some(service => `${item.id}:${service.name}` === assignment));
    const service = salon?.services.find(item => booking ? item.name === booking.service : `${salon.id}:${item.name}` === assignment);
    const duration = booking?.endTime ? toMinutes(booking.endTime) - toMinutes(time) : service?.durationMinutes;
    const upcoming = start && start.getTime() >= now;
    const canManage = upcoming && inPlan && (!entry.appointmentId || booking?.status === "confirmed");
    const draft: AppointmentDraft = {
      mode: booking ? "book" : "existing", date, time,
      providerId: booking ? `${booking.providerId}:${booking.service}` : assignment ?? "",
      customerName: booking?.customerName ?? "",
    };
    return { entry, category, date, time, start, upcoming, booking, salon, service, duration, canManage, draft };
  }

  const visible = entries?.map(details)
    .filter(item => tab === "All" || item.upcoming === (tab === "Upcoming"))
    .sort((a, b) => ((a.start?.getTime() ?? 0) - (b.start?.getTime() ?? 0)) * (tab === "Past" ? -1 : 1));

  return <div>
    <Navbar />
    <Agenda>
      <nav aria-label="Breadcrumb">My Account<span>/</span><strong aria-current="page">My Appointments</strong></nav>
      <header>
        <h1>Your beauty agenda.</h1>
        <p>A little time for yourself, all in one place.</p>
      </header>
      <Tabs>
        <div role="tablist" aria-label="Filter appointments">
          {tabs.map((label, index) => <button key={label} type="button" role="tab" id={`filter-${index}`}
            aria-selected={tab === label} aria-controls="agenda" tabIndex={tab === label ? 0 : -1}
            onClick={() => setTab(label)}
            onKeyDown={event => {
              const next = { ArrowLeft: (index + tabs.length - 1) % tabs.length, ArrowRight: (index + 1) % tabs.length,
                Home: 0, End: tabs.length - 1 }[event.key];
              if (next === undefined) return;
              event.preventDefault();
              setTab(tabs[next]);
              document.getElementById(`filter-${next}`)?.focus();
            }}>{label}</button>)}
        </div>
        <Link to="/beauty-plan" state={{ newPlan: true }}><span aria-hidden="true">+</span> New plan</Link>
      </Tabs>
      <div id="agenda" role="tabpanel" aria-labelledby={`filter-${tabs.indexOf(tab)}`} tabIndex={0}>
        {!visible ? <p role="alert">We couldn't read your saved appointments.</p>
          : !visible.length ? <Empty>
            <svg aria-hidden="true" width="64" height="64" viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
              <rect x="7" y="14" width="46" height="42" rx="9" />
              <path d="M18 8v12M42 8v12M7 26h46M30 47s-9-5-9-10a5 5 0 0 1 9-3 5 5 0 0 1 9 3c0 5-9 10-9 10Z" />
            </svg>
            <h2>{!entries?.length ? "Your agenda is waiting." : tab === "Past" ? "No past appointments." : "Nothing coming up."}</h2>
            <p>{tab === "Past" && entries?.length ? "Your appointments will appear here after their start time."
              : "Create a beauty plan to bring your next appointments together here."}</p>
          </Empty>
          : visible.map(({ entry, category, date, time, start, booking, salon, service, duration, canManage, draft }) => {
            const name = booking?.service ?? service?.name ?? category;
            return <Card key={entry.appointmentId ?? category}>
              <Calendar dateTime={date}>
                {start ? <>
                  <span>{start.toLocaleDateString("en", { month: "short" })}</span>
                  <strong>{start.getDate()}</strong>
                  {start.getFullYear()}
                </> : date}
              </Calendar>
              <div>
                {name !== category && <small>{category}</small>}
                <h2>{name}</h2>
                {salon && <p>{salon.name}</p>}
                <Details>
                  <time dateTime={`${date}T${time}`}>
                    <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
                      <circle cx="10" cy="10" r="8" /><path d="M10 5v5l3 2" />
                    </svg>
                    {start && start.toLocaleDateString("en", { weekday: "short" })} {time}
                  </time>
                  {duration !== undefined && duration > 0 && <span>{formatDuration(duration)}</span>}
                  {service && Number.isFinite(service.price) && <span>{formatPrice(service.price, service.currency)}</span>}
                </Details>
              </div>
              {(booking?.status || canManage) && <footer>
                {booking?.status && <span data-confirmed={booking.status === "confirmed"}>{booking.status}</span>}
                {canManage && <Actions>
                  <Link to="/beauty-plan" aria-label="Edit appointment" state={{ plan, drafts: { [category]: draft }, isSaved: true }}>
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d="m4 16 13-13a2.83 2.83 0 0 1 4 4L8 20l-5 1 1-5Zm10-10 4 4" />
                    </svg>
                  </Link>
                  <Link to="/beauty-plan" state={{ plan, drafts: {}, isSaved: true }} aria-label={plan?.reminders[category] ? "Manage reminder in plan" : "Set reminder in plan"}>
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M18 9a6 6 0 0 0-12 0c0 6-2.5 6-2.5 8h17C20.5 15 18 15 18 9ZM10 20a2.2 2.2 0 0 0 4 0M12 3V2" />
                    </svg>
                  </Link>
                </Actions>}
              </footer>}
            </Card>;
          })}
      </div>
      {!!entries?.length && <small>Appointments saved for your account in this browser.</small>}
    </Agenda>
  </div>;
}
