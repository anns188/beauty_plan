import styled, { keyframes } from "styled-components";

const fadeIn = keyframes`from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); }`;
const checkIn = keyframes`from { opacity: 0; transform: scale(.7); } to { opacity: 1; transform: scale(1); }`;

const Page = styled.div`
  min-height: 100vh;
  background: var(--brand-background);
  color: var(--brand-text);
`;

const Container = styled.main`
  max-width: 1100px;
  margin: 0 auto;
  padding: 70px 40px 100px;

  @media (max-width: 600px) { padding: 48px 18px 70px; }
`;

const Header = styled.div`
  display: grid;
  grid-template-columns: 1.12fr .88fr;
  align-items: center;
  gap: clamp(24px, 5vw, 64px);
  margin: 0 auto 52px;
  @media (max-width: 700px) { grid-template-columns: 1fr; gap: 26px; }
`;

const HeroCopy = styled.div`
  text-align: left;
  animation: ${fadeIn} .6s ease both;
  @media (prefers-reduced-motion: reduce) { animation: none; }
`;

const HeroImage = styled.div`
  position: relative;
  overflow: hidden;
  aspect-ratio: 4 / 5;
  max-height: 510px;
  border-radius: 2px 120px 2px 2px;
  background: var(--brand-selected);
  img { width: 100%; height: 100%; display: block; object-fit: cover; transition: transform .6s ease; }
  small { position: absolute; right: 12px; bottom: 12px; padding: 4px 7px; border-radius: 6px; color: var(--brand-text); background: var(--brand-background); font-size: 10px; }
  &:hover img { transform: scale(1.035); }
  @media (max-width: 700px) { width: min(100%, 480px); max-height: 360px; justify-self: center; aspect-ratio: 4 / 3; border-radius: 2px 80px 2px 2px; }
  @media (prefers-reduced-motion: reduce) { img { transition: none; } &:hover img { transform: none; } }
`;

const Eyebrow = styled.p`
  font-size: 13px;
  letter-spacing: 2px;
  text-transform: uppercase;
  color: var(--brand-secondary);
  font-weight: 600;
  margin-bottom: 18px;
`;

const Title = styled.h1`
  color: var(--brand-text);
  font-family: "Cormorant Garamond", Georgia, serif;
  font-size: clamp(48px, 7vw, 76px);
  font-weight: 400;
  line-height: 1.02;
  letter-spacing: -1.5px;
  margin: 0 0 22px;
  em { color: var(--brand-primary); font-weight: 400; }
`;

const Description = styled.p`
  color: var(--brand-secondary);
  font-size: 18px;
  line-height: 1.6;
  max-width: 590px;
  margin: 0;
`;

const Section = styled.section`
  background: var(--brand-selected);
  border-radius: var(--radius-card);
  padding: 35px;
  margin-bottom: 25px;
`;

const SectionTitle = styled.h2`
  font-size: 22px;
  margin: 0 0 25px;
`;

const BeautySection = styled.section`
  background: var(--brand-card);
  border-top: var(--border-subtle);
  border-radius: 0;
  padding: 38px;
  margin-bottom: 22px;
  color: var(--brand-text);
  animation: ${fadeIn} .55s ease both;

  input:focus-visible, select:focus-visible {
    outline: 2px solid var(--brand-primary);
    outline-offset: 2px;
  }

  @media (max-width: 600px) { padding: 26px 20px; }
  @media (prefers-reduced-motion: reduce) { animation: none; }
`;

const OccasionImage = styled.div`
  margin-top: 16px;
  width: 100%;
  height: 120px;
  overflow: hidden;
  border-radius: 16px;
  background: var(--brand-lemon);
  img { display: block; width: 100%; height: 100%; object-fit: cover; object-position: center 38%; animation: ${fadeIn} .4s ease both; transition: transform .6s ease; }
  &:hover img { transform: scale(1.035); }
  @media (prefers-reduced-motion: reduce) { img { animation: none; transition: none; } &:hover img { transform: none; } }
`;

