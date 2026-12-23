import { useState } from "react";
import { useAuth } from "../AuthContext";
import { useLocation, Link, NavLink as RouterNavLink } from "react-router-dom";
import styled from "styled-components";

const Nav = styled.nav`
  max-width: 1180px;
  min-height: 72px;
  margin: 0 auto;
  padding: 0 28px;

  background: var(--brand-background);
  border-bottom: var(--border-subtle);

  display: flex;
  align-items: center;
  justify-content: space-between;

  @media (max-width: 700px) {
    padding: 14px 20px;
    flex-wrap: wrap;
    gap: 12px;
  }
`;

const Logo = styled(Link)`
  font-family: var(--font-serif);
  font-size: 30px;
  font-weight: 600;
  letter-spacing: -1px;

  color: var(--brand-primary);
  text-decoration: none;

  transition: color 0.2s ease;

  &:hover {
    color: var(--brand-hover);
  }
  &:focus-visible { outline: 2px solid var(--brand-primary); outline-offset: 4px; }
  @media (prefers-reduced-motion: reduce) { transition: none; }
`;

const Links = styled.div`
  display: flex;
  align-items: center;
  gap: clamp(14px, 3vw, 35px);
  flex-wrap: wrap;

  @media (max-width: 700px) {
    width: 100%;
    gap: 20px;
    row-gap: 12px;
    padding-bottom: 6px;
    a { white-space: nowrap; }
  }
`;

const NavLink = styled(RouterNavLink)`
  color: var(--brand-secondary);
  text-decoration: none;
  font-size: 14px;

  position: relative;
  transition: color 0.2s ease;

  &:hover {
    color: var(--brand-primary);
  }
  &.active { color: var(--brand-primary); font-weight: 600; }
  &:focus-visible { outline: 2px solid var(--brand-primary); outline-offset: 4px; }

  &::after {
    content: "";
    position: absolute;
    right: 0;
    bottom: -7px;
    left: 0;
    height: 1px;
    background: var(--brand-primary);
    transform: scaleX(0);
    transform-origin: right;
    transition: transform 0.2s ease;
  }

  &:hover::after {
    transform: scaleX(1);
    transform-origin: left;
  }
  @media (prefers-reduced-motion: reduce) { &, &::after { transition: none; } }
`;

const StartButton = styled(Link)`
  padding: 12px 20px;

  background: var(--brand-primary);
  color: var(--brand-card);

  border-radius: 25px;

  text-decoration: none;
  font-size: 14px;

  transition: background var(--transition-fast) ease, transform var(--transition-fast) ease;

  &:hover {
    background: var(--brand-hover);
    transform: translateY(-1px);
  }
  &:focus-visible { outline: 2px solid var(--brand-primary); outline-offset: 3px; }
  @media (prefers-reduced-motion: reduce) { transition: none; &:hover { transform: none; } }
`;

const Account = styled.details`
  position: relative;
  font-size: 14px;
  summary { list-style: none; cursor: pointer; }
  summary::-webkit-details-marker { display: none; }
  div {
    position: absolute; right: 0; top: calc(100% + 10px); z-index: 20;
    background: var(--brand-background); border: var(--border-subtle);
    padding: 14px 18px; border-radius: 14px; width: 150px;
    display: grid; gap: 10px; text-align: left;
    @media (max-width: 700px) { right: auto; left: -14px; }
  }
  a, button { color: var(--brand-primary); text-decoration: none; }
  button { background: none; border: none; padding: 0; font: inherit; text-align: left; cursor: pointer; }
  a:hover, button:hover { text-decoration: underline; }
`;

function Navbar({ resume }: { resume?: unknown }) {
  const { user, loading, logout } = useAuth();
  const location = useLocation();
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const icon = <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.6" aria-hidden="true" style={{ verticalAlign: "middle", marginRight: 5 }}>
    <circle cx="12" cy="7" r="4" /><path d="M4 21a8 8 0 0 1 16 0" />
  </svg>;

  async function signOut() {
    setBusy(true);
    setFailed(false);
    try {
      await logout();
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  }
  return (
    <Nav>
      <Logo to="/">BeautyPlan</Logo>

      <Links>
        <NavLink to="/" end>Home</NavLink>
        <NavLink to="/services">Services</NavLink>
        <NavLink to="/beauty-plan">Beauty Plan</NavLink>
        {!loading && (user ? (
          <Account onBlur={event => {
            if (!event.currentTarget.contains(event.relatedTarget)) event.currentTarget.open = false;
          }} onKeyDown={event => {
            if (event.key === "Escape") event.currentTarget.open = false;
          }}>
            <summary>{icon}My Account</summary>
            <div>
              <Link to="/my-appointments">My Appointments</Link>
              <button disabled={busy} onClick={signOut}>{busy ? "Logging out…" : "Log out"}</button>
              {failed && <span role="alert">Log out failed. Try again.</span>}
            </div>
          </Account>
        ) : (
          <NavLink to="/login" state={{ from: location.pathname + location.search + location.hash, resume }}>
            {icon}Log in
          </NavLink>
        ))}
        <StartButton to="/beauty-plan">
          Get Started
        </StartButton>
      </Links>
    </Nav>
  );
}

export default Navbar;
