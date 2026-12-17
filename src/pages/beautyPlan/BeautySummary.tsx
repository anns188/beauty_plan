import { SaveButton, Summary, SummaryActions, SummaryMetrics, SummaryText } from "../BeautyPlan.styles";
import { formatDuration } from "./scheduling";
import type { AppointmentTime } from "./scheduling";

type Props = {
  knownPrices: number[];
  appointmentCount: number;
  bookedCount: number;
  totalDuration: number;
  readyTime: AppointmentTime | null;
  isPlanReady: boolean;
  isSaved: boolean;
  onSave: () => void;
};

export default function BeautySummary({ knownPrices, appointmentCount, bookedCount, totalDuration, readyTime, isPlanReady, isSaved, onSave }: Props) {
  const unknownPrices = appointmentCount - knownPrices.length;
  const estimatedCost = knownPrices.reduce((total, price) => total + price, 0);
  return <Summary>
    <SummaryText>
      <h3>Your beauty look is coming together ✨</h3>
      <SummaryMetrics aria-label="Beauty Plan Summary">
        <div><span>Estimated cost</span><strong>{knownPrices.length ? `€${estimatedCost}${unknownPrices ? ` + ${unknownPrices} price${unknownPrices === 1 ? "" : "s"} unknown` : ""}` : "Price not available"}</strong></div>
        <div><span>Appointments</span><strong>{appointmentCount}</strong></div>
        <div><span>Treatment time</span><strong>{formatDuration(totalDuration) || "0 min"}</strong></div>
        <div><span>Ready by</span><strong>{readyTime ? `${readyTime.date} · ${readyTime.time}` : "Choose a date"}</strong></div>
      </SummaryMetrics>
      <p>{isPlanReady ? "All appointments confirmed" : `${bookedCount} of ${appointmentCount} appointments confirmed · ${appointmentCount - bookedCount} remaining`}</p>
      <progress aria-label="Appointment confirmation progress" value={bookedCount} max={appointmentCount || 1} />
    </SummaryText>
    <SummaryActions><SaveButton type="button" onClick={onSave}>{isSaved ? "Plan saved ✓" : "Save Beauty Plan"}</SaveButton></SummaryActions>
  </Summary>;
}