const SectionLabel = styled.p`
  margin: 0 0 10px;
  color: var(--brand-primary);
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 1.8px;
`;

const SetupTitle = styled.h2`
  margin: 0 0 24px;
  color: var(--brand-text);
  font: 400 clamp(30px, 4vw, 38px)/1.1 "Cormorant Garamond", Georgia, serif;
`;

const EventGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12px;

  @media (max-width: 800px) {
    grid-template-columns: repeat(2, 1fr);
  }
`;

const EventButton = styled.button<{ $selected: boolean }>`
  position: relative;
  border: 1px solid ${({ $selected }) => ($selected ? "var(--brand-primary)" : "var(--brand-border)")};
  background: ${({ $selected }) => ($selected ? "var(--brand-hover)" : "var(--brand-selected)")};
  box-shadow: ${({ $selected }) => ($selected ? "inset 0 0 0 1px var(--brand-primary)" : "none")};
  color: ${({ $selected }) => ($selected ? "var(--brand-background)" : "var(--brand-text)")};
  border-radius: 18px;
  padding: 22px 12px;
  cursor: pointer;
  font: inherit;
  font-size: 14px;
  transition: border-color 0.2s ease, background 0.2s ease, transform 0.2s ease;
  &:hover { border-color: var(--brand-primary); transform: translateY(-2px); }
  &:focus-visible { outline: 2px solid var(--brand-primary); outline-offset: 3px; }
  > span { position: absolute; top: 10px; right: 12px; color: var(--brand-background); font-weight: 700; animation: ${checkIn} .3s ease both; }
  &[aria-pressed="true"] svg { color: var(--brand-background); }
  @media (prefers-reduced-motion: reduce) { transition: none; &:hover { transform: none; } > span { animation: none; } }
`;

const EventIcon = styled.div`
  color: var(--brand-primary);
  line-height: 0;
  margin-bottom: 12px;
  svg { width: 30px; height: 30px; }
`;

const DateInput = styled.input`
  width: 100%;
  max-width: 350px;

  padding: 16px 18px;

  border: 1px solid var(--brand-border);
  border-radius: 15px;

  font-size: 16px;
  color: var(--brand-text);
  background: var(--brand-background);

  outline: none;

  &:focus {
    border-color: var(--brand-primary);
  }

  &[aria-invalid="true"] {
    border: 2px solid var(--status-error-border);
  }
`;

const Plan = styled.div`
  margin-top: 30px;
`;

const PlanHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;

  margin-bottom: 25px;

  @media (max-width: 600px) {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }
`;

const PlanTitle = styled.h2`
  margin: 0;
  color: var(--brand-text);
  font-family: Georgia, "Times New Roman", serif;
  font-size: clamp(28px, 3vw, 34px);
  font-weight: 500;
  letter-spacing: -0.8px;
  line-height: 1.15;
`;

const ScheduleFields = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 20px;
  align-items: start;

  input {
    box-sizing: border-box;
    width: 100%;
    max-width: none;
  }

  @media (max-width: 600px) {
    grid-template-columns: 1fr;
  }
`;

const ReadyField = styled.div`
  grid-column: 1 / -1;
  display: flex;
  flex-direction: column;
  gap: 12px;
  color: var(--brand-secondary);
  font-size: 14px;
  small { color: var(--brand-secondary); font-size: 13px; }
`;

const ReadyOptions = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
`;

const ReadyOption = styled.button<{ $selected: boolean }>`
  min-height: 44px;
  padding: 10px 15px;
  border: 1px solid ${({ $selected }) => ($selected ? "var(--brand-primary)" : "var(--brand-border)")};
  border-radius: 20px;
  background: ${({ $selected }) => ($selected ? "var(--brand-primary)" : "var(--brand-card)")};
  color: ${({ $selected }) => ($selected ? "var(--brand-background)" : "var(--brand-text)")};
  font: inherit;
  cursor: pointer;
  transition: border-color 0.2s ease, background 0.2s ease;
  &:hover { border-color: var(--brand-primary); }
  &:focus-visible { outline: 2px solid var(--brand-primary); outline-offset: 3px; }
`;

