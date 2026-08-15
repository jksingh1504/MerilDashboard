"use client";

import { useEffect, useState } from "react";
import type {
  MasterDataCategory,
  MasterDataDocument,
  MasterDataPendingChange,
} from "@/lib/master-data.types";
import {
  resendMasterDataChangeOtpApi,
  verifyMasterDataChangeOtpApi,
} from "@/features/master-data/masterDataApi";
import { MasterDataEntryValueDisplay } from "@/components/admin/master-data/MasterDataEntryValueDisplay";
import { useAppSelector } from "@/store/hooks";

type MasterDataOtpStepProps = {
  category: MasterDataCategory;
  change: MasterDataPendingChange;
  expiresAt: number;
  onBack: () => void;
  onVerified: (record: MasterDataDocument) => void;
  onExpiresAtChange: (expiresAt: number) => void;
};

const OTP_LENGTH = 6;

export function MasterDataOtpStep({
  category,
  change,
  expiresAt,
  onBack,
  onVerified,
  onExpiresAtChange,
}: MasterDataOtpStepProps) {
  const profile = useAppSelector((state) => state.user.profile);
  const [otp, setOtp] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(0);

  useEffect(() => {
    const updateTimer = () => {
      setSecondsLeft(Math.max(0, Math.ceil((expiresAt - Date.now()) / 1000)));
    };

    updateTimer();
    const intervalId = window.setInterval(updateTimer, 1000);

    return () => window.clearInterval(intervalId);
  }, [expiresAt]);

  const handleResend = async () => {
    setError(null);
    setIsResending(true);

    try {
      const response = await resendMasterDataChangeOtpApi();
      setOtp("");
      onExpiresAtChange(Date.now() + response.expiresInSeconds * 1000);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to resend verification code",
      );
    } finally {
      setIsResending(false);
    }
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);

    if (otp.trim().length !== OTP_LENGTH) {
      setError("Enter the 6-digit verification code.");
      return;
    }

    if (secondsLeft === 0) {
      setError("Verification code expired. Request a new one.");
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await verifyMasterDataChangeOtpApi(otp);
      onVerified(response.record);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to verify code",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <p className="text-xs font-bold uppercase tracking-wide text-indigo-600">
        Step 3 · Email verification
      </p>
      <h2 className="mt-1 text-2xl font-bold text-slate-900">
        Verify with OTP
      </h2>
      <p className="mt-2 text-sm text-slate-500">
        A one-time code has been sent to your admin email to authorize this master
        data change.
      </p>

      <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm">
        <p className="font-medium text-slate-700">
          Pending {change.mode === "delete" ? "deletion" : "change"} · {category.label}
        </p>
        <p className="mt-1 text-slate-900">
          <MasterDataEntryValueDisplay value={change.next} />
        </p>
        <p className="mt-3 text-slate-500">
          Code sent to:{" "}
          <span className="font-medium text-slate-800">
            {profile?.email ?? "admin@example.com"}
          </span>
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        <label className="block">
          <span className="text-sm font-medium text-slate-700">
            6-digit verification code
          </span>
          <input
            inputMode="numeric"
            maxLength={OTP_LENGTH}
            value={otp}
            onChange={(event) =>
              setOtp(event.target.value.replace(/\D/g, "").slice(0, OTP_LENGTH))
            }
            placeholder="••••••"
            className="mt-1 h-12 w-full rounded-xl border border-slate-200 px-3 text-center text-lg tracking-[0.35em] outline-none focus:border-indigo-300 focus:ring-2 focus:ring-indigo-100"
          />
        </label>

        <div className="flex items-center justify-between text-sm">
          <span className="text-slate-500">
            {secondsLeft > 0
              ? `Code expires in ${secondsLeft}s`
              : "Code expired"}
          </span>
          <button
            type="button"
            onClick={handleResend}
            disabled={isResending}
            className="font-medium text-indigo-600 transition hover:text-indigo-700 disabled:opacity-60"
          >
            {isResending ? "Sending..." : "Resend code"}
          </button>
        </div>

        {error ? (
          <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
            {error}
          </p>
        ) : null}

        <div className="flex flex-wrap justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onBack}
            className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            Back
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? "Verifying..." : "Verify & save"}
          </button>
        </div>
      </form>
    </div>
  );
}
