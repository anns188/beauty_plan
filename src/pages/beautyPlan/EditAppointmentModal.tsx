import { useId, useLayoutEffect, useRef, useState } from "react";
import styled, { keyframes } from "styled-components";
import type { AppointmentDraft } from "../../types/appointment";
import type { Provider } from "../../types/provider";
import { DateInput, ProviderControls, ProviderSelect, ReadyOption, ReadyOptions, ScheduleNote } from "../BeautyPlan.styles";

const enter = keyframes`
  from { opacity: 0; transform: translateY(14px); }
  to { opacity: 1; transform: translateY(0); }
`;

const Dialog = styled.dialog`
  box-sizing: border-box;
  width: min(540px, 94vw);
  max-height: 90dvh;
  margin: auto;
  padding: 28px;
  border: 0;
  border-radius: 24px;
  background: var(--brand-card);
  color: var(--brand-primary);
  font: 14px/1.45 var(--sans);
  font-variant-numeric: lining-nums tabular-nums;
  overscroll-behavior: contain;
  animation: ${enter} 180ms ease-out;
  &[data-closing="true"] { animation: none; opacity: 0; transform: translateY(12px); transition: 140ms ease-in; }
  &::backdrop { background: rgb(45 19 24 / 40%); }
  h2 { font: 600 32px/1.1 var(--heading); margin: 0 24px 6px 0; }
  p { margin: 6px 0; }
  button, input, select { font-family: var(--sans); font-variant-numeric: lining-nums tabular-nums; }
  button { cursor: pointer; color: inherit; }
  button:disabled { opacity: .55; cursor: not-allowed; }
  button[aria-pressed="true"] { color: var(--brand-background); }
  :focus-visible { outline: 2px solid var(--brand-primary); outline-offset: 2px; }
  > button:first-child {
    position: absolute; right: 12px; top: 14px; width: 44px; height: 44px;
    background: transparent; border: 0; font-size: 24px;
  }
  fieldset { margin: 16px 0 0; padding: 0; border: 0; min-width: 0; }
  legend { padding: 0; margin-bottom: 8px; }
  fieldset button { padding: 6px 12px; min-height: 38px; }
  @media (max-width: 600px) {
    margin: auto 0 0;
    max-width: none;
    width: 100%;
    border-radius: 22px 22px 0 0;
    padding: 22px 18px calc(18px + env(safe-area-inset-bottom));
    h2 { font-size: 28px; }
  }
  @media (prefers-reduced-motion: reduce) { animation: none; }
`;

const Fields = styled(ProviderControls)`
  margin-top: 20px;
  label { min-width: 0; font-size: 14px; }
  label:first-child, label:nth-child(2) { grid-column: 1 / -1; }
  input, select { box-sizing: border-box; min-width: 0; height: 44px; font-size: 16px; }
`;

const Actions = styled.footer`
  display: flex;
  gap: 10px;
  margin-top: 22px;
  button {
    flex: 1; min-height: 44px; padding: 8px; font-size: 14px;
    background: transparent; border: 1px solid var(--brand-primary); border-radius: 24px;
  }
  button:last-child { flex: 1.5; background: var(--brand-primary); color: var(--brand-background); }
`;

type Props = {
  title: string;
  editing: boolean;
  draft: AppointmentDraft;
  original?: AppointmentDraft;
  providers: Provider[];
  providersError: string;
  status?: "loading" | "ready" | "error";
  slots: string[];
  errors: string[];
  warning: string;
  error: string;
  busy: boolean;
  loading: boolean;
  onChange: (change: Partial<AppointmentDraft>) => void;
  onRetry: () => void;
  onClose: () => void;
  onSave: () => Promise<boolean | void>;
};

const SalonTrigger = styled(ProviderSelect)`
  && {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 6px;
    height: 44px;
    padding-right: 4px;
    font-size: 16px;
    color: var(--brand-text);
  }
  span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  svg { flex: none; }
  &:focus-visible { outline: 2px solid var(--brand-primary); outline-offset: 2px; }
`;

const fadeIn = keyframes`
  from { opacity: 0; }
  to { opacity: 1; }
`;

const SalonMenu = styled.div`
  position: fixed;
  inset: auto;
  box-sizing: border-box;
  margin: 0;
  padding: 6px;
  overflow-y: auto;
  overscroll-behavior: contain;
  border: 1px solid var(--brand-border);
  border-radius: 16px;
  background: var(--brand-card);
  box-shadow: 0 8px 24px rgb(53 24 20 / 12%);
  color: var(--brand-primary);
  font: 15px/1.4 var(--sans);
  [role="option"] {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    padding: 11px 12px;
    cursor: pointer;
    overflow-wrap: anywhere;
    border-radius: 10px;
    transition: background-color 140ms ease;
  }
  [role="option"] + [role="option"] { margin-top: 3px; }
  [aria-selected="true"] { background: color-mix(in srgb, var(--brand-primary) 9%, transparent); }
  [role="option"]:hover { background: color-mix(in srgb, var(--brand-primary) 13%, transparent); }
  [data-active="true"] { outline: 1px solid var(--brand-primary); outline-offset: -1px; }
  @media (prefers-reduced-motion: no-preference) { animation: ${fadeIn} 140ms ease-out; }
`;

