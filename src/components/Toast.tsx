import { useCallback, useEffect, useState } from "react";
import styled, { keyframes } from "styled-components";

export type ToastType = "success" | "error" | "warning" | "info";
export type ToastMessage = { type: ToastType; title: string; message: string };
type ToastEntry = ToastMessage & { id: number };

const enter = keyframes`from { opacity: 0; transform: translateX(18px); } to { opacity: 1; transform: translateX(0); }`;
const leave = keyframes`to { opacity: 0; transform: translateX(18px); }`;
const Stack = styled.div`
  position: fixed; z-index: 1000; top: 20px; right: 20px;
  width: min(380px, calc(100vw - 32px)); display: flex; flex-direction: column; gap: 10px;
  max-height: calc(100vh - 40px); overflow-y: auto;
  @media (max-width: 600px) { top: 12px; right: 16px; }
`;
const Card = styled.div<{ $type: ToastType; $closing: boolean }>`
  display: flex; gap: 12px; align-items: flex-start; padding: 16px;
  border-radius: 16px; background: var(--brand-background); color: var(--brand-text);
  border-left: 5px solid ${({ $type }) => ({ success: "var(--status-success)", error: "var(--status-error-border)", warning: "var(--status-warning)", info: "var(--brand-primary)" })[$type]};
  box-shadow: var(--shadow-soft); font-size: 14px; line-height: 1.45;
  animation: ${({ $closing }) => ($closing ? leave : enter)} 180ms ease both;
  strong { display: block; font-size: 15px; } p { margin: 4px 0 0; }
  button { margin-left: auto; border: 0; background: transparent; color: var(--brand-text); cursor: pointer; font-size: 20px; line-height: 1; }
  @media (prefers-reduced-motion: reduce) { animation: none; }
`;
const icons: Record<ToastType, string> = { success: "✓", error: "✕", warning: "⚠", info: "ℹ" };

function Toast({ toast, onRemove }: { toast: ToastEntry; onRemove: (id: number) => void }) {
  const [closing, setClosing] = useState(false);
  useEffect(() => {
    if (toast.type !== "success" && toast.type !== "info") return;
    const timer = window.setTimeout(() => setClosing(true), 4000);
    return () => window.clearTimeout(timer);
  }, [toast.type]);
  useEffect(() => {
    if (!closing) return;
    const timer = window.setTimeout(() => onRemove(toast.id), 180);
    return () => window.clearTimeout(timer);
  }, [closing, onRemove, toast.id]);
  return <Card $type={toast.type} $closing={closing} role={toast.type === "error" ? "alert" : "status"}>
    <span aria-hidden="true">{icons[toast.type]}</span><div><strong>{toast.title}</strong><p>{toast.message}</p></div>
    <button type="button" aria-label="Dismiss notification" onClick={() => setClosing(true)}>×</button>
  </Card>;
}

export function useToasts() {
  const [toasts, setToasts] = useState<ToastEntry[]>([]);
  const addToast = (toast: ToastMessage) => setToasts((current) => current.some((item) => item.type === toast.type && item.title === toast.title && item.message === toast.message) ? current : [...current, { ...toast, id: Date.now() + Math.random() }]);
  const dismissToast = useCallback((id: number) => setToasts((current) => current.filter((item) => item.id !== id)), []);
  return { toasts, addToast, dismissToast };
}

export function ToastList({ toasts, onRemove }: { toasts: ToastEntry[]; onRemove: (id: number) => void }) {
  return <Stack aria-label="Notifications">{toasts.map((toast) => <Toast key={toast.id} toast={toast} onRemove={onRemove} />)}</Stack>;
}
