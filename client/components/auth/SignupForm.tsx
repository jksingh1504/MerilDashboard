"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AppIcon } from "@/components/AppIcon";
import { markAuthenticated } from "@/features/auth/authSlice";
import {
  requestSignupOtpApi,
  resendSignupOtpApi,
  verifySignupOtpApi,
} from "@/features/user/userApi";
import { setAccessToken } from "@/lib/auth/token.storage";
import { setUser } from "@/features/user/userSlice";
import { cn } from "@/lib/utils";
import {
  signupDetailsSchema,
  signupOtpSchema,
  type SignupDetailsFormValues,
  type SignupOtpFormValues,
} from "@/lib/validations/signup.schema";
import { useAppDispatch } from "@/store/hooks";

type SignupStep = "details" | "verify";

export function SignupForm() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const [step, setStep] = useState<SignupStep>("details");
  const [formError, setFormError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [pendingEmail, setPendingEmail] = useState("");
  const [expiresAt, setExpiresAt] = useState<number | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(0);

  const detailsForm = useForm<SignupDetailsFormValues>({
    resolver: zodResolver(signupDetailsSchema),
    defaultValues: {
      username: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  const otpForm = useForm<SignupOtpFormValues>({
    resolver: zodResolver(signupOtpSchema),
    defaultValues: {
      otp: "",
    },
  });

  useEffect(() => {
    if (!expiresAt) {
      setSecondsLeft(0);
      return;
    }

    const updateTimer = () => {
      const remaining = Math.max(0, Math.ceil((expiresAt - Date.now()) / 1000));
      setSecondsLeft(remaining);
    };

    updateTimer();
    const intervalId = window.setInterval(updateTimer, 1000);

    return () => window.clearInterval(intervalId);
  }, [expiresAt]);

  const onSubmitDetails = async (values: SignupDetailsFormValues) => {
    setFormError(null);
    setSuccessMessage(null);

    try {
      const response = await requestSignupOtpApi({
        username: values.username,
        email: values.email,
        password: values.password,
      });

      setPendingEmail(response.email);
      setExpiresAt(Date.now() + response.expiresInSeconds * 1000);
      setSuccessMessage(response.message);
      otpForm.reset({ otp: "" });
      setStep("verify");
    } catch (error) {
      setFormError(
        error instanceof Error
          ? error.message
          : "Failed to send verification code.",
      );
    }
  };

  const onSubmitOtp = async (values: SignupOtpFormValues) => {
    setFormError(null);
    setSuccessMessage(null);

    try {
      const response = await verifySignupOtpApi({
        email: pendingEmail,
        otp: values.otp,
      });

      if (response.token) {
        setAccessToken(response.token);
      }

      dispatch(setUser(response.user));
      dispatch(markAuthenticated());
      router.replace("/");
    } catch (error) {
      setFormError(
        error instanceof Error ? error.message : "Failed to verify code.",
      );
    }
  };

  const handleResendOtp = async () => {
    setFormError(null);
    setSuccessMessage(null);

    try {
      const response = await resendSignupOtpApi({ email: pendingEmail });
      setExpiresAt(Date.now() + response.expiresInSeconds * 1000);
      setSuccessMessage(response.message);
      otpForm.reset({ otp: "" });
    } catch (error) {
      setFormError(
        error instanceof Error ? error.message : "Failed to resend code.",
      );
    }
  };

  return (
    <div className="w-full max-w-md">
      <div className="mb-8 text-center">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-lg shadow-indigo-200">
          <AppIcon name="brandLogo" width={28} height={28} />
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Create your account
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          {step === "details"
            ? "Sign up with email verification to access the dashboard"
            : `Enter the 6-digit code sent to ${pendingEmail}`}
        </p>
      </div>

      {step === "details" ? (
        <form
          onSubmit={detailsForm.handleSubmit(onSubmitDetails)}
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          <div className="space-y-5">
            <Field
              label="Username"
              error={detailsForm.formState.errors.username?.message}
            >
              <input
                type="text"
                autoComplete="username"
                placeholder="your.username"
                className={inputClass(!!detailsForm.formState.errors.username)}
                {...detailsForm.register("username")}
              />
            </Field>

            <Field
              label="Email"
              error={detailsForm.formState.errors.email?.message}
            >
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
                    inputClass(!!detailsForm.formState.errors.email),
                    "pl-10",
                  )}
                  {...detailsForm.register("email")}
                />
              </div>
            </Field>

            <Field
              label="Password"
              error={detailsForm.formState.errors.password?.message}
            >
              <PasswordInput
                showPassword={showPassword}
                onToggle={() => setShowPassword((current) => !current)}
                hasError={!!detailsForm.formState.errors.password}
                autoComplete="new-password"
                placeholder="Create a password"
                registration={detailsForm.register("password")}
              />
            </Field>

            <Field
              label="Confirm Password"
              error={detailsForm.formState.errors.confirmPassword?.message}
            >
              <PasswordInput
                showPassword={showConfirmPassword}
                onToggle={() => setShowConfirmPassword((current) => !current)}
                hasError={!!detailsForm.formState.errors.confirmPassword}
                autoComplete="new-password"
                placeholder="Confirm your password"
                registration={detailsForm.register("confirmPassword")}
              />
            </Field>
          </div>

          {formError ? (
            <p className="mt-4 rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700">
              {formError}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={detailsForm.formState.isSubmitting}
            className="mt-6 flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {detailsForm.formState.isSubmitting
              ? "Sending code..."
              : "Send Verification Code"}
          </button>
        </form>
      ) : (
        <form
          onSubmit={otpForm.handleSubmit(onSubmitOtp)}
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          <div className="space-y-5">
            <Field label="Verification Code" error={otpForm.formState.errors.otp?.message}>
              <input
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                placeholder="000000"
                className={cn(
                  inputClass(!!otpForm.formState.errors.otp),
                  "tracking-[0.35em] text-center font-semibold",
                )}
                {...otpForm.register("otp")}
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
            disabled={otpForm.formState.isSubmitting || secondsLeft === 0}
            className="mt-6 flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {otpForm.formState.isSubmitting ? "Verifying..." : "Verify & Create Account"}
          </button>

          <div className="mt-4 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => {
                setStep("details");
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
              disabled={secondsLeft > 0 || otpForm.formState.isSubmitting}
              className="text-sm font-medium text-indigo-600 transition hover:text-indigo-700 disabled:cursor-not-allowed disabled:text-slate-400"
            >
              Resend code
            </button>
          </div>
        </form>
      )}

      <p className="mt-6 text-center text-sm text-slate-500">
        Already have an account?{" "}
        <Link
          href="/login"
          className="font-semibold text-indigo-600 transition hover:text-indigo-700"
        >
          Sign in
        </Link>
      </p>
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
    ReturnType<typeof useForm<SignupDetailsFormValues>>["register"]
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
