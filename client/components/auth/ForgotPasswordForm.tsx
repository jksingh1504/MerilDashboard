"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AppIcon } from "@/components/AppIcon";
import { MerilBrandLogo } from "@/components/MerilBrandLogo";
import {
  requestPasswordResetApi,
  resendPasswordResetOtpApi,
  resetPasswordApi,
} from "@/features/user/userApi";
import { ApiError } from "@/lib/api/client";
import {
  clearRememberedLogin,
  getRememberedLogin,
} from "@/lib/auth/remembered-credentials";
import { cn } from "@/lib/utils";
import {
  forgotPasswordEmailSchema,
  resetPasswordSchema,
  type ForgotPasswordEmailValues,
  type ResetPasswordValues,
} from "@/lib/validations/login.schema";

type ForgotPasswordStep = "email" | "reset" | "success";

export function ForgotPasswordForm() {
  const [step, setStep] = useState<ForgotPasswordStep>("email");
  const [formError, setFormError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [pendingEmail, setPendingEmail] = useState("");
  const [timerDuration, setTimerDuration] = useState(0);
  const [timerKey, setTimerKey] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(0);

  const emailForm = useForm<ForgotPasswordEmailValues>({
    resolver: zodResolver(forgotPasswordEmailSchema),
    defaultValues: {
      email: "",
    },
  });

  const resetForm = useForm<ResetPasswordValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      otp: "",
      password: "",
      confirmPassword: "",
    },
  });

  useEffect(() => {
    if (!timerDuration || timerKey === 0) {
      return;
    }

    const targetExpiresAt = Date.now() + timerDuration * 1000;

    const updateTimer = () => {
      const remaining = Math.max(
        0,
        Math.ceil((targetExpiresAt - Date.now()) / 1000),
      );
      setSecondsLeft(remaining);
    };

    const intervalId = window.setInterval(updateTimer, 1000);

    return () => window.clearInterval(intervalId);
  }, [timerDuration, timerKey]);

  const handleSubmitEmail = async (values: ForgotPasswordEmailValues) => {
    setFormError(null);
    setSuccessMessage(null);

    try {
      const response = await requestPasswordResetApi({
        email: values.email,
      });

      setPendingEmail(response.email);
      setTimerDuration(response.expiresInSeconds);
      setTimerKey((current) => current + 1);
      setSecondsLeft(response.expiresInSeconds);
      setSuccessMessage(response.message);
      resetForm.reset({
        otp: "",
        password: "",
        confirmPassword: "",
      });
      setStep("reset");
    } catch (error) {
      setFormError(
        error instanceof Error
          ? error.message
          : "Failed to send password reset code.",
      );
    }
  };

  const handleSubmitReset = async (values: ResetPasswordValues) => {
    setFormError(null);
    setSuccessMessage(null);

    try {
      const response = await resetPasswordApi({
        email: pendingEmail,
        otp: values.otp,
        password: values.password,
      });

      const remembered = getRememberedLogin();
      if (
        remembered &&
        remembered.email.toLowerCase() === pendingEmail.toLowerCase()
      ) {
        clearRememberedLogin();
      }

      setTimerDuration(0);
      setSecondsLeft(0);
      setSuccessMessage(response.message);
      setStep("success");
    } catch (error) {
      if (
        error instanceof ApiError &&
        (error.status === 429 || error.message.toLowerCase().includes("expired"))
      ) {
        setTimerDuration(0);
        setSecondsLeft(0);
      }

      setFormError(
        error instanceof Error ? error.message : "Failed to reset password.",
      );
    }
  };

  const handleResendOtp = async () => {
    setFormError(null);
    setSuccessMessage(null);
    setIsResending(true);

    try {
      const response = await resendPasswordResetOtpApi({ email: pendingEmail });
      setTimerDuration(response.expiresInSeconds);
      setTimerKey((current) => current + 1);
      setSecondsLeft(response.expiresInSeconds);
      setSuccessMessage(response.message);
      resetForm.setValue("otp", "");
    } catch (error) {
      setFormError(
        error instanceof Error ? error.message : "Failed to resend code.",
      );
    } finally {
      setIsResending(false);
    }
  };

  return (
    <div className="w-full max-w-md">
      <div className="mb-8 text-center">
        <div className="mx-auto mb-4 inline-flex">
          <MerilBrandLogo size="lg" priority />
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          {step === "success" ? "Password updated" : "Reset your password"}
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          {step === "email"
            ? "Enter your account email to receive a 6-digit reset code"
            : step === "reset"
              ? `Enter the 6-digit code sent to ${pendingEmail}`
              : "Your password has been updated successfully"}
        </p>
      </div>

      {step === "email" ? (
        <form
          onSubmit={emailForm.handleSubmit(handleSubmitEmail)}
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          <div className="space-y-5">
            <Field label="Email" error={emailForm.formState.errors.email?.message}>
              <div className="relative">
                <AppIcon
                  name="loginEmail"
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  width={18}
                  height={18}
                />
                <input
                  type="email"
                  autoComplete="email"
                  placeholder="you@meril.com"
                  className={cn(
                    inputClass(!!emailForm.formState.errors.email),
                    "pl-10",
                  )}
                  {...emailForm.register("email")}
                />
              </div>
            </Field>
          </div>

          {formError ? (
            <p className="mt-4 rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700">
              {formError}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={emailForm.formState.isSubmitting}
            className="mt-6 flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {emailForm.formState.isSubmitting
              ? "Sending code..."
              : "Send Reset Code"}
          </button>
        </form>
      ) : step === "reset" ? (
        <form
          onSubmit={resetForm.handleSubmit(handleSubmitReset)}
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          <div className="space-y-5">
            <Field
              label="Verification Code"
              error={resetForm.formState.errors.otp?.message}
            >
              <input
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                placeholder="000000"
                className={cn(
                  inputClass(!!resetForm.formState.errors.otp),
                  "tracking-[0.35em] text-center font-semibold",
                )}
                {...resetForm.register("otp")}
              />
            </Field>

            <div className="rounded-xl bg-slate-50 px-3 py-2 text-sm text-slate-600">
              {secondsLeft > 0 ? (
                <p>
                  Code expires in{" "}
                  <span className="font-semibold text-indigo-600">
                    {formatCountdown(secondsLeft)}
                  </span>
                </p>
              ) : (
                <p className="text-rose-600">
                  Code expired. Request a new verification code.
                </p>
              )}
            </div>

            <Field
              label="New Password"
              error={resetForm.formState.errors.password?.message}
            >
              <PasswordInput
                showPassword={showPassword}
                onToggle={() => setShowPassword((current) => !current)}
                hasError={!!resetForm.formState.errors.password}
                autoComplete="new-password"
                placeholder="Create a new password"
                registration={resetForm.register("password")}
              />
            </Field>

            <Field
              label="Confirm Password"
              error={resetForm.formState.errors.confirmPassword?.message}
            >
              <PasswordInput
                showPassword={showConfirmPassword}
                onToggle={() => setShowConfirmPassword((current) => !current)}
                hasError={!!resetForm.formState.errors.confirmPassword}
                autoComplete="new-password"
                placeholder="Confirm your new password"
                registration={resetForm.register("confirmPassword")}
              />
            </Field>
          </div>

          {successMessage ? (
            <p className="mt-4 rounded-xl bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
              {successMessage}
            </p>
          ) : null}

          {formError ? (
            <p className="mt-4 rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700">
              {formError}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={resetForm.formState.isSubmitting || secondsLeft === 0}
            className="mt-6 flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {resetForm.formState.isSubmitting
              ? "Resetting password..."
              : "Reset Password"}
          </button>

          <div className="mt-4 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => {
                setStep("email");
                setTimerDuration(0);
                setSecondsLeft(0);
                setFormError(null);
                setSuccessMessage(null);
              }}
              className="text-sm font-medium text-slate-600 transition hover:text-indigo-700"
            >
              Back
            </button>
            <button
              type="button"
              onClick={handleResendOtp}
              disabled={
                secondsLeft > 0 || isResending || resetForm.formState.isSubmitting
              }
              className="text-sm font-medium text-indigo-600 transition hover:text-indigo-700 disabled:cursor-not-allowed disabled:text-slate-400"
            >
              {isResending ? "Sending..." : "Resend code"}
            </button>
          </div>
        </form>
      ) : (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-start gap-3 rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
            <AppIcon
              name="toastSuccess"
              className="mt-0.5 shrink-0 text-emerald-600"
              width={20}
              height={20}
            />
            <p>
              {successMessage ??
                "Password updated. You can sign in with the new password."}
            </p>
          </div>

          <Link
            href="/login"
            className="mt-6 flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 text-sm font-semibold text-white transition hover:bg-indigo-700"
          >
            <AppIcon name="loginSubmit" width={18} height={18} />
            Back to Sign In
          </Link>
        </div>
      )}

      {step !== "success" ? (
        <p className="mt-6 text-center text-sm text-slate-500">
          Remember your password?{" "}
          <Link
            href="/login"
            className="font-semibold text-indigo-600 transition hover:text-indigo-700"
          >
            Sign in
          </Link>
        </p>
      ) : null}
    </div>
  );
}

