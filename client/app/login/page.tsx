import type { Metadata } from "next";
import { AuthToast } from "@/components/auth/AuthToast";
import { GuestGuard } from "@/components/auth/GuestGuard";
import { LoginForm } from "@/components/auth/LoginForm";
import { AppIcon } from "@/components/AppIcon";
import { MerilBrandLogo } from "@/components/MerilBrandLogo";

export const metadata: Metadata = {
  title: "Login | Meril Dashboard",
  description: "Sign in to the Meril Chhattisgarh surgery dashboard",
};

export default function LoginPage() {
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
                  <p className="text-xs text-indigo-100">Chhattisgarh Operations</p>
                </div>
              </div>
              <h2 className="max-w-md text-4xl font-bold leading-tight">
                Track surgeries, sales, and doctor performance in one place.
              </h2>
              <p className="mt-4 max-w-md text-sm text-indigo-100">
                Monitor THR and TKR trends, review monthly sales, and manage
                surgery records across financial years.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <FeatureCard
                icon="statThr"
                title="THR Insights"
                description="Hip replacement counts by month"
              />
              <FeatureCard
                icon="statTkr"
                title="TKR Insights"
                description="Knee replacement performance"
              />
              <FeatureCard
                icon="chartMonthly"
                title="Monthly Charts"
                description="Visual sales breakdowns"
              />
              <FeatureCard
                icon="statDoctors"
                title="Doctor Stats"
                description="Surgeon-wise surgery counts"
              />
            </div>
          </section>

          <section className="flex items-center justify-center px-6 py-10">
            <LoginForm />
          </section>
        </div>
      </div>
    </GuestGuard>
  );
}

type FeatureCardProps = {
  icon: "statThr" | "statTkr" | "chartMonthly" | "statDoctors";
  title: string;
  description: string;
};

function FeatureCard({ icon, title, description }: FeatureCardProps) {
  return (
    <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-sm">
      <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-white/15">
        <AppIcon name={icon} width={20} height={20} />
      </div>
      <p className="text-sm font-semibold">{title}</p>
      <p className="mt-1 text-xs text-indigo-100">{description}</p>
    </div>
  );
}
