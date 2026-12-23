import { useState, type FormEvent } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import styled from "styled-components";
import { useAuth } from "../AuthContext";
import { ApiError } from "../api/apiClient";
import loginPhoto from "../assets/editorial-makeup.jpg";
import registerPhoto from "../assets/editorial-hair.jpg";

const Spread = styled.main`
  display: grid;
  grid-template-columns: 1fr 1fr;
  min-height: 100svh;
  background: var(--brand-background);
  text-align: left;
  color: var(--brand-primary);
  img { width: 100%; height: 100%; min-height: 0; object-fit: cover; position: absolute; inset: 0; }
  figure { position: relative; margin: 0; }
  section { display: grid; grid-template-rows: auto 1fr; min-width: 0; padding: 36px clamp(24px, 6vw, 110px); }
  header { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 8px; }
  a { color: inherit; text-underline-offset: 4px; }
  header a { text-decoration: none; }
  header a:first-child { font: 600 30px var(--font-serif); letter-spacing: -1px; }
  header a:last-child { font-size: 13px; color: var(--brand-secondary); }
  header a:last-child:hover { text-decoration: underline; }
  a:focus-visible, button:focus-visible { outline: 2px solid var(--brand-primary); outline-offset: 3px; }
  @media (max-width: 760px) {
    grid-template-columns: 1fr;
    grid-template-rows: clamp(135px, 24svh, 250px) auto;
    section { padding: 18px clamp(20px, 6vw, 44px); }
    header a:first-child { font-size: 26px; }
  }
`;

const Form = styled.form`
  width: 100%;
  max-width: 400px;
  margin: auto;
  padding: clamp(28px, 5svh, 52px) 0;
  font-size: 15px;
  h1 { font-size: clamp(42px, 4.4vw, 68px); line-height: 1; margin: 0 0 32px; }
  h1 span {
    color: var(--brand-primary);
    font-size: 0.38em;
    line-height: 0;
    vertical-align: 0.75em;
    letter-spacing: normal;
  }
  h1.login { font-size: clamp(36px, 4vw, 56px); margin-bottom: 10px; }
  h1 + p { margin: 0 0 28px; text-align: left; color: var(--brand-secondary); }
  small { display: block; margin-top: 6px; line-height: 1.5; }
  label { display: block; margin-top: 18px; font-weight: 500; }
  div { position: relative; margin-top: 6px; }
  input {
    box-sizing: border-box; width: 100%; padding: 14px 16px;
    border: var(--border-subtle); border-radius: 12px;
    background: #fffaf3; color: inherit; font: 16px var(--font-body);
  }
  input:focus {
    border-color: var(--brand-primary);
    outline: 3px solid color-mix(in srgb, var(--brand-primary) 12%, transparent);
    outline-offset: 0;
  }
  #password { padding-right: 52px; }
  button { cursor: pointer; font: inherit; border: 0; }
  div button {
    position: absolute; right: 4px; inset-block: 3px; width: 44px;
    display: grid; place-items: center; border-radius: 50%;
    background: transparent; color: var(--brand-secondary);
    &:hover { color: var(--brand-primary); }
    &:focus-visible { outline-offset: -3px; }
  }
  @media (max-width: 760px) {
    padding: 28px 0 8px;
    h1 + p { margin-bottom: 22px; }
    label { margin-top: 14px; }
  }
  button[type="submit"] {
    width: 100%; border-radius: 30px; margin: 26px 0 8px; padding: 14px;
    background: var(--brand-primary); color: var(--brand-card);
    &:hover { background: var(--brand-hover); }
    &:disabled { cursor: wait; opacity: .7; }
  }
  button + p { text-align: center; margin: 12px 0 0; }
  [role="alert"] { color: #984445; text-align: left; font-weight: 600; }
`;

function message(error: unknown, registering: boolean) {
  if (error instanceof ApiError) {
    switch (error.status) {
      case 400: return registering ? "Please check your name, email and password." : "Please check your email and password.";
      case 401: return "The email or password is incorrect.";
      case 409: return "This email is already registered. Please log in.";
      case 429: return "Too many attempts. Please wait 15 minutes and try again.";
    }
  }
  return "We couldn't connect to your account. Please try again later.";
}

export default function AuthPage({ mode }: { mode: "register" | "login" }) {
  const registering = mode === "register";
  const { user, loading, authenticate } = useAuth();
  const { state } = useLocation();
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const action = registering ? "Create account" : "Log in";

  if (user) {
    const from = state?.from;
    const destination = typeof from === "string" && /^\/(?![/\\])/.test(from) ? from : "/";
    return <Navigate replace to={destination} state={state?.resume} />;
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || loading) return;
    const data = new FormData(event.currentTarget);
    const fullName = String(data.get("fullName") ?? "").trim();
    const email = String(data.get("email")).trim();
    const password = String(data.get("password"));
    if (registering && !fullName) return setError("Enter your full name.");
    if (!/^[a-z0-9_%+-]+(?:\.[a-z0-9_%+-]+)*@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/i.test(email))
      return setError("Enter a valid email address.");
    if (registering) {
      if (!password.trim() || password.length < 12)
        return setError("Choose a password with at least 12 characters.");
      if (new TextEncoder().encode(password).length > 72)
        return setError("That password is too long. Try a shorter one.");
    }
    setError("");
    setBusy(true);
    try {
      await authenticate(mode, registering ? { fullName, email, password } : { email, password });
    } catch (error) {
      setError(message(error, registering));
    } finally {
      setBusy(false);
    }
  }

  return <Spread>
    <figure><img src={registering ? registerPhoto : loginPhoto} alt="" /></figure>
    <section>
      <header>
        <Link to="/">BeautyPlan</Link>
        <Link to="/"><span aria-hidden="true">← </span>Back to home</Link>
      </header>
      <Form onSubmit={submit} aria-busy={busy}>
        <h1 className={registering ? undefined : "login"}>{registering ? "Create your account" : "Welcome back"}<span aria-hidden="true">&nbsp;✦</span></h1>
        {!registering && <p>Your beauty journey continues here.</p>}
        {registering && <>
          <label htmlFor="fullName">Full name</label>
          <div><input id="fullName" name="fullName" autoComplete="name" required maxLength={100} /></div>
        </>}
        <label htmlFor="email">Email address</label>
        <div><input id="email" name="email" type="email" autoComplete="email" required maxLength={254} /></div>
        <label htmlFor="password">Password</label>
        <div>
          <input id="password" name="password" type={visible ? "text" : "password"} required
            aria-describedby={registering ? "password-guidance" : undefined}
            autoComplete={registering ? "new-password" : "current-password"} />
          <button type="button" aria-controls="password" aria-label={visible ? "Hide password" : "Show password"}
            onClick={() => setVisible(!visible)}>
            <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor"
              strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
              <circle cx="12" cy="12" r="3" />
              {visible && <path d="M3 3l18 18" />}
            </svg>
          </button>
        </div>
        {registering && <small id="password-guidance">Use at least 12 characters.</small>}
        {error && <p role="alert">{error}</p>}
        <button type="submit" disabled={busy || loading}>
          {loading ? "Checking session…" : busy ? registering ? "Creating account…" : "Logging in…" : action}
        </button>
        <p>{registering ? "Already have an account?" : "New to BeautyPlan?"}{" "}
          <Link replace state={state} to={registering ? "/login" : "/register"}>
            {registering ? "Log in" : "Register"}
          </Link>
        </p>
      </Form>
    </section>
  </Spread>;
}