type FieldProps = {
  label: string;
  error?: string;
  children: React.ReactNode;
};

function Field({ label, error, children }: FieldProps) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium text-slate-700">
        {label}
      </label>
      {children}
      {error ? <p className="mt-1.5 text-xs text-rose-600">{error}</p> : null}
    </div>
  );
}

type PasswordInputProps = {
  showPassword: boolean;
  onToggle: () => void;
  hasError: boolean;
  autoComplete: string;
  placeholder: string;
  registration: ReturnType<
    ReturnType<typeof useForm<ResetPasswordValues>>["register"]
  >;
};

function PasswordInput({
  showPassword,
  onToggle,
  hasError,
  autoComplete,
  placeholder,
  registration,
}: PasswordInputProps) {
  return (
    <div className="relative">
      <AppIcon
        name="loginPassword"
        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
        width={18}
        height={18}
      />
      <input
        type={showPassword ? "text" : "password"}
        autoComplete={autoComplete}
        placeholder={placeholder}
        className={cn(inputClass(hasError), "pl-10 pr-11")}
        {...registration}
      />
      <button
        type="button"
        onClick={onToggle}
        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-indigo-600"
        aria-label={showPassword ? "Hide password" : "Show password"}
      >
        <AppIcon
          name={showPassword ? "loginHidePassword" : "loginShowPassword"}
          width={18}
          height={18}
        />
      </button>
    </div>
  );
}

function inputClass(hasError: boolean) {
  return cn(
    "h-11 w-full rounded-xl border bg-slate-50 px-4 text-sm text-slate-800 outline-none transition focus:bg-white focus:ring-2",
    hasError
      ? "border-rose-300 focus:border-rose-400 focus:ring-rose-100"
      : "border-slate-200 focus:border-indigo-300 focus:ring-indigo-100",
  );
}

function formatCountdown(totalSeconds: number) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}
