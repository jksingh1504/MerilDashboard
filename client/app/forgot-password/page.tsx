import type { Metadata } from "next";
import { AuthToast } from "@/components/auth/AuthToast";
import { ForgotPasswordForm } from "@/components/auth/ForgotPasswordForm";
import { GuestGuard } from "@/components/auth/GuestGuard";
import { MerilBrandLogo } from "@/components/MerilBrandLogo";

export const metadata: Metadata = {
  title: "Forgot Password | Meril Dashboard",
  description: "Reset your Meril Chhattisgarh dashboard password with email verification",
};

export default function ForgotPasswordPage() {
  return (
    <GuestGuard>
      <AuthToast />
      <div className="min-h-screen bg-slate-100">
        <div className="mx-auto grid min-h-screen max-w-6xl lg:grid-cols-2">
          <section className="relative hidden overflow-hidden bg-gradient-to-br from-indigo-600 via-violet-600 to-sky-500 p-10 text-white lg:flex lg:flex-col lg:justify-between">
            <div>
              <div className="mb-6 inline-flex items-center gap-3 rounded-2xl bg-white/10 px-4 py-3 backdrop-blur-sm">
                <MerilBrandLogo size="sm" />
                <div>
                  <p className="text-sm font-semibold">Meril Dashboard</p>
                  <p className="text-xs text-indigo-100">Account Recovery</p>
                </div>
              </div>
              <h2 className="max-w-md text-4xl font-bold leading-tight">
                Recover access securely with a one-time email code.
              </h2>
              <p className="mt-4 max-w-md text-sm text-indigo-100">
                We send a 6-digit reset code to your registered email. The code
                expires in 2 minutes for your security.
              </p>
            </div>

            <div className="rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur-sm">
              <p className="text-sm font-semibold">Reset steps</p>
              <ol className="mt-3 space-y-2 text-sm text-indigo-100">
                <li>1. Enter your registered email address</li>
                <li>2. Enter the 6-digit reset code from your inbox</li>
                <li>3. Set a new password and sign in</li>
              </ol>
            </div>
          </section>

          <section className="flex items-center justify-center px-6 py-10">
            <ForgotPasswordForm />
          </section>
        </div>
      </div>
    </GuestGuard>
  );
}
