"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AppIcon } from "@/components/AppIcon";
import { FinancialYearSelect } from "@/components/layout/FinancialYearSelect";
import { MasterDataLoader } from "@/components/layout/MasterDataLoader";
import { UserProfileLoader } from "@/components/layout/UserProfileLoader";
import { UserProfileMenu } from "@/components/layout/UserProfileMenu";
import { useAppSelector } from "@/store/hooks";
import { isAdminUser } from "@/lib/auth.utils";

const navItems = [
  { label: "Dashboard", href: "/", icon: "navDashboard" as const },
  { label: "Sales Heatmap", href: "/heatmap", icon: "navHeatmap" as const },
  { label: "Surgeries", href: "/surgeries", icon: "navSurgeries" as const },
  { label: "Doctors", href: "/doctors", icon: "navDoctors" as const },
  { label: "Reports", href: "#", icon: "navReports" as const },
];

const adminNavItems = [
  {
    label: "Sales Entry",
    href: "/admin/sales-entry",
    icon: "navSurgeries" as const,
  },
  {
    label: "Master Data",
    href: "/admin/master-data",
    icon: "navReports" as const,
  },
];

type DashboardShellProps = {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
  showFinancialYearSelect?: boolean;
};

export function DashboardShell({
  children,
  title = "Surgery Dashboard",
  subtitle = "Financial year overview with monthly sales and records",
  showFinancialYearSelect = true,
}: DashboardShellProps) {
  const pathname = usePathname();
  const profile = useAppSelector((state) => state.user.profile);
  const isAdmin = isAdminUser(profile);
  const navigationItems = isAdmin ? [...navItems, ...adminNavItems] : navItems;

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      <UserProfileLoader />
      <MasterDataLoader />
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
            {navigationItems.map((item) => {
              const isActive =
                item.href !== "#" &&
                (item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href));

              if (item.href === "#") {
                return (
                  <button
                    key={item.label}
                    type="button"
                    disabled
                    className="flex w-full cursor-not-allowed items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-400"
                  >
                    <AppIcon name={item.icon} width={20} height={20} />
                    {item.label}
                  </button>
                );
              }

              return (
                <Link
                  key={item.label}
                  href={item.href}
                  className={
                    isActive
                      ? "flex w-full items-center gap-3 rounded-xl bg-indigo-50 px-3 py-2.5 text-sm font-medium text-indigo-700"
                      : "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
                  }
                >
                  <AppIcon name={item.icon} width={20} height={20} />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="border-b border-slate-200 bg-white px-6 py-4">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                  {title}
                </h1>
                <p className="text-sm text-slate-500">{subtitle}</p>
              </div>
              <div className="flex items-center gap-3">
                {showFinancialYearSelect ? <FinancialYearSelect /> : null}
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
