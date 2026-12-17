import styled from "styled-components";

const Page = styled.div`
  min-height: 100vh;
  background: #faf7f4;
  color: #2b2424;
`;

const Container = styled.main`
  max-width: 1100px;
  margin: 0 auto;
  padding: 70px 40px 100px;

  @media (max-width: 600px) { padding: 48px 18px 70px; }
`;

const Header = styled.div`
  margin: 0 auto 52px;
  text-align: center;
`;

const Eyebrow = styled.p`
  font-size: 13px;
  letter-spacing: 2px;
  text-transform: uppercase;
  color: #755858;
  font-weight: 600;
  margin-bottom: 18px;
`;

const Title = styled.h1`
  color: #392d2c;
  font-family: "Cormorant Garamond", Georgia, serif;
  font-size: clamp(48px, 7vw, 76px);
  font-weight: 400;
  line-height: 1.02;
  letter-spacing: -1.5px;
  margin: 0 0 22px;
  em { color: #b1848b; font-weight: 400; }
`;

const Description = styled.p`
  color: #5f5353;
  font-size: 18px;
  line-height: 1.6;
  max-width: 590px;
  margin: 0 auto;
`;

const Section = styled.section`
  background: white;
  border-radius: 28px;
  padding: 35px;
  margin-bottom: 25px;
`;

const SectionTitle = styled.h2`
  font-size: 22px;
  margin: 0 0 25px;
`;

const BeautySection = styled.section`
  background: #fff;
  border: 1px solid #e9ded8;
  border-radius: 28px;
  padding: 38px;
  margin-bottom: 22px;
  color: #392d2c;

  input:focus-visible, select:focus-visible {
    outline: 2px solid #916970;
    outline-offset: 2px;
  }

  @media (max-width: 600px) { padding: 26px 20px; border-radius: 22px; }
`;

const SectionLabel = styled.p`
  margin: 0 0 10px;
  color: #916970;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 1.8px;
`;

const SetupTitle = styled.h2`
  margin: 0 0 24px;
  color: #392d2c;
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
  border: 1px solid ${({ $selected }) => ($selected ? "#b1848b" : "#e9ded8")};
  background: ${({ $selected }) => ($selected ? "#f3e4e5" : "#fff")};
  color: #392d2c;
  border-radius: 18px;
  padding: 22px 12px;
  cursor: pointer;
  font: inherit;
  font-size: 14px;
  transition: border-color 0.2s ease, background 0.2s ease, transform 0.2s ease;
  &:hover { border-color: #b1848b; transform: translateY(-2px); }
  &:focus-visible { outline: 2px solid #916970; outline-offset: 3px; }
  > span { position: absolute; top: 10px; right: 12px; color: #825b62; font-weight: 700; }
`;

const EventIcon = styled.div`
  color: #a5747c;
  line-height: 0;
  margin-bottom: 12px;
`;

const DateInput = styled.input`
  width: 100%;
  max-width: 350px;

  padding: 16px 18px;

  border: 1px solid #e8dedb;
  border-radius: 15px;

  font-size: 16px;
  color: #2b2424;
  background: #faf7f4;

  outline: none;

  &:focus {
    border-color: #c28f91;
  }

  &[aria-invalid="true"] {
    border: 2px solid #a63f43;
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
  color: #2b2424;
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
  color: #5f5353;
  font-size: 14px;
  small { color: #755858; font-size: 13px; }
`;