function SalonSelect({ providers, provider, required, disabled, onSelect }: {
  providers: Provider[];
  provider?: Provider;
  required: boolean;
  disabled: boolean;
  onSelect: (value: string) => void;
}) {
  const id = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<number | null>(null);
  const open = active !== null && !disabled;
  const options = [
    { id: "", label: required ? "Choose a salon and service" : "No preferred provider" },
    ...providers.map((item) => ({ id: item.id, label: `${item.name} · ${item.serviceName}` })),
  ];
  const selected = Math.max(0, options.findIndex((item) => item.id === provider?.id));

  useLayoutEffect(() => {
    if (!open) return;
    const button = trigger.current!;
    const list = menu.current!;
    const position = () => {
      const rect = button.getBoundingClientRect();
      const bounds = button.closest("dialog")?.getBoundingClientRect();
      if (bounds && (rect.bottom <= bounds.top || rect.top >= bounds.bottom)) {
        setActive(null);
        return;
      }
      list.style.width = `${rect.width}px`;
      const below = window.innerHeight - rect.bottom - 14;
      const above = rect.top - 14;
      const flip = below < Math.min(list.scrollHeight + 2, 280) && above > below;
      list.style.left = `${rect.left}px`;
      list.style.maxHeight = `${Math.min(280, flip ? above : below)}px`;
      list.style.top = flip ? "auto" : `${rect.bottom + 6}px`;
      list.style.bottom = flip ? `${window.innerHeight - rect.top + 6}px` : "auto";
    };
    const dismiss = (event: Event) => {
      const path = event.composedPath();
      if (!path.includes(button.parentElement!) && !path.includes(list)) setActive(null);
    };
    list.showPopover();
    position();
    window.addEventListener("resize", position);
    window.addEventListener("scroll", position, true);
    document.addEventListener("pointerdown", dismiss, true);
    document.addEventListener("focusin", dismiss);
    return () => {
      list.hidePopover();
      window.removeEventListener("resize", position);
      window.removeEventListener("scroll", position, true);
      document.removeEventListener("pointerdown", dismiss, true);
      document.removeEventListener("focusin", dismiss);
    };
  }, [open]);

  useLayoutEffect(() => {
    if (open && active !== null) menu.current?.children[active]?.scrollIntoView({ block: "nearest" });
  }, [active, open]);

  const choose = (index: number) => {
    setActive(null);
    trigger.current?.focus({ preventScroll: true });
    if (index !== selected) onSelect(options[index].id);
  };

  return <>
    <label htmlFor={id}>
      <span id={`${id}-label`}>Beauty salon and service{!required && " (optional)"}</span>
      <SalonTrigger as="button" type="button" id={id} ref={trigger} disabled={disabled}
        role="combobox" aria-expanded={open} aria-required={required} aria-labelledby={`${id}-label`}
        aria-controls={`${id}-menu`} aria-activedescendant={open ? `${id}-${active}` : undefined}
        onClick={(event) => {
          event.currentTarget.focus({ preventScroll: true });
          setActive(open ? null : selected);
        }}
        onKeyDown={(event) => {
          switch (event.key) {
            case "ArrowDown": setActive(active === null ? selected : Math.min(active + 1, options.length - 1)); break;
            case "ArrowUp": setActive(active === null ? selected : Math.max(active - 1, 0)); break;
            case "Home": setActive(0); break;
            case "End": setActive(options.length - 1); break;
            case "Enter":
            case " ":
              if (active === null) setActive(selected);
              else choose(active);
              break;
            case "Escape":
              if (!open) return;
              event.stopPropagation();
              setActive(null);
              break;
            case "Tab": setActive(null); return;
            default: return;
          }
          event.preventDefault();
        }}>
        <span>{options[selected].label}</span>
        <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
          <path d="m2 4 4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      </SalonTrigger>
      {provider && <span aria-live="polite">€{provider.price} · {provider.duration} min</span>}
    </label>
    <SalonMenu ref={menu} popover="manual" role="listbox" id={`${id}-menu`} aria-labelledby={`${id}-label`}>
      {options.map((item, index) => (
        <div role="option" key={item.id} id={`${id}-${index}`} aria-selected={selected === index}
          data-active={active === index && selected !== index}
          onMouseDown={(event) => event.preventDefault()} onClick={() => choose(index)}>
          {item.label}{selected === index && <span aria-hidden="true">✓</span>}
        </div>
      ))}
    </SalonMenu>
  </>;
}

