import { AppIcon } from "@/components/AppIcon";
import { FinancialYearSelect } from "@/components/layout/FinancialYearSelect";
import { UserProfileLoader } from "@/components/layout/UserProfileLoader";
import { UserProfileMenu } from "@/components/layout/UserProfileMenu";

const navItems = [
  { label: "Dashboard", icon: "navDashboard" as const, active: true },
  { label: "Surgeries", icon: "navSurgeries" as const, active: false },
  { label: "Doctors", icon: "navDoctors" as const, active: false },
  { label: "Reports", icon: "navReports" as const, active: false },
];

type DashboardShellProps = {
  children: React.ReactNode;
};

export function DashboardShell({ children }: DashboardShellProps) {
  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      <UserProfileLoader />
      <div className="mx-auto flex min-h-screen max-w-[1400px]">
        <aside className="hidden w-64 shrink-0 border-r border-slate-200 bg-white p-6 lg:block">
          <div className="mb-8 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-600 text-white">
              <AppIcon name="brandLogo" width={24} height={24} />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-900">Meril</p>
              <p className="text-xs text-slate-500">Chhattisgarh Dashboard</p>
            </div>
          </div>

          <nav className="space-y-1">
            {navItems.map((item) => (
              <button
                key={item.label}
                type="button"
                className={
                  item.active
                    ? "flex w-full items-center gap-3 rounded-xl bg-indigo-50 px-3 py-2.5 text-sm font-medium text-indigo-700"
                    : "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
                }
              >
                <AppIcon name={item.icon} width={20} height={20} />
                {item.label}
              </button>
            ))}
          </nav>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="border-b border-slate-200 bg-white px-6 py-4">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                  Surgery Dashboard
                </h1>
                <p className="text-sm text-slate-500">
                  Financial year overview with monthly sales and records
                </p>
              </div>
              <div className="flex items-center gap-3">
                <FinancialYearSelect />
                <UserProfileMenu />
              </div>
            </div>
          </header>

          <main className="flex-1 p-6">{children}</main>
        </div>
      </div>
    </div>
  );
}