const ReadyOptions = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
`;

const ReadyOption = styled.button<{ $selected: boolean }>`
  padding: 10px 15px;
  border: 1px solid ${({ $selected }) => ($selected ? "#b1848b" : "#e9ded8")};
  border-radius: 20px;
  background: ${({ $selected }) => ($selected ? "#f3e4e5" : "#fff")};
  color: #392d2c;
  font: inherit;
  cursor: pointer;
  transition: border-color 0.2s ease, background 0.2s ease;
  &:hover { border-color: #b1848b; }
  &:focus-visible { outline: 2px solid #916970; outline-offset: 3px; }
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
    color: #5f5353;
    font-size: 12px;
  }

  @media (max-width: 600px) {
    grid-template-columns: 1fr;
  }
`;

const ProviderSelect = styled.select`
  width: 100%;
  padding: 10px 12px;
  border: 1px solid #e8dedb;
  border-radius: 12px;
  background: #faf7f4;
  color: #2b2424;
  font: inherit;
  font-size: 13px;

  &:focus {
    outline: 1px solid #c28f91;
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
  border: 1px solid #e8dedb;
  border-radius: 15px;
  background: #faf7f4;
  color: #2b2424;
  font: inherit;
  font-size: 16px;

  &:focus {
    outline: none;
    border-color: #c28f91;
  }
`;

const Field = styled.label`
  display: flex;
  flex-direction: column;
  gap: 9px;
  color: #5f5353;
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
  border: 1px solid ${({ $selected }) => ($selected ? "#b1848b" : "#e9ded8")};
  border-radius: 18px;
  background: ${({ $selected }) => ($selected ? "#f3e4e5" : "#fff")};
  color: #392d2c;
  text-align: left;
  cursor: pointer;
  font: inherit;
  transition: border-color 0.2s ease, background 0.2s ease, transform 0.2s ease;
  &:hover { border-color: #b1848b; transform: translateY(-2px); }
  &:focus-visible { outline: 2px solid #916970; outline-offset: 3px; }
  .selection-check { position: absolute; top: 10px; right: 14px; color: #825b62; font-weight: 700; }

  strong,
  span {
    display: block;
  }

  span {
    margin-top: 5px;
    color: #5f5353;
    font-size: 13px;
  }
`;

const ScheduleNote = styled.p<{ $warning?: boolean; $error?: boolean }>`
  margin: 0 0 20px;
  color: ${({ $warning, $error }) => ($error ? "#842f35" : $warning ? "#80520e" : "#5f5353")};
  font-size: ${({ $warning, $error }) => ($warning || $error ? "16px" : "14px")};
  font-weight: ${({ $warning, $error }) => ($warning || $error ? 600 : 400)};
  line-height: 1.5;
`;

const EventLabel = styled.span`
  color: #755858;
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
  border: 1px solid #ead9d5;
  border-radius: 16px;
  background: #faf7f4;
  color: #5f4145;

  > span { font-size: 25px; color: #a56f76; }
  div { display: flex; flex-wrap: wrap; align-items: baseline; gap: 4px 10px; }
  small { font-size: 13px; color: #5f5353; }
  strong { font-family: Georgia, "Times New Roman", serif; font-size: 20px; }
`;

const DayHeading = styled.div`
  margin: 16px 0 12px;
  color: #755858;
  font-size: 13px;
  font-weight: 600;
`;

const BreakSeparator = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 0 0 12px 110px;
  color: #755858;
  font-size: 12px;

  &::before, &::after { content: ""; height: 1px; background: #ead9d5; flex: 1; }
  span { white-space: nowrap; }
  @media (max-width: 480px) { margin-left: 0; }
`;

const ReminderInfo = styled.details`
  margin-top: 8px;
  color: #5f5353;
  font-size: 12px;
  summary { cursor: pointer; text-decoration: underline; }
  p { max-width: 360px; line-height: 1.5; }
`;

const TimelineItem = styled.div`
  display: grid;
  grid-template-columns: 80px 25px 1fr;
  gap: 15px;
  min-height: 0;
`;

const Time = styled.div`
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

    background: #c28f91;
    border-radius: 50%;

    top: 7px;
    left: 2px;
  }

  &::after {
    content: "";

    position: absolute;

    width: 1px;
    height: 100%;

    background: #ead9d5;

    left: 7px;
    top: 18px;
  }
`;

const Appointment = styled.div`
  padding-bottom: 14px;
  text-align: left;
`;

const ReminderButton = styled.button<{ $enabled: boolean }>`
  margin-top: 10px;
  padding: 7px 12px;
  border: 1px solid ${({ $enabled }) => ($enabled ? "#c28f91" : "#e8dedb")};
  border-radius: 18px;
  background: ${({ $enabled }) => ($enabled ? "#f5e6e5" : "white")};
  color: #5f5353;
  font: inherit;
  font-size: 12px;
  cursor: pointer;

  &:disabled {
    cursor: not-allowed;
    opacity: 0.55;
  }
`;

const BookingButton = styled.button<{ $booked: boolean }>`
  margin: 10px 0 0 8px;
  padding: 7px 12px;
  border: 1px solid ${({ $booked }) => ($booked ? "#b6c8b2" : "#e8dedb")};
  border-radius: 18px;
  background: ${({ $booked }) => ($booked ? "#eef4ec" : "white")};
  color: #5f5353;
  font: inherit;
  font-size: 12px;
  cursor: pointer;

  &:disabled, &[aria-disabled="true"] {
    background: #e2e0df;
    border-color: #c9c5c3;
    color: #5f5b5a;
    cursor: not-allowed;
  }
`;

const AppointmentTitle = styled.h3`
  margin: 0 0 5px;
  font-size: 17px;
`;

const AppointmentDescription = styled.p`
  margin: 0;
  color: #5f5353;
  font-size: 14px;
`;

const Summary = styled.div`
  margin-top: 20px;

  background: #2b2424;
  color: white;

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
    accent-color: #c28f91;
  }

  h3 {
    margin: 0 0 8px;
    font-size: 21px;
  }

  p {
    margin: 0;
    color: #d8caca;
    font-size: 14px;
  }
`;

const SummaryMetrics = styled.div`
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 10px;
  margin: 20px 0;

  > div { padding: 14px; border: 1px solid #625352; border-radius: 14px; background: #3b3030; }
  span, strong { display: block; }
  span { color: #e4d9d7; font-size: 12px; margin-bottom: 6px; }
  strong { color: white; font-size: 14px; font-weight: 600; }

  @media (max-width: 700px) { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  @media (max-width: 350px) { grid-template-columns: 1fr; }
`;

const Ready = styled.button<{ $ready: boolean }>`
  padding: 12px 18px;
  border: 0;
  border-radius: 20px;
  background: ${({ $ready }) => ($ready ? "#c28f91" : "#756969")};
  color: white;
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
  span { color: #f5e6e5; font-size: 13px; }

  @media (max-width: 600px) {
    flex-wrap: wrap;
  }
`;

const SaveButton = styled.button`
  width: 100%;
  padding: 12px 18px;
  border: 1px solid #d8caca;
  border-radius: 20px;
  background: #f5e6e5;
  color: #2b2424;
  font: inherit;
  font-size: 13px;
  cursor: pointer;

  &:disabled {
    cursor: not-allowed;
    opacity: 0.55;
  }
`;

export { Page, Container, Header, Eyebrow, Title, Description, Section, SectionTitle, BeautySection, SectionLabel, SetupTitle, EventGrid, EventButton, EventIcon, DateInput, Plan, PlanHeader, PlanTitle, ScheduleFields, ReadyField, ReadyOptions, ReadyOption, ProviderControls, ProviderSelect, TimePicker, TimeSelect, Field, ServiceGrid, ServiceButton, ScheduleNote, EventLabel, Timeline, TimelineItem, Time, TimelineLine, Appointment, ReminderButton, BookingButton, AppointmentTitle, AppointmentDescription, Summary, SummaryText, SummaryMetrics, Ready, SummaryActions, SaveButton, Milestones, MilestoneCard, DayHeading, BreakSeparator, ReminderInfo };
