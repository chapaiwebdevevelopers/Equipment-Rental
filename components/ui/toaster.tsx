"use client";

import { useEffect, useState } from "react";
import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";

import { dismissToast, subscribeToasts } from "@/lib/toast";
import { cn } from "@/lib/utils";
import type { ToastItem, ToastVariant } from "@/type";

const VARIANT_STYLES: Record<
  ToastVariant,
  { wrapper: string; iconWrap: string }
> = {
  success: {
    wrapper:
      "border-[#d9d9d9] bg-white text-[#000000] dark:border-[#1e1e1e] dark:bg-[#1e1e1e] dark:text-white",
    iconWrap: "bg-[#ffb700]/20 text-[#b7555a] dark:text-[#ffb700]",
  },
  error: {
    wrapper:
      "border-[#b7555a]/40 bg-white text-[#000000] dark:border-[#b7555a]/50 dark:bg-[#1e1e1e] dark:text-white",
    iconWrap: "bg-[#b7555a]/15 text-[#b7555a]",
  },
  info: {
    wrapper:
      "border-[#d9d9d9] bg-white text-[#000000] dark:border-[#1e1e1e] dark:bg-[#1e1e1e] dark:text-white",
    iconWrap: "bg-[#d9d9d9]/60 text-[#000000] dark:bg-white/10 dark:text-white",
  },
};

function ToastIcon({ variant }: { variant: ToastVariant }) {
  if (variant === "success") {
    return <CheckCircle2 className="size-4" aria-hidden="true" />;
  }
  if (variant === "error") {
    return <AlertCircle className="size-4" aria-hidden="true" />;
  }
  return <Info className="size-4" aria-hidden="true" />;
}

export function Toaster() {
  const [items, setItems] = useState<ToastItem[]>([]);

  useEffect(() => {
    return subscribeToasts(setItems);
  }, []);

  if (items.length === 0) {
    return null;
  }

  return (
    <div
      aria-live="polite"
      aria-label="Notifications"
      className="pointer-events-none fixed right-4 bottom-4 z-[100] flex w-full max-w-sm flex-col gap-2.5 sm:right-6 sm:bottom-6"
    >
      {items.map((item) => {
        const styles = VARIANT_STYLES[item.variant];
        return (
          <div
            key={item.id}
            role={item.variant === "error" ? "alert" : "status"}
            className={cn(
              "pointer-events-auto flex items-start gap-3 rounded-2xl border p-4 shadow-lg shadow-black/10 transition-all animate-in fade-in slide-in-from-bottom-2",
              styles.wrapper
            )}
          >
            <span
              className={cn(
                "flex size-8 shrink-0 items-center justify-center rounded-xl",
                styles.iconWrap
              )}
            >
              <ToastIcon variant={item.variant} />
            </span>

            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold leading-snug">{item.title}</p>
              {item.description && (
                <p className="mt-0.5 text-xs leading-relaxed text-[#979797]">
                  {item.description}
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={() => dismissToast(item.id)}
              aria-label="Dismiss notification"
              className="rounded-md p-1 text-[#979797] transition-colors hover:text-[#000000] dark:hover:text-white"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
