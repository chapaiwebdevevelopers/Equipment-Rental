import type { ToastItem, ToastListener, ToastVariant } from "@/type";

let toasts: ToastItem[] = [];
const listeners = new Set<ToastListener>();

function emit() {
  for (const listener of listeners) {
    listener(toasts);
  }
}

export function dismissToast(id: string) {
  toasts = toasts.filter((item) => item.id !== id);
  emit();
}

function addToast(
  variant: ToastVariant,
  title: string,
  description?: string,
  durationMs = 4200
) {
  const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  toasts = [...toasts, { id, title, description, variant }];
  emit();

  if (typeof window !== "undefined") {
    window.setTimeout(() => {
      dismissToast(id);
    }, durationMs);
  }

  return id;
}

export function subscribeToasts(listener: ToastListener) {
  listeners.add(listener);
  listener(toasts);
  return () => {
    listeners.delete(listener);
  };
}

export const toast = {
  success: (title: string, description?: string) =>
    addToast("success", title, description),
  error: (title: string, description?: string) =>
    addToast("error", title, description),
  info: (title: string, description?: string) =>
    addToast("info", title, description),
};