const ProviderControls = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
  margin-top: 14px;

  input {
    box-sizing: border-box;
    max-width: none;
    padding: 10px 12px;
    font: inherit;
    font-size: 13px;
  }

  label {
    display: flex;
    flex-direction: column;
    gap: 6px;
    color: var(--brand-secondary);
    font-size: 12px;
  }

  @media (max-width: 600px) {
    grid-template-columns: 1fr;
  }
`;

const ProviderSelect = styled.select`
  width: 100%;
  padding: 10px 12px;
  border: 1px solid var(--brand-border);
  border-radius: 12px;
  background: var(--brand-background);
  color: var(--brand-text);
  font: inherit;
  font-size: 13px;

  &:focus {
    outline: 1px solid var(--brand-primary);
  }

  &:disabled {
    opacity: 0.55;
  }
`;

const TimePicker = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;

  @media (max-width: 400px) {
    select { min-width: 0; flex: 1; padding: 16px 8px; }
  }
`;

const TimeSelect = styled.select`
  min-width: 84px;
  padding: 16px 18px;
  border: 1px solid var(--brand-border);
  border-radius: 15px;
  background: var(--brand-background);
  color: var(--brand-text);
  font: inherit;
  font-size: 16px;

  &:focus {
    outline: none;
    border-color: var(--brand-primary);
  }
`;

const Field = styled.label`
  display: flex;
  flex-direction: column;
  gap: 9px;
  color: var(--brand-secondary);
  font-size: 14px;
`;

const ServiceGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;

  @media (max-width: 600px) {
    grid-template-columns: 1fr;
  }
`;

const ServiceButton = styled.button<{ $selected: boolean }>`
  position: relative;
  padding: 20px;
  border: 1px solid ${({ $selected }) => ($selected ? "var(--brand-primary)" : "var(--brand-border)")};
  border-radius: 18px;
  background: ${({ $selected }) => ($selected ? "var(--brand-background)" : "var(--brand-selected)")};
  box-shadow: ${({ $selected }) => ($selected ? "inset 0 0 0 1px var(--brand-primary)" : "none")};
  color: ${({ $selected }) => ($selected ? "var(--brand-primary)" : "var(--brand-text)")};
  text-align: left;
  cursor: pointer;
  font: inherit;
  transition: border-color 0.2s ease, background 0.2s ease, transform 0.2s ease;
  &:hover { border-color: var(--brand-primary); transform: translateY(-2px); }
  &:focus-visible { outline: 2px solid var(--brand-primary); outline-offset: 3px; }
  .selection-check { position: absolute; top: 10px; right: 14px; color: var(--brand-primary); font-weight: 700; animation: ${checkIn} .3s ease both; }
  @media (prefers-reduced-motion: reduce) { transition: none; &:hover { transform: none; } .selection-check { animation: none; } }

  strong,
  span {
    display: block;
  }

  strong { font-size: 16px; }

  span {
    margin-top: 5px;
    color: var(--brand-secondary);
    font-size: 13px;
  }
`;

const ScheduleNote = styled.p<{ $warning?: boolean; $error?: boolean }>`
  margin: 0 0 20px;
  color: ${({ $warning, $error }) => ($error ? "var(--status-error)" : $warning ? "var(--status-warning)" : "var(--brand-secondary)")};
  font-size: ${({ $warning, $error }) => ($warning || $error ? "16px" : "14px")};
  font-weight: ${({ $warning, $error }) => ($warning || $error ? 600 : 400)};
  line-height: 1.5;
`;

const EventLabel = styled.span`
  color: var(--brand-secondary);
  font-size: 14px;