export default function EditAppointmentModal({
  title, editing, draft, original, providers, providersError, status, slots,
  errors, warning, error, busy, loading, onChange, onRetry, onClose, onSave,
}: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [closing, setClosing] = useState(false);
  useLayoutEffect(() => {
    const node = dialog.current!;
    node.showModal();
    return () => node.close();
  }, []);

  const booking = draft.mode === "book";
  const provider = providers.find((item) => item.id === draft.providerId);
  const changed = original && (draft.providerId !== original.providerId || draft.date !== original.date ||
    draft.time !== original.time || draft.mode !== original.mode || draft.customerName.trim() !== original.customerName.trim());
  const disabled = !original || busy || loading || closing || (editing && !changed) || errors.length > 0 ||
    (booking && (!provider || !draft.customerName.trim() || status !== "ready" || !slots.includes(draft.time)));
  const close = () => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return onClose();
    setClosing(true);
    window.setTimeout(onClose, 150);
  };
  const cancel = () => {
    if (busy || closing || (changed && !window.confirm("Discard your unsaved changes?"))) return;
    close();
  };

  return (
    <Dialog ref={dialog} aria-labelledby="appointment-heading" aria-describedby="appointment-subtitle"
      data-closing={closing} onCancel={(event) => { event.preventDefault(); cancel(); }}
      onClick={(event) => {
        if (event.target !== event.currentTarget) return;
        const rect = event.currentTarget.getBoundingClientRect();
        if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) cancel();
      }}>
      <button type="button" aria-label="Close appointment editor" disabled={busy} onClick={cancel}>×</button>
      <h2 id="appointment-heading">{editing ? "Edit your appointment" : "Add appointment"}</h2>
      <p id="appointment-subtitle">{editing ? `Make changes to your ${title} appointment.` : title}</p>
      <form onSubmit={async (event) => {
        event.preventDefault();
        if (!disabled && await onSave()) close();
      }}>
        {!original ? (error ? <button type="button" onClick={onRetry}>Retry</button> : <p role="status">Loading appointment…</p>) : <>
          <Fields inert={busy || closing}>
            <label>Appointment type
              <ProviderSelect value={draft.mode} disabled={editing}
                onChange={(event) => onChange({ mode: event.target.value as AppointmentDraft["mode"] })}>
                <option value="book">Book with a provider</option>
                <option value="existing">I already have an appointment</option>
              </ProviderSelect>
            </label>
            <SalonSelect providers={providers} provider={provider} required={booking} disabled={busy || closing}
              onSelect={(providerId) => onChange({ providerId })} />
            {booking && <label>Customer name
              <DateInput required autoComplete="name" value={draft.customerName} onChange={(event) => onChange({ customerName: event.target.value })} />
            </label>}
            <label>Appointment date
              <DateInput required type="date" value={draft.date} onChange={(event) => onChange({ date: event.target.value })} />
            </label>
            {!booking && <label>Appointment time
              <DateInput required type="time" value={draft.time} onChange={(event) => onChange({ time: event.target.value })} />
            </label>}
          </Fields>
          {booking && !providers.length && <p role="status">{providersError || "No salons offer this service right now."}</p>}
          {booking && provider && draft.date && <fieldset disabled={busy || closing}>
            <legend>Available times</legend>
            {status === "loading" && <p role="status">Checking availability…</p>}
            {status === "error" && <p role="alert">Could not load times. <button type="button" onClick={onRetry}>Retry</button></p>}
            {status === "ready" && (!slots.length ? <p role="status">No available times fit your plan. Try another date or salon.</p> :
              <ReadyOptions>{slots.map((time) => (
                <ReadyOption type="button" key={time} $selected={time === draft.time} aria-pressed={time === draft.time}
                  onClick={() => onChange({ time })}>{time}</ReadyOption>
              ))}</ReadyOptions>)}
            {status === "ready" && draft.time && !slots.includes(draft.time) && !errors.length &&
              <p role="alert">{draft.time} is unavailable. Select another time.</p>}
          </fieldset>}
          {warning && <ScheduleNote $warning>{warning}</ScheduleNote>}
          {errors.filter((message) => draft.time || message !== "Enter a valid appointment time.").map((message) =>
            <ScheduleNote key={message} $error role="alert">{message}</ScheduleNote>)}
        </>}
        {error && <ScheduleNote $error role="alert">{error}</ScheduleNote>}
        <Actions>
          <button type="button" disabled={busy} onClick={cancel}>Cancel</button>
          <button type="submit" disabled={disabled}>{busy ? "Saving…" : editing ? "Save changes" : booking ? "Book appointment" : "Confirm existing appointment"}</button>
        </Actions>
      </form>
    </Dialog>
  );
}
