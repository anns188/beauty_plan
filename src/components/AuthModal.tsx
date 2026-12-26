import { useEffect, useLayoutEffect, useRef, useState, type FormEvent } from "react";
import styled, { keyframes } from "styled-components";
import { resendVerification, useAuth, verifyEmail } from "../AuthContext";
import { ApiError } from "../api/apiClient";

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
  text-align: left;
  overflow-y: auto;
  overscroll-behavior: contain;
  animation: ${enter} 180ms ease-out;
  &::backdrop { background: rgb(45 19 24 / 40%); }
  h2 { font: 600 32px/1.1 var(--heading); margin: 0 24px 6px 0; }
  p { margin: 6px 0; }
  button, input, select { font-family: var(--sans); font-variant-numeric: lining-nums tabular-nums; }
  button { cursor: pointer; color: inherit; }
  button:disabled { opacity: .55; cursor: not-allowed; }
  :focus-visible { outline: 2px solid var(--brand-primary); outline-offset: 2px; }
  > button:first-child {
    position: absolute; right: 12px; top: 14px; width: 44px; height: 44px;
    background: transparent; border: 0; font-size: 24px;
  }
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

const Form = styled.form`
  small { display: block; margin-top: 6px; line-height: 1.5; }
  label { display: block; margin-top: 12px; color: var(--brand-secondary); }
  div { position: relative; margin-top: 6px; }
  input {
    box-sizing: border-box; width: 100%; height: 44px; padding: 10px 12px;
    border: var(--border-subtle); border-radius: 12px;
    background: var(--brand-background); color: inherit; font: 16px var(--font-body);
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
  button.primary {
    width: 100%; min-height: 44px; padding: 8px; margin-top: 22px;
    border: 1px solid var(--brand-primary); border-radius: 24px;
    background: var(--brand-primary); color: var(--brand-background);
    &:hover { background: var(--brand-hover); }
  }
  button.switch {
    padding: 0; background: transparent; text-decoration: underline; text-underline-offset: 4px;
  }
  button.resend {
    display: block; margin: 16px auto; padding: 8px;
    background: transparent; color: var(--brand-primary); text-decoration: underline; text-underline-offset: 4px;
    &:disabled { opacity: .7; cursor: default; }
  }
  strong { overflow-wrap: anywhere; }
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

function Resend({ email, initialWait = 0 }: { email?: string; initialWait?: number }) {
  const [busy, setBusy] = useState(false);
  const [remaining, setRemaining] = useState(initialWait);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const cooling = remaining > 0;
  useEffect(() => {
    if (!cooling) return;
    const deadline = Date.now() + 60000;
    const timer = window.setInterval(() => {
      setRemaining(Math.max(0, Math.ceil((deadline - Date.now()) / 1000)));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooling]);

  async function send(address: string) {
    if (busy || cooling) return;
    setBusy(true);
    setNotice("");
    setError("");
    try {
      await resendVerification(address);
      setRemaining(60);
      setNotice("If this address needs verification, a new link will arrive shortly. Check your spam folder too.");
    } catch (error) {
      setError(error instanceof ApiError && error.status === 429
        ? "Too many requests. Please wait 15 minutes and try again."
        : "We couldn't request a new link. Check your email address and try again.");
    } finally {
      setBusy(false);
    }
  }

  const controls = <>
    <button className="resend" type={email ? "button" : "submit"} disabled={busy || cooling}
      onClick={email ? () => void send(email) : undefined}>
      {busy ? "Requesting a new link…" : cooling ? `Resend available in ${remaining}s` : "Resend verification email"}
    </button>
    {notice && <p role="status">{notice}</p>}
    {error && <p role="alert">{error}</p>}
  </>;
  if (email) return controls;
  return <form onSubmit={(event) => {
    event.preventDefault();
    void send(String(new FormData(event.currentTarget).get("email")).trim());
  }}>
    <label htmlFor="resend-email">Email address</label>
    <input id="resend-email" name="email" type="email" autoComplete="email" required maxLength={254} />
    {controls}
  </form>;
}

function VerifyEmail({ onLogin }: { onLogin: () => void }) {
  const [status, setStatus] = useState<"loading" | "success" | "invalid" | "network" | "limited">("loading");
  const token = useRef<string | null>(null);
  useLayoutEffect(() => {
    const url = new URL(window.location.href);
    token.current ??= url.searchParams.get("token") || new URLSearchParams(url.hash.slice(1)).get("token");
    if (url.search || url.hash) window.history.replaceState(window.history.state, "", url.pathname);
  }, []);

  useEffect(() => {
    if (status !== "loading") return;
    // Defer until the mount survives Strict Mode's effect cleanup.
    const timer = window.setTimeout(async () => {
      if (!token.current) return setStatus("invalid");
      try {
        const result = await verifyEmail(token.current);
        token.current = null;
        setStatus(result.verified ? "success" : "invalid");
      } catch (error) {
        if (error instanceof ApiError && (error.status === 400 || error.status === 410)) {
          token.current = null;
          setStatus("invalid");
        } else {
          setStatus(error instanceof ApiError && error.status === 429 ? "limited" : "network");
        }
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, [status]);

  const [heading, copy] = {
    loading: ["Verifying your email", "Please wait while we check your link."],
    success: ["Email verified", "Your email is confirmed. You can now sign in to BeautyPlan."],
    invalid: ["This link is invalid or expired", "Use the most recent link in your inbox or request a new one below."],
    network: ["Verification interrupted", "We couldn't reach the verification service. Check your connection and try again."],
    limited: ["Please try again later", "Too many attempts. Wait 15 minutes before trying again."],
  }[status];
  return <Form as="article">
    <div role="status" aria-atomic="true">
      <h2 id="auth-heading">{heading}</h2>
      <p>{copy}</p>
    </div>
    {status === "invalid" && <Resend />}
    {(status === "network" || status === "limited") &&
      <button type="button" className="primary" onClick={() => setStatus("loading")}>Try again</button>}
    {status !== "loading" && <button type="button" className="primary" onClick={onLogin}>Continue to login</button>}
  </Form>;
}

type AuthMode = "login" | "register" | "verify-email";

export default function AuthModal({ initialMode = "login", loginMessage, onClose, onAuthenticated = onClose }: {
  initialMode?: AuthMode;
  loginMessage?: string;
  onClose: () => void;
  onAuthenticated?: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [mode, setMode] = useState(initialMode);

  useLayoutEffect(() => {
    const node = dialog.current!;
    const root = document.documentElement;
    const overflow = root.style.overflow;
    root.style.overflow = "hidden";
    node.showModal();
    return () => {
      node.close();
      root.style.overflow = overflow;
    };
  }, []);

  useLayoutEffect(() => {
    dialog.current!.scrollTop = 0;
    dialog.current!.querySelector("input")?.focus({ preventScroll: true });
  }, [mode]);

  return (
    <Dialog ref={dialog} aria-labelledby="auth-heading"
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      onClick={(event) => {
        if (event.target !== event.currentTarget) return;
        const rect = event.currentTarget.getBoundingClientRect();
        if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) onClose();
      }}>
      <button type="button" aria-label="Close modal" onClick={onClose}>&times;</button>
      {mode === "verify-email"
        ? <VerifyEmail onLogin={() => setMode("login")} />
        : <AuthForm key={mode} mode={mode} onSwitch={setMode} loginMessage={loginMessage} onAuthenticated={onAuthenticated} />}
    </Dialog>
  );
}

function AuthForm({ mode, onSwitch, loginMessage, onAuthenticated }: {
  mode: "register" | "login";
  onSwitch: (mode: "register" | "login") => void;
  loginMessage?: string;
  onAuthenticated: () => void;
}) {
  const registering = mode === "register";
  const { user, loading, authenticate } = useAuth();
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [pending, setPending] = useState<{ email: string; accepted?: boolean }>();
  const action = registering ? "Create account" : "Log in";

  useEffect(() => {
    if (user) onAuthenticated();
  }, [user, onAuthenticated]);

  if (registering && pending) return <Form as="article">
    <h2 id="auth-heading" tabIndex={-1} autoFocus>Check your inbox</h2>
    <p role="status">
      {pending.accepted ? "We sent a verification link to " : "Your account was created, but we couldn't send a verification link to "}
      <strong>{pending.email}</strong>.
      {pending.accepted ? " Open the link to verify your email before signing in." : " Please request a new link when the countdown ends."}
    </p>
    <Resend email={pending.email} initialWait={60} />
    <button type="button" className="primary" onClick={() => onSwitch("login")}>Continue to login</button>
  </Form>;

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
      const result = await authenticate(mode, registering ? { fullName, email, password } : { email, password });
      if (result?.verificationRequired) setPending({ email, accepted: result.emailAccepted });
    } catch (error) {
      if (!registering && error instanceof ApiError && error.status === 403 && error.code === "EMAIL_NOT_VERIFIED") {
        setPending({ email });
        setError("Please verify your email before signing in.");
      } else {
        setPending(undefined);
        setError(message(error, registering));
      }
    } finally {
      setBusy(false);
    }
  }

  return <Form onSubmit={submit} aria-busy={busy}>
        <h2 id="auth-heading">{registering ? "Create your account" : "Welcome back"}</h2>
        {!registering && <p>{loginMessage ?? "Your beauty journey continues here."}</p>}
        {registering && <>
          <label htmlFor="fullName">Full name</label>
          <div><input id="fullName" name="fullName" autoComplete="name" required maxLength={100} /></div>
        </>}
        <label htmlFor="email">Email address</label>
        <div><input id="email" name="email" type="email" autoComplete="email" required maxLength={254}
          onChange={() => { if (pending) { setPending(undefined); setError(""); } }} /></div>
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
        {pending && <Resend email={pending.email} />}
        <button type="submit" className="primary" disabled={busy || loading}>
          {loading ? "Checking session…" : busy ? registering ? "Creating account…" : "Logging in…" : action}
        </button>
        <p>{registering ? "Already have an account?" : "New to BeautyPlan?"}{" "}
          <button type="button" className="switch" disabled={busy} onClick={() => onSwitch(registering ? "login" : "register")}>
            {registering ? "Log in" : "Sign up"}
          </button>
        </p>
  </Form>;
}
