import type { Metadata } from "next";
import { AuthToast } from "@/components/auth/AuthToast";
import { GuestGuard } from "@/components/auth/GuestGuard";
import { SignupForm } from "@/components/auth/SignupForm";
import { AppIcon } from "@/components/AppIcon";

export const metadata: Metadata = {
  title: "Sign Up | Meril Dashboard",
  description: "Create a Meril Chhattisgarh dashboard account with email verification",
};

export default function SignupPage() {
  return (
    <GuestGuard>
      <AuthToast />
      <div className="min-h-screen bg-slate-100">
        <div className="mx-auto grid min-h-screen max-w-6xl lg:grid-cols-2">
          <section className="relative hidden overflow-hidden bg-gradient-to-br from-indigo-600 via-violet-600 to-sky-500 p-10 text-white lg:flex lg:flex-col lg:justify-between">
            <div>
              <div className="mb-6 inline-flex items-center gap-3 rounded-2xl bg-white/10 px-4 py-3 backdrop-blur-sm">
                <AppIcon name="brandLogo" width={24} height={24} />
                <div>
                  <p className="text-sm font-semibold">Meril Dashboard</p>
                  <p className="text-xs text-indigo-100">Secure Client Access</p>
                </div>
              </div>
              <h2 className="max-w-md text-4xl font-bold leading-tight">
                Join with a verified email and start tracking surgery data.
              </h2>
              <p className="mt-4 max-w-md text-sm text-indigo-100">
                We send a 6-digit verification code to your email. The code
                expires in 2 minutes for your security.
              </p>
            </div>

            <div className="rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur-sm">
              <p className="text-sm font-semibold">Signup steps</p>
              <ol className="mt-3 space-y-2 text-sm text-indigo-100">
                <li>1. Enter username, email, and password</li>
                <li>2. Verify the 6-digit OTP from your inbox</li>
                <li>3. Access the dashboard instantly</li>
              </ol>
            </div>
          </section>

          <section className="flex items-center justify-center px-6 py-10">
            <SignupForm />
          </section>
        </div>
      </div>
    </GuestGuard>
  );
}
