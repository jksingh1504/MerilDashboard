"use client";

import { useEffect, useRef } from "react";
import { AppIcon } from "@/components/AppIcon";
import type icons from "@/config/icons.json";

type ToastVariant = "success" | "error" | "warning";

type ToastProps = {
  message: string | null;
  variant?: ToastVariant;
  title?: string;
  onDismiss: () => void;
  durationMs?: number;
};

const variantConfig: Record<
  ToastVariant,
  {
    container: string;
    icon: string;
    title: string;
    body: string;
    dismiss: string;
    iconName: keyof typeof icons;
  }
> = {
  success: {
    container: "border-emerald-200 bg-emerald-50",
    icon: "text-emerald-600",
    title: "text-emerald-900",
    body: "text-emerald-800",
    dismiss: "text-emerald-500 hover:text-emerald-700",
    iconName: "toastSuccess",
  },
  error: {
    container: "border-rose-200 bg-rose-50",
    icon: "text-rose-600",
    title: "text-rose-900",
    body: "text-rose-800",
    dismiss: "text-rose-500 hover:text-rose-700",
    iconName: "toastError",
  },
  warning: {
    container: "border-amber-200 bg-amber-50",
    icon: "text-amber-600",
    title: "text-amber-900",
    body: "text-amber-800",
    dismiss: "text-amber-500 hover:text-amber-700",
    iconName: "toastWarning",
  },
};

export function Toast({
  message,
  variant = "success",
  title,
  onDismiss,
  durationMs = 4000,
}: ToastProps) {
  const styles = variantConfig[variant];
  const onDismissRef = useRef(onDismiss);
  onDismissRef.current = onDismiss;

  useEffect(() => {
    if (!message) {
      return;
    }

    const timer = window.setTimeout(() => onDismissRef.current(), durationMs);
    return () => window.clearTimeout(timer);
  }, [message, durationMs]);

  if (!message) {
    return null;
  }

  return (
    <div
      className={`fixed right-4 top-4 z-[100] flex max-w-sm items-start gap-3 rounded-2xl border px-4 py-3 shadow-lg ${styles.container}`}
      role="status"
      aria-live="polite"
    >
      <div className={`mt-0.5 ${styles.icon}`}>
        <AppIcon name={styles.iconName} width={20} height={20} />
      </div>
      <div className="min-w-0 flex-1">
        {title ? (
          <p className={`text-sm font-semibold ${styles.title}`}>{title}</p>
        ) : null}
        <p className={`text-sm ${title ? "mt-0.5" : ""} ${styles.body}`}>
          {message}
        </p>
      </div>
      <button
        type="button"
        onClick={onDismiss}
        className={`transition ${styles.dismiss}`}
        aria-label="Dismiss toast"
      >
        <AppIcon name="toastClose" width={18} height={18} />
      </button>
    </div>
  );
}
