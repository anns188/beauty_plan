import { Link, NavLink as RouterNavLink } from "react-router-dom";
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
  gap: 35px;

  @media (max-width: 700px) {
    width: 100%;
    gap: 20px;
    overflow-x: auto;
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

function Navbar() {
  return (
    <Nav>
      <Logo to="/">BeautyPlan</Logo>

      <Links>
        <NavLink to="/" end>Home</NavLink>
        <NavLink to="/services">Services</NavLink>
        <NavLink to="/beauty-plan">Beauty Plan</NavLink>
        <StartButton to="/beauty-plan">
          Get Started
        </StartButton>
      </Links>
    </Nav>
  );
}

export default Navbar;
