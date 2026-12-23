import styled from "styled-components";
import { useAuth, readAppointments, type Entry } from "../AuthContext";
import Navbar from "../components/Navbar";
const List = styled.main`
  margin: 48px auto;
  width: min(90%, 680px);
  text-align: left;
  h1 { line-height: 1; }
  article { padding: 20px 0; border-top: var(--border-subtle); }
`;

export default function MyAppointments() {
  const { user } = useAuth();
  if (!user) return null;
  let entries: Entry[] | undefined;
  try {
    entries = readAppointments(user.id);
  } catch {
    entries = undefined;
  }
  return <div>
    <Navbar />
    <List>
      <h1>My Appointments</h1>
      <p>Confirmations saved for your account in this browser.</p>
      {!entries ? <p role="alert">We couldn't read your saved appointments.</p>
        : entries.length === 0 ? <p>No appointments saved yet.</p>
        : entries.map(item => <article key={item.appointmentId ?? item.service}>
          <h2>{item.service}</h2>
          <time dateTime={`${item.date}T${item.time}`}>{item.date} at {item.time}</time>
        </article>)}
    </List>
  </div>;
}
