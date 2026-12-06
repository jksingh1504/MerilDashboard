"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AppIcon } from "@/components/AppIcon";
import { MerilBrandLogo } from "@/components/MerilBrandLogo";
import { markAuthenticated } from "@/features/auth/authSlice";
import { loginUser } from "@/features/user/userSlice";
import {
  clearRememberedLogin,
  getRememberedLogin,
  saveRememberedLogin,
} from "@/lib/auth/remembered-credentials";
import { cn } from "@/lib/utils";
import {
  loginSchema,
  type LoginFormValues,
} from "@/lib/validations/login.schema";
import { useAppDispatch } from "@/store/hooks";

export function LoginForm() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const rememberedLogin = getRememberedLogin();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: rememberedLogin?.email ?? "",
      password: rememberedLogin?.password ?? "",
      rememberMe: Boolean(rememberedLogin?.email),
    },
  });

  useEffect(() => {
    const saved = getRememberedLogin();
    if (!saved) {
      return;
    }

    reset({
      email: saved.email,
      password: saved.password,
      rememberMe: true,
    });
  }, [reset]);

  const onSubmit = async (values: LoginFormValues) => {
    setFormError(null);

    const result = await dispatch(
      loginUser({
        email: values.email,
        password: values.password,
        rememberMe: values.rememberMe,
      }),
    );

    if (loginUser.fulfilled.match(result)) {
      if (values.rememberMe) {
        saveRememberedLogin({
          email: values.email,
          password: values.password,
        });
      } else {
        clearRememberedLogin();
      }

      dispatch(markAuthenticated());
      router.replace("/");
      return;
    }

    setFormError(
      (result.payload as string) ?? "Invalid credentials. Please try again.",
    );
  };

  return (
    <div className="w-full max-w-md">
      <div className="mb-8 text-center">
        <div className="mx-auto mb-4 inline-flex">
          <MerilBrandLogo size="lg" priority />
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Welcome back
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Sign in to access the Meril Chhattisgarh dashboard
        </p>
      </div>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        <div className="space-y-5">
          <Field label="Email" error={errors.email?.message}>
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
                className={inputClass(!!errors.email)}
                {...register("email")}
              />
            </div>
          </Field>

          <Field label="Password" error={errors.password?.message}>
            <div className="relative">
              <AppIcon
                name="loginPassword"
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                width={18}
                height={18}
              />
              <input
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                placeholder="Enter your password"
                className={cn(inputClass(!!errors.password), "pr-11")}
                {...register("password")}
              />
              <button
                type="button"
                onClick={() => setShowPassword((current) => !current)}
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
          </Field>

          <div className="flex items-center justify-between gap-3">
            <label className="inline-flex items-center gap-2 text-sm text-slate-600">
              <input
                type="checkbox"
                className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                {...register("rememberMe")}
              />
              Remember me
            </label>
            <Link
              href="/forgot-password"
              className="text-sm font-medium text-indigo-600 transition hover:text-indigo-700"
            >
              Forgot password?
            </Link>
          </div>
        </div>

        {formError ? (
          <p className="mt-4 rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700">
            {formError}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={isSubmitting}
          className="mt-6 flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-70"
        >
          <AppIcon name="loginSubmit" width={18} height={18} />
          {isSubmitting ? "Signing in..." : "Sign In"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-500">
        Don&apos;t have an account?{" "}
        <Link
          href="/signup"
          className="font-semibold text-indigo-600 transition hover:text-indigo-700"
        >
          Sign up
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

function inputClass(hasError: boolean) {
  return cn(
    "h-11 w-full rounded-xl border bg-slate-50 pl-10 pr-4 text-sm text-slate-800 outline-none transition focus:bg-white focus:ring-2",
    hasError
      ? "border-rose-300 focus:border-rose-400 focus:ring-rose-100"
      : "border-slate-200 focus:border-indigo-300 focus:ring-indigo-100",
  );
}