`;

const Timeline = styled.div`
  display: flex;
  flex-direction: column;
`;

const Milestones = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
  margin-bottom: 24px;

  @media (max-width: 480px) { grid-template-columns: 1fr; }
`;

const MilestoneCard = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 16px;
  border: 1px solid var(--brand-border);
  border-radius: 16px;
  background: var(--brand-background);
  color: var(--brand-primary);

  > span { font-size: 25px; color: var(--brand-primary); }
  div { display: flex; flex-wrap: wrap; align-items: baseline; gap: 4px 10px; }
  small { font-size: 13px; color: var(--brand-secondary); }
  strong { font-family: Georgia, "Times New Roman", serif; font-size: 20px; }
`;

const DayHeading = styled.div`
  margin: 16px 0 12px;
  color: var(--brand-secondary);
  font-size: 13px;
  font-weight: 600;
`;

const BreakSeparator = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 0 0 12px 110px;
  color: var(--brand-secondary);
  font-size: 12px;

  &::before, &::after { content: ""; height: 1px; background: var(--brand-border); flex: 1; }
  span { white-space: nowrap; background: var(--brand-selected); color: var(--brand-primary); padding: 4px 9px; border-radius: 12px; }
  @media (max-width: 480px) { margin-left: 0; }
`;

const ReminderInfo = styled.details`
  margin-top: 8px;
  color: var(--brand-secondary);
  font-size: 12px;
  summary { cursor: pointer; text-decoration: underline; }
  p { max-width: 360px; line-height: 1.5; }
`;

const TimelineItem = styled.div<{ $index?: number }>`
  display: grid;
  grid-template-columns: 80px 25px 1fr;
  gap: 15px;
  min-height: 0;
  animation: ${fadeIn} .4s ease both;
  animation-delay: ${({ $index = 0 }) => Math.min($index, 5) * 65}ms;
  @media (prefers-reduced-motion: reduce) { animation: none; }
`;

const Time = styled.div`
  color: var(--brand-primary);
  font-size: 14px;
  font-weight: 600;
  padding-top: 5px;
`;

const TimelineLine = styled.div`
  position: relative;

  &::before {
    content: "";
    position: absolute;

    width: 11px;
    height: 11px;

    background: var(--brand-primary);
    border-radius: 50%;

    top: 7px;
    left: 2px;
  }

  &::after {
    content: "";

    position: absolute;

    width: 1px;
    height: 100%;

    background: var(--brand-border);

    left: 7px;
    top: 18px;
  }
`;

const Appointment = styled.div`
  padding-bottom: 14px;
  text-align: left;
`;

const ReminderButton = styled.button<{ $enabled: boolean }>`
  min-height: 44px;
  margin-top: 10px;
  padding: 7px 12px;
  border: 1px solid ${({ $enabled }) => ($enabled ? "var(--brand-primary)" : "var(--brand-border)")};
  border-radius: 18px;
  background: ${({ $enabled }) => ($enabled ? "var(--brand-soft)" : "var(--brand-card)")};
  color: var(--brand-secondary);
  font: inherit;
  font-size: 12px;
  cursor: pointer;
  &:focus-visible { outline: 2px solid var(--brand-primary); outline-offset: 3px; }

  &:disabled {
    cursor: not-allowed;
    opacity: 0.55;
  }
`;

const BookingButton = styled.button<{ $booked: boolean }>`
  min-height: 44px;
  margin: 10px 0 0 8px;
  padding: 7px 12px;
  border: 1px solid ${({ $booked }) => ($booked ? "var(--status-success-border)" : "var(--brand-border)")};
  border-radius: 18px;
  background: ${({ $booked }) => ($booked ? "var(--status-success-background)" : "var(--brand-card)")};
  color: var(--brand-secondary);
  font: inherit;
  font-size: 12px;
  cursor: pointer;
  &:focus-visible { outline: 2px solid var(--brand-primary); outline-offset: 3px; }

  &:disabled, &[aria-disabled="true"] {
    background: var(--status-disabled-background);
    border-color: var(--status-disabled-border);
    color: var(--status-disabled-text);
    cursor: not-allowed;
  }
`;

