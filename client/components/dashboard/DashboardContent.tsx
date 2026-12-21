"use client";

import { AppIcon } from "@/components/AppIcon";
import { SalesBarChart } from "@/components/dashboard/SalesBarChart";
import { StatCard } from "@/components/dashboard/StatCard";
import { TopDoctorsBarChart } from "@/components/doctors/TopDoctorsBarChart";
import { toChartData } from "@/features/surgery/surgery.utils";
import { fetchFinancialYearStats } from "@/features/surgery/surgerySlice";
import { useAppDispatch, useAppSelector } from "@/store/hooks";

export function DashboardContent() {
  const dispatch = useAppDispatch();
  const { stats, status, error, selectedFinancialYear } = useAppSelector(
    (state) => state.surgery,
  );

  if (status === "loading" && !stats) {
    return <DashboardSkeleton />;
  }

  if (status === "failed" && !stats) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center">
        <p className="text-sm font-semibold text-rose-700">
          Failed to load dashboard data
        </p>
        <p className="mt-1 text-sm text-rose-600">{error}</p>
        <button
          type="button"
          onClick={() =>
            dispatch(
              fetchFinancialYearStats({ financialYear: selectedFinancialYear }),
            )
          }
          className="mt-4 rounded-xl bg-rose-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-rose-700"
        >
          Retry
        </button>
      </div>
    );
  }

  if (!stats) {
    return <DashboardSkeleton />;
  }

  const chartData = toChartData(stats.monthlyStats);
  const activeDoctors = stats.doctorStats.length;
  const periodLabel =
    stats.period.from && stats.period.to
      ? `${stats.period.from} to ${stats.period.to}`
      : selectedFinancialYear;

  return (
    <div className="space-y-6">
      {status === "loading" ? (
        <div className="flex items-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2 text-sm text-indigo-700">
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-indigo-300 border-t-indigo-600" />
          Updating {selectedFinancialYear} data...
        </div>
      ) : null}

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Sales"
          value={stats.summary.totalSales}
          subtitle={`THR + TKR · ${periodLabel}`}
          icon="statTotalSales"
          accent="sky"
        />
        <StatCard
          title="THR Surgeries"
          value={stats.summary.totalThr}
          subtitle="Hip replacement count"
          icon="statThr"
          accent="violet"
        />
        <StatCard
          title="TKR Surgeries"
          value={stats.summary.totalTkr}
          subtitle="Knee replacement count"
          icon="statTkr"
          accent="rose"
        />
        <StatCard
          title="Active Doctors"
          value={activeDoctors}
          subtitle="Contributing surgeons"
          icon="statDoctors"
          accent="amber"
        />
      </section>

      <section className="grid gap-6 xl:grid-cols-2">
        <SalesBarChart
          data={chartData}
          financialYear={stats.financialYear}
          periodLabel={periodLabel}
        />

        <TopDoctorsBarChart
          doctors={stats.doctorStats}
          financialYear={stats.financialYear}
          periodLabel={periodLabel}
        />
      </section>
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="h-32 animate-pulse rounded-2xl border border-slate-200 bg-white"
          />
        ))}
      </section>
      <div className="flex h-96 animate-pulse items-center justify-center rounded-2xl border border-slate-200 bg-white">
        <div className="flex items-center gap-3 text-slate-400">
          <AppIcon name="chartMonthly" width={24} height={24} />
          <span className="text-sm">Loading chart data...</span>
        </div>
      </div>
      <div className="flex h-[520px] animate-pulse items-center justify-center rounded-2xl border border-slate-200 bg-white">
        <div className="flex items-center gap-3 text-slate-400">
          <AppIcon name="navDoctors" width={24} height={24} />
          <span className="text-sm">Loading doctor chart...</span>
        </div>
      </div>
    </div>
  );
}
