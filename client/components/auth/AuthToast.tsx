"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { AppIcon } from "@/components/AppIcon";

function ToastContent() {
  const searchParams = useSearchParams();
  const message = searchParams.get("toast");
  const [visible, setVisible] = useState(Boolean(message));

  useEffect(() => {
    if (!message) {
      return;
    }

    setVisible(true);
    const timer = window.setTimeout(() => setVisible(false), 4000);
    return () => window.clearTimeout(timer);
  }, [message]);

  if (!visible || !message) {
    return null;
  }

  return (
    <div className="fixed right-4 top-4 z-[100] flex max-w-sm items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 shadow-lg">
      <div className="mt-0.5 text-amber-600">
        <AppIcon name="toastWarning" width={20} height={20} />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-amber-900">Authentication required</p>
        <p className="mt-0.5 text-sm text-amber-800">{message}</p>
      </div>
      <button
        type="button"
        onClick={() => setVisible(false)}
        className="text-amber-500 transition hover:text-amber-700"
        aria-label="Dismiss toast"
      >
        <AppIcon name="toastClose" width={18} height={18} />
      </button>
    </div>
  );
}

export function AuthToast() {
  return (
    <Suspense fallback={null}>
      <ToastContent />
    </Suspense>
  );
}