const AppointmentTitle = styled.h3`
  margin: 0 0 5px;
  font-size: 17px;
`;

const AppointmentDescription = styled.p`
  margin: 0;
  color: var(--brand-secondary);
  font-size: 14px;
  .confirmation-check { display: inline-block; color: var(--status-success); animation: ${checkIn} .35s ease both; }
  @media (prefers-reduced-motion: reduce) { .confirmation-check { animation: none; } }
`;

const Summary = styled.div`
  margin-top: 20px;

  background: var(--brand-primary);
  color: var(--brand-background);

  border-radius: 25px;
  padding: 30px;

  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: 20px;

  @media (max-width: 600px) {
    flex-direction: column;
    align-items: stretch;
  }
`;

const SummaryText = styled.div`
  progress {
    width: 100%;
    max-width: none;
    height: 8px;
    margin-top: 12px;
    accent-color: var(--brand-selected);
  }

  h3 {
    margin: 0 0 8px;
    font-size: 21px;
    color: var(--brand-background);
  }

  p {
    margin: 0;
    color: var(--brand-background);
    font-size: 14px;
  }
`;

const SummaryMetrics = styled.div`
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 10px;
  margin: 20px 0;

  > div { padding: 14px; border-radius: 14px; background: var(--brand-hover); }
  span, strong { display: block; }
  span { color: var(--brand-background); font-size: 13px; margin-bottom: 6px; }
  strong { color: var(--brand-background); font-size: 15px; font-weight: 600; }

  @media (max-width: 700px) { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  @media (max-width: 350px) { grid-template-columns: 1fr; }
`;

const Ready = styled.button<{ $ready: boolean }>`
  padding: 12px 18px;
  border: 0;
  border-radius: 20px;
  background: ${({ $ready }) => ($ready ? "var(--brand-primary)" : "var(--brand-secondary)")};
  color: var(--brand-card);
  font: inherit;
  font-size: 13px;
  cursor: ${({ $ready }) => ($ready ? "pointer" : "default")};

  &:disabled {
    cursor: not-allowed;
    opacity: 0.55;
  }
`;

const SummaryActions = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  span { color: var(--brand-soft); font-size: 13px; }

  @media (max-width: 600px) {
    flex-wrap: wrap;
  }
`;

const SaveButton = styled.button`
  width: 100%;
  padding: 12px 18px;
  border: 1px solid var(--brand-border);
  border-radius: 20px;
  background: var(--brand-selected);
  color: var(--brand-primary);
  font: inherit;
  font-size: 13px;
  cursor: pointer;

  &:hover { background: var(--brand-background); }
  &:focus-visible { outline: 2px solid var(--brand-background); outline-offset: 3px; }

  &:disabled {
    cursor: not-allowed;
    opacity: 0.55;
  }
`;

export { Page, Container, Header, HeroCopy, HeroImage, OccasionImage, Eyebrow, Title, Description, Section, SectionTitle, BeautySection, SectionLabel, SetupTitle, EventGrid, EventButton, EventIcon, DateInput, Plan, PlanHeader, PlanTitle, ScheduleFields, ReadyField, ReadyOptions, ReadyOption, ProviderControls, ProviderSelect, TimePicker, TimeSelect, Field, ServiceGrid, ServiceButton, ScheduleNote, EventLabel, Timeline, TimelineItem, Time, TimelineLine, Appointment, ReminderButton, BookingButton, AppointmentTitle, AppointmentDescription, Summary, SummaryText, SummaryMetrics, Ready, SummaryActions, SaveButton, Milestones, MilestoneCard, DayHeading, BreakSeparator, ReminderInfo };
