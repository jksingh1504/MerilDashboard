"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AppIcon } from "@/components/AppIcon";
import { MerilBrandLogo } from "@/components/MerilBrandLogo";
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
];

const adminNavItems = [
  {
    label: "Sales Entry",
    href: "/admin/sales-entry",
    icon: "navSalesEntry" as const,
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
  title = "Dashboard",
  subtitle = "Financial year overview with monthly sales and records",
  showFinancialYearSelect = true,
}: DashboardShellProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const pathname = usePathname();
  const profile = useAppSelector((state) => state.user.profile);
  const isAdmin = isAdminUser(profile);
  const navigationItems = isAdmin ? [...navItems, ...adminNavItems] : navItems;

  return (
    <div className="min-h-screen bg-slate-100 pt-[84px] text-slate-900">
      <UserProfileLoader />
      <MasterDataLoader />

      <header className="fixed inset-x-0 top-0 z-50 h-[84px] w-full border-b border-slate-200 bg-white px-6">
        <div className="mx-auto flex h-full max-w-350 items-center justify-between gap-4">
          <div className="flex min-w-0 items-center gap-4">
            <div className="flex h-16 shrink-0 flex-col items-center justify-center text-center">
              <MerilBrandLogo size="lg" priority plain />
              <p className="text-xs text-slate-500">
                Chhattisgarh Dashboard
              </p>
            </div>
            <div className="h-12 shrink-0 border-l border-slate-200" />
            <button
              type="button"
              aria-label={sidebarOpen ? "Close sidebar" : "Open sidebar"}
              aria-expanded={sidebarOpen}
              aria-controls="dashboard-sidebar"
              onClick={() => setSidebarOpen((open) => !open)}
              className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-lg text-slate-600 transition hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-indigo-600"
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <rect x="3" y="4" width="18" height="16" rx="2" />
                <path d="M9 4v16" />
                <path d={sidebarOpen ? "M16 9l-3 3 3 3" : "M14 9l3 3-3 3"} />
              </svg>
            </button>
            <div className="min-w-0">
              <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                {title}
              </h1>
              <p className="text-sm text-slate-500">{subtitle}</p>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-3">
            {showFinancialYearSelect ? <FinancialYearSelect /> : null}
            <UserProfileMenu />
          </div>
        </div>
      </header>

      <div className="mx-auto flex min-h-[calc(100vh-84px)] max-w-350">
        <aside
          id="dashboard-sidebar"
          className={`sticky top-[84px] z-10 h-[calc(100vh-84px)] shrink-0 border-r border-slate-200 bg-white py-6 transition-[width] duration-200 ${sidebarOpen ? "w-64 px-6" : "w-16 px-2"}`}
        >
          <nav className="space-y-1">
            {navigationItems.map((item) => {
              const isActive =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.label}
                  href={item.href}
                  aria-label={item.label}
                  aria-current={isActive ? "page" : undefined}
                  className={`group relative flex w-full items-center rounded-xl py-2.5 text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-indigo-600 ${sidebarOpen ? "gap-3 px-3" : "justify-center px-2"} ${isActive ? "bg-indigo-50 text-indigo-700" : "text-slate-600 hover:bg-slate-50"}`}
                >
                  <AppIcon name={item.icon} width={20} height={20} />
                  {sidebarOpen ? <span>{item.label}</span> : (
                    <span aria-hidden="true" className="pointer-events-none absolute left-full top-1/2 z-50 ml-2 -translate-y-1/2 whitespace-nowrap rounded-md bg-slate-900 px-2 py-1 text-xs text-white opacity-0 shadow-md transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                      {item.label}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <main className="flex-1 p-6">{children}</main>
        </div>
      </div>
    </div>
  );
}
